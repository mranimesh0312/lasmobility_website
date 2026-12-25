/**
 * The hero district, in metres. x runs east, z runs south, y is up.
 * The junction of the two avenues is the origin.
 *
 * Everything that must agree between the rendered picture and the moving
 * vehicles lives here: where the roads are, where the lanes run, where
 * vehicles pull over, where the camera stands and where the sun is.
 * Change it here, run `node scripts/hero/render.mjs`, and the image, the
 * sprites and data/heroWorld.ts are rebuilt together.
 */

// ---------- Streets ----------

/** Avenue A runs east-west through the origin; avenue B north-south. */
export const AVE_A = { half: 15, footpath: 3, median: 3, lanes: 3 }; // 3 lanes each way
export const AVE_B = { half: 13, footpath: 5, median: 2, lanes: 2 }; // 2 lanes each way
export const SIDE = { half: 10, footpath: 3, lanes: 2 }; // side streets, no median
export const LANE = 3.5;

/** Blocks between the streets. Each: x0..x1 (west to east), z0..z1 (north to south). */
export const BLOCKS = {
  sw: { x0: -109, x1: -13, z0: 15, z1: 99 },
  se: { x0: 13, x1: 85, z0: 15, z1: 99 },
  nw: { x0: -109, x1: -13, z0: -99, z1: -15 },
  ne: { x0: 13, x1: 85, z0: -99, z1: -15 },
};

/** Centre lines of the four side streets around the blocks. */
export const SOUTH_Z = 109;
export const NORTH_Z = -109;
export const WEST_X = -119;
export const EAST_X = 95;

/** How far the modelled ground reaches. */
export const EXTENT = { x0: -330, x1: 330, z0: -330, z1: 300 };

// ---------- Camera and light ----------

/** Orthographic camera: stands south-west of the junction, looks north-east. */
export const CAMERA = {
  /** Ground direction of view, degrees east of north. */
  azimuth: 35,
  /** Degrees above the horizon. */
  elevation: 35,
};

/**
 * Views of the same world. `ppm` is image pixels per metre; `look` is the
 * ground point at the centre of the picture.
 */
export const VIEWS = {
  wide: { w: 2400, h: 1350, ppm: 6.4, look: { x: -48.5, z: -12.4 } },
  tall: { w: 1080, h: 1620, ppm: 6.2, look: { x: 22.6, z: -66.6 } },
};

/** Late-afternoon sun, low in the west-north-west. Degrees. */
export const SUN = { azimuth: 292, elevation: 13 };

// ---------- Lanes ----------

const DEG = Math.PI / 180;

/**
 * A closed loop of straight runs joined by left turns (traffic keeps left,
 * so a vehicle circling a block keeps the block on its left).
 * `corners` are the lane-line intersections, in driving order.
 */
function loop(id, corners, radius) {
  const n = corners.length;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const prev = corners[(i - 1 + n) % n];
    const cur = corners[i];
    const next = corners[(i + 1) % n];
    const inDir = norm(cur.x - prev.x, cur.z - prev.z);
    const outDir = norm(next.x - cur.x, next.z - cur.z);
    const a = { x: cur.x - inDir.x * radius, z: cur.z - inDir.z * radius };
    const b = { x: cur.x + outDir.x * radius, z: cur.z + outDir.z * radius };
    // Arc centre: offset from a, perpendicular to travel, on the inside of the turn.
    const cross = inDir.x * outDir.z - inDir.z * outDir.x;
    const side = cross < 0 ? 1 : -1; // z is south, so a left turn has negative cross
    const c = { x: a.x + inDir.z * radius * side, z: a.z - inDir.x * radius * side };
    const a0 = Math.atan2(a.z - c.z, a.x - c.x);
    const a1 = Math.atan2(b.z - c.z, b.x - c.x);
    let sweep = a1 - a0;
    if (side === 1 && sweep > 0) sweep -= Math.PI * 2;
    if (side === -1 && sweep < 0) sweep += Math.PI * 2;
    const steps = Math.max(6, Math.ceil((Math.abs(sweep) * radius) / 1.2));
    // Straight run from the previous arc's end to this arc's start.
    const start = { x: prev.x + inDir.x * radius, z: prev.z + inDir.z * radius };
    const runLen = Math.hypot(a.x - start.x, a.z - start.z);
    const runSteps = Math.max(1, Math.round(runLen / 2));
    for (let k = 0; k < runSteps; k++) {
      const t = k / runSteps;
      pts.push({ x: start.x + (a.x - start.x) * t, z: start.z + (a.z - start.z) * t, turn: 0 });
    }
    for (let k = 0; k < steps; k++) {
      const ang = a0 + (sweep * k) / steps;
      pts.push({ x: c.x + Math.cos(ang) * radius, z: c.z + Math.sin(ang) * radius, turn: 1 });
    }
  }
  // Cumulative distance.
  let s = 0;
  const out = pts.map((p, i) => {
    const q = pts[(i + 1) % pts.length];
    const here = { x: round(p.x), z: round(p.z), s: round(s), turn: p.turn };
    s += Math.hypot(q.x - p.x, q.z - p.z);
    return here;
  });
  return { id, pts: out, length: round(s) };
}

const norm = (x, z) => {
  const l = Math.hypot(x, z) || 1;
  return { x: x / l, z: z / l };
};
const round = (v) => Math.round(v * 100) / 100;

// Lane centre lines beside each block edge (kerb lane, then the next lane out).
const A_KERB = AVE_A.half - AVE_A.footpath - LANE / 2; // 10.25 from the avenue's centre
const B_KERB = AVE_B.half - AVE_B.footpath - LANE / 2; // 6.25
const S_KERB = SIDE.half - SIDE.footpath - LANE / 2; // 5.25 from a side street's centre

/**
 * The lane line beside each edge of a block. Lane 0 is the kerb lane; lane 1
 * is the next one out, away from the block.
 */
function blockLoop(id, name, lane) {
  const b = BLOCKS[name];
  const o = lane * LANE;
  const south = b.z0 > 0; // block lies south of avenue A
  const west = b.x1 < 0; // block lies west of avenue B
  const zNorth = south ? A_KERB - o : NORTH_Z + S_KERB - o;
  const zSouth = south ? SOUTH_Z - S_KERB + o : -(A_KERB - o);
  const xWest = west ? WEST_X + S_KERB - o : B_KERB - o;
  const xEast = west ? -(B_KERB - o) : EAST_X - S_KERB + o;
  // Keep-left circuit: west along the north side, south down the west side,
  // east along the south side, north up the east side.
  return loop(
    id,
    [
      { x: xEast, z: zNorth },
      { x: xWest, z: zNorth },
      { x: xWest, z: zSouth },
      { x: xEast, z: zSouth },
    ],
    lane === 0 ? 7.5 : 11
  );
}

export const LOOPS = [
  blockLoop("sw", "sw", 0),
  blockLoop("sw2", "sw", 1),
  blockLoop("se", "se", 0),
  blockLoop("se2", "se", 1),
  blockLoop("nw", "nw", 0),
  blockLoop("nw2", "nw", 1),
  blockLoop("ne", "ne", 0),
  blockLoop("ne2", "ne", 1),
];

/**
 * Places where a vehicle pulls over to the kerb. `loop` is the kerb lane it
 * leaves; `x`/`z` is the stopping point on that lane line; the vehicle moves
 * `depth` metres to its left into the bay.
 */
export const BAYS = [
  { id: "bus-stop", loop: "sw", name: "Bus stop, Avenue A", x: -64, z: A_KERB, depth: 2.9, length: 26 },
  { id: "depot-gate", loop: "sw", name: "Depot gate, South Road", x: -72, z: SOUTH_Z - S_KERB, depth: 2.9, length: 26 },
  { id: "market", loop: "sw", name: "Market bay, Avenue B", x: -B_KERB, z: 64, depth: 2.9, length: 22 },
  { id: "plaza", loop: "se", name: "Plaza bay, Avenue A", x: 50, z: A_KERB, depth: 2.9, length: 24 },
  { id: "offices", loop: "se", name: "Office gate, South Road", x: 48, z: SOUTH_Z - S_KERB, depth: 2.9, length: 24 },
  { id: "park", loop: "nw", name: "Park gate, Avenue A", x: -58, z: -A_KERB, depth: 2.9, length: 24 },
  { id: "flats", loop: "nw", name: "Flats gate, Avenue B", x: -B_KERB, z: -70, depth: 2.9, length: 22 },
  { id: "tower", loop: "ne", name: "Tower drop-off, Avenue A", x: 48, z: -A_KERB, depth: 2.9, length: 24 },
  { id: "pavilion", loop: "ne", name: "Pavilion bay, Avenue B", x: B_KERB, z: -44, depth: 2.9, length: 22 },
];

/**
 * Which way a vehicle faces at a bay and which way the kerb is.
 * (tx, tz) is the direction of travel; (lx, lz) points left of travel, into the bay.
 */
export function bayFrame(bay) {
  const lane = LOOPS.find((l) => l.id === bay.loop);
  let best = 0;
  let bestD = Infinity;
  lane.pts.forEach((p, i) => {
    const d = Math.hypot(p.x - bay.x, p.z - bay.z);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  });
  const a = lane.pts[best];
  const b = lane.pts[(best + 1) % lane.pts.length];
  const t = norm(b.x - a.x, b.z - a.z);
  return { tx: t.x, tz: t.z, lx: t.z, lz: -t.x, s: a.s };
}

/**
 * Vehicles the visitor can pick. `at` is the starting distance along the loop, 0 to 1.
 * `tall` says what the vehicle does in the phone picture, which does not reach
 * the east and west blocks: false = drives as plain traffic, an object = runs
 * that loop instead.
 */
export const FLEET = [
  { id: "t1", kind: "truck", plate: "HR 55 AB 1021", driver: "R. Yadav", loop: "sw", at: 0.05, kmh: 30, bays: ["depot-gate", "market", "bus-stop"] },
  { id: "b1", kind: "bus", plate: "HR 26 CT 4410", driver: "S. Khan", loop: "sw", at: 0.42, kmh: 28, bays: ["bus-stop", "market"] },
  { id: "r1", kind: "reefer", plate: "DL 1L AC 7782", driver: "M. Singh", loop: "sw", at: 0.74, kmh: 30, bays: ["depot-gate", "market"] },
  { id: "v1", kind: "van", plate: "HR 38 X 2256", driver: "A. Verma", loop: "se", at: 0.2, kmh: 34, bays: ["plaza", "offices"], tall: false },
  {
    id: "v2",
    kind: "van",
    plate: "UP 14 GT 3307",
    driver: "P. Nair",
    loop: "nw",
    at: 0.6,
    kmh: 34,
    bays: ["park", "flats"],
    tall: { loop: "sw", at: 0.25, bays: ["bus-stop", "depot-gate", "market"] },
  },
  { id: "t2", kind: "truck", plate: "RJ 14 GK 9034", driver: "I. Sheikh", loop: "ne", at: 0.85, kmh: 30, bays: ["tower", "pavilion"], tall: false },
];

/**
 * Background traffic: keeps moving, cannot be picked. Most of it runs the
 * second lane, clear of the bays, so it never holds up a vehicle pulling out.
 */
export const TRAFFIC = [
  { kind: "car", loop: "sw2", at: 0.1, kmh: 36, tint: 0 },
  { kind: "car", loop: "sw2", at: 0.42, kmh: 36, tint: 2 },
  { kind: "car", loop: "sw2", at: 0.76, kmh: 36, tint: 1 },
  { kind: "car", loop: "se2", at: 0.18, kmh: 38, tint: 3 },
  { kind: "car", loop: "se2", at: 0.66, kmh: 38, tint: 0 },
  { kind: "car", loop: "nw2", at: 0.3, kmh: 36, tint: 1 },
  { kind: "car", loop: "nw2", at: 0.8, kmh: 36, tint: 2 },
  { kind: "car", loop: "ne2", at: 0.22, kmh: 38, tint: 0 },
  { kind: "car", loop: "ne2", at: 0.7, kmh: 38, tint: 3 },
  { kind: "car", loop: "se", at: 0.62, kmh: 34, tint: 1 },
  { kind: "car", loop: "nw", at: 0.12, kmh: 34, tint: 3 },
  { kind: "car", loop: "ne", at: 0.3, kmh: 34, tint: 0 },
  { kind: "car", loop: "sw", at: 0.9, kmh: 32, tint: 2 },
];

// ---------- Camera maths (shared by the renderer and the export) ----------

/** Ground-to-image transform for a view: px = m[0]*x + m[1]*z + m[2]*y + m[3]; py likewise with m[4..7]. */
export function viewMatrix(view) {
  const phi = CAMERA.azimuth * DEG;
  const el = CAMERA.elevation * DEG;
  const { ppm, w, h, look } = view;
  // Screen right = (cos phi, sin phi) on the ground; screen up = along view * sin(el) + y * cos(el).
  const ax = Math.cos(phi) * ppm;
  const az = Math.sin(phi) * ppm;
  const bx = -Math.sin(phi) * Math.sin(el) * ppm;
  const bz = Math.cos(phi) * Math.sin(el) * ppm;
  const by = -Math.cos(el) * ppm;
  const u0 = w / 2 - (ax * look.x + az * look.z);
  const v0 = h / 2 - (bx * look.x + bz * look.z);
  return [ax, az, 0, u0, bx, bz, by, v0];
}

export function project(m, x, z, y = 0) {
  return { u: m[0] * x + m[1] * z + m[2] * y + m[3], v: m[4] * x + m[5] * z + m[6] * y + m[7] };
}

export function sunDirection() {
  const az = SUN.azimuth * DEG;
  const el = SUN.elevation * DEG;
  // Unit vector pointing from the ground toward the sun. Azimuth is clockwise from north.
  return { x: Math.sin(az) * Math.cos(el), y: Math.sin(el), z: -Math.cos(az) * Math.cos(el) };
}

export function viewDirection() {
  const phi = CAMERA.azimuth * DEG;
  const el = CAMERA.elevation * DEG;
  // Unit vector the camera looks along.
  return { x: Math.sin(phi) * Math.cos(el), y: -Math.sin(el), z: -Math.cos(phi) * Math.cos(el) };
}
