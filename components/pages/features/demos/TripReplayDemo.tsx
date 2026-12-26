"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, MouseEvent, PointerEvent } from "react";
import Vehicle from "@/components/art/Vehicle";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import { useInView, useReducedMotion } from "@/lib/useInView";
import {
  AREA_D,
  DRIVER,
  END_PLACE,
  LIMIT,
  OVER_D,
  OVER_FROM,
  PLATE,
  ROADS,
  START_PLACE,
  STEPS,
  STOPS,
  SUMMARY,
  TOP,
  TRACE_D,
  clock,
  kmhAt,
  overAt,
  placeAt,
  speedAt,
  statusAt,
  stopAt,
  type Stop,
} from "./TripReplayTrip";
import s from "./TripReplayDemo.module.css";

/**
 * One finished trip, replayed. Everything sits on a single time axis: the
 * route with the places the truck stood on top, its speed under that, and a
 * playhead through both. The visitor drags the truck (a real range input lies
 * over the timeline), presses Play, or picks a stop.
 *
 * Only the playhead moves. Its position is two CSS variables on the plot,
 * written directly while it plays; the readout is told ten times a second.
 */

/** Where the playhead rests when the page opens: mid-trip, on the highway. */
const OPEN_AT = 189;
/** Readings a second while playing: the whole trip in about 26 seconds. */
const RATE = STEPS / 26;
/** Places the reduced-motion control steps through. */
const ANCHORS = [0, ...STOPS.map((st) => st.from), STEPS];

/** A share of the time axis, rounded so the server and the browser print the same text. */
const share = (step: number) => ((step / STEPS) * 100).toFixed(3);
const pct = (step: number) => `${share(step)}%`;
const vars = (pos: number) => ({ p: (pos / STEPS).toFixed(5), v: (speedAt(pos) / TOP).toFixed(4) });

const OPEN = vars(OPEN_AT);
const OPEN_STYLE = { "--p": OPEN.p, "--v": OPEN.v } as CSSProperties;

const TICKS = [
  { step: 108, wide: false },
  { step: 198, wide: false },
  { step: 288, wide: false },
  { step: 378, wide: true },
];

/** A speed as two characters, the first a figure-wide space when it is under ten: the number never moves. */
const two = (kmh: number) => String(kmh).padStart(2, "\u2007");

/** A speed for the label under the pointer. A figure-wide space follows a single figure, so the label keeps its width. */
const padded = (kmh: number) => `${kmh} km/h${kmh < 10 ? "\u2007" : ""}`;

/** A number plate or a name: its words stay on one line. */
const whole = (text: string) => text.replace(/ /g, "\u00a0");

const arrival = (st: Stop) => `${st.name}: arrived ${clock(st.from)}, idle for ${st.mins} minutes.`;

/** The route line with its stops, and the speed trace. Drawn twice: once dim for the whole trip, once bright up to the playhead. */
const Tracks = memo(function Tracks({ played }: { played?: boolean }) {
  return (
    <div className={s.tracks} data-played={played ? "" : undefined} aria-hidden="true">
      <span className={s.road} />
      <span className={s.cap} data-end="start" />
      <span className={s.cap} data-end="end" />
      {STOPS.map((st) => (
        <span key={st.id} className={s.pill} style={{ left: pct(st.from), width: pct(st.to - st.from) }} />
      ))}
      <svg className={s.trace} viewBox={`0 0 ${STEPS} ${TOP}`} preserveAspectRatio="none" focusable="false">
        {played ? <path className={s.area} d={AREA_D} /> : null}
        <path className={s.line} d={TRACE_D} />
      </svg>
    </div>
  );
});

/** Everything printed on the plot that never changes: the two speed lines, the alert, the road names. */
const Marks = memo(function Marks() {
  return (
    <div className={s.marks} aria-hidden="true">
      <span className={s.zero} />
      <span className={s.rule} style={{ "--at": 0.4 } as CSSProperties}>
        <span className="num">40 km/h</span>
      </span>
      <span className={s.rule} data-limit="" style={{ "--at": LIMIT / TOP } as CSSProperties}>
        <span className="num">Alert above {LIMIT} km/h</span>
      </span>
      <svg className={s.over} viewBox={`0 0 ${STEPS} ${TOP}`} preserveAspectRatio="none" focusable="false">
        <path d={OVER_D} />
      </svg>
      <span className={`tag ${s.alert}`} data-kind="warn" data-alert="" style={{ left: pct(OVER_FROM) }}>
        <Icon name="alert" size={16} />
        Overspeed
      </span>
      {ROADS.map((road) => (
        <span key={road.name} className={s.roadName} style={{ left: pct(road.at) }}>
          {road.name}
        </span>
      ))}
      {ROADS.slice(1).map((road) => (
        <span key={road.name} className={s.joint} style={{ left: pct(road.from) }} />
      ))}
    </div>
  );
});

const Axis = memo(function Axis() {
  return (
    <div className={s.axis}>
      <p className={s.end} data-end="start">
        <span className={`${s.endTime} num`}>{clock(0)}</span>
        <span>
          {START_PLACE}
          <span className={s.ignition}>, ignition on</span>
        </span>
      </p>
      {TICKS.map((tick) => (
        <span
          key={tick.step}
          className={`${s.tick} num`}
          data-wide={tick.wide ? "" : undefined}
          style={{ left: pct(tick.step) }}
          aria-hidden="true"
        >
          {clock(tick.step)}
        </span>
      ))}
      <p className={s.end} data-end="end">
        <span className={`${s.endTime} num`}>{clock(STEPS)}</span>
        <span>
          {END_PLACE}
          <span className={s.ignition}>, ignition off</span>
        </span>
      </p>
    </div>
  );
});

const Summary = memo(function Summary() {
  return (
    <div className={s.sum}>
      <div className={s.sumHead}>
        <h3>Trip summary</h3>
        <p>
          <span className="num">{whole(PLATE)}</span>, driver {whole(DRIVER)}
        </p>
      </div>
      <dl className={s.facts}>
        <div>
          <dt>Distance</dt>
          <dd className="num">{SUMMARY.km} km</dd>
        </div>
        <div>
          <dt>Duration</dt>
          <dd className="num">1 h 10 min</dd>
        </div>
        <div>
          <dt>Top speed</dt>
          <dd className="num">{SUMMARY.top} km/h</dd>
        </div>
        <div>
          <dt>Average speed</dt>
          <dd className="num">{SUMMARY.average} km/h</dd>
        </div>
        <div>
          <dt>Idle time</dt>
          <dd className="num">{SUMMARY.idleMin} min</dd>
        </div>
        <div>
          <dt>Alerts</dt>
          <dd className="num">1 overspeed</dd>
        </div>
      </dl>
    </div>
  );
});

interface Ghost {
  step: number;
  /** Where that reading stands on the plot, in whole pixels from its left edge. */
  x: number;
  side: "l" | "c" | "r";
  /** The label would lie over the word "Overspeed" on the plot: the word makes way for it. */
  over: boolean;
}

export default function TripReplayDemo() {
  const [hostRef, inView] = useInView<HTMLDivElement>({ margin: "120px" });
  const reduced = useReducedMotion();
  const plotRef = useRef<HTMLDivElement>(null);
  /** The exact playhead position, in readings. It runs ahead of `step` while playing. */
  const pos = useRef(OPEN_AT);
  /** Set when the browser itself moved the scrubber after a press. */
  const moved = useRef(false);

  const [step, setStep] = useState(OPEN_AT);
  const [playing, setPlaying] = useState(false);
  const [ghost, setGhost] = useState<Ghost | null>(null);
  const [said, setSaid] = useState("");

  const paint = useCallback((at: number) => {
    const el = plotRef.current;
    if (!el) return;
    const next = vars(at);
    el.style.setProperty("--p", next.p);
    el.style.setProperty("--v", next.v);
  }, []);

  /** Puts the playhead on a reading and stops any replay: every move the visitor makes ends here. */
  const seek = useCallback(
    (to: number, say?: string) => {
      const next = Math.min(STEPS, Math.max(0, Math.round(to)));
      pos.current = next;
      paint(next);
      setStep(next);
      setPlaying(false);
      setSaid(say ?? "");
    },
    [paint]
  );

  // The replay: only while the demo is on screen, the tab is visible, and motion is wanted.
  useEffect(() => {
    if (!playing || !inView || reduced) return;
    let raf = 0;
    let last = 0;
    let told = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (!dt) return;
      const next = pos.current + dt * RATE;
      if (next >= STEPS) {
        cancelAnimationFrame(raf);
        pos.current = STEPS;
        paint(STEPS);
        setStep(STEPS);
        setPlaying(false);
        setSaid(`Replay finished: ${END_PLACE}, ${clock(STEPS)}, ignition off.`);
        return;
      }
      pos.current = next;
      paint(next);
      if (now - told < 100) return;
      told = now;
      setStep(Math.floor(next));
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      last = 0;
      if (!document.hidden) raf = requestAnimationFrame(frame);
    };
    document.addEventListener("visibilitychange", onVisibility);
    if (!document.hidden) raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [playing, inView, reduced, paint]);

  // Asked for less motion part-way through a replay: it stops where it is.
  useEffect(() => {
    if (reduced) setPlaying(false);
  }, [reduced]);

  const toggle = () => {
    if (playing) {
      seek(pos.current);
      return;
    }
    if (pos.current >= STEPS) {
      pos.current = 0;
      paint(0);
      setStep(0);
    }
    setSaid("");
    setPlaying(true);
  };

  /** With motion reduced there is no Play: one control steps from stop to stop, then to the end, then back to the start. */
  const stepOn = () => {
    const next = ANCHORS.find((a) => a > step);
    if (next === undefined) {
      seek(0, `Back at the start: ${START_PLACE}, ${clock(0)}, ignition on.`);
      return;
    }
    const st = stopAt(next);
    seek(next, st ? arrival(st) : `${END_PLACE}: the trip ends at ${clock(STEPS)}, ignition off.`);
  };

  /** The reading under a pointer, and which way a label there should open. */
  const under = (clientX: number): Ghost | null => {
    const el = plotRef.current;
    if (!el) return null;
    const box = el.getBoundingClientRect();
    if (!box.width) return null;
    const x = Math.min(box.width, Math.max(0, clientX - box.left));
    const step = Math.round((x / box.width) * STEPS);
    const word = el.querySelector("[data-alert]")?.getBoundingClientRect();
    return {
      step,
      x: Math.round((step / STEPS) * box.width),
      side: x < 72 ? "l" : x > box.width - 72 ? "r" : "c",
      over: !!word && clientX > word.left - 72 && clientX < word.right + 72,
    };
  };

  const onHover = (e: PointerEvent<HTMLInputElement>) => {
    const next = e.pointerType === "mouse" && e.buttons === 0 ? under(e.clientX) : null;
    setGhost((was) => (was?.step === next?.step && was?.side === next?.side ? was : next));
  };

  /** Some phones move a range input only when its handle is dragged. A tap elsewhere on the timeline is placed by hand. */
  const onTap = (e: MouseEvent<HTMLInputElement>) => {
    if (moved.current || e.detail === 0) return;
    const el = plotRef.current;
    const hit = under(e.clientX);
    if (!el || !hit) return;
    const box = el.getBoundingClientRect();
    const handle = box.left + (step / STEPS) * box.width;
    if (Math.abs(e.clientX - handle) <= 22) return;
    seek(hit.step);
  };

  const kmh = kmhAt(step);
  const over = overAt(step);
  const place = placeAt(step);
  const status = statusAt(step);
  const here = stopAt(step);
  const statusText =
    status === "start"
      ? "Ignition on"
      : status === "end"
        ? "Ignition off"
        : here
          ? `Idle for ${here.mins} min`
          : "Moving";
  const atEnd = step >= STEPS;

  return (
    <div className={s.demo} ref={hostRef}>
      <div className={s.bar}>
        {reduced ? (
          <Button className={s.go} icon={null} onClick={stepOn}>
            <span className={s.goInner}>
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="square"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M6 5.500v13l9.500-6.500L6 5.500ZM18.500 5.500v13" />
              </svg>
              <span className={s.goWord}>{atEnd ? "Restart" : "Next stop"}</span>
            </span>
          </Button>
        ) : (
          <Button className={s.go} icon={null} iconBefore={playing ? "pause" : "play"} onClick={toggle}>
            <span className={s.goWord}>{playing ? "Pause" : atEnd ? "Replay" : "Play"}</span>
          </Button>
        )}

        <p className={s.read}>
          <span className={`${s.time} num`}>{clock(step)}</span>
          <span className={s.speed}>
            <span className={`${s.kmh} num`}>{two(kmh)}</span> km/h
          </span>
        </p>
        <p className={s.where}>
          <span className={s.place}>{place}</span>
          <span className={s.status}>
            {over ? (
              <span className="tag" data-kind="warn">
                <Icon name="alert" size={16} />
                Overspeed
              </span>
            ) : (
              statusText
            )}
          </span>
        </p>
        {reduced ? <p className={s.still}>Still view: your device asks for less motion.</p> : null}
      </div>

      <div className={s.stage}>
        <div
          className={s.plot}
          ref={plotRef}
          style={OPEN_STYLE}
          role="group"
          aria-label={`Timeline of the trip, ${clock(0)} to ${clock(STEPS)}: the route with its stops, and the speed under it`}
        >
          <ul className={s.flags}>
            {STOPS.map((st) => (
              <li key={st.id}>
                <button
                  type="button"
                  className={s.flag}
                  data-on={here === st ? "" : undefined}
                  style={{ "--mid": share((st.from + st.to) / 2), "--dur": share(st.to - st.from) } as CSSProperties}
                  onClick={() => seek(st.from, arrival(st))}
                >
                  <span className={s.flagName}>
                    <span className={s.long}>{st.name}</span>
                    <span className={s.short} aria-hidden="true">
                      {st.short}
                    </span>
                  </span>
                  <span className={`${s.flagTime} num`}>
                    {st.mins} min<span className="visually-hidden"> stop, from {clock(st.from)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <div className={s.zone} data-yield={ghost?.over ? "" : undefined}>
            {STOPS.map((st) => (
              <span
                key={st.id}
                className={s.band}
                data-on={here === st ? "" : undefined}
                style={{ left: pct(st.from), width: pct(st.to - st.from) }}
                aria-hidden="true"
              />
            ))}
            <Tracks />
            <Tracks played />
            <Marks />

            <input
              className={s.scrub}
              type="range"
              min={0}
              max={STEPS}
              step={1}
              value={step}
              aria-label="Time in the trip"
              aria-valuetext={`${clock(step)}, ${kmh} km/h, ${place}, ${over ? "overspeed alert" : statusText.toLowerCase()}`}
              onChange={(e) => {
                moved.current = true;
                seek(Number(e.currentTarget.value));
              }}
              onPointerDown={() => {
                moved.current = false;
                setGhost(null);
                if (playing) seek(pos.current);
              }}
              onFocus={() => {
                if (playing) seek(pos.current);
              }}
              onPointerMove={onHover}
              onPointerLeave={() => setGhost(null)}
              onClick={onTap}
            />

            <div className={s.head} aria-hidden="true">
              <span className={s.stem} />
              <span className={s.rider}>
                <Vehicle kind="truck" />
              </span>
              <span className={s.dot} />
              <span className={s.speedDot} />
            </div>

            {ghost ? (
              <div
                className={s.ghost}
                data-side={ghost.side}
                style={{ "--gx": `${ghost.x}px` } as CSSProperties}
                aria-hidden="true"
              >
                <span className={`${s.ghostTag} num`}>
                  {clock(ghost.step)} · {padded(kmhAt(ghost.step))}
                </span>
              </div>
            ) : null}
          </div>

          <Axis />
        </div>
      </div>

      <Summary />

      <p className="visually-hidden" role="status" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
