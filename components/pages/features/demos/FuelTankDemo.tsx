"use client";

import { useId, useReducer } from "react";
import Vehicle from "@/components/art/Vehicle";
import Button from "@/components/ui/Button";
import s from "./FuelTankDemo.module.css";

/**
 * One truck's fuel tank, cut open, beside the record the platform keeps of it.
 * The visitor drives a stretch, refuels, or takes fuel out while the truck is
 * parked. The level in the tank moves, and the record shows what the platform
 * would write down: a refuel, a fuel theft alert, or nothing at all.
 *
 * What is modelled, as read in the product source:
 *   - a level that falls slowly while the vehicle moves raises nothing;
 *   - a sudden rise while it stands is recorded as a refuel;
 *   - a sudden fall while it stands raises a fuel theft alert;
 *   - a low level raises a low fuel alert once, until the next refuel;
 *   - each event keeps the litres, the level before and after, the time and
 *     the place;
 *   - a level probe is read through a calibration table for its own tank.
 * No threshold is printed: the product's are settings, not fixed figures.
 *
 * Nothing runs by itself. The only motion is the level sliding to its new
 * height after a button is pressed.
 */

const PLATE = "HR 55 AB 1021";
/** The tank holds this many litres; a refuel stops a little short of it. */
const CAPACITY = 300;
const FILL_TO = 290;
/** At or under this many litres the low fuel alert is raised. */
const LOW = 45;
/** How many events the record shows. Older ones drop off the end. */
const ROWS = 5;

const PLACES = [
  { name: "Depot", at: "the depot" },
  { name: "Customer yard", at: "the customer yard" },
  { name: "Fuel station", at: "the fuel station" },
  { name: "Workshop", at: "the workshop" },
];

/** The stretches the truck drives, in turn: where to, how far, the fuel used and the minutes taken. */
const LEGS = [
  { to: 1, km: 54, litres: 16, min: 65 },
  { to: 2, km: 38, litres: 11, min: 48 },
  { to: 3, km: 71, litres: 21, min: 85 },
  { to: 0, km: 47, litres: 14, min: 57 },
];

/** Litres taken each time fuel is drained, in turn. */
const DRAINS = [32, 27, 35];

type Kind = "refuel" | "theft" | "low";
type Tone = "plain" | "ok" | "warn" | "crit";

interface Entry {
  id: number;
  kind: Kind;
  /** Minutes since midnight. */
  at: number;
  place: string;
  /** Litres added or lost; for a low fuel alert, the litres left. */
  litres: number;
  before: number;
  after: number;
}

interface State {
  level: number;
  at: number;
  where: number;
  leg: number;
  drains: number;
  /** A low fuel alert has been raised and no refuel has followed yet. */
  low: boolean;
  log: Entry[];
  seq: number;
  /** The last sudden change, drawn on the tank until the next action. */
  change: { kind: "refuel" | "theft"; from: number; to: number } | null;
  said: { tone: Tone; head: string; text: string };
  km: number;
  used: number;
  filled: number;
  lost: number;
}

type Act = "drive" | "refuel" | "drain" | "reset";

const FIRST: State = {
  level: 180,
  at: 6 * 60 + 10,
  where: 0,
  leg: 0,
  drains: 0,
  low: false,
  log: [{ id: 0, kind: "refuel", at: 5 * 60 + 55, place: "Depot", litres: 96, before: 84, after: 180 }],
  seq: 1,
  change: null,
  said: {
    tone: "plain",
    head: "Ready.",
    text: "The truck stands at the depot with 180 L in its tank. Press a button and see what is recorded.",
  },
  km: 0,
  used: 0,
  filled: 96,
  lost: 0,
};

const clock = (min: number) => {
  const m = ((min % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

const nextLeg = (st: State) => LEGS[st.leg % LEGS.length];
const nextDrain = (st: State) => DRAINS[st.drains % DRAINS.length];
const canDrive = (st: State) => st.level - nextLeg(st).litres >= 8;
const canRefuel = (st: State) => FILL_TO - st.level >= 15;
const canDrain = (st: State) => st.level - nextDrain(st) >= 10;

function withEntry(st: State, entry: Omit<Entry, "id">) {
  return { log: [{ ...entry, id: st.seq }, ...st.log].slice(0, ROWS), seq: st.seq + 1 };
}

function reduce(st: State, act: Act): State {
  if (act === "reset") return FIRST;
  const here = PLACES[st.where];

  if (act === "drive") {
    if (!canDrive(st)) {
      return { ...st, said: { tone: "plain", head: "Not enough fuel.", text: "The next stretch needs more than the tank holds now. Refuel first." } };
    }
    const leg = nextLeg(st);
    const to = PLACES[leg.to];
    const level = st.level - leg.litres;
    const at = st.at + leg.min;
    const lowNow = !st.low && level <= LOW;
    /* The alert is raised by the first reading at or under the mark: as the
       truck sets off if the tank is low already, otherwise part of the way along. */
    const already = st.level <= LOW;
    const lowLitres = already ? st.level : LOW;
    const lowAt = already ? st.at : st.at + Math.round(((st.level - LOW) / leg.litres) * leg.min);
    const drove = `The truck drove ${leg.km} km to ${to.at} and used ${leg.litres} L.`;
    return {
      ...st,
      ...(lowNow
        ? withEntry(st, { kind: "low", at: lowAt, place: already ? here.name : "On the road", litres: lowLitres, before: st.level, after: level })
        : null),
      level,
      at,
      where: leg.to,
      leg: st.leg + 1,
      low: st.low || lowNow,
      change: null,
      km: st.km + leg.km,
      used: st.used + leg.litres,
      said: lowNow
        ? {
            tone: "warn",
            head: "Low fuel alert.",
            text: `Raised ${already ? "as the truck set off" : "on the way"}, with ${lowLitres} L left. ${drove}`,
          }
        : { tone: "plain", head: "Nothing recorded.", text: `${drove} A slow fall while moving is normal use.` },
    };
  }

  if (act === "refuel") {
    if (!canRefuel(st)) {
      return { ...st, said: { tone: "plain", head: "The tank is full.", text: "Drive a stretch or take fuel out, then refuel." } };
    }
    const litres = FILL_TO - st.level;
    const at = st.at + 12;
    return {
      ...st,
      ...withEntry(st, { kind: "refuel", at, place: here.name, litres, before: st.level, after: FILL_TO }),
      level: FILL_TO,
      at,
      low: false,
      change: { kind: "refuel", from: st.level, to: FILL_TO },
      filled: st.filled + litres,
      said: {
        tone: "ok",
        head: "Refuel recorded.",
        text: `${litres} L went into the tank at ${here.at} at ${clock(at)}, while the truck stood still.`,
      },
    };
  }

  if (!canDrain(st)) {
    return { ...st, said: { tone: "plain", head: "Too little fuel.", text: "There is not enough in the tank to take out. Refuel first." } };
  }
  const litres = nextDrain(st);
  const level = st.level - litres;
  const at = st.at + 25;
  return {
    ...st,
    ...withEntry(st, { kind: "theft", at, place: here.name, litres, before: st.level, after: level }),
    level,
    at,
    drains: st.drains + 1,
    change: { kind: "theft", from: st.level, to: level },
    lost: st.lost + litres,
    said: {
      tone: "crit",
      head: "Fuel theft alert.",
      text: `${litres} L left the tank at ${here.at} at ${clock(at)}, while the truck stood still.`,
    },
  };
}

/* ---------- The tank ---------- */

/* The tank is a cylinder lying on its side, so a centimetre of fuel near the
   middle is more litres than a centimetre near the top or the bottom. That is
   what a calibration table is for. */

/** The share of the tank that is full when the fuel stands at `h` (0 to 1) of its height. */
const shareAt = (h: number) => {
  const t = 2 * Math.acos(1 - 2 * h);
  return (t - Math.sin(t)) / (2 * Math.PI);
};

/** The height (0 to 1) at which the tank holds this many litres: found by halving. */
function heightFor(litres: number) {
  const share = Math.min(1, Math.max(0, litres / CAPACITY));
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 28; i++) {
    const mid = (lo + hi) / 2;
    if (shareAt(mid) < share) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/* The drawing, in its own units (400 by 200). */
const VIEW_W = 400;
const VIEW_H = 200;
const IN_X = 24;
const IN_W = 352;
const IN_TOP = 44;
const IN_H = 132;
const ROD_X = 262;

const yOf = (litres: number) => IN_TOP + (1 - heightFor(litres)) * IN_H;
const pctX = (x: number) => `${((x / VIEW_W) * 100).toFixed(2)}%`;
const pctY = (y: number) => `${((y / VIEW_H) * 100).toFixed(2)}%`;

/** What the probe itself reports: a number that rises with the height of the fuel on it. */
const probeReading = (litres: number) =>
  String(Math.round(heightFor(litres) * 4000)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/** The calibration table, drawn as marks on the probe: every 50 L, named every 100 L. */
const MARKS = [50, 100, 150, 200, 250].map((litres) => ({ litres, y: yOf(litres), named: litres % 100 === 0 }));

const KIND: Record<Kind, { name: string; tag: "ok" | "crit" | "warn" }> = {
  refuel: { name: "Refuel", tag: "ok" },
  theft: { name: "Fuel theft", tag: "crit" },
  low: { name: "Low fuel", tag: "warn" },
};

const MINUS = "\u2212";
const ARROW = "\u2192";

function litresOf(e: Entry) {
  if (e.kind === "low") return `${e.litres} L left`;
  return `${e.kind === "refuel" ? "+" : MINUS}${e.litres} L`;
}

export default function FuelTankDemo() {
  const [st, act] = useReducer(reduce, FIRST);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const top = yOf(st.level);
  const change = st.change;
  const bandTop = change ? Math.min(yOf(change.from), yOf(change.to)) : 0;
  const bandH = change ? Math.abs(yOf(change.from) - yOf(change.to)) : 0;
  const blanks = Math.max(0, ROWS - st.log.length);

  return (
    <div className={s.demo}>
      <div className={s.head}>
        <div className={s.who}>
          <Vehicle kind="truck" className={s.art} />
          <h3 className={s.title}>
            Truck <span className={`${s.plate} num`}>{PLATE}</span>
          </h3>
        </div>
        <p className={`${s.level} num`}>
          <strong>{st.level}</strong> L <span className={s.of}>of {CAPACITY} L</span>
        </p>
      </div>

      {/* Real buttons. One that cannot be used yet stays in the tab order and says why when pressed. */}
      <div className={s.acts} role="group" aria-label="What the truck does next">
        <Button variant="secondary" size="sm" className={s.act} aria-disabled={!canDrive(st) || undefined} onClick={() => act("drive")}>
          Drive a stretch
        </Button>
        <Button variant="secondary" size="sm" className={s.act} aria-disabled={!canRefuel(st) || undefined} onClick={() => act("refuel")}>
          Refuel
        </Button>
        <Button variant="secondary" size="sm" className={s.act} aria-disabled={!canDrain(st) || undefined} onClick={() => act("drain")}>
          Take fuel out
        </Button>
      </div>

      <p className={`${s.status} num`} data-kind={st.said.tone} role="status" aria-live="polite">
        <strong>{st.said.head}</strong> {st.said.text}
      </p>

      <div className={s.gauge}>
        {/* The tank in section. A drawing: the level and the probe's reading are printed under it. */}
        <div className={s.tank} aria-hidden="true">
          <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} focusable="false">
            <defs>
              <clipPath id={`${uid}-in`}>
                <rect x={IN_X} y={IN_TOP} width={IN_W} height={IN_H} rx="24" />
              </clipPath>
              <pattern id={`${uid}-gone`} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
                <rect className={s.hatch} width="3" height="9" />
              </pattern>
            </defs>

            {/* The brackets it hangs on, the filler neck and its cap. */}
            <path className={s.fittings} d="M84 178h22v12H84zM294 178h22v12H294zM60 28h26v14H60z" />
            <rect className={s.fillerCap} x="54" y="19" width="38" height="9" rx="2" />

            <rect className={s.shell} x="20" y="40" width="360" height="140" rx="28" />

            <g clipPath={`url(#${uid}-in)`}>
              <g className={s.fuel} style={{ transform: `translateY(${(top - IN_TOP).toFixed(2)}px)` }}>
                <rect x={IN_X} y={IN_TOP} width={IN_W} height={IN_H + 4} />
                <path className={s.surface} d={`M${IN_X} ${IN_TOP}h${IN_W}`} />
              </g>
              {change?.kind === "refuel" ? <rect className={s.added} x={IN_X} y={bandTop} width={IN_W} height={bandH} /> : null}
              {change?.kind === "theft" ? (
                <>
                  <rect x={IN_X} y={bandTop} width={IN_W} height={bandH} fill={`url(#${uid}-gone)`} />
                  <path className={s.was} d={`M${IN_X} ${bandTop}h${IN_W}`} />
                </>
              ) : null}
            </g>

            {/* The level probe: its head on top of the tank, its rod down to just above the floor. */}
            <path className={s.cable} d={`M${ROD_X} 14V0`} />
            <rect className={s.probeHead} x={ROD_X - 10} y="14" width="20" height="19" rx="2" />
            <rect className={s.probeHead} x={ROD_X - 14} y="33" width="28" height="7" />
            <rect className={s.rod} x={ROD_X - 2.5} y="40" width="5" height="130" />
            {MARKS.map((m) => (
              <path key={m.litres} className={s.tick} d={`M${ROD_X + 2.5} ${m.y.toFixed(2)}h${m.named ? 13 : 8}`} />
            ))}

            <rect className={s.outline} x="20" y="40" width="360" height="140" rx="28" />
          </svg>

          {/* Words on the drawing are set in page pixels, so they stay readable on a phone. */}
          <span className={s.part} style={{ left: pctX(98), top: pctY(23) }}>
            Filler cap
          </span>
          <span className={s.part} style={{ left: pctX(ROD_X + 16), top: pctY(23) }}>
            Level probe
          </span>
          {MARKS.filter((m) => m.named).map((m) => (
            <span key={m.litres} className={`${s.markName} num`} style={{ left: pctX(ROD_X + 19), top: pctY(m.y) }}>
              {m.litres} L
            </span>
          ))}
          {change ? (
            <span className={`${s.delta} num`} data-kind={change.kind} style={{ left: pctX(132), top: pctY(bandTop + bandH / 2) }}>
              {change.kind === "refuel" ? "+" : MINUS}
              {Math.abs(change.to - change.from)} L
            </span>
          ) : null}
        </div>

        <dl className={`${s.facts} num`}>
          <div>
            <dt>Probe reading</dt>
            <dd>
              {probeReading(st.level)}, read as {st.level} L
            </dd>
          </div>
        </dl>

        <p className={s.caption}>
          Litres come from this tank&rsquo;s calibration table, drawn here as the marks on the probe.
        </p>
      </div>

      <div className={s.logHead}>
        <h3 className={s.title} id={`${uid}-log`}>
          Recorded events
        </h3>
        <Button variant="quiet" size="sm" onClick={() => act("reset")}>
          Start again
        </Button>
      </div>

      <div className={s.log}>
        <div className={s.cols} aria-hidden="true">
          <span>Time</span>
          <span>Event</span>
          <span>Litres</span>
          <span>Tank level</span>
          <span>Place</span>
        </div>
        <ol className={`${s.rows} num`} aria-labelledby={`${uid}-log`}>
          {st.log.map((e) => (
            <li key={e.id} className={s.row} data-kind={e.kind}>
              <span className={s.time}>{clock(e.at)}</span>{" "}
              <span className={s.kind}>
                <span className="tag" data-kind={KIND[e.kind].tag}>
                  {KIND[e.kind].name}
                </span>
              </span>{" "}
              <span className={s.litres}>{litresOf(e)}</span>{" "}
              <span className={s.range}>
                <span className="visually-hidden">Tank level </span>
                {e.before} {ARROW} {e.after} L
              </span>{" "}
              <span className={s.place}>{e.place}</span>
            </li>
          ))}
          {Array.from({ length: blanks }, (_, i) => (
            <li key={`blank-${i}`} className={s.row} data-blank="" aria-hidden="true" />
          ))}
        </ol>
      </div>

      <dl className={`${s.totals} num`}>
        <div>
          <dt>Driven</dt>
          <dd>{st.km} km</dd>
        </div>
        <div>
          <dt>Used driving</dt>
          <dd>{st.used} L</dd>
        </div>
        <div>
          <dt>Refuelled</dt>
          <dd>{st.filled} L</dd>
        </div>
        <div>
          <dt>Lost while parked</dt>
          <dd>{st.lost} L</dd>
        </div>
      </dl>
    </div>
  );
}
