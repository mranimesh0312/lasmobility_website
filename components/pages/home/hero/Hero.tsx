"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import DemoButton from "@/components/shell/DemoButton";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import { HERO_FLEET_LIST } from "@/data/heroFleet";
import type { Engine, FleetStatus } from "./engine";
import s from "./Hero.module.css";

const KIND = { truck: "Truck", reefer: "Reefer truck", bus: "Bus", van: "Van" } as const;

/** What the tab or the option says about a vehicle, in a word or two. */
function brief(st: FleetStatus | undefined) {
  if (!st) return "";
  if (st.immo === "held") return "Immobilized";
  if (st.immo === "queued" || st.immo === "sent") return "Immobilizing";
  if (st.stopped) return "Stopped";
  return `${st.kmh} km/h`;
}

const STEPS = ["Queued", "Sent", "Acknowledged"] as const;

export default function Hero() {
  const stageRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const cityRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const overRef = useRef<HTMLCanvasElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const markerRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const consoleRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Engine | null>(null);
  /** Starts the vehicles at once; set while they are still waiting for the page to go quiet. */
  const kickRef = useRef<(() => void) | null>(null);
  const pickedRef = useRef("");
  const sigRef = useRef("");

  const [picked, setPicked] = useState("");
  /** True once we know the phone picture is the one on screen. */
  const [tall, setTall] = useState(false);
  const [fleet, setFleet] = useState<FleetStatus[]>([]);
  const [live, setLive] = useState(false);
  const [failed, setFailed] = useState(false);
  const [refused, setRefused] = useState<{ id: string; kmh: number } | null>(null);
  const [say, setSay] = useState("");
  const name = useId();
  const selectId = useId();

  const pick = useCallback((id: string) => {
    pickedRef.current = id;
    setPicked(id);
    setRefused(null);
    if (engineRef.current) engineRef.current.select(id || null);
    else if (id) kickRef.current?.();
  }, []);

  // The city picture is the first thing painted. The vehicles, their pictures
  // and the code that drives them wait until that paint has happened and the
  // page has gone quiet, so nothing here competes with it.
  useEffect(() => {
    const stage = stageRef.current;
    const world = worldRef.current;
    const top = topRef.current;
    const canvas = canvasRef.current;
    const over = overRef.current;
    const ring = ringRef.current;
    const city = cityRef.current;
    const marker = markerRef.current;
    if (!stage || !world || !top || !canvas || !over || !ring || !city || !marker) return;
    let dead = false;
    let engine: Engine | null = null;
    let starting = false;
    let timer = 0;
    let idle = 0;
    let painted: PerformanceObserver | null = null;
    const phone = window.matchMedia("(max-width: 47.99em)");

    const cancel = () => {
      window.clearTimeout(timer);
      if (idle && typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle);
      painted?.disconnect();
      painted = null;
      idle = 0;
    };

    const start = async () => {
      cancel();
      if (dead || starting || engine) return;
      starting = true;
      const mod = await import("./engine");
      starting = false;
      if (dead || engine) return;
      const view = phone.matches ? "tall" : "wide";
      setTall(phone.matches);
      // Two vans leave the edges of the phone picture, so phones are not offered them.
      if (phone.matches && HERO_FLEET_LIST.some((v) => v.id === pickedRef.current && !v.phone)) pick("");
      const src = city.currentSrc || city.src;
      const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
      engine = mod.createEngine({
        stage,
        world,
        top,
        canvas,
        over,
        ring,
        city,
        label: marker,
        view,
        avif: /\.avif(\?|$)/.test(src),
        light: Boolean(nav.connection?.saveData) || (nav.deviceMemory ?? 8) <= 2,
        still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        focus: () => {
          const st = stage.getBoundingClientRect();
          if (window.matchMedia("(min-width: 64em)").matches) {
            const dock = consoleRef.current?.getBoundingClientRect();
            const top = 72;
            const bottom = dock ? dock.top - st.top : st.height;
            return { x: st.width * 0.63, y: top + (bottom - top) * 0.54 };
          }
          const copy = copyRef.current?.getBoundingClientRect();
          const top = copy ? copy.bottom - st.top : st.height * 0.4;
          return { x: st.width / 2, y: top + (st.height - top) * 0.58 };
        },
        onStatus: (list) => {
          const sig = JSON.stringify(list);
          if (sig === sigRef.current) return;
          sigRef.current = sig;
          setFleet(list);
        },
        onPick: (id) => pick(id),
        onError: () => setFailed(true),
      });
      engineRef.current = engine;
      engine.select(pickedRef.current || null);
      setLive(true);
    };
    kickRef.current = () => void start();

    const whenQuiet = () => {
      if (dead) return;
      if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(() => void start(), { timeout: 2000 });
      else timer = window.setTimeout(() => void start(), 200);
    };
    const go = () => {
      if (dead) return;
      cancel();
      const types = typeof PerformanceObserver === "function" ? PerformanceObserver.supportedEntryTypes || [] : [];
      if (!types.includes("largest-contentful-paint")) {
        timer = window.setTimeout(whenQuiet, 400);
        return;
      }
      // The browser reports the picture as painted; never wait on that for long.
      painted = new PerformanceObserver((list) => {
        if (!list.getEntries().some((e) => (e as PerformanceEntry & { element?: Element | null }).element === city)) return;
        cancel();
        whenQuiet();
      });
      painted.observe({ type: "largest-contentful-paint", buffered: true });
      timer = window.setTimeout(() => {
        cancel();
        whenQuiet();
      }, 2500);
    };
    if (city.complete && city.naturalWidth > 0) go();
    else city.addEventListener("load", go, { once: true });

    // Crossing between the phone and the wide picture (a rotated tablet, a
    // resized window) swaps the image, so the vehicles are rebuilt for it.
    const swap = () => {
      cancel();
      engine?.destroy();
      engine = null;
      engineRef.current = null;
      sigRef.current = "";
      setLive(false);
      setFleet([]);
      if (city.complete && city.naturalWidth > 0) timer = window.setTimeout(go, 120);
      else city.addEventListener("load", go, { once: true });
    };
    phone.addEventListener("change", swap);

    return () => {
      dead = true;
      cancel();
      kickRef.current = null;
      phone.removeEventListener("change", swap);
      city.removeEventListener("load", go);
      engine?.destroy();
      engineRef.current = null;
    };
  }, [pick]);

  const byId = useMemo(() => Object.fromEntries(fleet.map((f) => [f.id, f])), [fleet]);
  const vehicle = HERO_FLEET_LIST.find((v) => v.id === picked);
  const st = picked ? byId[picked] : undefined;
  const immo = st?.immo ?? "none";

  // A refusal stands until the vehicle has stopped, or for a few seconds.
  useEffect(() => {
    if (!refused) return;
    const t = setTimeout(() => setRefused(null), 9000);
    return () => clearTimeout(t);
  }, [refused]);
  const standing = Boolean(st && st.stopped && st.next === null);
  useEffect(() => {
    if (refused && standing) setRefused(null);
  }, [refused, standing]);

  // Screen readers hear each step of the command once, not the speed ticking.
  const lastImmo = useRef("none");
  useEffect(() => {
    if (immo === lastImmo.current) return;
    lastImmo.current = immo;
    if (immo === "sent") setSay("Command sent to the tracker.");
    else if (immo === "held") setSay("Acknowledged. The vehicle is immobilized.");
    else if (immo === "freed") setSay("The vehicle is released.");
  }, [immo]);

  const act = () => {
    const engine = engineRef.current;
    if (!engine || !picked) return;
    if (immo === "held") {
      engine.mobilize(picked);
      setSay("Release sent.");
      return;
    }
    const result = engine.immobilize(picked);
    if (result.ok) {
      setRefused(null);
      setSay("Immobilize command queued.");
    } else {
      setRefused({ id: picked, kmh: result.kmh });
      setSay("Refused. The vehicle is moving. The platform only immobilizes a vehicle once it has stopped.");
    }
  };

  let head = "Pick a vehicle to follow it.";
  let sub = "Then try to immobilize it.";
  let tone: "plain" | "warn" | "held" = "plain";
  if (failed) {
    head = "The live demo did not load.";
    sub = "Reload the page to try again.";
  } else if (vehicle && !st) {
    head = "Connecting";
    sub = "Loading the live demo.";
  } else if (vehicle && st) {
    // The product has no arrival-time estimate, so the countdown is worded as
    // what this demo will do next, never as a prediction the platform makes.
    const soon = st.next ? ` In this demo it pulls over at ${st.next} in about ${st.eta} s.` : "";
    if (refused && refused.id === picked && immo === "none") {
      tone = "warn";
      head = "Refused: the vehicle is moving.";
      sub = `The platform only immobilizes a vehicle once it has stopped.${soon}`;
    } else if (immo === "queued" || immo === "sent") {
      head = "Immobilizing";
      sub = "";
    } else if (immo === "held") {
      tone = "held";
      head = "Immobilized";
      sub = "";
    } else if (immo === "freeing") {
      head = "Releasing";
      sub = "Waiting for the tracker to confirm.";
    } else if (immo === "freed") {
      head = "Released";
      sub = "The vehicle can move again.";
    } else if (standing) {
      head = `Stopped at ${st.place}`;
      sub = "It has stopped, so the platform will accept an immobilize command.";
    } else if (st.stopped) {
      head = `Waiting on ${st.place}`;
      sub = st.next ? `Heading to ${st.next}.` : "";
    } else {
      head = `${st.kmh} km/h on ${st.place}`;
      sub = st.next ? `Heading to ${st.next}.` : "";
    }
  }
  const showSteps = immo === "queued" || immo === "sent" || immo === "held";
  const stepAt = immo === "queued" ? 0 : immo === "sent" ? 1 : 3;
  const busy = immo === "queued" || immo === "sent" || immo === "freeing" || immo === "freed";

  return (
    <section className={s.hero} data-under-header="" data-tone="ink" aria-labelledby="hero-title">
      <div className={s.stage} ref={stageRef}>
        <div className={s.world} ref={worldRef}>
          <picture>
            <source
              media="(max-width: 47.99em)"
              type="image/avif"
              srcSet="/v2/hero/city-tall-720.avif 720w, /v2/hero/city-tall-1080.avif 1080w"
              sizes="90vw"
              width={1080}
              height={1620}
            />
            <source
              media="(max-width: 47.99em)"
              type="image/webp"
              srcSet="/v2/hero/city-tall-720.webp 720w, /v2/hero/city-tall-1080.webp 1080w"
              sizes="90vw"
              width={1080}
              height={1620}
            />
            <source
              type="image/avif"
              srcSet="/v2/hero/city-wide-1600.avif 1600w, /v2/hero/city-wide-2400.avif 2400w"
              sizes="(max-width: 63.99em) 125vh, (min-aspect-ratio: 16/9) 100vw, 177vh"
              width={2400}
              height={1350}
            />
            <source
              type="image/webp"
              srcSet="/v2/hero/city-wide-1600.webp 1600w, /v2/hero/city-wide-2400.webp 2400w"
              sizes="(max-width: 63.99em) 125vh, (min-aspect-ratio: 16/9) 100vw, 177vh"
              width={2400}
              height={1350}
            />
            <img
              ref={cityRef}
              className={s.city}
              src="/v2/hero/city-wide-1600.webp"
              width={2400}
              height={1350}
              alt="A business district at dusk, seen from above: office towers, a depot, a park and tree-lined avenues, with trucks, a bus and vans on the roads."
              fetchPriority="high"
              decoding="async"
            />
          </picture>
        </div>
        {/* Vehicles are drawn here; the layer after it holds what stands in front of the roads. */}
        <canvas className={s.live} ref={canvasRef} aria-hidden="true" />
        <div className={s.top} ref={topRef} aria-hidden="true">
          <canvas className={s.over} ref={overRef} width={1} height={1} />
          <span className={s.ring} ref={ringRef} />
        </div>

        <div className={s.marker} ref={markerRef} hidden>
          <span className={s.markerBox}>
            <span className="num">{vehicle?.plate}</span>
            {st?.hidden ? <span className={s.markerNote}>Behind a building, still tracked</span> : null}
          </span>
        </div>

        <div className={s.copy} ref={copyRef}>
          <h1 id="hero-title" className={s.title}>
            Every vehicle, on one screen.
          </h1>
          <p className={s.lead}>Live tracking, fuel, drivers, maintenance and rentals for trucks, buses, vans and cars. Pick a vehicle and follow it.</p>
          <div className={s.cta}>
            <DemoButton source="home-hero">Book a demo</DemoButton>
            <Button href="/features" variant="secondary" icon="arrow-right">
              See the features
            </Button>
          </div>
        </div>

        <span className={`tag ${s.demoTagStage}`}>Demo data</span>
      </div>

      <div className={s.console} ref={consoleRef} data-live={live || undefined}>
        <fieldset className={s.picker}>
          <legend className="visually-hidden">Follow a vehicle</legend>
          <label className={s.tab} data-on={picked === ""}>
            <input className="visually-hidden" type="radio" name={name} value="" checked={picked === ""} onChange={() => pick("")} />
            <span className={s.tabPlate}>All vehicles</span>
            <span className={s.tabState}>Whole district</span>
          </label>
          {HERO_FLEET_LIST.map((v) => (
            <label key={v.id} className={s.tab} data-on={picked === v.id} data-held={byId[v.id]?.immo === "held" || undefined}>
              <input className="visually-hidden" type="radio" name={name} value={v.id} checked={picked === v.id} onChange={() => pick(v.id)} />
              <span className={s.tabKind}>{KIND[v.kind]}</span>
              <span className={`${s.tabPlate} num`}>{v.plate}</span>
              <span className={`${s.tabState} num`}>{brief(byId[v.id]) || "\u00a0"}</span>
            </label>
          ))}
        </fieldset>

        <div className={s.pickRow}>
          <label className={s.pickLabel} htmlFor={selectId}>
            Follow
          </label>
          <select id={selectId} className={s.select} data-pick="" value={picked} onChange={(e) => pick(e.target.value)}>
            <option value="">All vehicles</option>
            {HERO_FLEET_LIST.filter((v) => !tall || v.phone).map((v) => (
              <option key={v.id} value={v.id}>
                {KIND[v.kind]} {v.plate}
              </option>
            ))}
          </select>
        </div>

        <div className={s.status} data-tone-state={tone}>
          <div className={s.statusText}>
            <p className={s.head}>
              {tone === "warn" ? <Icon name="alert" size={18} className={s.headIcon} /> : null}
              {vehicle && tone !== "warn" ? (
                <span className={s.deskOnly}>
                  {KIND[vehicle.kind]} <span className="num">{vehicle.plate}</span>
                  {": "}
                </span>
              ) : null}
              <span className="num">{head}</span>
            </p>
            {showSteps ? (
              <ol className={s.steps}>
                {STEPS.map((label, i) => (
                  <li key={label} data-state={i < stepAt ? "done" : i === stepAt ? "now" : "todo"}>
                    {i < stepAt ? <Icon name="check" size={16} /> : null}
                    {label}
                  </li>
                ))}
              </ol>
            ) : sub ? (
              <p className={`${s.sub} num`}>
                {vehicle && st && tone === "plain" && immo === "none" ? <span className={s.deskOnly}>Driver {vehicle.driver}. </span> : null}
                {sub}
              </p>
            ) : null}
          </div>
          {/* Stays on screen while a vehicle is followed: the label must not
              disappear at the moment the demo looks most like a live system. */}
          <span className={`tag ${s.demoTagDock}`}>Demo data</span>
          {vehicle ? (
            <Button
              className={s.action}
              variant={immo === "held" || immo === "freeing" || immo === "freed" ? "secondary" : "crit"}
              iconBefore={immo === "held" ? "unlock" : "lock"}
              onClick={act}
              disabled={!st || busy}
            >
              {immo === "held" || immo === "freeing" || immo === "freed" ? "Release" : "Immobilize"}
            </Button>
          ) : null}
        </div>
        <p className="visually-hidden" role="status" aria-live="polite">
          {say}
        </p>
      </div>
    </section>
  );
}
