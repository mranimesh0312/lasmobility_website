"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import Icon from "@/components/ui/Icon";
import { useReducedMotion } from "@/lib/useInView";
import s from "./RoutePlanDemo.module.css";

/**
 * A saved route held against one drive of it. The route runs down the sheet
 * as a straight dotted line with its checkpoints in order; the driven path
 * runs beside it, and how far it strays is drawn to scale across the sheet,
 * in metres from the planned line. Each row says what was planned on one side
 * and what was driven on the other.
 *
 * The visitor picks one of three drives, or drags the handle to pull the
 * driven path away from the route. Two rules from the product decide the
 * result: a checkpoint is reached when the vehicle reports from inside its
 * radius, and a stretch more than 300 m from the planned line is off route.
 * Everything else here is made up for the demo.
 */

/** This route's checkpoint radius, in metres. Each checkpoint has its own in the product. */
const RADIUS = 100;
/** Farther than this from the planned line counts as off route. */
const LIMIT = 300;
/** How far the handle can pull the path. */
const MAX = 600;
const STEP = 10;

/* ---------- The drawing: x in metres from the planned line, y in hundredths of a row ---------- */

/** Metres drawn to the left and right of the 0 to 600 m scale. The style sheet uses the same two numbers. */
const LEFT = 120;
const RIGHT = 60;
const WIDE = LEFT + MAX + RIGHT;
const ROWS = 6;
const TALL = ROWS * 100;

/** The two places where the driven path can leave the plan: round the second checkpoint, or between the third and the fourth. */
type Spot = "a" | "b";
const SPOTS: Record<Spot, { y: number; half: number }> = {
  a: { y: 250, half: 90 },
  b: { y: 400, half: 46 },
};

type DriveId = "planned" | "skipped" | "left";

const DRIVES: { id: DriveId; label: string; note: string; spot: Spot; dist: number }[] = [
  { id: "planned", label: "As planned", note: "Every checkpoint, on the route.", spot: "b", dist: 40 },
  { id: "skipped", label: "Skipped a checkpoint", note: "The bus goes round Canal colony.", spot: "a", dist: 180 },
  { id: "left", label: "Left the route", note: "A side trip between checkpoints.", spot: "b", dist: 480 },
];

const STOPS = [
  { kind: "start", name: "Bus depot", time: "06:40" },
  { kind: "stop", name: "Sector 9 gate", time: "06:52" },
  { kind: "stop", name: "Canal colony", time: "07:03" },
  { kind: "stop", name: "Mandi chowk", time: "07:14" },
  { kind: "stop", name: "Railway colony", time: "07:26" },
  { kind: "end", name: "School", time: "07:41" },
] as const;

/** The checkpoint the detour at spot "a" goes round. */
const SKIPPED = 2;
const CHECKPOINTS = STOPS.filter((stop) => stop.kind === "stop").length;

/**
 * No vehicle drives exactly along a line: metres from it, every quarter row
 * from the start to the destination. Always to the same side, so the driven
 * path runs beside the planned line and the two can be told apart.
 */
const SWAY = [0, 14, 24, 28, 22, 18, 24, 30, 24, 16, 20, 28, 24, 18, 20, 28, 26, 20, 16, 10, 0];

function sway(y: number) {
  const f = (y - 50) / 25;
  const i = Math.min(SWAY.length - 2, Math.max(0, Math.floor(f)));
  const t = f - i;
  return SWAY[i] + (SWAY[i + 1] - SWAY[i]) * t * t * (3 - 2 * t);
}

/** How much of a detour shows at height `y`: 1 at its middle, 0 outside it, flat-topped. Plain arithmetic, so the server and the browser draw the same line. */
function bulge(y: number, spot: Spot) {
  const u = Math.abs(y - SPOTS[spot].y) / SPOTS[spot].half;
  if (u >= 1) return 0;
  const k = 1 - u * u * u * u;
  return k * k;
}

const n = (value: number) => String(Number(value.toFixed(1)));

/** A name, a number plate or a measure: its words stay on one line. */
const whole = (text: string) => text.replace(/ /g, "\u00a0");

/**
 * What is drawn. Each spot has a distance from the route and a share between
 * 0 and 1: how far that spot is in play. The spot the handle belongs to has
 * the whole share; the other has none and leaves the path where it ran.
 * `h` is where the handle stands.
 */
interface Drawn {
  a: number;
  ka: number;
  b: number;
  kb: number;
  h: number;
}

/** The driven path: at each spot it is pulled from where it would have run to that spot's distance. */
function pathOf({ a, ka, b, kb }: Drawn) {
  let d = "";
  for (let y = 50; y <= TALL - 50; y += 5) {
    const s = sway(y);
    const x = s + bulge(y, "a") * ka * (a - s) + bulge(y, "b") * kb * (b - s);
    d += `${y === 50 ? "M" : "L"}${n(x)} ${y}`;
  }
  return d;
}

/* ---------- What the two rules make of a drive ---------- */

function judge(spot: Spot, dist: number) {
  const missed = spot === "a" && dist > RADIUS;
  const off = dist > LIMIT;
  const drive: DriveId = missed ? "skipped" : off ? "left" : "planned";
  return { missed, off, drive };
}

function reason(missed: boolean, off: boolean) {
  const name = whole(STOPS[SKIPPED].name);
  const far = whole(`${LIMIT} m`);
  if (missed && off) return `${name} was missed, and on the way round it the bus went more than ${far} from the route.`;
  if (missed) return `${name} was missed: the bus passed outside its radius. A missed checkpoint raises an alert.`;
  if (off)
    return `All ${CHECKPOINTS} checkpoints were reached, but after ${whole(STOPS[3].name)} the bus went more than ${far} from the route.`;
  return `All ${CHECKPOINTS} checkpoints were reached in order, and the bus stayed on the route.`;
}

const settle = (spot: Spot, dist: number): Drawn => ({
  a: spot === "a" ? dist : 0,
  ka: spot === "a" ? 1 : 0,
  b: spot === "b" ? dist : 0,
  kb: spot === "b" ? 1 : 0,
  h: dist,
});

const mix = (from: number, to: number, t: number) => from + (to - from) * t;

const OPEN = DRIVES[0];

export default function RoutePlanDemo() {
  const reduced = useReducedMotion();
  const id = useId();
  /** What the controls say. */
  const [aim, setAim] = useState({ spot: OPEN.spot, dist: OPEN.dist });
  /** What is drawn: it follows `aim`, a moment behind when a drive is picked. */
  const [drawn, setDrawn] = useState<Drawn>(settle(OPEN.spot, OPEN.dist));
  const [busy, setBusy] = useState(false);
  const latest = useRef(drawn);
  const raf = useRef(0);

  const show = useCallback((next: Drawn) => {
    latest.current = next;
    setDrawn(next);
  }, []);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  /** A drive is picked: the path eases over to it, or is simply redrawn when less motion is asked for. */
  const choose = (pick: DriveId) => {
    const drive = DRIVES.find((item) => item.id === pick);
    if (!drive) return;
    cancelAnimationFrame(raf.current);
    setAim({ spot: drive.spot, dist: drive.dist });
    const to = settle(drive.spot, drive.dist);
    if (reduced || document.hidden || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setBusy(false);
      show(to);
      return;
    }
    const from = latest.current;
    // The spot that is let go keeps its distance and only loses its share: its detour sinks back into the path.
    if (drive.spot === "a") to.b = from.b;
    else to.a = from.a;
    let began = 0;
    setBusy(true);
    const frame = (now: number) => {
      if (!began) began = now;
      const t = Math.min(1, (now - began) / 360);
      const e = 1 - (1 - t) * (1 - t) * (1 - t);
      show({
        a: mix(from.a, to.a, e),
        ka: mix(from.ka, to.ka, e),
        b: mix(from.b, to.b, e),
        kb: mix(from.kb, to.kb, e),
        h: mix(from.h, to.h, e),
      });
      if (t < 1) raf.current = requestAnimationFrame(frame);
      else setBusy(false);
    };
    raf.current = requestAnimationFrame(frame);
  };

  /** The handle is dragged: the path follows at once. */
  const pull = (dist: number) => {
    cancelAnimationFrame(raf.current);
    setBusy(false);
    setAim({ spot: aim.spot, dist });
    show(settle(aim.spot, dist));
  };

  const { missed, off, drive } = judge(aim.spot, aim.dist);
  const d = useMemo(() => pathOf(drawn), [drawn]);
  const spot = SPOTS[aim.spot];
  const view = `${-LEFT} 0 ${WIDE} ${TALL}`;

  const sheetStyle = {
    "--d": n(drawn.h),
    "--sy": spot.y / 100,
    "--by": (spot.y + spot.half) / 100,
  } as CSSProperties;

  return (
    <div className={s.demo}>
      <div className={s.side}>
        <div className={s.head}>
          <h3>Morning school run</h3>
          <p>
            A saved route with {CHECKPOINTS} checkpoints. Bus <span className="num">{whole("HR 26 CT 4410")}</span>,
            driver {whole("S. Khan")}.
          </p>
        </div>

        <div className={s.pick} role="radiogroup" aria-labelledby={`${id}-pick`}>
          <p className={s.pickTitle} id={`${id}-pick`}>
            Which drive?
          </p>
          <div className={s.options}>
            {DRIVES.map((item) => (
              <label key={item.id} className={s.option} data-on={drive === item.id ? "" : undefined}>
                <input
                  className="visually-hidden"
                  type="radio"
                  name={`${id}-drive`}
                  value={item.id}
                  checked={drive === item.id}
                  onChange={() => choose(item.id)}
                />
                <span className={s.mark} aria-hidden="true" />
                <span className={s.optText}>
                  <span className={s.optName}>{item.label}</span>
                  <span className={s.optNote}>{item.note}</span>
                </span>
              </label>
            ))}
          </div>
        </div>

        <ul className={s.key}>
          <li>
            <span className={s.keyPlan} aria-hidden="true" />
            Planned route
          </li>
          <li>
            <span className={s.keyDriven} aria-hidden="true" />
            Route driven
          </li>
          <li>
            <span className={s.keyRing} aria-hidden="true" />
            <span>
              Checkpoint radius, <span className="num">{RADIUS} m</span>
            </span>
          </li>
          <li>
            <span className={s.keyLimit} aria-hidden="true" />
            <span>
              Off route beyond <span className="num">{LIMIT} m</span>
            </span>
          </li>
        </ul>
      </div>

      <div className={s.main}>
        <div className={s.sheet} style={sheetStyle} data-busy={busy ? "" : undefined}>
          <table className={s.table} role="table">
            <caption className="visually-hidden">The planned stops in order, and what the drive did at each</caption>
            <thead role="rowgroup">
              <tr className={s.headRow} role="row">
                <th className={s.headPlan} role="columnheader" scope="col">
                  Planned
                </th>
                <th className={s.headDrive} role="columnheader" scope="col">
                  Driven
                </th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {STOPS.map((stop, i) => (
                <tr key={stop.name} className={s.row} role="row">
                  <th className={s.plan} role="rowheader" scope="row">
                    <span className={s.name}>{stop.name}</span>
                    <span className={s.order}>
                      {stop.kind === "start" ? "Start" : stop.kind === "end" ? "Destination" : `Checkpoint ${i}`}
                    </span>
                  </th>
                  <td className={s.drive} role="cell">
                    {missed && i === SKIPPED ? (
                      <span className="tag" data-kind="warn">
                        <Icon name="alert" size={16} />
                        Missed
                      </span>
                    ) : (
                      <span className={s.done}>
                        <Icon name="check" size={16} />
                        <span>
                          {stop.kind === "start" ? "Left" : stop.kind === "end" ? "Arrived" : "Reached"}{" "}
                          <span className="num">{stop.time}</span>
                        </span>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* The drawing. It says nothing that the table and the result do not say in words. */}
          <div className={s.strip} aria-hidden="true">
            <span className={s.track} />
            <span className={s.trackFill} />
            <span className={s.limit} />
            <span className={`${s.scale} num`} data-at="zero">
              0
            </span>
            <span className={`${s.scale} num`} data-at="limit">
              {LIMIT} m
            </span>
            <span className={`${s.scale} num`} data-at="max">
              {MAX} m
            </span>
            <span className={s.planLine} />
            {STOPS.map((stop, i) =>
              stop.kind === "stop" ? (
                <span key={stop.name} className={s.ring} style={{ "--i": i } as CSSProperties} />
              ) : null
            )}
            <svg className={s.driven} viewBox={view} preserveAspectRatio="none" focusable="false">
              <path d={d} />
            </svg>
            <span className={s.beyond}>
              <svg className={s.driven} viewBox={view} preserveAspectRatio="none" focusable="false">
                <path d={d} />
              </svg>
            </span>
            {STOPS.map((stop, i) => (
              <span
                key={stop.name}
                className={s.stop}
                data-kind={stop.kind}
                data-missed={missed && i === SKIPPED ? "" : undefined}
                style={{ "--i": i } as CSSProperties}
              >
                {stop.kind === "stop" ? <span className="num">{i}</span> : null}
              </span>
            ))}
            <span className={s.guide} />
            <span className={s.apex} />
            {off && !busy ? (
              <span className={`tag ${s.offTag}`} data-kind="crit">
                <Icon name="alert" size={16} />
                Off route
              </span>
            ) : null}
          </div>

          {/* The handle: a real range input lies over the scale, and the knob drawn here follows it. */}
          <div className={s.pull}>
            <p className={s.pullLine}>
              <label htmlFor={`${id}-pull`}>Distance from the route</label>{" "}
              <span className={`${s.pullValue} num`} aria-hidden="true">
                {aim.dist} m
              </span>
            </p>
            <input
              id={`${id}-pull`}
              className={s.pullInput}
              type="range"
              min={0}
              max={MAX}
              step={STEP}
              value={aim.dist}
              aria-valuetext={`${aim.dist} metres, ${
                off ? "off route" : missed ? `outside the checkpoint's ${RADIUS} metre radius` : "on the route"
              }`}
              onChange={(e) => pull(Number(e.currentTarget.value))}
            />
            <span className={s.handle} aria-hidden="true" />
          </div>
        </div>

        <div className={s.verdict}>
          {/* The tags repeat, for the eye, what the sentence under them starts with. */}
          <div className={s.verdictTop}>
            <h3>Result</h3>
            <p className={s.tags} aria-hidden="true">
              {missed ? (
                <span className="tag" data-kind="warn">
                  <Icon name="alert" size={16} />
                  Partially completed
                </span>
              ) : (
                <span className={`tag ${s.fine}`}>
                  <Icon name="check" size={16} />
                  Completed
                </span>
              )}
              {off ? (
                <span className="tag" data-kind="crit">
                  <Icon name="alert" size={16} />1 stretch off route
                </span>
              ) : null}
            </p>
          </div>
          <p className={s.why} role="status" aria-live="polite">
            <span className="visually-hidden">
              {missed ? "Partially completed. " : "Completed. "}
              {off ? "1 stretch off route. " : ""}
            </span>
            {reason(missed, off)}
          </p>
        </div>
      </div>
    </div>
  );
}
