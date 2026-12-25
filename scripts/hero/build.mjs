/**
 * Final outputs: city pictures, overlays, sprite sheets and data/heroWorld.ts.
 * Called by render.mjs (`node scripts/hero/render.mjs all`).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { BAYS, CAMERA, FLEET, LOOPS, SUN, TRAFFIC, VIEWS, bayFrame, sunDirection, viewMatrix } from "./world.mjs";
import { VEHICLE_SIZE } from "./vehicles.mjs";
import { png } from "./render.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ROOT, "public/v2/hero");
const KINDS = ["truck", "reefer", "bus", "van", "car"];
const r2 = (v) => Math.round(v * 100) / 100;
const kb = (file) => `${Math.round(fs.statSync(file).size / 1024)} KB`;

async function save(buffer, name, width, { avif = 52, webp = 76, alpha = false } = {}) {
  let img = sharp(buffer);
  const meta = await img.metadata();
  if (width && width !== meta.width) img = img.resize({ width, kernel: "lanczos3" });
  const a = path.join(OUT, `${name}.avif`);
  const w = path.join(OUT, `${name}.webp`);
  await img.clone().avif({ quality: avif, effort: 7, chromaSubsampling: "4:2:0" }).toFile(a);
  await img.clone().webp({ quality: webp, effort: 6, alphaQuality: 62, smartSubsample: true }).toFile(w);
  console.log(`  ${name}: avif ${kb(a)}, webp ${kb(w)}`);
}

/**
 * The upper part of the phone picture always sits under the dark band that
 * carries the headline, and no vehicle a phone can follow drives there (see
 * the scrim in Hero.module.css and the `tall` fleet in world.mjs). Detail in
 * it is never seen, so it is blurred away before encoding: the first picture a
 * phone downloads is about a third lighter and looks the same.
 */
const SOFT_UNTIL = 0.33;
const SHARP_FROM = 0.46;
async function softenTop(buffer) {
  const { width, height } = await sharp(buffer).metadata();
  const soft = await sharp(buffer)
    .blur(Math.max(2, width / 64))
    .toBuffer();
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="${SOFT_UNTIL}" stop-color="#fff"/><stop offset="${SHARP_FROM}" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`
  );
  const top = await sharp(soft).ensureAlpha().composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
  return sharp(buffer).composite([{ input: top }]).png().toBuffer();
}

const CITY_SIZES = [
  ["wide", [2400, 1600]],
  ["tall", [1080, 720]],
];

async function saveCity(name, city) {
  const picture = name === "tall" ? await softenTop(city) : city;
  for (const w of CITY_SIZES.find((c) => c[0] === name)[1]) {
    await save(picture, `city-${name}-${w}`, w, name === "wide" ? { avif: 47, webp: 72 } : { avif: 50, webp: 74 });
  }
}

/** Encodes the city pictures again from the lossless copies the last full render kept. */
export async function encodeCities() {
  for (const [name] of CITY_SIZES) {
    const file = path.join(ROOT, ".hero-preview", `city-${name}.png`);
    if (!fs.existsSync(file)) throw new Error(`${file} is missing: run "node scripts/hero/render.mjs all" first.`);
    await saveCity(name, fs.readFileSync(file));
  }
}

export async function buildAll(page, look) {
  fs.mkdirSync(OUT, { recursive: true });
  const keep = path.join(ROOT, ".hero-preview");
  fs.mkdirSync(keep, { recursive: true });

  for (const [name, sizes] of CITY_SIZES) {
    const info = await page.evaluate(([v, o]) => window.hero.exposeCity(v, o), [name, { ...look, scale: 1 }]);
    console.log(`city ${name}: ${info.w}x${info.h} in ${info.ms} ms`);
    const city = png(await page.evaluate((o) => window.hero.develop(o, false), look));
    const over = png(await page.evaluate((o) => window.hero.develop(o, true), look));
    fs.writeFileSync(path.join(keep, `city-${name}.png`), city);
    fs.writeFileSync(path.join(keep, `over-${name}.png`), over);
    await saveCity(name, city);
    for (const w of sizes) await save(over, `over-${name}-${w}`, w, { avif: 50, webp: 74, alpha: true });
  }

  const sprites = {};
  for (const kind of KINDS) {
    const s = await page.evaluate(([k, o]) => window.hero.sprites(k, o), [kind, look]);
    const buf = png(s.png);
    fs.writeFileSync(path.join(keep, `sprite-${kind}.png`), buf);
    await save(buf, `${kind}@2`, null, { avif: 46, webp: 72, alpha: true });
    await save(buf, `${kind}@1`, (s.cw * s.cols) / 2, { avif: 52, webp: 76, alpha: true });
    const size = VEHICLE_SIZE[kind];
    sprites[kind] = { cw: s.cw, ch: s.ch, ax: s.anchorX, ay: s.anchorY, l: size.l, w: size.w, h: size.h };
  }

  const flags = await page.evaluate(() => window.hero.flags());
  const S = sunDirection();
  const views = {};
  for (const [name, v] of Object.entries(VIEWS)) views[name] = { w: v.w, h: v.h, ppm: v.ppm, m: viewMatrix(v).map((n) => Math.round(n * 10000) / 10000) };
  const loops = {};
  for (const lane of LOOPS) {
    const f = flags.loops[lane.id];
    loops[lane.id] = { length: lane.length, pts: lane.pts.flatMap((p, i) => [p.x, p.z, p.s, f[i][0], f[i][1], f[i][2]]) };
  }
  const bays = BAYS.map((b) => {
    const f = bayFrame(b);
    const g = flags.bays[b.id];
    return { id: b.id, loop: b.loop, name: b.name, x: b.x, z: b.z, s: f.s, depth: b.depth, length: b.length, lx: f.lx, lz: f.lz, sun: g[0], sky: g[1], hidden: g[2] };
  });

  const ts = `// Generated by scripts/hero/render.mjs from scripts/hero/world.mjs. Do not edit by hand:
// change the world file and run \`node scripts/hero/render.mjs all\`, so the picture and the lanes stay in step.

export type HeroViewName = "wide" | "tall";
export type HeroKind = "truck" | "reefer" | "bus" | "van" | "car";

/** px = m[0]*x + m[1]*z + m[2]*y + m[3]; py = m[4]*x + m[5]*z + m[6]*y + m[7]. Metres in, image pixels out. */
export const HERO_VIEWS: Record<HeroViewName, { w: number; h: number; ppm: number; m: number[] }> = ${JSON.stringify(views)};

/** Sprite sheets are drawn at this many pixels per metre ("@2"); "@1" is half. */
export const HERO_SPRITE_PPM = 12.8;
export const HERO_HEADINGS = 32;

/** Where the shadow of a point one metre up falls on the ground: [east, south] in metres. */
export const HERO_SHADOW: [number, number] = [${r2(-S.x / S.y)}, ${r2(-S.z / S.y)}];

/** Cell size and ground anchor of each sprite sheet at "@2", and the vehicle's size in metres. */
export const HERO_SPRITES: Record<HeroKind, { cw: number; ch: number; ax: number; ay: number; l: number; w: number; h: number }> = ${JSON.stringify(sprites)};

/**
 * Lane loops. \`pts\` holds six numbers per point: x, z (metres), distance along the loop,
 * sunlight (0 to 1), open sky (0 to 1), and 1 when a building hides a vehicle there.
 */
export const HERO_LOOPS: Record<string, { length: number; pts: number[] }> = ${JSON.stringify(loops)};

export const HERO_BAYS: {
  id: string;
  loop: string;
  name: string;
  x: number;
  z: number;
  s: number;
  depth: number;
  length: number;
  lx: number;
  lz: number;
  sun: number;
  sky: number;
  hidden: number;
}[] = ${JSON.stringify(bays)};

/** Vehicles the visitor can follow. Names and plates are made up for the demo. */
export const HERO_FLEET: {
  id: string;
  kind: HeroKind;
  plate: string;
  driver: string;
  loop: string;
  at: number;
  kmh: number;
  bays: string[];
  /** In the phone picture: false = plain traffic, an object = runs that loop instead. */
  tall?: false | { loop: string; at: number; bays: string[] };
}[] = ${JSON.stringify(FLEET)};

export const HERO_TRAFFIC: { kind: HeroKind; loop: string; at: number; kmh: number; tint: number }[] = ${JSON.stringify(TRAFFIC)};

export const HERO_CAMERA = ${JSON.stringify({ azimuth: CAMERA.azimuth, elevation: CAMERA.elevation, sun: SUN })};
`;
  fs.writeFileSync(path.join(ROOT, "data/heroWorld.ts"), ts);
  console.log(`data/heroWorld.ts: ${kb(path.join(ROOT, "data/heroWorld.ts"))}`);
  writeFleet();
}

/**
 * The short list the control panel shows. Kept apart from heroWorld.ts so the
 * page can draw the panel without downloading the lane data.
 */
export function writeFleet() {
  const list = FLEET.map((f) => ({ id: f.id, kind: f.kind, plate: f.plate, driver: f.driver, phone: f.tall !== false }));
  const ts = `// Generated by scripts/hero/render.mjs from scripts/hero/world.mjs. Do not edit by hand.

/** Vehicles the visitor can follow in the hero. Plates and drivers are made up for the demo. */
/** \`phone\` is false for the two that drive beyond the edges of the phone picture. */
export const HERO_FLEET_LIST: { id: string; kind: "truck" | "reefer" | "bus" | "van"; plate: string; driver: string; phone: boolean }[] = ${JSON.stringify(list)};
`;
  fs.writeFileSync(path.join(ROOT, "data/heroFleet.ts"), ts);
  console.log("data/heroFleet.ts written");
}
