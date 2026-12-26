"use client";

import { memo, useCallback, useEffect, useId, useRef, useState } from "react";
import Vehicle from "@/components/art/Vehicle";
import Button from "@/components/ui/Button";
import type { VehicleKind } from "@/data/site";
import { useInView, useReducedMotion } from "@/lib/useInView";
import s from "./LiveTrackingDemo.module.css";

/**
 * A small live map: a schematic town with five vehicles on its roads and the
 * vehicle list beside it. Everything is made up for the demo (and labelled so
 * by the page frame); the readings are the ones the product shows for a
 * vehicle: status, speed, ignition, last update, driver and where it is.
 *
 * The town is one static SVG. Only the five markers move, by transform, in a
 * frame loop that runs while the demo is on screen and the tab is visible.
 * The list is told about a change at most four times a second.
 */

/* ---------- The town, in drawing units (1200 x 800) ---------- */

const W = 1200;
const H = 800;

type Status = "moving" | "idle" | "stopped" | "offline";
type Point = readonly [number, number];

interface Leg {
  /** The corner this leg ends at. */
  to: Point;
  road: string;
  kmh: number;
  /** Corner radius at the end of the leg. Left out: a street corner. */
  r?: number;
  /** The vehicle halts at the end of this leg. */
  stop?: { place: string; secs: number; status: "idle" | "stopped" };
}

interface Fleet {
  id: string;
  kind: VehicleKind;
  kindName: string;
  plate: string;
  driver: string;
  /** A closed loop along road centre lines: the last leg ends where the first begins. */
  from: Point;
  legs: Leg[];
  /** Where it is when the page opens: at one of its stops, or part-way round the loop. */
  start: { stop: number } | { part: number };
}

const RING = "Ring road";
const STATION = "Station road";
const MARKET = "Market street";

const FLEET: Fleet[] = [
  {
    id: "t1",
    kind: "truck",
    kindName: "Truck",
    plate: "HR 55 AB 1021",
    driver: "R. Yadav",
    from: [350, 250],
    legs: [
      { to: [410, 250], road: "Depot gate", kmh: 14 },
      { to: [410, 130], road: "Depot lane", kmh: 26 },
      { to: [970, 130], road: RING, kmh: 46, r: 100 },
      { to: [970, 330], road: RING, kmh: 46 },
      { to: [925, 330], road: "Customer yard", kmh: 14, r: 0, stop: { place: "Customer yard", secs: 7, status: "stopped" } },
      { to: [970, 330], road: "Customer yard", kmh: 14 },
      { to: [970, 400], road: RING, kmh: 40 },
      { to: [410, 400], road: STATION, kmh: 38 },
      { to: [410, 250], road: "Depot lane", kmh: 26 },
      { to: [350, 250], road: "Depot gate", kmh: 14, r: 0, stop: { place: "Depot", secs: 6, status: "idle" } },
    ],
    start: { part: 0.896 },
  },
  {
    id: "b1",
    kind: "bus",
    kindName: "Bus",
    plate: "HR 26 CT 4410",
    driver: "S. Khan",
    from: [530, 400],
    legs: [
      { to: [600, 400], road: STATION, kmh: 30 },
      { to: [600, 215], road: MARKET, kmh: 30, r: 0, stop: { place: "School", secs: 5, status: "idle" } },
      { to: [600, 130], road: MARKET, kmh: 30 },
      { to: [230, 130], road: RING, kmh: 42, r: 100 },
      { to: [230, 400], road: RING, kmh: 42 },
      { to: [530, 400], road: STATION, kmh: 34, r: 0, stop: { place: "Bus stand", secs: 6, status: "idle" } },
    ],
    start: { stop: 1 },
  },
  {
    id: "r1",
    kind: "reefer",
    kindName: "Reefer truck",
    plate: "DL 1L AC 7782",
    driver: "M. Singh",
    from: [905, 540],
    legs: [
      { to: [600, 540], road: "Mill road", kmh: 28 },
      { to: [600, 470], road: MARKET, kmh: 24, r: 0, stop: { place: "Market", secs: 6, status: "idle" } },
      { to: [600, 400], road: MARKET, kmh: 24 },
      { to: [970, 400], road: STATION, kmh: 38 },
      { to: [970, 540], road: RING, kmh: 40 },
      { to: [905, 540], road: "Mill road", kmh: 24, r: 0, stop: { place: "Cold store", secs: 7, status: "stopped" } },
    ],
    start: { part: 0.41 },
  },
  {
    id: "v2",
    kind: "van",
    kindName: "Van",
    plate: "UP 14 GT 3307",
    driver: "P. Nair",
    from: [700, 670],
    legs: [
      { to: [440, 670], road: RING, kmh: 40 },
      { to: [440, 530], road: "Canal road", kmh: 26, r: 0, stop: { place: "Canal road", secs: 5, status: "stopped" } },
      { to: [440, 400], road: "Canal road", kmh: 26 },
      { to: [230, 400], road: STATION, kmh: 32 },
      { to: [230, 670], road: RING, kmh: 42, r: 100 },
      { to: [700, 670], road: RING, kmh: 42, r: 0, stop: { place: "Fuel station", secs: 6, status: "stopped" } },
    ],
    start: { stop: 0 },
  },
];

/** The fifth vehicle has not reported since yesterday. It stays where it last was. */
const QUIET = {
  id: "t2",
  kind: "truck" as VehicleKind,
  kindName: "Truck",
  plate: "RJ 14 GK 9034",
  driver: "I. Sheikh",
  at: [318, 588] as Point,
  where: "Workshop (last known)",
  seen: "Yesterday, 18:40",
};

/** Named places: `x, y` is the place itself, `lx, ly` where its name is printed. */
const PLACES: { name: string; x: number; y: number; lx: number; ly: number; phone: boolean }[] = [
  { name: "Depot", x: 340, y: 250, lx: 340, ly: 171, phone: true },
  { name: "Bus stand", x: 530, y: 372, lx: 530, ly: 326, phone: true },
  { name: "School", x: 663, y: 186, lx: 676, ly: 232, phone: false },
  { name: "Customer yard", x: 905, y: 330, lx: 868, ly: 282, phone: true },
  { name: "Market", x: 522, y: 470, lx: 522, ly: 528, phone: true },
  { name: "Cold store", x: 898, y: 584, lx: 886, ly: 630, phone: true },
  { name: "Fuel station", x: 700, y: 632, lx: 700, ly: 594, phone: false },
  { name: "Workshop", x: 316, y: 587, lx: 330, ly: 540, phone: false },
];

const ROAD_NAMES: { name: string; x: number; y: number }[] = [
  { name: RING, x: 480, y: 104 },
  { name: STATION, x: 1082, y: 376 },
  { name: MARKET, x: 664, y: 742 },
];

/** The geofence drawn around the depot: a hexagon, one of the shapes the product offers. */
const FENCE: Point[] = [
  [404, 250],
  [372, 305.4],
  [308, 305.4],
  [276, 250],
  [308, 194.6],
  [372, 194.6],
];

/* Building footprints, as x y w h. Texture only: none of them is named. */
const BLOCKS = [
  // inside the ring
  430, 150, 70, 60, 508, 150, 76, 60, 430, 220, 50, 54, 488, 220, 96, 54, 430, 284, 154, 44, 262, 326, 128, 58, 708, 150, 60, 44,
  708, 202, 60, 44, 872, 150, 44, 40, 614, 276, 70, 50, 692, 276, 72, 50, 614, 334, 150, 50, 614, 416, 80, 48, 702, 416, 84, 48,
  614, 472, 172, 54, 858, 416, 92, 50, 858, 474, 92, 52, 614, 556, 90, 44, 712, 556, 84, 44, 614, 608, 46, 44, 262, 416, 76, 56,
  346, 416, 80, 56, 262, 482, 164, 58, 374, 556, 52, 60, 454, 524, 60, 56, 522, 524, 64, 56, 454, 590, 132, 62,
  // outside it
  1010, 150, 150, 100, 1010, 270, 90, 90, 1010, 430, 170, 80, 1040, 540, 120, 110, 20, 150, 60, 90, 20, 440, 60, 120, 135, 170, 70, 60,
  135, 440, 70, 80, 260, 30, 120, 60, 430, 24, 140, 66, 640, 30, 100, 60, 300, 700, 160, 70, 480, 706, 90, 60, 640, 700, 120, 70,
  900, 704, 160, 70,
  // north and south of the drawing: seen only where the map is taller than the town
  20, -150, 60, 90, 150, -80, 110, 60, 290, -90, 90, 70, 430, -76, 120, 56, 640, -84, 140, 64, 900, -90, 130, 70, 1060, -70, 100, 56,
  180, -190, 140, 70, 360, -180, 100, 60, 480, -196, 90, 76, 640, -186, 110, 66, 920, -200, 160, 80, 240, -290, 120, 60,
  640, -280, 140, 60, 950, -300, 100, 70, 20, 860, 60, 110, 150, 830, 110, 64, 300, 826, 130, 60, 470, 836, 100, 66, 640, 826, 130, 60,
  900, 836, 130, 70, 1060, 826, 110, 60, 200, 940, 150, 70, 380, 930, 90, 80, 480, 946, 90, 60, 640, 936, 110, 70, 880, 950, 150, 70,
  260, 1040, 130, 60, 640, 1036, 120, 60, 930, 1040, 120, 60,
];

/* ---------- Paths: a route turned into points a vehicle can follow ---------- */

/** Drawing units a second for each km/h shown. The demo runs faster than a real town would. */
const UPS = 1.15;
const ACCEL = 26;
const BRAKE = 34;
/** Vehicles keep left: each path sits this far to the left of the road's centre line. */
const LANE = 6;

interface Path {
  x: number[];
  y: number[];
  /** Distance from the first point; one entry more than there are points: the loop's length. */
  d: number[];
  /** Cruising speed on the stretch that starts at each point. */
  seg: number[];
  /** Highest speed at each point from which the next corner or stop can still be met. */
  lim: number[];
  /** Which leg the stretch that starts at each point belongs to. */
  leg: number[];
  len: number;
  stops: { at: number; d: number; place: string; secs: number; status: "idle" | "stopped" }[];
}

function buildPath(from: Point, legs: Leg[]): Path {
  const n = legs.length;
  const corners: Point[] = [from, ...legs.map((l) => l.to)];
  type Halt = NonNullable<Leg["stop"]> | null;

  // 1. The road centre line: straight runs joined by arcs.
  const cx: number[] = [];
  const cy: number[] = [];
  const cLeg: number[] = [];
  const cSeg: number[] = [];
  const cHalt: Halt[] = [];
  const add = (px: number, py: number, leg: number, speed: number, halt: Halt) => {
    cx.push(px);
    cy.push(py);
    cLeg.push(leg);
    cSeg.push(speed);
    cHalt.push(halt);
  };

  for (let i = 0; i < n; i++) {
    const after = (i + 1) % n;
    const a = corners[i];
    const b = corners[i + 1];
    const c = corners[after + 1];
    const inLen = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const outLen = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const ux = (b[0] - a[0]) / inLen;
    const uy = (b[1] - a[1]) / inLen;
    const vx = (c[0] - b[0]) / outLen;
    const vy = (c[1] - b[1]) / outLen;
    const cross = ux * vy - uy * vx;
    const dot = ux * vx + uy * vy;
    const stop = legs[i].stop ?? null;
    const r = stop ? 0 : (legs[i].r ?? 16);
    const onward = legs[after].kmh * UPS;

    if (r === 0 || Math.abs(cross) < 0.01) {
      // A halt, a turn back or a straight run through: the corner itself.
      add(b[0], b[1], after, onward, stop);
      // Turning back: a second point at the same place carries the way out.
      if (dot < -0.9) add(b[0], b[1], after, onward, null);
      continue;
    }

    // A rounded corner: a true arc from the point where the vehicle leaves the first road.
    const turn = Math.acos(Math.max(-1, Math.min(1, dot)));
    const back = Math.min(r * Math.tan(turn / 2), inLen / 2, outLen / 2);
    const radius = back / Math.tan(turn / 2);
    const side = cross > 0 ? 1 : -1;
    const ox = b[0] - ux * back - uy * side * radius;
    const oy = b[1] - uy * back + ux * side * radius;
    const a0 = Math.atan2(b[1] - uy * back - oy, b[0] - ux * back - ox);
    const steps = Math.max(4, Math.ceil((radius * turn) / Math.max(2, radius * 0.1)));
    const slow = Math.min(legs[i].kmh * UPS, onward, (radius >= 60 ? 34 : 15) * UPS);
    for (let k = 0; k <= steps; k++) {
      const ang = a0 + side * turn * (k / steps);
      add(ox + Math.cos(ang) * radius, oy + Math.sin(ang) * radius, k < steps ? i : after, k < steps ? slow : onward, null);
    }
  }

  // 2. The lane: every point moved to the left of its direction of travel.
  //    Where the vehicle turns back, the way in and the way out end up on
  //    opposite sides of the road and are joined by a half circle.
  const cm = cx.length;
  const x: number[] = [];
  const y: number[] = [];
  const leg: number[] = [];
  const seg: number[] = [];
  const halt: Halt[] = [];
  const left = (k: number): [number, number, number, number] => {
    const p = (k - 1 + cm) % cm;
    const q = (k + 1) % cm;
    let ix = cx[k] - cx[p];
    let iy = cy[k] - cy[p];
    let ox = cx[q] - cx[k];
    let oy = cy[q] - cy[k];
    const il = Math.hypot(ix, iy);
    const ol = Math.hypot(ox, oy);
    if (il >= 0.01) {
      ix /= il;
      iy /= il;
    }
    if (ol >= 0.01) {
      ox /= ol;
      oy /= ol;
    }
    if (il < 0.01) {
      ix = ox;
      iy = oy;
    }
    if (ol < 0.01) {
      ox = ix;
      oy = iy;
    }
    let tx = ix + ox;
    let ty = iy + oy;
    const tl = Math.hypot(tx, ty);
    if (tl < 0.2) {
      tx = ix;
      ty = iy;
    } else {
      tx /= tl;
      ty /= tl;
    }
    return [cx[k] + ty * LANE, cy[k] - tx * LANE, tx, ty];
  };
  const around = 12 * UPS;
  for (let k = 0; k < cm; k++) {
    const q = (k + 1) % cm;
    const [px, py, tx, ty] = left(k);
    const turnsBack = Math.hypot(cx[q] - cx[k], cy[q] - cy[k]) < 0.01;
    x.push(px);
    y.push(py);
    leg.push(cLeg[k]);
    seg.push(turnsBack ? around : cSeg[k]);
    halt.push(cHalt[k]);
    if (!turnsBack) continue;
    const a0 = Math.atan2(py - cy[k], px - cx[k]);
    const way = (px - cx[k]) * ty - (py - cy[k]) * tx > 0 ? 1 : -1;
    for (let j = 1; j < 6; j++) {
      const ang = a0 + way * Math.PI * (j / 6);
      x.push(cx[k] + Math.cos(ang) * LANE);
      y.push(cy[k] + Math.sin(ang) * LANE);
      leg.push(cLeg[q]);
      seg.push(around);
      halt.push(null);
    }
  }

  // 3. Distances, and the speed a vehicle may have at each point: the slower
  //    of the stretches on either side, nothing at a halt. The loop is then
  //    walked backwards, twice, so every limit can be met by braking in time.
  const m = x.length;
  const d: number[] = new Array(m + 1);
  d[0] = 0;
  for (let k = 0; k < m; k++) {
    const q = (k + 1) % m;
    d[k + 1] = d[k] + Math.hypot(x[q] - x[k], y[q] - y[k]);
  }
  const lim: number[] = new Array(m);
  for (let k = 0; k < m; k++) lim[k] = halt[k] ? 0 : Math.min(seg[(k - 1 + m) % m], seg[k]);
  for (let pass = 0; pass < 2; pass++) {
    for (let k = m - 1; k >= 0; k--) {
      const q = (k + 1) % m;
      const reach = Math.sqrt(lim[q] * lim[q] + 2 * BRAKE * (d[k + 1] - d[k]));
      if (reach < lim[k]) lim[k] = reach;
    }
  }

  const stops: Path["stops"] = [];
  halt.forEach((h, k) => {
    if (h) stops.push({ at: k, d: d[k], place: h.place, secs: h.secs, status: h.status });
  });
  return { x, y, d, seg, lim, leg, len: d[m], stops };
}

/** The speed to aim for at distance `s`, on the stretch that starts at point `k`. */
function aim(path: Path, k: number, s: number) {
  const q = (k + 1) % path.x.length;
  const left = Math.max(0, path.d[k + 1] - s);
  return Math.min(path.seg[k], Math.sqrt(path.lim[q] * path.lim[q] + 2 * BRAKE * left));
}

const PATHS = FLEET.map((v) => buildPath(v.from, v.legs));

/* ---------- The simulation ---------- */

interface Sim {
  /** Distance round the loop, and the path point just behind it. */
  s: number;
  k: number;
  v: number;
  /** Seconds left at a stop. */
  wait: number;
  /** Index of the stop being held, or the next one ahead. */
  next: number;
  status: Status;
  x: number;
  y: number;
  /** Heading in degrees, 0 = east, clockwise. */
  a: number;
  inFence: boolean;
}

function locate(sim: Sim, path: Path) {
  const m = path.x.length;
  const k = sim.k;
  const q = (k + 1) % m;
  const span = path.d[k + 1] - path.d[k];
  const t = span > 0 ? Math.min(1, Math.max(0, (sim.s - path.d[k]) / span)) : 0;
  sim.x = path.x[k] + (path.x[q] - path.x[k]) * t;
  sim.y = path.y[k] + (path.y[q] - path.y[k]) * t;
  if (span > 0.01) sim.a = (Math.atan2(path.y[q] - path.y[k], path.x[q] - path.x[k]) * 180) / Math.PI;
}

function startSim(v: Fleet, path: Path): Sim {
  const sim: Sim = { s: 0, k: 0, v: 0, wait: 0, next: 0, status: "moving", x: 0, y: 0, a: 0, inFence: false };
  if ("stop" in v.start) {
    const st = path.stops[v.start.stop];
    sim.s = st.d;
    sim.k = st.at;
    sim.next = v.start.stop;
    sim.wait = st.secs * 0.7;
    sim.status = st.status;
  } else {
    sim.s = path.len * v.start.part;
    while (sim.k < path.x.length - 1 && path.d[sim.k + 1] <= sim.s) sim.k++;
    sim.next = path.stops.findIndex((st) => st.d > sim.s);
    if (sim.next < 0) sim.next = 0;
    sim.v = aim(path, sim.k, sim.s);
  }
  locate(sim, path);
  // A vehicle waiting at a stop faces the way it arrived.
  if (sim.wait > 0) {
    const p = (sim.k - 1 + path.x.length) % path.x.length;
    sim.a = (Math.atan2(path.y[sim.k] - path.y[p], path.x[sim.k] - path.x[p]) * 180) / Math.PI;
  }
  sim.inFence = inFence(sim.x, sim.y);
  return sim;
}

function step(sim: Sim, path: Path, dt: number) {
  const m = path.x.length;
  if (sim.wait > 0) {
    sim.wait -= dt;
    if (sim.wait > 0) return;
    sim.wait = 0;
    sim.next = (sim.next + 1) % path.stops.length;
    sim.status = "moving";
  }
  const stop = path.stops[sim.next];
  let ahead = stop.d - sim.s;
  if (ahead < 0) ahead += path.len;

  const target = aim(path, sim.k, sim.s);
  if (sim.v < target) sim.v = Math.min(target, sim.v + ACCEL * dt);
  else sim.v = Math.max(target, sim.v - BRAKE * dt);
  // Never stall short of a stop: roll the last stretch.
  if (sim.v < 4) sim.v = 4;

  const move = sim.v * dt;
  if (ahead <= move + 0.5) {
    sim.s = stop.d;
    sim.k = stop.at;
    sim.v = 0;
    sim.wait = stop.secs;
    sim.status = stop.status;
    locate(sim, path);
    return;
  }
  sim.s += move;
  if (sim.s >= path.len) {
    sim.s -= path.len;
    sim.k = 0;
  }
  while (sim.k < m - 1 && path.d[sim.k + 1] <= sim.s) sim.k++;
  locate(sim, path);
}

function inFence(px: number, py: number) {
  let inside = false;
  for (let i = 0, j = FENCE.length - 1; i < FENCE.length; j = i++) {
    const [xi, yi] = FENCE[i];
    const [xj, yj] = FENCE[j];
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/* ---------- What the list is told ---------- */

interface Row {
  status: Status;
  kmh: number;
  where: string;
  /** Which way the plate label opens, so it stays inside the map. */
  side: "l" | "c" | "r";
  below: boolean;
}

function nearest(x: number, y: number) {
  let best = "";
  let bestD = 150;
  for (const p of PLACES) {
    const dist = Math.hypot(p.x - x, p.y - y);
    if (dist < bestD) {
      bestD = dist;
      best = p.name;
    }
  }
  return best;
}

function rowOf(i: number, sim: Sim): Row {
  const path = PATHS[i];
  const road = FLEET[i].legs[path.leg[sim.k]].road;
  let where: string;
  if (sim.wait > 0) {
    where = path.stops[sim.next].place;
  } else {
    const near = nearest(sim.x, sim.y);
    where = near && !road.startsWith(near) ? `${road}, near ${near}` : road;
  }
  return {
    status: sim.status,
    kmh: sim.wait > 0 ? 0 : Math.max(1, Math.round(sim.v / UPS)),
    where,
    side: sim.x < 430 ? "l" : sim.x > 770 ? "r" : "c",
    below: sim.y < 170,
  };
}

const QUIET_ROW: Row = { status: "offline", kmh: 0, where: QUIET.where, side: "l", below: false };

/** A position as a share of the drawing, rounded so the server and the browser print the same text. */
const pct = (value: number, of: number) => `${((value / of) * 100).toFixed(3)}%`;

const STATUS_WORD: Record<Status, string> = { moving: "Moving", idle: "Idle", stopped: "Stopped", offline: "Offline" };

const INITIAL = FLEET.map((v, i) => startSim(v, PATHS[i]));
const INITIAL_ROWS = [...INITIAL.map((sim, i) => rowOf(i, sim)), QUIET_ROW];

const ALL = [...FLEET.map((v) => ({ id: v.id, kind: v.kind, kindName: v.kindName, plate: v.plate, driver: v.driver })), QUIET];

/** Status as a shape as well as a colour: arrow, ring, square, broken ring. */
function Glyph({ status }: { status: Status }) {
  return (
    <svg className={s.glyph} data-status={status} viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
      <circle className={s.halo} cx="12" cy="12" r="11" />
      {status === "moving" ? (
        <path className={s.fill} d="M21 12 5.5 19l3.300-7-3.300-7Z" />
      ) : status === "idle" ? (
        <>
          <circle className={s.ringShape} cx="12" cy="12" r="6.500" />
          <circle className={s.fill} cx="12" cy="12" r="2.600" />
        </>
      ) : status === "stopped" ? (
        <rect className={s.fill} x="6" y="6" width="12" height="12" rx="2" />
      ) : (
        <circle className={s.ringShape} cx="12" cy="12" r="6.500" strokeDasharray="3.200 3.600" />
      )}
    </svg>
  );
}

/** The town itself and its names. It never changes, so it is drawn once. */
const Town = memo(function Town() {
  return (
    <>
      <svg className={s.town} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
        <path className={s.water} d="M850-300C870-220 816.500-115 835-30C872 140 762 250 795 400S892 660 830 830S815 1000 795 1100" />
        <g className={s.blocks}>
          {Array.from({ length: BLOCKS.length / 4 }, (_, i) => (
            <rect key={i} x={BLOCKS[i * 4]} y={BLOCKS[i * 4 + 1]} width={BLOCKS[i * 4 + 2]} height={BLOCKS[i * 4 + 3]} rx="2" />
          ))}
        </g>
        <g className={s.rail}>
          <path className={s.sleepers} d="M112-300V1100" />
          <path className={s.rails} d="M107-300V1100M117-300V1100" />
        </g>
        <g className={s.roads}>
          <rect className={s.main} x="230" y="130" width="740" height="540" rx="100" />
          <path className={s.main} d="M-10 400H1210" />
          <path className={s.street} d="M600-300V1100" />
          <path className={s.lane} d="M410 130V400M440 400V670M600 540H970M600 260H970" />
          <path className={s.spur} d="M410 250H346M970 330H921" />
        </g>
        <g className={s.centre}>
          <rect x="230" y="130" width="740" height="540" rx="100" />
          <path d="M-10 400H1210M600-300V1100" />
        </g>
        <g className={s.named}>
          <rect x="298" y="214" width="62" height="24" rx="2" />
          <rect x="298" y="262" width="62" height="24" rx="2" />
          <rect x="485" y="346" width="90" height="32" rx="2" />
          <rect x="628" y="160" width="70" height="52" rx="2" />
          <rect x="862" y="292" width="86" height="76" rx="2" />
          <rect x="470" y="428" width="104" height="84" rx="2" />
          <rect x="862" y="556" width="72" height="56" rx="2" />
          <rect x="668" y="612" width="64" height="40" rx="2" />
          <rect x="268" y="556" width="96" height="62" rx="2" />
        </g>
        <polygon className={s.fence} points={FENCE.map((p) => p.join(",")).join(" ")} />
      </svg>

      {PLACES.map((p) => (
        <span
          key={p.name}
          className={s.placeName}
          data-phone={p.phone ? "" : "hide"}
          style={{ left: pct(p.lx, W), top: pct(p.ly, H) }}
        >
          {p.name}
        </span>
      ))}
      {ROAD_NAMES.map((r) => (
        <span key={r.name} className={s.roadName} style={{ left: pct(r.x, W), top: pct(r.y, H) }}>
          {r.name}
        </span>
      ))}
      <span className={s.fenceName} style={{ left: pct(316, W), top: pct(322, H) }}>
        Geofence
      </span>
    </>
  );
});

export default function LiveTrackingDemo() {
  const [hostRef, inView] = useInView<HTMLDivElement>({ margin: "120px" });
  const reduced = useReducedMotion();
  const worldRef = useRef<HTMLDivElement>(null);
  const markerRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const turnRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const sims = useRef<Sim[]>(INITIAL.map((sim) => ({ ...sim })));
  const scale = useRef(0);
  const sig = useRef("");

  const [rows, setRows] = useState<Row[]>(INITIAL_ROWS);
  const [picked, setPicked] = useState(FLEET[0].id);
  const [paused, setPaused] = useState(false);
  const [event, setEvent] = useState("");
  const name = useId();

  /** Puts every marker where its vehicle is. Markers start at their first position, so this is an offset. */
  const place = useCallback(() => {
    const k = scale.current;
    if (!k) return;
    sims.current.forEach((sim, i) => {
      const el = markerRefs.current[i];
      if (el) el.style.transform = `translate3d(${((sim.x - INITIAL[i].x) * k).toFixed(2)}px,${((sim.y - INITIAL[i].y) * k).toFixed(2)}px,0)`;
      const turn = turnRefs.current[i];
      if (turn) turn.style.transform = `rotate(${sim.a.toFixed(1)}deg)`;
    });
  }, []);

  // The drawing's size on screen, so drawing units can be turned into pixels.
  useEffect(() => {
    const world = worldRef.current;
    if (!world) return;
    const measure = () => {
      scale.current = world.clientWidth / W;
      place();
    };
    measure();
    if (typeof ResizeObserver !== "function") return;
    const ro = new ResizeObserver(measure);
    ro.observe(world);
    return () => ro.disconnect();
  }, [place]);

  // The frame loop: only while the demo is on screen, the tab is visible, and motion is wanted.
  useEffect(() => {
    if (!inView || paused || reduced) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let last = 0;
    let told = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (!dt) return;
      const list = sims.current;
      for (let i = 0; i < list.length; i++) {
        const sim = list[i];
        step(sim, PATHS[i], dt);
        const inside = inFence(sim.x, sim.y);
        if (inside !== sim.inFence) {
          sim.inFence = inside;
          setEvent(`${FLEET[i].plate} ${inside ? "entered it." : "left it."}`);
        }
      }
      place();
      if (now - told < 250) return;
      told = now;
      const next = [...list.map((sim, i) => rowOf(i, sim)), QUIET_ROW];
      const nextSig = JSON.stringify(next);
      if (nextSig === sig.current) return;
      sig.current = nextSig;
      setRows(next);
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
  }, [inView, paused, reduced, place]);

  return (
    <div className={s.demo} ref={hostRef}>
      <div className={s.map}>
        <div
          className={s.world}
          ref={worldRef}
          role="img"
          aria-label="A drawn map of a small town: a ring road around a grid of streets, a river on the east side, and a depot with a geofence drawn around it. Five vehicles are marked on it. The list after the map gives each vehicle's status, speed and position."
        >
          <Town />

          {ALL.map((v, i) => {
            const row = rows[i];
            const at = i < INITIAL.length ? INITIAL[i] : { x: QUIET.at[0], y: QUIET.at[1], a: 0 };
            const on = picked === v.id;
            return (
              <span
                key={v.id}
                ref={(el) => {
                  markerRefs.current[i] = el;
                }}
                className={s.marker}
                data-on={on ? "" : undefined}
                style={{ left: pct(at.x, W), top: pct(at.y, H) }}
                onClick={() => setPicked(v.id)}
              >
                <span
                  className={s.turn}
                  ref={(el) => {
                    turnRefs.current[i] = el;
                  }}
                  style={{ transform: `rotate(${at.a.toFixed(1)}deg)` }}
                >
                  <Glyph status={row.status} />
                </span>
                {on ? (
                  <span className={s.tip} data-side={row.side} data-below={row.below ? "" : undefined}>
                    <span className="num">{v.plate}</span>
                    <span className={`${s.tipSpeed} num`}>{row.status === "offline" ? "Offline" : `${row.kmh} km/h`}</span>
                  </span>
                ) : null}
              </span>
            );
          })}
        </div>
      </div>

      <div className={s.strip}>
        <p className={s.event} role="status" aria-live="polite">
          <span className={s.eventKey}>Depot geofence</span>
          <span className="num">{event || "No crossings yet."}</span>
        </p>
        {reduced ? (
          <p className={s.still}>Still view: your device asks for less motion.</p>
        ) : (
          <Button
            className={s.pause}
            size="sm"
            variant="secondary"
            icon={null}
            iconBefore={paused ? "play" : "pause"}
            onClick={() => setPaused((p) => !p)}
          >
            <span className={s.pauseWord}>{paused ? "Play" : "Pause"}</span>
          </Button>
        )}
      </div>

      <div className={s.side} role="radiogroup" aria-labelledby={`${name}-title`}>
        <h3 className={s.sideTitle} id={`${name}-title`}>
          Vehicles
        </h3>
        <ul>
          {ALL.map((v, i) => {
            const row = rows[i];
            const on = picked === v.id;
            const offline = row.status === "offline";
            return (
              <li key={v.id} className={s.item} data-on={on ? "" : undefined}>
                <label className={s.row}>
                  <input
                    className="visually-hidden"
                    type="radio"
                    name={name}
                    value={v.id}
                    checked={on}
                    onChange={() => setPicked(v.id)}
                  />
                  <Glyph status={row.status} />
                  <span className={s.who}>
                    <span className={`${s.plate} num`}>{v.plate}</span>
                    <span className={s.kind}>{v.kindName}</span>
                  </span>
                  <Vehicle kind={v.kind} className={s.art} />
                  <span className={s.now}>
                    <span className={s.state}>{STATUS_WORD[row.status]}</span>
                    <span className={`${s.speed} num`}>{offline ? "No data" : `${row.kmh} km/h`}</span>
                  </span>
                </label>
                {on ? (
                  <dl className={s.detail}>
                    <div>
                      <dt>Speed</dt>
                      <dd className="num">{offline ? "No data" : `${row.kmh} km/h`}</dd>
                    </div>
                    <div>
                      <dt>Ignition</dt>
                      <dd>{offline ? "No data" : row.status === "stopped" ? "Off" : "On"}</dd>
                    </div>
                    <div>
                      <dt>Last update</dt>
                      <dd>{offline ? QUIET.seen : "Just now"}</dd>
                    </div>
                    <div>
                      <dt>Driver</dt>
                      <dd>{v.driver}</dd>
                    </div>
                    <div>
                      <dt>Location</dt>
                      <dd>{row.where}</dd>
                    </div>
                  </dl>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
