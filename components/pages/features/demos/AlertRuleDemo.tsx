"use client";

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from "react";
import Vehicle from "@/components/art/Vehicle";
import Button from "@/components/ui/Button";
import { useInView, useReducedMotion } from "@/lib/useInView";
import s from "./AlertRuleDemo.module.css";

/**
 * One alert rule, the truck it watches and the list its alerts land in.
 *
 * The visitor picks what the rule watches (speed, idling or the vehicle's
 * battery) and moves its limit. All three are types the product's own rule
 * form offers, and each starts at that form's default limit: 80 km/h, 10
 * minutes, 11.5 V. A scripted run of readings from one truck is checked
 * against the rule the way the product checks them (read from the product's
 * alert service):
 *   - overspeed fires when the speed is over the limit, and the alert is
 *     critical when the speed is far over it;
 *   - idle fires when the ignition is on, the speed is 0 and the idling time
 *     has reached the limit;
 *   - low vehicle battery fires when the supply voltage is below the limit;
 *   - each then waits out the rule's cooldown before it can fire again.
 *
 * Geofence, fuel and engine temperature alerts are not written in that form,
 * so the demo does not offer them as rules.
 *
 * Everything is made up for the demo and labelled so by the page frame. The
 * chart is drawn in page pixels and moved by hand, in a frame loop that runs
 * only while the demo is on screen, the tab is visible and motion is wanted.
 * React is told about a change once a reading, not once a frame.
 */

type Kind = "speed" | "idle" | "battery";

interface Rule {
  /** The name on the choice. */
  pick: string;
  /** The rule as a sentence, up to the limit: who, and what they do. */
  subject: string;
  verb: string;
  unit: string;
  unitWords: string;
  /** Decimal places a value is written with. */
  digits: number;
  /** The range input's name. */
  slider: string;
  min: number;
  max: number;
  step: number;
  /** Where the limit starts: the default in the product's rule form. */
  first: number;
  /** The bottom and the top of the chart's scale, and the values that get a line. */
  base: number;
  top: number;
  ticks: number[];
  /** What the reading is. */
  reading: string;
  /** Said before anything has happened. */
  watching: string;
  /** Said once while the breach goes on, and when it ends. */
  still: string;
  back: string;
  /** The readings, one a minute, going round. `from` is where the demo starts. */
  loop: number[];
  from: number;
  facts: [string, string][];
}

const PLATE = "HR 55 AB 1021";

const RULES: Record<Kind, Rule> = {
  speed: {
    pick: "Speed",
    subject: "When this truck",
    verb: "goes faster than",
    unit: "km/h",
    unitWords: "kilometres an hour",
    digits: 0,
    slider: "Speed limit",
    min: 40,
    max: 120,
    step: 5,
    first: 80,
    base: 0,
    top: 120,
    ticks: [0, 60, 120],
    reading: "Speed",
    watching: "Each reading is checked against the limit as it arrives.",
    still: "Still over. No second alert during the cooldown.",
    back: "Back under the limit.",
    loop: [
      62, 71, 78, 84, 88, 91, 87, 82, 83, 76, 68, 59, 51, 44, 38, 22, 0, 0, 14, 33, 48, 59, 70, 79, 85, 89, 84, 77, 69, 63, 58, 64, 70, 75,
      78, 73, 67, 60, 55, 52, 49, 53, 57, 58,
    ],
    from: 0,
    facts: [
      ["Applies to", PLATE],
      ["Severity", "Warning"],
      ["Cooldown", "5 minutes"],
    ],
  },
  idle: {
    pick: "Idling",
    subject: "When this truck",
    verb: "idles for at least",
    unit: "min",
    unitWords: "minutes",
    digits: 0,
    slider: "Idling limit",
    min: 2,
    max: 20,
    step: 1,
    first: 10,
    base: 0,
    top: 20,
    ticks: [0, 10, 20],
    reading: "Idling time",
    watching: "The idling time is checked on each reading.",
    still: "Still idling. No second alert during the cooldown.",
    back: "Moving again.",
    loop: [
      0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 0, 0, 0, 1, 2, 3, 4, 0, 0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 0, 0, 0, 1, 2, 0,
      0,
    ],
    from: 8,
    facts: [
      ["Idling means", "Ignition on, speed 0"],
      ["Severity", "Warning"],
      ["Cooldown", "5 minutes"],
    ],
  },
  battery: {
    pick: "Battery",
    subject: "When this truck's",
    verb: "battery falls below",
    unit: "V",
    unitWords: "volts",
    digits: 1,
    slider: "Battery voltage limit",
    min: 10.5,
    max: 12.5,
    step: 0.1,
    first: 11.5,
    base: 10,
    top: 14,
    ticks: [10, 12, 14],
    reading: "Battery voltage",
    watching: "The battery voltage is checked on each reading.",
    still: "Still low. No second alert during the cooldown.",
    back: "Back above the limit.",
    loop: [
      12.1, 11.9, 11.7, 11.6, 11.4, 11.3, 11.2, 11.1, 11.0, 10.9, 10.9, 12.9, 13.6, 13.8, 13.9, 13.8, 13.9, 13.8, 13.7, 13.8, 13.9, 13.8,
      12.9, 12.7, 12.6, 12.6, 12.5, 12.5, 12.4, 12.4, 12.3, 13.7, 13.8, 13.9, 13.8, 12.9, 12.7, 12.6, 12.5, 12.4, 12.4, 12.3, 12.3, 12.2,
    ],
    from: 0,
    facts: [
      ["Measured by", "The tracker"],
      ["Severity", "Warning"],
      ["Cooldown", "5 minutes"],
    ],
  },
};

const KINDS: Kind[] = ["speed", "idle", "battery"];
const FIRST_LIMITS: Record<Kind, number> = { speed: RULES.speed.first, idle: RULES.idle.first, battery: RULES.battery.first };

/** The demo's clock starts at 10:00 and gains a minute with each reading. */
const START = 10 * 60;
/** One reading: the chart rests, then slides one step and the reading lands. */
const PERIOD = 900;
const REST = 420;
/** Readings (minutes) a rule waits before it can fire again for the same truck. */
const COOLDOWN = 5;
/** Readings kept for the chart, alert marks kept on it, rows kept in the list. */
const KEEP = 20;
const MARKS = 6;
const ROWS = 4;

const pad = (n: number) => String(n).padStart(2, "0");
const clockOf = (n: number) => `${pad(Math.floor((START + n) / 60) % 24)}:${pad((START + n) % 60)}`;
/** A value the way its rule writes it: whole numbers, or volts to one decimal place. */
const show = (kind: Kind, n: number) => n.toFixed(RULES[kind].digits);

/** The product's tests: over the speed limit, idle for the limit or longer, a voltage under the limit. */
function isOver(kind: Kind, value: number, limit: number) {
  if (kind === "idle") return value > 0 && value >= limit;
  if (kind === "battery") return value > 0 && value < limit;
  return value > limit;
}

/**
 * The product marks an overspeed alert critical when the speed is far over the
 * limit. Its two checks draw that line at 1.25 and at 1.3 times the limit; the
 * demo uses 1.3, where both agree, and the page prints no figure for it.
 */
const isCritical = (kind: Kind, value: number, limit: number) => kind === "speed" && value > limit * 1.3;

function stateOf(kind: Kind, value: number, limit: number, over: boolean) {
  if (kind === "battery") return over ? "Below the limit" : value === limit ? "At the limit" : "Above the limit";
  if (kind === "idle") return value === 0 ? "Moving" : over ? "Limit reached" : "Idling";
  return over ? "Over the limit" : "Within the limit";
}

/* ---------- The run of readings ---------- */

interface Sim {
  kind: Kind;
  /** Where the next reading comes from in the loop. */
  at: number;
  /** Readings so far, whatever the rule: the clock. */
  n: number;
  /** The latest readings, newest last. */
  hist: number[];
  /** Milliseconds into the current reading. */
  t: number;
  /** The reading at which the rule last fired. */
  fired: number;
  /** Did the last reading break the rule (over the limit, or for the battery under it)? */
  over: boolean;
  /** The "still over" line has been said for this breach. */
  told: boolean;
  /** Alerts still on the chart: the reading they were raised at, its value, and whether the alert was critical. */
  marks: { n: number; v: number; critical: boolean }[];
}

function startSim(kind: Kind, n: number, limit: number): Sim {
  const { loop, from } = RULES[kind];
  const len = loop.length;
  const hist: number[] = [];
  for (let age = KEEP - 1; age >= 0; age--) hist.push(loop[(((from - age) % len) + len) % len]);
  return {
    kind,
    at: (from + 1) % len,
    n,
    hist,
    t: 0,
    fired: -Infinity,
    over: isOver(kind, loop[from], limit),
    told: false,
    marks: [],
  };
}

interface Raised {
  id: number;
  time: string;
  title: string;
  detail: string;
  /** The alert's severity: the rule's own (warning), or critical for a speed far over the limit. */
  critical: boolean;
}

/** Takes the next reading and checks it against the rule. */
function advance(sim: Sim, limit: number) {
  const rule = RULES[sim.kind];
  const v = rule.loop[sim.at];
  sim.at = (sim.at + 1) % rule.loop.length;
  sim.n += 1;
  sim.hist.push(v);
  if (sim.hist.length > KEEP) sim.hist.shift();
  sim.t = 0;

  const over = isOver(sim.kind, v, limit);
  const was = show(sim.kind, v);
  const max = show(sim.kind, limit);
  let raised: Raised | null = null;
  let say = "";

  if (over) {
    if (sim.n - sim.fired >= COOLDOWN) {
      // The rule fires. It cannot fire again for this truck until its cooldown has passed.
      sim.fired = sim.n;
      sim.told = false;
      const critical = isCritical(sim.kind, v, limit);
      const row = (title: string, detail: string): Raised => ({ id: sim.n, time: clockOf(sim.n), title, detail, critical });
      if (sim.kind === "speed") {
        raised = row("Overspeed alert", `${was} km/h, limit ${max} km/h`);
        say = critical
          ? `Critical alert raised: ${was} km/h is far over the ${max} km/h limit.`
          : `Alert raised: ${was} km/h is over the ${max} km/h limit.`;
      } else if (sim.kind === "idle") {
        raised = row("Excessive idle", `Idle ${was} min, limit ${max} min`);
        say = `Alert raised: idle for ${was} min, engine running.`;
      } else {
        raised = row("Low vehicle battery", `${was} V, below ${max} V`);
        say = `Alert raised: ${was} V is below the ${max} V limit.`;
      }
    } else if (!sim.told) {
      say = rule.still;
      sim.told = true;
    }
  } else if (sim.over) {
    say = rule.back;
  }

  if (!over) sim.told = false;
  sim.over = over;
  if (raised) {
    sim.marks.push({ n: sim.n, v, critical: raised.critical });
    if (sim.marks.length > MARKS) sim.marks.shift();
  }
  return { v, raised, say };
}

/* ---------- The chart's geometry, in page pixels ---------- */

interface Geo {
  w: number;
  h: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
  /** Pixels between one reading and the next. */
  dx: number;
}

function layout(w: number, h: number): Geo {
  const left = 44;
  const right = w - 14;
  // Room above the scale for an alert mark over the highest reading, and below it for the time labels.
  const top = 28;
  const bottom = h - 28;
  return { w, h, left, right, top, bottom, dx: Math.max(22, (right - left) / 16) };
}

/** A value's height on the rule's scale. Speed and idling start at 0; a 12 V battery's scale starts at 10 V, and says so on its axis. */
const yOf = (g: Geo, rule: Rule, v: number) =>
  g.bottom - ((Math.min(Math.max(v, rule.base), rule.top) - rule.base) / (rule.top - rule.base)) * (g.bottom - g.top);

/** How far the chart has slid towards the next reading: nothing while it rests, then eased to 1. */
function slideOf(t: number) {
  if (t <= REST) return 0;
  const u = Math.min(1, (t - REST) / (PERIOD - REST));
  return u * u * (3 - 2 * u);
}

/** The warning triangle: on the chart, in the list and on the state tag. Red, beside the word, for a critical alert. */
function Warn({ size = 20, critical = false }: { size?: number; critical?: boolean }) {
  return (
    <svg
      className={s.warn}
      data-critical={critical ? "" : undefined}
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      <path className={s.warnFill} d="M12 4.5 21 19.5H3Z" />
      <path className={s.warnBang} d="M12 10.5v4M12 17v.1" />
    </svg>
  );
}

export default function AlertRuleDemo() {
  const [hostRef, inView] = useInView<HTMLDivElement>({ margin: "120px" });
  const reduced = useReducedMotion();
  const id = useId();
  const uid = id.replace(/[^a-zA-Z0-9_-]/g, "");

  const [kind, setKind] = useState<Kind>("speed");
  const [limits, setLimits] = useState(FIRST_LIMITS);
  const [paused, setPaused] = useState(false);
  const [now, setNow] = useState({ n: 0, v: RULES.speed.loop[RULES.speed.from] });
  const [said, setSaid] = useState({ text: "", alert: false, critical: false });
  const [alerts, setAlerts] = useState<Raised[]>([]);
  const [total, setTotal] = useState(0);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  const simRef = useRef<Sim | null>(null);
  const limitsRef = useRef(FIRST_LIMITS);
  const geoRef = useRef<Geo | null>(null);
  const plotRef = useRef<HTMLDivElement>(null);
  const underRef = useRef<SVGPathElement>(null);
  const overRef = useRef<SVGPathElement>(null);
  const penRef = useRef<SVGCircleElement>(null);
  const markRefs = useRef<(SVGGElement | null)[]>([]);
  const crossRef = useRef<SVGGElement>(null);
  /** Where the pointer is over the chart, in pixels from its left edge. */
  const pointer = useRef<number | null>(null);

  const getSim = useCallback(() => (simRef.current ??= startSim("speed", 0, FIRST_LIMITS.speed)), []);

  /** Puts the line, its end and the alert marks where the run says they are. */
  const draw = useCallback(() => {
    const g = geoRef.current;
    const under = underRef.current;
    if (!g || !under) return;
    const sim = getSim();
    const rule = RULES[sim.kind];
    const f = slideOf(sim.t);
    const last = sim.hist.length - 1;

    let d = "";
    for (let i = 0; i <= last; i++) {
      const x = g.right - (last - i + f) * g.dx;
      if (x < g.left - g.dx) continue;
      d += `${d ? "L" : "M"}${x.toFixed(1)} ${yOf(g, rule, sim.hist[i]).toFixed(1)}`;
    }
    const latest = sim.hist[last];
    const pen = latest + (rule.loop[sim.at] - latest) * f;
    const penY = yOf(g, rule, pen).toFixed(1);
    if (f > 0) d += `L${g.right} ${penY}`;
    under.setAttribute("d", d);
    overRef.current?.setAttribute("d", d);

    const dot = penRef.current;
    if (dot) {
      dot.setAttribute("cy", penY);
      if (isOver(sim.kind, pen, limitsRef.current[sim.kind])) dot.setAttribute("data-over", "");
      else dot.removeAttribute("data-over");
    }

    for (let i = 0; i < MARKS; i++) {
      const el = markRefs.current[i];
      if (!el) continue;
      const mark = sim.marks[sim.marks.length - 1 - i];
      const x = mark ? g.right - (sim.n - mark.n + f) * g.dx : -1;
      if (mark && x >= g.left) {
        el.setAttribute("transform", `translate(${x.toFixed(1)} ${yOf(g, rule, mark.v).toFixed(1)})`);
        if (mark.critical) el.setAttribute("data-critical", "");
        else el.removeAttribute("data-critical");
        el.style.visibility = "visible";
      } else {
        el.style.visibility = "hidden";
      }
    }

    // The reading nearest the pointer, with its value and time.
    const cross = crossRef.current;
    if (!cross) return;
    const at = pointer.current;
    if (at === null) {
      cross.style.visibility = "hidden";
      return;
    }
    const furthest = Math.min(last, Math.floor((g.right - g.left) / g.dx - f));
    const age = Math.max(0, Math.min(furthest, Math.round((g.right - at) / g.dx - f)));
    const x = g.right - (age + f) * g.dx;
    const v = sim.hist[last - age];
    const rod = cross.children[0];
    const ring = cross.children[1];
    const label = cross.children[2];
    if (!rod || !ring || !label) return;
    rod.setAttribute("x1", x.toFixed(1));
    rod.setAttribute("x2", x.toFixed(1));
    ring.setAttribute("cx", x.toFixed(1));
    ring.setAttribute("cy", yOf(g, rule, v).toFixed(1));
    const flip = x > g.right - 130;
    label.setAttribute("x", (flip ? x - 8 : x + 8).toFixed(1));
    label.setAttribute("text-anchor", flip ? "end" : "start");
    label.textContent = `${show(sim.kind, v)} ${rule.unit} at ${clockOf(sim.n - age)}`;
    cross.style.visibility = "visible";
  }, [getSim]);

  /** One reading arrives: it is checked, drawn, and the page is told. */
  const commit = useCallback(() => {
    const sim = getSim();
    const out = advance(sim, limitsRef.current[sim.kind]);
    draw();
    setNow({ n: sim.n, v: out.v });
    if (out.say) setSaid({ text: `${clockOf(sim.n)} ${out.say}`, alert: Boolean(out.raised), critical: Boolean(out.raised?.critical) });
    const raised = out.raised;
    if (raised) {
      setAlerts((list) => [raised, ...list].slice(0, ROWS));
      setTotal((count) => count + 1);
    }
  }, [draw, getSim]);

  // The chart's size on screen. Everything on it is placed in pixels.
  useEffect(() => {
    const plot = plotRef.current;
    if (!plot) return;
    const measure = () => {
      const w = Math.round(plot.clientWidth);
      const h = Math.round(plot.clientHeight);
      if (!w || !h) return;
      geoRef.current = layout(w, h);
      setSize((old) => (old && old.w === w && old.h === h ? old : { w, h }));
    };
    measure();
    if (typeof ResizeObserver !== "function") return;
    const ro = new ResizeObserver(measure);
    ro.observe(plot);
    return () => ro.disconnect();
  }, []);

  const limit = limits[kind];

  // Whatever changed the picture without a reading arriving: a new size, another rule, a moved limit.
  useEffect(() => {
    draw();
  }, [draw, size, kind, limit]);

  // The frame loop: only while the demo is on screen, the tab is visible, and motion is wanted.
  useEffect(() => {
    if (!inView || paused || reduced) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let last = 0;

    const frame = (time: number) => {
      raf = requestAnimationFrame(frame);
      const dt = last ? Math.min(100, time - last) : 0;
      last = time;
      if (!dt) return;
      const sim = getSim();
      sim.t += dt;
      if (sim.t >= PERIOD) commit();
      else if (sim.t > REST) draw();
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
  }, [inView, paused, reduced, commit, draw, getSim]);

  const choose = (next: Kind) => {
    const sim = getSim();
    if (sim.kind === next) return;
    simRef.current = startSim(next, sim.n, limitsRef.current[next]);
    setKind(next);
    setNow({ n: sim.n, v: RULES[next].loop[RULES[next].from] });
    setSaid({ text: "", alert: false, critical: false });
  };

  const point = (e: { clientX: number; currentTarget: Element }) => {
    pointer.current = e.clientX - e.currentTarget.getBoundingClientRect().left;
    draw();
  };
  const unpoint = () => {
    pointer.current = null;
    draw();
  };

  const moveLimit = (value: number) => {
    const next = { ...limitsRef.current, [kind]: value };
    limitsRef.current = next;
    setLimits(next);
  };

  const rule = RULES[kind];
  const over = isOver(kind, now.v, limit);
  const g = size ? layout(size.w, size.h) : null;
  const limitY = g ? yOf(g, rule, limit) : 0;
  // The part of the chart where a reading breaks the rule: over the limit, or for the battery under it.
  const under = `url(#${uid}-under)`;
  const above = `url(#${uid}-over)`;
  const low = kind === "battery";
  // The limit's name sits on the side of its line where a reading breaks the rule, because the trace is
  // seldom there: over the line, or for the battery under it. It changes side only where it has no room.
  const nameUnder = g ? (low ? g.bottom - limitY >= 24 : limitY - g.top < 20) : false;
  const share = (limit - rule.min) / (rule.max - rule.min);
  const quiet = reduced ? "Your device asks for less motion. Press Next reading to step." : rule.watching;

  return (
    <div className={s.demo} ref={hostRef}>
      {/* ---------- The rule ---------- */}
      <div className={s.rule}>
        <h3 className={s.title}>The rule</h3>

        <div className={s.kinds} role="radiogroup" aria-label="What the rule watches">
          {KINDS.map((k) => (
            <label key={k} className={s.kind}>
              <input
                className="visually-hidden"
                type="radio"
                name={`${id}-kind`}
                value={k}
                checked={kind === k}
                onChange={() => choose(k)}
              />
              {RULES[k].pick}
            </label>
          ))}
        </div>

        <div className={s.sentence}>
          <p className={s.words}>
            <span>{rule.subject}</span> <span>{rule.verb}</span>
          </p>
          <p className={s.limit}>
            <span className="num">{show(kind, limit)}</span> <span className={s.unit}>{rule.unit}</span>
          </p>
          <input
            className={s.range}
            type="range"
            min={rule.min}
            max={rule.max}
            step={rule.step}
            value={limit}
            onChange={(e) => moveLimit(Number(e.target.value))}
            aria-label={rule.slider}
            aria-valuetext={`${show(kind, limit)} ${rule.unitWords}`}
            style={{ "--p": share } as CSSProperties}
          />
          <p className={s.ends} aria-hidden="true">
            <span className="num">{show(kind, rule.min)}</span>
            <span className="num">
              {show(kind, rule.max)} {rule.unit}
            </span>
          </p>
          <p className={s.words}>raise an alert in the app.</p>
        </div>
      </div>

      {/* ---------- The truck and its readings ---------- */}
      <div className={s.watch}>
        <div className={s.head}>
          <Vehicle kind="truck" className={s.art} />
          <h3 className={s.title}>
            <span className="visually-hidden">Readings from </span>
            <span className="num">{PLATE}</span>
          </h3>
        </div>

        <div className={s.reading}>
          <p className={s.readName}>{rule.reading}</p>
          <p className={s.value}>
            <span className="num">{show(kind, now.v)}</span> <span className={s.unit}>{rule.unit}</span>
          </p>
          <p className={s.state} data-over={over ? "" : undefined}>
            {over ? <Warn size={18} /> : null}
            {stateOf(kind, now.v, limit, over)}
          </p>
        </div>

        <div
          className={s.plot}
          ref={plotRef}
          onPointerDown={point}
          onPointerMove={point}
          onPointerLeave={unpoint}
          onPointerCancel={unpoint}
        >
          {g ? (
            <svg
              className={s.chart}
              viewBox={`0 0 ${g.w} ${g.h}`}
              width={g.w}
              height={g.h}
              role="img"
              aria-label={`${rule.reading} over the last minutes, newest at the right, on a scale from ${rule.base} to ${rule.top} ${rule.unitWords}. A dashed line marks the limit at ${show(kind, limit)} ${rule.unitWords}. A warning triangle marks each reading that raised an alert. The latest reading and every alert are also given as text beside the chart. Pointing at the chart reads out a past reading.`}
            >
              <defs>
                <clipPath id={`${uid}-under`}>
                  <rect x={g.left} y={limitY} width={g.w - g.left} height={Math.max(0, g.h - limitY)} />
                </clipPath>
                <clipPath id={`${uid}-over`}>
                  <rect x={g.left} y={0} width={g.w - g.left} height={limitY} />
                </clipPath>
              </defs>

              {rule.ticks.map((v) => {
                const y = yOf(g, rule, v);
                return (
                  <g key={v}>
                    <line className={s.grid} x1={g.left} x2={g.w} y1={y} y2={y} />
                    <text className={`${s.tick} num`} x={g.left - 8} y={y} dy="0.32em" textAnchor="end">
                      {v}
                    </text>
                  </g>
                );
              })}

              {[5, 10, 15].map((age) => {
                const x = g.right - age * g.dx;
                if (x - 38 < 0) return null;
                return (
                  <g key={age}>
                    <line className={s.grid} x1={x} x2={x} y1={g.bottom} y2={g.bottom + 5} />
                    <text className={`${s.tick} num`} x={x} y={g.h - 4} textAnchor="middle">
                      {age} min ago
                    </text>
                  </g>
                );
              })}
              <line className={s.grid} x1={g.right} x2={g.right} y1={g.bottom} y2={g.bottom + 5} />
              <text className={`${s.clock} num`} x={g.w} y={g.h - 4} textAnchor="end">
                {clockOf(now.n)}
              </text>

              <line className={s.limitLine} x1={g.left} x2={g.w} y1={limitY} y2={limitY} />
              <path ref={underRef} className={s.trace} clipPath={low ? above : under} />
              <path ref={overRef} className={s.traceOver} clipPath={low ? under : above} />
              <text className={`${s.limitName} num`} x={g.left + 6} y={nameUnder ? limitY + 17 : limitY - 7}>
                Limit {show(kind, limit)} {rule.unit}
              </text>

              {Array.from({ length: MARKS }, (_, i) => (
                <g
                  key={i}
                  className={s.mark}
                  ref={(el) => {
                    markRefs.current[i] = el;
                  }}
                >
                  <path className={s.markRing} d="M0-24 9-8.5H-9Z" />
                  <path className={s.warnFill} d="M0-24 9-8.5H-9Z" />
                  <path className={s.warnBang} d="M0-18.5v4.5M0-11.5v.1" />
                </g>
              ))}
              <circle ref={penRef} className={s.pen} cx={g.right} cy={yOf(g, rule, now.v)} r="4.5" />

              <g ref={crossRef} className={s.cross}>
                <line className={s.crossRod} y1={g.top - 4} y2={g.bottom} />
                <circle className={s.crossRing} r="5" />
                <text className={`${s.crossName} num`} y={g.top - 10} />
              </g>
            </svg>
          ) : null}
        </div>

        <p className={s.status} role="status" aria-live="polite">
          {said.alert ? <Warn size={18} critical={said.critical} /> : null}
          <span className="num">{said.text || quiet}</span>
        </p>

        <div className={s.controls}>
          {reduced ? null : (
            <Button
              className={s.ctl}
              size="sm"
              variant="secondary"
              icon={null}
              iconBefore={paused ? "play" : "pause"}
              onClick={() => setPaused((p) => !p)}
            >
              {paused ? "Play" : "Pause"}
            </Button>
          )}
          <Button
            size="sm"
            variant="secondary"
            icon={null}
            onClick={() => {
              setPaused(true);
              commit();
            }}
          >
            Next reading
          </Button>
        </div>
      </div>

      {/* ---------- The alerts list ---------- */}
      <div className={s.feed}>
        <div className={s.feedHead}>
          <h3 className={s.title}>Alerts in the app</h3>
          <p className={s.count}>
            <span className="num">{total}</span> raised
          </p>
        </div>
        <ul className={s.list} aria-label="Alerts raised, newest first">
          {alerts.map((a) => (
            <li key={a.id} className={s.item} data-critical={a.critical ? "" : undefined}>
              <Warn critical={a.critical} />
              <span className={s.what}>{a.title}</span>
              <span className={`${s.when} num`}>{a.time}</span>
              <span className={`${s.detail} num`}>{a.detail}</span>
              <span className={s.meta}>
                <span className="num">{PLATE}</span>
                <span className={s.sev}>{a.critical ? "Critical" : "Warning"}</span>
              </span>
            </li>
          ))}
          {Array.from({ length: ROWS - alerts.length }, (_, i) => (
            <li key={`empty-${i}`} className={s.blank} aria-hidden={alerts.length || i ? true : undefined}>
              {alerts.length === 0 && i === 0 ? "No alerts yet. Each one is listed here when it is raised." : null}
            </li>
          ))}
        </ul>
      </div>

      {/* ---------- The rest of the rule ---------- */}
      <div className={s.facts}>
        <h3 className={s.factsTitle}>Also in this rule</h3>
        <dl className={s.factsList}>
          {rule.facts.map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd className="num">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
