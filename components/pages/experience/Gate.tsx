"use client";

import { createContext, startTransition, useCallback, useContext, useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from "react";

export type TourName = "platform" | "rental";

/** What a tour's module hands over: the tour itself, and a way to fetch its heavy parts first. */
interface Runner {
  default: ComponentType;
  prepare: () => Promise<unknown>;
}

/* The only place the 3D code is named. Nothing here runs, and nothing is
   fetched, until start() is called by the start button. */
const RUNNERS: Record<TourName, () => Promise<Runner>> = {
  platform: () => import("./runners/PlatformRunner"),
  rental: () => import("./runners/RentalRunner"),
};

const MODEL_URL = "/models/concept-car.glb";
/* The model file's size as it is on disk. Servers send it compressed and do
   not say how long it is, so the loading line counts against this. */
const MODEL_BYTES = 1_734_984;

export interface ModelProgress {
  got: number;
  total: number;
  state: "loading" | "ready" | "failed";
}

interface TourState {
  phase: "idle" | "loading" | "running" | "failed";
  codeReady: boolean;
  model: ModelProgress;
  start: () => void;
}

const idleModel: ModelProgress = { got: 0, total: MODEL_BYTES, state: "loading" };

/**
 * Asks for code as a transition. A chunk that carries a stylesheet makes the
 * framework add that stylesheet in a React update of its own, and React holds
 * back a screen update until its stylesheets have loaded. Asked for plainly
 * from the button's press, that wait would land on the press itself: the
 * button would say nothing until the stylesheet had arrived. As a transition
 * it waits on its own, and the loading lines keep moving meanwhile.
 */
function ask<T>(load: () => Promise<T>): Promise<T> {
  let asked!: Promise<T>;
  startTransition(() => {
    asked = load();
  });
  return asked;
}

const Ctx = createContext<TourState>({ phase: "idle", codeReady: false, model: idleModel, start: () => {} });

export const useTour = () => useContext(Ctx);

/* Remembered for the tab: a tour ran on this page. */
const leftKey = (tour: TourName) => `las-tour-ran:${tour}`;
/* How long the first screen is kept at its top when the visitor comes back. */
const HOLD_TOP_MS = 400;
/* What the visitor does that ends the hold early. */
const INPUTS = ["wheel", "touchstart", "pointerdown", "keydown"] as const;

function remember(tour: TourName, ran: boolean) {
  try {
    if (ran) sessionStorage.setItem(leftKey(tour), "1");
    else sessionStorage.removeItem(leftKey(tour));
  } catch {
    // Storage switched off: nothing to remember, nothing lost.
  }
}

function ranBefore(tour: TourName) {
  try {
    return sessionStorage.getItem(leftKey(tour)) !== null;
  } catch {
    return false;
  }
}

/**
 * Downloads the vehicle model, reporting the bytes as they arrive. The 3D
 * code asks for the same file a moment later and gets it from the browser's
 * cache. A failure is not fatal: the tour has a simpler stand-in body.
 */
async function fetchModel(onBytes: (got: number, total: number) => void): Promise<boolean> {
  try {
    const res = await fetch(MODEL_URL, { credentials: "same-origin" });
    if (!res.ok || !res.body) return false;
    const declared = Number(res.headers.get("content-length"));
    const total = declared > 0 && !res.headers.get("content-encoding") ? declared : MODEL_BYTES;
    const reader = res.body.getReader();
    let got = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      got += value.byteLength;
      onBytes(Math.min(got, total), total);
    }
    return true;
  } catch {
    return false;
  }
}

interface GateProps {
  tour: TourName;
  /** The first screen: what the page is until the start button is pressed. */
  children: ReactNode;
  /** Shown above the running tour. */
  head?: ReactNode;
  /** Shown after the running tour: the way out. */
  after?: ReactNode;
}

/**
 * Holds a 3D tour behind its start button. Until the button is pressed the
 * page is the first screen and nothing else: no three.js, no model, no old
 * styles or typefaces. Pressing it fetches the tour's code and the vehicle
 * model, says how far along each is, and then puts the tour in the first
 * screen's place.
 */
export default function Gate({ tour, children, head, after }: GateProps) {
  const [phase, setPhase] = useState<TourState["phase"]>("idle");
  const [codeReady, setCodeReady] = useState(false);
  const [model, setModel] = useState<ModelProgress>(idleModel);
  const [Tour, setTour] = useState<ComponentType | null>(null);
  const [said, setSaid] = useState("");
  const busy = useRef(false);

  // Back to this page after a tour: the browser puts the page where the tour
  // was scrolled to, which on the first screen is somewhere near the footer.
  // The first screen is shown from its top instead. The browser may do its
  // part a frame or two after this page is drawn, so the top is held for a
  // moment, and let go at once if the visitor scrolls, taps or presses a key.
  useEffect(() => {
    if (!ranBefore(tour)) return;
    let until = performance.now() + HOLD_TOP_MS;
    let id = 0;
    const off = () => {
      cancelAnimationFrame(id);
      INPUTS.forEach((name) => window.removeEventListener(name, done, true));
    };
    // The note is cleared here, not when the effect is set up: in development
    // React runs an effect twice, and the second run must still find it.
    function done() {
      off();
      remember(tour, false);
    }
    const hold = () => {
      if (window.scrollY > 0) window.scrollTo(0, 0);
      // After a reload the browser may place the page only once it has
      // finished loading, so the moment is counted from then.
      if (document.readyState !== "complete") until = performance.now() + HOLD_TOP_MS;
      if (performance.now() < until) id = requestAnimationFrame(hold);
      else done();
    };
    INPUTS.forEach((name) => window.addEventListener(name, done, { capture: true, passive: true }));
    id = requestAnimationFrame(hold);
    return off;
  }, [tour]);

  const start = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setPhase("loading");
    setCodeReady(false);
    setModel(idleModel);
    setSaid("Loading the 3D tour.");

    // The model and the code travel at the same time.
    const modelDone = fetchModel((got, total) => setModel({ got, total, state: "loading" })).then((ok) =>
      setModel((m) => ({ got: ok ? m.total : m.got, total: m.total, state: ok ? "ready" : "failed" })),
    );

    try {
      const runner = await ask(RUNNERS[tour]);
      await ask(runner.prepare);
      setCodeReady(true);
      await modelDone;
      remember(tour, true);
      // Also a transition, so that it is drawn together with the stylesheets
      // asked for above: the tour appears once they have loaded, not before.
      startTransition(() => {
        setTour(() => runner.default);
        setPhase("running");
        setSaid("The 3D tour has started. Scroll to move through it.");
      });
    } catch {
      setPhase("failed");
      setSaid("The 3D tour did not load.");
    } finally {
      busy.current = false;
    }
  }, [tour]);

  const state = useMemo(() => ({ phase, codeReady, model, start }), [phase, codeReady, model, start]);

  return (
    <Ctx.Provider value={state}>
      {phase === "running" && Tour ? (
        <>
          {head}
          <Tour />
          {after}
        </>
      ) : (
        children
      )}
      <p className="visually-hidden" role="status">
        {said}
      </p>
    </Ctx.Provider>
  );
}
