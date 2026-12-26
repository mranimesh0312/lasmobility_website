/**
 * The hero's moving parts: vehicles driving lane loops over the rendered city,
 * pulling over at bays, and an immobilizer that behaves like the product's
 * (refused while the vehicle moves; queued, sent, acknowledged once it stops).
 *
 * Everything that moves is drawn on one 2D canvas the size of the stage:
 * headlight pools, cast shadows and vehicles (sprites picked from 32
 * pre-rendered headings). The city picture under it and the layer of tree
 * crowns and roof edges over it are ordinary elements moved by one transform,
 * so a frame costs the page no layout and no style work. No 3D library.
 */
import {
  HERO_BAYS,
  HERO_CAMERA,
  HERO_FLEET,
  HERO_HEADINGS,
  HERO_LOOPS,
  HERO_SHADOW,
  HERO_SPRITES,
  HERO_SPRITE_PPM,
  HERO_TRAFFIC,
  HERO_VIEWS,
  type HeroKind,
  type HeroViewName,
} from "@/data/heroWorld";

export type Immo = "none" | "queued" | "sent" | "held" | "freeing" | "freed";

export interface FleetStatus {
  id: string;
  kmh: number;
  stopped: boolean;
  /** Street the vehicle is on, or the bay it is standing in. */
  place: string;
  /** Next stop and seconds to it; null while standing there. */
  next: string | null;
  eta: number;
  immo: Immo;
  /** A building stands between the camera and the vehicle. */
  hidden: boolean;
}

export interface EngineOptions {
  stage: HTMLElement;
  /** Holds the city picture. */
  world: HTMLElement;
  /** Holds what stands in front of the roads; moved together with the world. */
  top: HTMLElement;
  /** Vehicles, their shadows and headlights are drawn here. */
  canvas: HTMLCanvasElement;
  /** Receives the picture of tree crowns, lamp posts and roof edges. */
  over: HTMLCanvasElement;
  ring: HTMLElement;
  city: HTMLImageElement;
  label: HTMLElement;
  /** Which picture is on screen: the wide one, or the tall one phones get. */
  view: HeroViewName;
  avif: boolean;
  light: boolean;
  still: boolean;
  /** Point in the stage the followed vehicle should sit at. Read on resize and on selection, not every frame. */
  focus: () => { x: number; y: number };
  onStatus: (fleet: FleetStatus[]) => void;
  onPick: (id: string) => void;
  /** The vehicle pictures could not be fetched; the city stays as a still. */
  onError: () => void;
}

export interface Engine {
  select: (id: string | null) => void;
  immobilize: (id: string) => { ok: true } | { ok: false; kmh: number };
  mobilize: (id: string) => void;
  destroy: () => void;
}

const TAU = Math.PI * 2;
const SIN_EL = Math.sin((HERO_CAMERA.elevation * Math.PI) / 180);
const COS_EL = Math.cos((HERO_CAMERA.elevation * Math.PI) / 180);
const COLS = 8;
const ROWS = 8;
const KINDS: HeroKind[] = ["truck", "reefer", "bus", "van", "car"];
const CAR_TONES = [1, 0.74, 0.5, 0.62];
const SHADOW_FILL = "#050e12";
/** Most pixels the vehicle canvas may hold; larger stages are drawn a little under device resolution. */
const MAX_PIXELS = 4_000_000;
/** Where the picture is anchored when it is larger than the stage (matches object-position in the CSS). */
const ANCHOR: Record<HeroViewName, [number, number]> = { wide: [0.64, 0.5], tall: [0.5, 1] };
/** Screen pixels per metre wanted while following a vehicle. */
const FOLLOW_SCALE: Record<HeroViewName, number> = { wide: 6.4, tall: 5 };
/** With reduced motion nothing drives: each fleet vehicle stands in a bay of its own. */
const PARKED: Record<HeroViewName, Record<string, string>> = {
  wide: { t1: "depot-gate", b1: "bus-stop", r1: "market", v1: "plaza", v2: "park", t2: "tower" },
  tall: { t1: "depot-gate", b1: "bus-stop", r1: "market", v2: "park" },
};

interface Loop {
  length: number;
  n: number;
  x: Float32Array;
  z: Float32Array;
  s: Float32Array;
  sun: Float32Array;
  sky: Float32Array;
  hid: Uint8Array;
}

const loops: Record<string, Loop> = {};
for (const [id, raw] of Object.entries(HERO_LOOPS)) {
  const n = raw.pts.length / 6;
  const l: Loop = { length: raw.length, n, x: new Float32Array(n), z: new Float32Array(n), s: new Float32Array(n), sun: new Float32Array(n), sky: new Float32Array(n), hid: new Uint8Array(n) };
  for (let i = 0; i < n; i++) {
    l.x[i] = raw.pts[i * 6];
    l.z[i] = raw.pts[i * 6 + 1];
    l.s[i] = raw.pts[i * 6 + 2];
    l.sun[i] = raw.pts[i * 6 + 3];
    l.sky[i] = raw.pts[i * 6 + 4];
    l.hid[i] = raw.pts[i * 6 + 5];
  }
  loops[id] = l;
}

interface Sample {
  x: number;
  z: number;
  sun: number;
  sky: number;
  hid: number;
}

function sample(l: Loop, dist: number, out: Sample) {
  const s = ((dist % l.length) + l.length) % l.length;
  let lo = 0;
  let hi = l.n - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (l.s[mid] <= s) lo = mid;
    else hi = mid - 1;
  }
  const j = (lo + 1) % l.n;
  const end = j === 0 ? l.length : l.s[j];
  const t = end > l.s[lo] ? (s - l.s[lo]) / (end - l.s[lo]) : 0;
  out.x = l.x[lo] + (l.x[j] - l.x[lo]) * t;
  out.z = l.z[lo] + (l.z[j] - l.z[lo]) * t;
  out.sun = l.sun[lo] + (l.sun[j] - l.sun[lo]) * t;
  out.sky = l.sky[lo] + (l.sky[j] - l.sky[lo]) * t;
  out.hid = l.hid[lo] && l.hid[j] ? 1 : 0;
}

/** Which street a point is on, for the status line. Wide enough to take in the bays beside each road. */
function street(x: number, z: number) {
  if (Math.abs(z) < 16) return "Avenue A";
  if (Math.abs(x) < 14) return "Avenue B";
  if (z > 95) return "South Road";
  if (z < -95) return "North Road";
  if (x < -105) return "West Road";
  return "East Road";
}

type Picture = ImageBitmap | HTMLImageElement | HTMLCanvasElement;

/** Fetches and decodes a picture away from the main thread where the browser can. */
async function loadPicture(url: string): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === "function") {
    try {
      const res = await fetch(url, { priority: "low" } as RequestInit);
      if (res.ok) return await createImageBitmap(await res.blob());
    } catch {
      // Fall through to an image element.
    }
  }
  const img = new Image();
  img.decoding = "async";
  img.src = url;
  await img.decode();
  return img;
}

const breath = () => new Promise<void>((done) => setTimeout(done, 0));

/** A decoded sprite sheet: eight columns by eight rows of one vehicle seen from 32 headings, in shade and in sun. */
interface Sheet {
  pic: Picture;
  /** Cell size in the sheet's own pixels. */
  cw: number;
  ch: number;
}

type Mode = "drive" | "in" | "dwell" | "out";

interface Vehicle {
  id: string;
  kind: HeroKind;
  loop: Loop;
  s: number;
  v: number;
  cruise: number;
  lateral: number;
  mode: Mode;
  bays: (typeof HERO_BAYS)[number][];
  next: number;
  dwell: number;
  outFrom: number;
  immo: Immo;
  immoAt: number;
  pick: boolean;
  half: number;
  tone: number;
  // where it is, as last placed
  x: number;
  z: number;
  hx: number;
  hz: number;
  sun: number;
  sky: number;
  hid: number;
  u: number;
  w: number;
  frame: number;
  bright: number;
  lit: number;
  // its picture, composed only when heading, light or size change
  img: HTMLCanvasElement;
  g: CanvasRenderingContext2D | null;
  madeFrame: number;
  madeBright: number;
  madeLit: number;
  madeLevel: number;
  /** Size of that picture inside its canvas, which is rounded up to whole pixels. */
  cellW: number;
  cellH: number;
}

const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

export function createEngine(o: EngineOptions): Engine {
  const { stage, world, top, canvas, over, ring, city, label } = o;
  const viewName = o.view;
  const view = HERO_VIEWS[viewName];
  /** Picture pixels per sprite pixel, for sprites at their full ("@2") size. */
  const k = view.ppm / HERO_SPRITE_PPM;
  const ext = o.avif ? "avif" : "webp";
  const ctx = canvas.getContext("2d");
  let alive = true;
  let ready = false;

  // ----- Camera -----
  let stageW = 1;
  let stageH = 1;
  let ratioX = 1;
  let ratioY = 1;
  let baseS = 1;
  let baseX = 0;
  let baseY = 0;
  let camS = 1;
  let camX = 0;
  let camY = 0;
  let focusX = 0;
  let focusY = 0;
  let selected: Vehicle | null = null;
  let snap = true;
  let dirty = true;
  let lastTransform = "";

  function measure(width?: number, height?: number) {
    if (!width || !height) {
      const r = stage.getBoundingClientRect();
      width = r.width;
      height = r.height;
    }
    stageW = width || 1;
    stageH = height || 1;
    const ratio = Math.max(0.5, Math.min(window.devicePixelRatio || 1, o.light ? 1.5 : 3, Math.sqrt(MAX_PIXELS / (stageW * stageH))));
    const pw = Math.max(1, Math.round(stageW * ratio));
    const ph = Math.max(1, Math.round(stageH * ratio));
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    ratioX = pw / stageW;
    ratioY = ph / stageH;
    baseS = Math.max(stageW / view.w, stageH / view.h);
    baseX = (stageW - view.w * baseS) * ANCHOR[viewName][0];
    baseY = (stageH - view.h * baseS) * ANCHOR[viewName][1];
    // The picture element is laid out at the size it is shown and scaled back
    // up inside the moving layer (see the CSS), so its box matches what is seen.
    world.style.setProperty("--fit", baseS.toFixed(5));
    const f = o.focus();
    focusX = f.x;
    focusY = f.y;
    snap = true;
    dirty = true;
  }
  measure();

  /** Sprite sheets come at two sizes; the smaller one is enough unless a followed vehicle would be stretched. */
  const followPpm = Math.max(baseS * 1.5, FOLLOW_SCALE[viewName] / view.ppm) * view.ppm * Math.max(ratioX, ratioY);
  const res = o.light ? 1 : followPpm > (HERO_SPRITE_PPM / 2) * 1.1 ? 2 : 1;
  const sheetPpm = (HERO_SPRITE_PPM * res) / 2;
  const sheets = {} as Record<HeroKind, Sheet>;

  // ----- Vehicles -----
  const tmp: Sample = { x: 0, z: 0, sun: 0, sky: 0, hid: 0 };
  const tmp2: Sample = { x: 0, z: 0, sun: 0, sky: 0, hid: 0 };
  const vehicles: Vehicle[] = [];

  function add(id: string, kind: HeroKind, loopId: string, at: number, kmh: number, bayIds: string[], pick: boolean, tone: number) {
    let loop = loops[loopId];
    let s0 = at * loop.length;
    let bays = bayIds.map((b) => HERO_BAYS.find((x) => x.id === b)!).sort((a, b) => ((a.s - s0 + loop.length) % loop.length) - ((b.s - s0 + loop.length) % loop.length));
    let lateral = 0;
    let mode: Mode = "drive";
    if (o.still && pick) {
      const bay = HERO_BAYS.find((x) => x.id === PARKED[viewName][id]);
      if (bay) {
        loop = loops[bay.loop];
        bays = [bay];
        s0 = bay.s;
        lateral = bay.depth;
        mode = "dwell";
      }
    }
    const img = document.createElement("canvas");
    vehicles.push({
      id,
      kind,
      loop,
      s: s0,
      v: o.still ? 0 : kmh / 3.6,
      cruise: kmh / 3.6,
      lateral,
      mode,
      bays,
      next: 0,
      dwell: 0,
      outFrom: 0,
      immo: "none",
      immoAt: 0,
      pick,
      half: HERO_SPRITES[kind].l / 2,
      tone,
      x: 0,
      z: 0,
      hx: 1,
      hz: 0,
      sun: 0,
      sky: 1,
      hid: 0,
      u: 0,
      w: 0,
      frame: 0,
      bright: 1,
      lit: 0,
      img,
      g: img.getContext("2d"),
      madeFrame: -1,
      madeBright: -1,
      madeLit: -1,
      madeLevel: -1,
      cellW: 1,
      cellH: 1,
    });
  }
  for (const f of HERO_FLEET) {
    // The phone picture does not reach the east and west blocks: there a
    // vehicle either runs a loop that stays in frame or is plain traffic.
    if (viewName === "tall" && f.tall === false) add(f.id, f.kind, f.loop, f.at, f.kmh, [], false, 1);
    else if (viewName === "tall" && f.tall) add(f.id, f.kind, f.tall.loop, f.tall.at, f.kmh, f.tall.bays, true, 1);
    else add(f.id, f.kind, f.loop, f.at, f.kmh, f.bays, true, 1);
  }
  HERO_TRAFFIC.forEach((c, i) => add(`c${i}`, c.kind, c.loop, c.at, c.kmh, [], false, CAR_TONES[c.tint % CAR_TONES.length]));
  /** Drawing order, far to near. */
  const order = vehicles.slice();

  // ----- Simulation -----
  function gapAhead(v: Vehicle) {
    let best = Infinity;
    let speed = 0;
    for (const w of vehicles) {
      if (w === v || w.loop !== v.loop || w.lateral > 1.4) continue;
      const d = ((w.s - v.s + v.loop.length) % v.loop.length) - v.half - w.half;
      if (d < best) {
        best = d;
        speed = w.v;
      }
    }
    return { gap: best, speed };
  }
  function laneClear(v: Vehicle) {
    for (const w of vehicles) {
      if (w === v || w.loop !== v.loop || w.lateral > 1.4) continue;
      const ahead = (w.s - v.s + v.loop.length) % v.loop.length;
      const behind = v.loop.length - ahead;
      if (ahead < v.half + w.half + 7 || behind < v.half + w.half + 6 + w.v * 2.4) return false;
    }
    return true;
  }
  function bayTaken(v: Vehicle, bayId: string) {
    return vehicles.some((w) => w !== v && w.mode !== "drive" && w.bays[w.next % Math.max(1, w.bays.length)]?.id === bayId);
  }

  function step(dt: number, now: number) {
    for (const v of vehicles) {
      const L = v.loop.length;
      // Immobilizer: each state lasts long enough to read.
      if (v.immo === "queued" && now - v.immoAt > 900) (v.immo = "sent"), (v.immoAt = now);
      else if (v.immo === "sent" && now - v.immoAt > 1100) (v.immo = "held"), (v.immoAt = now);
      else if (v.immo === "freeing" && now - v.immoAt > 900) (v.immo = "freed"), (v.immoAt = now);
      else if (v.immo === "freed" && now - v.immoAt > 1100) (v.immo = "none"), (v.dwell = 1.4);
      if (o.still) continue;

      const bay = v.bays.length ? v.bays[v.next % v.bays.length] : null;
      const toBay = bay ? (bay.s - v.s + L) % L : Infinity;

      if (v.mode === "dwell") {
        v.v = 0;
        if (v.immo === "none") {
          v.dwell -= dt;
          if (v.dwell <= 0 && laneClear(v)) {
            v.mode = "out";
            v.outFrom = v.s;
          }
        }
        continue;
      }

      // Speed wanted: cruise, slower through turns, never into the vehicle ahead.
      sample(v.loop, v.s + 7, tmp);
      sample(v.loop, v.s, tmp2);
      const ax = tmp.x - tmp2.x;
      const az = tmp.z - tmp2.z;
      const turning = Math.abs(ax * v.hz - az * v.hx) / (Math.hypot(ax, az) || 1);
      let want = v.cruise * (turning > 0.12 ? 0.55 : 1);
      const ahead = gapAhead(v);
      if (ahead.gap < 5 + v.v * 1.5) want = Math.min(want, Math.max(0, ahead.speed * 0.9, (ahead.gap - 3) * 0.7));
      if (ahead.gap < 2.5) want = 0;

      if (v.mode === "drive" && bay && toBay < 34 && toBay > 2 && bayTaken(v, bay.id)) v.next++;
      else if (v.mode === "drive" && bay && toBay < 18) v.mode = "in";

      if (v.mode === "in" && bay) {
        want = Math.min(want, Math.sqrt(2 * 1.5 * Math.max(0, toBay - 0.05)) + 0.25);
        v.lateral = bay.depth * smooth(1 - toBay / 18);
        if (toBay < 0.3 || toBay > L - 4) {
          v.s = bay.s;
          v.v = 0;
          v.lateral = bay.depth;
          v.mode = "dwell";
          v.dwell = selected === v ? 11 : 6 + ((v.s * 7) % 4);
          continue;
        }
      }
      if (v.mode === "out" && bay) {
        const gone = (v.s - v.outFrom + L) % L;
        v.lateral = bay.depth * (1 - smooth(gone / 16));
        if (gone >= 16) {
          v.lateral = 0;
          v.mode = "drive";
          v.next++;
        }
      }
      const dv = want - v.v;
      v.v += Math.max(-2.4 * dt, Math.min(1.3 * dt, dv));
      if (v.v < 0) v.v = 0;
      v.s = (v.s + v.v * dt) % L;
    }
  }

  // ----- Placing: where each vehicle is in the picture, and where the camera looks -----
  function place(dt: number) {
    const m = view.m;
    for (const v of vehicles) {
      sample(v.loop, v.s, tmp);
      sample(v.loop, v.s + 2.2, tmp2);
      let tx = tmp2.x - tmp.x;
      let tz = tmp2.z - tmp.z;
      const tl = Math.hypot(tx, tz) || 1;
      tx /= tl;
      tz /= tl;
      // Left of travel is where the bay is.
      const x = tmp.x + tz * v.lateral;
      const z = tmp.z - tx * v.lateral;
      // Nose follows the path actually driven, so pulling over shows as a slight swing.
      let hx = tx;
      let hz = tz;
      if (v.mode === "in" || v.mode === "out") {
        const bay = v.bays[v.next % v.bays.length];
        const swing = v.mode === "in" ? 0.2 : -0.2;
        const amount = Math.sin(Math.PI * (v.lateral / bay.depth)) * swing;
        hx = tx + tz * amount;
        hz = tz - tx * amount;
        const hl = Math.hypot(hx, hz);
        hx /= hl;
        hz /= hl;
      }
      v.x = x;
      v.z = z;
      v.hx = hx;
      v.hz = hz;
      const blend = dt <= 0 ? 1 : Math.min(1, dt * 5);
      v.sun += (tmp.sun - v.sun) * blend;
      v.sky += (tmp.sky - v.sky) * blend;
      v.hid = tmp.hid;
      v.u = m[0] * x + m[1] * z + m[3];
      v.w = m[4] * x + m[5] * z + m[7];
      let ang = Math.atan2(hz, hx);
      if (ang < 0) ang += TAU;
      v.frame = Math.round(ang / (TAU / HERO_HEADINGS)) % HERO_HEADINGS;
      v.bright = Math.round((0.66 + 0.42 * v.sky) * v.tone * 50) / 50;
      v.lit = Math.round(v.sun * 25) / 25;
    }

    // Camera: the whole district, or closer on the followed vehicle.
    let wantS = baseS;
    let wantX = baseX;
    let wantY = baseY;
    if (selected) {
      wantS = Math.max(baseS * 1.5, FOLLOW_SCALE[viewName] / view.ppm);
      wantX = Math.min(0, Math.max(stageW - view.w * wantS, focusX - selected.u * wantS));
      wantY = Math.min(0, Math.max(stageH - view.h * wantS, focusY - (selected.w - HERO_SPRITES[selected.kind].h * COS_EL * view.ppm * 0.5) * wantS));
    }
    const ease = snap || o.still ? 1 : Math.min(1, dt * 2.6);
    snap = false;
    camS += (wantS - camS) * ease;
    camX += (wantX - camX) * ease;
    camY += (wantY - camY) * ease;
    const transform = `translate3d(${camX.toFixed(2)}px,${camY.toFixed(2)}px,0) scale(${camS.toFixed(5)})`;
    if (transform !== lastTransform) {
      lastTransform = transform;
      world.style.transform = transform;
      top.style.transform = transform;
    }

    if (selected) {
      const above = selected.w - (HERO_SPRITES[selected.kind].h * COS_EL + 2.2) * view.ppm;
      label.style.transform = `translate3d(${(selected.u * camS + camX).toFixed(1)}px,${(above * camS + camY).toFixed(1)}px,0)`;
      ring.style.transform = `translate3d(${(selected.u - 8 * view.ppm).toFixed(1)}px,${(selected.w - 8 * view.ppm * SIN_EL).toFixed(1)}px,0)`;
    }
  }

  // ----- Drawing -----
  /** Headlight glow, drawn once and stamped under each vehicle's nose. */
  const pool = document.createElement("canvas");
  pool.width = 100;
  pool.height = 100;
  {
    const g = pool.getContext("2d");
    if (g) {
      const glow = g.createRadialGradient(50, 50, 0, 50, 50, 50);
      glow.addColorStop(0, "rgba(255, 232, 190, 0.5)");
      glow.addColorStop(1, "rgba(255, 232, 190, 0)");
      g.fillStyle = glow;
      g.fillRect(0, 0, 100, 100);
    }
  }
  /** Shared scratch for tinting a sunlit frame before it is laid over the shaded one. */
  const tint = document.createElement("canvas");
  const tintG = tint.getContext("2d");

  /** Shared scratch for a cell at half size, when a vehicle is drawn at a quarter of its sheet. */
  const half = document.createElement("canvas");
  const halfG = half.getContext("2d");

  /**
   * The vehicle's picture for its heading and the light it stands in, at
   * `level` halvings of the sheet (0, 1 or 2). Reduced by halves, so the
   * result is clean in every browser, and only redone when something changes.
   */
  function compose(v: Vehicle, level: number) {
    const g = v.g;
    const sheet = sheets[v.kind];
    if (!g || !sheet) return;
    const cw = sheet.cw / (1 << level);
    const ch = sheet.ch / (1 << level);
    const W = Math.ceil(cw);
    const H = Math.ceil(ch);
    if (v.img.width !== W || v.img.height !== H) {
      v.img.width = W;
      v.img.height = H;
    }
    const sx = (v.frame % COLS) * sheet.cw;
    const shade = Math.floor(v.frame / COLS) * sheet.ch;
    // Rows 4 to 7 of the sheet hold the same headings in direct sun.
    const lit = shade + (ROWS / 2) * sheet.ch;

    /** Draws one cell of the sheet into `to`, reduced to this level. */
    const cell = (to: CanvasRenderingContext2D, sy: number) => {
      if (level < 2 || !halfG) {
        to.drawImage(sheet.pic, sx, sy, sheet.cw, sheet.ch, 0, 0, cw, ch);
        return;
      }
      const hw = sheet.cw / 2;
      const hh = sheet.ch / 2;
      if (half.width < Math.ceil(hw) || half.height < Math.ceil(hh)) {
        half.width = Math.max(half.width, Math.ceil(hw));
        half.height = Math.max(half.height, Math.ceil(hh));
      }
      halfG.globalCompositeOperation = "copy";
      halfG.drawImage(sheet.pic, sx, sy, sheet.cw, sheet.ch, 0, 0, hw, hh);
      to.drawImage(half, 0, 0, hw, hh, 0, 0, cw, ch);
    };

    g.globalCompositeOperation = "copy";
    g.globalAlpha = 1;
    cell(g, shade);
    if (v.bright < 1) {
      g.globalCompositeOperation = "source-atop";
      g.globalAlpha = 1 - v.bright;
      g.fillStyle = "#000";
      g.fillRect(0, 0, W, H);
    } else if (v.bright > 1) {
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = v.bright - 1;
      cell(g, shade);
    }
    if (v.lit > 0) {
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = v.lit;
      if (v.tone !== 1 && tintG) {
        if (tint.width < W || tint.height < H) {
          tint.width = Math.max(tint.width, W);
          tint.height = Math.max(tint.height, H);
        }
        tintG.globalCompositeOperation = "copy";
        tintG.globalAlpha = 1;
        cell(tintG, lit);
        tintG.globalCompositeOperation = "source-atop";
        tintG.globalAlpha = 1 - v.tone;
        tintG.fillStyle = "#000";
        tintG.fillRect(0, 0, W, H);
        g.drawImage(tint, 0, 0, cw, ch, 0, 0, cw, ch);
      } else {
        cell(g, lit);
      }
    }
    v.madeFrame = v.frame;
    v.madeBright = v.bright;
    v.madeLit = v.lit;
    v.madeLevel = level;
    v.cellW = cw;
    v.cellH = ch;
  }

  const px = new Float64Array(8);
  const py = new Float64Array(8);
  const by = [0, 1, 2, 3, 4, 5, 6, 7];
  const hull = new Int8Array(18);
  const turn = (a: number, b: number, c: number) => (px[b] - px[a]) * (py[c] - py[a]) - (py[b] - py[a]) * (px[c] - px[a]);
  /** Outline of the vehicle's shadow on the ground: the hull of its footprint and of its roof moved along the light. */
  function shadowPath(g: CanvasRenderingContext2D, v: Vehicle) {
    const sp = HERO_SPRITES[v.kind];
    const m = view.m;
    const hl = sp.l / 2;
    const hw = sp.w / 2;
    const lx = v.hz;
    const lz = -v.hx;
    let n = 0;
    for (let lift = 0; lift < 2; lift++) {
      const up = lift * sp.h * 0.92;
      for (let c = 0; c < 4; c++) {
        const a = c < 2 ? hl : -hl;
        const b = c === 0 || c === 3 ? hw : -hw;
        const x = v.x + v.hx * a + lx * b + HERO_SHADOW[0] * up;
        const z = v.z + v.hz * a + lz * b + HERO_SHADOW[1] * up;
        px[n] = m[0] * x + m[1] * z + m[3];
        py[n] = m[4] * x + m[5] * z + m[7];
        by[n] = n;
        n++;
      }
    }
    for (let i = 1; i < 8; i++) {
      const p = by[i];
      let j = i - 1;
      while (j >= 0 && (px[by[j]] > px[p] || (px[by[j]] === px[p] && py[by[j]] > py[p]))) {
        by[j + 1] = by[j];
        j--;
      }
      by[j + 1] = p;
    }
    let h = 0;
    for (let i = 0; i < 8; i++) {
      while (h >= 2 && turn(hull[h - 2], hull[h - 1], by[i]) <= 0) h--;
      hull[h++] = by[i];
    }
    const lower = h + 1;
    for (let i = 6; i >= 0; i--) {
      while (h >= lower && turn(hull[h - 2], hull[h - 1], by[i]) <= 0) h--;
      hull[h++] = by[i];
    }
    h--;
    g.beginPath();
    g.moveTo(px[hull[0]], py[hull[0]]);
    for (let i = 1; i < h; i++) g.lineTo(px[hull[i]], py[hull[i]]);
    g.closePath();
  }

  /** The smallest copy of the sheets that still has the detail the screen can show at this zoom. */
  function levelNow() {
    const need = view.ppm * camS * Math.max(ratioX, ratioY);
    let level = 0;
    while (level < 2 && sheetPpm / (2 << level) >= need) level++;
    return level;
  }

  function render() {
    if (!ctx) return;
    const m = view.m;
    const sx = ratioX * camS;
    const sy = ratioY * camS;
    const ox = ratioX * camX;
    const oy = ratioY * camY;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // What is on screen, in picture pixels, with room for a bus and its shadow.
    const left = -camX / camS - 170;
    const right = (stageW - camX) / camS + 170;
    const up = -camY / camS - 170;
    const down = (stageH - camY) / camS + 170;
    const seen = (v: Vehicle) => v.u > left && v.u < right && v.w > up && v.w < down;

    // Headlight pools: a ground-plane ellipse just ahead of each nose, out of the sun.
    for (const v of vehicles) {
      const alpha = (1 - v.lit) * 0.5;
      if (alpha < 0.01 || !seen(v)) continue;
      const fx = v.x + v.hx * (v.half + 5.5);
      const fz = v.z + v.hz * (v.half + 5.5);
      const a = (m[0] * v.hx + m[1] * v.hz) * 0.11;
      const b = (m[4] * v.hx + m[5] * v.hz) * 0.11;
      const c = (m[0] * -v.hz + m[1] * v.hx) * 0.045;
      const d = (m[4] * -v.hz + m[5] * v.hx) * 0.045;
      const e = m[0] * fx + m[1] * fz + m[3];
      const f = m[4] * fx + m[5] * fz + m[7];
      ctx.setTransform(sx * a, sy * b, sx * c, sy * d, sx * e + ox, sy * f + oy);
      ctx.globalAlpha = alpha;
      ctx.drawImage(pool, -50, -50);
    }

    // Cast shadows, where the low sun reaches the road.
    ctx.setTransform(sx, 0, 0, sy, ox, oy);
    ctx.fillStyle = SHADOW_FILL;
    for (const v of vehicles) {
      if (v.lit <= 0.02 || !seen(v)) continue;
      ctx.globalAlpha = v.lit * 0.66;
      shadowPath(ctx, v);
      ctx.fill();
    }

    // Vehicles, far to near. Each is drawn from the smallest copy of its sheet that still has the detail.
    for (let i = 1; i < order.length; i++) {
      const v = order[i];
      let j = i - 1;
      while (j >= 0 && order[j].w > v.w) {
        order[j + 1] = order[j];
        j--;
      }
      order[j + 1] = v;
    }
    const level = levelNow();
    ctx.globalAlpha = 1;
    for (const v of order) {
      if (!seen(v)) continue;
      if (v.madeFrame !== v.frame || v.madeBright !== v.bright || v.madeLit !== v.lit || v.madeLevel !== level) compose(v, level);
      const sp = HERO_SPRITES[v.kind];
      ctx.drawImage(v.img, 0, 0, v.cellW, v.cellH, v.u - sp.ax * k, v.w - sp.ay * k, sp.cw * k, sp.ch * k);
    }
  }

  function report() {
    const out: FleetStatus[] = [];
    for (const v of vehicles) {
      if (!v.pick) continue;
      const bay = v.bays.length ? v.bays[(v.next + (v.mode === "out" ? 1 : 0)) % v.bays.length] : null;
      const standing = v.mode === "dwell" && bay;
      const stopped = o.still || v.v < 0.4;
      const toBay = bay ? (bay.s - v.s + v.loop.length) % v.loop.length : 0;
      out.push({
        id: v.id,
        kmh: Math.round(v.v * 3.6),
        stopped,
        place: standing ? bay.name : street(v.x, v.z),
        next: standing || !bay || o.still ? null : bay.name,
        eta: Math.max(1, Math.round(toBay / (v.cruise * 0.82) + 2)),
        immo: v.immo,
        hidden: v.hid === 1,
      });
    }
    o.onStatus(out);
  }

  // ----- Pointer: a vehicle can be picked straight from the picture -----
  function hit(x: number, y: number): Vehicle | null {
    let best: Vehicle | null = null;
    let bestD = Infinity;
    for (const v of vehicles) {
      if (!v.pick) continue;
      const sp = HERO_SPRITES[v.kind];
      const cx = v.u * camS + camX;
      const cy = (v.w - sp.h * COS_EL * view.ppm * 0.5) * camS + camY;
      // Vehicles are small from this height: the target is never under 48px across.
      const reach = Math.max(24, sp.l * view.ppm * camS * 0.5);
      const d = Math.hypot(x - cx, y - cy);
      if (d <= reach && d < bestD) {
        best = v;
        bestD = d;
      }
    }
    return best;
  }
  let hovering = false;
  let hoverX = 0;
  let hoverY = 0;
  let cursor = "";
  const onClick = (e: MouseEvent) => {
    if (!ready || e.target !== stage) return;
    const v = hit(e.offsetX, e.offsetY);
    if (v) o.onPick(v.id);
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    hovering = e.target === stage;
    hoverX = e.offsetX;
    hoverY = e.offsetY;
  };
  const onLeave = () => {
    hovering = false;
  };
  function hover() {
    const want = hovering && hit(hoverX, hoverY) ? "pointer" : "";
    if (want !== cursor) {
      cursor = want;
      stage.style.cursor = want;
    }
  }

  // ----- Loop -----
  let raf = 0;
  let last = 0;
  let sinceReport = 1;
  let onScreen = true;
  function schedule() {
    if (alive && ready && onScreen && !document.hidden && !raf) raf = requestAnimationFrame(frame);
  }
  function frame(now: number) {
    raf = 0;
    if (!alive) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    step(dt, now);
    if (!o.still || dirty) {
      place(dt);
      render();
      dirty = false;
    }
    hover();
    sinceReport += dt;
    if (sinceReport > 0.25) {
      sinceReport = 0;
      report();
    }
    schedule();
  }
  const wake = () => {
    last = 0;
    schedule();
  };

  const io = new IntersectionObserver(
    ([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen) wake();
    },
    { rootMargin: "80px" },
  );
  io.observe(stage);
  const ro = new ResizeObserver(([e]) => {
    measure(e.contentRect.width, e.contentRect.height);
    // The canvas was cleared by the resize: draw again before the next paint.
    if (ready) {
      place(0);
      render();
      dirty = false;
    }
  });
  ro.observe(stage);
  document.addEventListener("visibilitychange", wake);
  stage.addEventListener("click", onClick);
  stage.addEventListener("pointermove", onMove);
  stage.addEventListener("pointerleave", onLeave);

  // ----- Pictures: fetched and decoded off the main thread, then the district comes alive -----
  (async () => {
    const src = city.currentSrc || city.src;
    const found = /city-(wide|tall)-(\d+)\.(avif|webp)/.exec(src);
    const fallback = viewName === "wide" ? 1600 : 1080;
    const overUrl = found ? `/v2/hero/over-${viewName}-${found[1] === viewName ? found[2] : fallback}.${found[3]}` : `/v2/hero/over-${viewName}-${fallback}.webp`;
    const frontLoading = loadPicture(overUrl).catch(() => null);
    const loaded = await Promise.all(KINDS.map((kind) => loadPicture(`/v2/hero/${kind}@${res}.${ext}`)));
    const front = await frontLoading;
    if (!alive) return;
    KINDS.forEach((kind, i) => {
      const sp = HERO_SPRITES[kind];
      sheets[kind] = { pic: loaded[i], cw: (sp.cw * res) / 2, ch: (sp.ch * res) / 2 };
    });
    if (front) {
      over.width = "naturalWidth" in front ? front.naturalWidth : front.width;
      over.height = "naturalHeight" in front ? front.naturalHeight : front.height;
      over.getContext("2d")?.drawImage(front, 0, 0);
      await breath();
      if (!alive) return;
    }
    for (const el of [world, top]) {
      el.style.width = `${view.w}px`;
      el.style.height = `${view.h}px`;
      el.setAttribute("data-live", "");
    }
    ring.style.width = `${16 * view.ppm}px`;
    ring.style.height = `${16 * view.ppm * SIN_EL}px`;
    // Each vehicle's first picture is made a few at a time, so no single task holds the page up.
    place(0);
    const level = levelNow();
    for (let i = 0; i < vehicles.length; i++) {
      compose(vehicles[i], level);
      if (i % 4 === 3) {
        await breath();
        if (!alive) return;
      }
    }
    ready = true;
    place(0);
    render();
    dirty = false;
    canvas.setAttribute("data-live", "");
    report();
    schedule();
  })().catch(() => {
    if (alive) o.onError();
  });

  return {
    select(id) {
      selected = id ? vehicles.find((v) => v.id === id) ?? null : null;
      label.hidden = !selected;
      ring.style.display = selected ? "block" : "none";
      if (selected && selected.mode === "dwell" && selected.dwell < 8) selected.dwell = 8;
      const f = o.focus();
      focusX = f.x;
      focusY = f.y;
      dirty = true;
      if (ready) report();
    },
    immobilize(id) {
      const v = vehicles.find((x) => x.id === id);
      if (!v || !ready) return { ok: false, kmh: 0 };
      if (!o.still && (v.mode !== "dwell" || v.v > 0.4)) return { ok: false, kmh: Math.max(1, Math.round(v.v * 3.6)) };
      if (v.immo === "none") {
        v.immo = "queued";
        v.immoAt = performance.now();
      }
      return { ok: true };
    },
    mobilize(id) {
      const v = vehicles.find((x) => x.id === id);
      if (v && v.immo === "held") {
        v.immo = "freeing";
        v.immoAt = performance.now();
      }
    },
    destroy() {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", wake);
      stage.removeEventListener("click", onClick);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      stage.style.cursor = "";
      canvas.removeAttribute("data-live");
      ctx?.setTransform(1, 0, 0, 1, 0, 0);
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      over.width = 1;
      over.height = 1;
      ring.style.display = "none";
      label.hidden = true;
      for (const el of [world, top]) {
        el.removeAttribute("data-live");
        el.style.transform = "";
        el.style.width = "";
        el.style.height = "";
      }
    },
  };
}
