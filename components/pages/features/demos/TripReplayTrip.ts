/**
 * The trip the replay demo plays: one truck, one morning run, made up for the
 * demo (the page frame labels it as demo data).
 *
 * The speeds are built once, from a few keyframes plus a little seeded
 * unevenness, with plain arithmetic only. The server and the browser therefore
 * arrive at exactly the same numbers and print the same drawing.
 */

/** One reading every ten seconds. */
export const STEP_S = 10;
/** Seventy minutes of readings: the last one is number 420. */
export const STEPS = 420;
/** The speed chart's top, in km/h. */
export const TOP = 100;
/** The overspeed alert set for this truck in the demo. */
export const LIMIT = 80;

/** 09:12, in minutes after midnight: the ignition goes on. */
const START_MIN = 9 * 60 + 12;
const PER_MIN = 60 / STEP_S;

export const PLATE = "HR 55 AB 1021";
export const DRIVER = "R. Yadav";
export const START_PLACE = "Depot";
export const END_PLACE = "Customer yard";

/** Minute of the trip, km/h. Straight lines between them. */
const KEYS: readonly (readonly [number, number])[] = [
  [0, 0], [0.4, 0], [1.2, 14], [2, 24], [4.2, 30], [5, 18], [5.6, 16], [6.6, 40], [9.5, 46], [11, 44],
  [11.6, 26], [12.4, 52], [13.6, 68], [16, 73], [17.2, 78], [18.2, 85], [19.2, 88], [20, 84], [20.6, 70], [21.2, 38],
  [21.7, 12], [22, 0], [25, 0], [25.5, 20], [26.5, 56], [28, 72], [31, 76], [33, 70], [33.6, 30], [34, 0],
  [45, 0], [45.6, 24], [46.8, 62], [48.5, 72], [50, 66], [50.8, 40], [51.6, 28], [52.6, 34], [53.5, 12], [54, 0],
  [60, 0], [60.5, 16], [61.5, 34], [64, 38], [65.5, 30], [66.2, 18], [67, 24], [68.6, 22], [69.4, 10], [70, 0],
];

function build(): number[] {
  const out: number[] = [];
  let seed = 7;
  const next = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  let k = 0;
  let drift = 0;
  for (let i = 0; i <= STEPS; i++) {
    const m = i / PER_MIN;
    while (k < KEYS.length - 2 && KEYS[k + 1][0] <= m) k++;
    const [m0, v0] = KEYS[k];
    const [m1, v1] = KEYS[k + 1];
    let v = v0 + ((v1 - v0) * (m - m0)) / (m1 - m0);
    // A road is never driven at one steady speed. Slow stretches stay smooth.
    drift = drift * 0.6 + (next() - 0.5) * 2.4;
    if (v > 18) v += drift * Math.min(1, (v - 18) / 20);
    out.push(Math.max(0, v));
  }
  return out;
}

/** Speed in km/h at each reading. */
export const SPEED: readonly number[] = build();

/** Speed between two readings, for a playhead that moves smoothly. */
export function speedAt(pos: number) {
  const i = Math.min(STEPS - 1, Math.max(0, Math.floor(pos)));
  return SPEED[i] + (SPEED[i + 1] - SPEED[i]) * (pos - i);
}

/** Clock time of a reading, as hh:mm. */
export function clock(step: number) {
  const mins = START_MIN + Math.floor(step / PER_MIN);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h < 10 ? "0" : ""}${h}:${m < 10 ? "0" : ""}${m}`;
}

/* ---------- Where the truck stood, engine running ---------- */

export interface Stop {
  id: string;
  name: string;
  /** For narrow screens, where three names must fit along one line. */
  short: string;
  /** First and last reading at standstill. */
  from: number;
  to: number;
  mins: number;
}

const stop = (id: string, name: string, short: string, fromMin: number, mins: number): Stop => ({
  id,
  name,
  short,
  from: fromMin * PER_MIN,
  to: (fromMin + mins) * PER_MIN,
  mins,
});

export const STOPS: readonly Stop[] = [
  stop("toll", "Toll plaza", "Toll", 22, 3),
  stop("dhaba", "Highway dhaba", "Dhaba", 34, 11),
  stop("crossing", "Level crossing", "Crossing", 54, 6),
];

export const stopAt = (step: number) => STOPS.find((st) => step >= st.from && step <= st.to);

/* ---------- The roads it took, in order ---------- */

/** `from`: the reading at which the truck joins the road. `at`: where the name is printed. */
export const ROADS: readonly { name: string; from: number; at: number }[] = [
  { name: "Market road", from: 0, at: 34 },
  { name: "Ring road", from: 68, at: 82 },
  { name: "Highway", from: 96, at: 168 },
  { name: "Industrial road", from: 305, at: 390 },
];

/** The last reading before the truck pulls away from the depot. */
const DEPART = SPEED.findIndex((v) => v > 0) - 1;

export function placeAt(step: number) {
  if (step <= DEPART) return START_PLACE;
  if (step >= STEPS) return END_PLACE;
  const st = stopAt(step);
  if (st) return st.name;
  let road = ROADS[0].name;
  for (const r of ROADS) if (step >= r.from) road = r.name;
  return road;
}

export type Status = "start" | "end" | "idle" | "moving";

export function statusAt(step: number): Status {
  if (step <= DEPART) return "start";
  if (step >= STEPS) return "end";
  return stopAt(step) ? "idle" : "moving";
}

/* ---------- The overspeed alert ---------- */

export const kmhAt = (step: number) => Math.round(SPEED[step]);
export const overAt = (step: number) => kmhAt(step) > LIMIT;

/** First and last reading above the limit. */
export const OVER_FROM = SPEED.findIndex((_, i) => overAt(i));
export const OVER_TO = (() => {
  let last = STEPS;
  while (last > OVER_FROM && !overAt(last)) last--;
  return last;
})();

/* ---------- The drawing: x is the reading, y runs from TOP (0) down to 0 km/h (TOP) ---------- */

const n = (value: number, places = 1) => String(Number(value.toFixed(places)));
const y = (v: number) => n(TOP - v);

/** The speed trace. Readings in the middle of a standstill add nothing and are left out. */
export const TRACE_D = SPEED.map((v, i) => {
  if (i === 0) return `M0 ${y(v)}`;
  if (i < STEPS && v === 0 && SPEED[i - 1] === 0 && SPEED[i + 1] === 0) return "";
  return `L${i} ${y(v)}`;
}).join("");

/** The same line closed along the baseline, to fill under it. */
export const AREA_D = `${TRACE_D}Z`;

/** The part of the trace above the limit, cut exactly where it crosses. */
export const OVER_D = (() => {
  const cross = (a: number, b: number) => a + Math.min(1, Math.max(0, (LIMIT - SPEED[a]) / (SPEED[b] - SPEED[a])));
  let d = `M${n(cross(OVER_FROM - 1, OVER_FROM), 2)} ${y(LIMIT)}`;
  for (let i = OVER_FROM; i <= OVER_TO; i++) d += `L${i} ${y(SPEED[i])}`;
  return `${d}L${n(cross(OVER_TO, OVER_TO + 1), 2)} ${y(LIMIT)}`;
})();

/* ---------- What the platform keeps for a finished trip ---------- */

export const SUMMARY = (() => {
  let km = 0;
  let idle = 0;
  let moving = 0;
  let sum = 0;
  let top = 0;
  for (let i = 0; i <= STEPS; i++) {
    const v = SPEED[i];
    if (v > top) top = v;
    if (v > 0) {
      moving++;
      sum += v;
    }
    if (i === 0) continue;
    km += ((SPEED[i - 1] + v) / 2) * (STEP_S / 3600);
    if (v === 0 && SPEED[i - 1] === 0) idle += STEP_S;
  }
  return {
    km: km.toFixed(1),
    top: Math.round(top),
    /** The average of the readings taken while moving, as the product works it out. */
    average: Math.round(sum / moving),
    idleMin: Math.round(idle / 60),
  };
})();
