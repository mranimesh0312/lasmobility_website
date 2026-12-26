/**
 * Procedural surfaces for the hero city: facades with their own lit windows,
 * roofs, asphalt and paving. Everything is drawn to canvases at build time.
 */
import * as THREE from "three";

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")];
}

function tex(c, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

const rgb = (r, g, b, k = 1) => `rgb(${Math.round(r * k)},${Math.round(g * k)},${Math.round(b * k)})`;

/** Fine speckle so flat fills do not look like plastic. */
function speckle(ctx, w, h, rng, amount, alpha) {
  const n = Math.floor(w * h * amount);
  for (let i = 0; i < n; i++) {
    const v = rng() < 0.5 ? 0 : 255;
    ctx.fillStyle = `rgba(${v},${v},${v},${alpha * rng()})`;
    ctx.fillRect(rng() * w, rng() * h, 1 + rng() * 2, 1 + rng() * 2);
  }
}

/** Rain streaks down a wall. */
function streaks(ctx, w, h, rng, count) {
  for (let i = 0; i < count; i++) {
    const x = rng() * w;
    const len = h * (0.15 + rng() * 0.5);
    const g = ctx.createLinearGradient(0, 0, 0, len);
    g.addColorStop(0, `rgba(40,36,30,${0.1 + rng() * 0.16})`);
    g.addColorStop(1, "rgba(40,36,30,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x, rng() * h * 0.5, 1 + rng() * 3, len);
  }
}

const WARM = [255, 200, 132];
const COOL = [255, 238, 210];
const WALLS = [
  [214, 204, 182],
  [198, 200, 196],
  [224, 216, 200],
  [186, 196, 200],
  [206, 188, 162],
  [176, 170, 160],
];

const BW = 28; // pixels per bay
const FH = 36; // pixels per floor

/**
 * One facade: colour, roughness/metalness, window light and pane tilt.
 * Row 0 of the canvas is the top floor; the last row is the ground floor.
 */
export function makeFacade(style, bays, floors, seed, envMap, opts = {}) {
  const rng = mulberry32(seed);
  const W = bays * BW;
  const H = floors * FH;
  const [cA, a] = canvas(W, H);
  const [cO, o] = canvas(W, H);
  const [cE, e] = canvas(W, H);
  const [cN, n] = canvas(W, H);
  e.fillStyle = "#000";
  e.fillRect(0, 0, W, H);
  n.fillStyle = "rgb(128,128,255)";
  n.fillRect(0, 0, W, H);

  const litBase = opts.lit ?? 0.34;
  const wall = opts.wall ?? WALLS[Math.floor(rng() * WALLS.length)];
  const orm = (rough, metal) => `rgb(255,${Math.round(rough * 255)},${Math.round(metal * 255)})`;

  const light = (x, y, w, h, floorWarm, k) => {
    const c = floorWarm ? WARM : COOL;
    e.fillStyle = rgb(c[0], c[1], c[2], k);
    e.fillRect(x, y, w, h);
    // Ceiling brighter than the desks below it.
    e.fillStyle = `rgba(0,0,0,0.35)`;
    e.fillRect(x, y + h * 0.55, w, h * 0.45);
  };

  if (style === "glass") {
    a.fillStyle = rgb(36, 42, 46);
    a.fillRect(0, 0, W, H);
    o.fillStyle = orm(0.5, 0.8);
    o.fillRect(0, 0, W, H);
    const tint = opts.tint ?? [150, 176, 186];
    for (let f = 0; f < floors; f++) {
      const y = f * FH;
      const floorLit = rng() < 0.22 ? 0.75 : rng() < 0.3 ? 0.04 : litBase;
      const warm = rng() < 0.55;
      a.fillStyle = rgb(62, 76, 82);
      a.fillRect(0, y, W, 7);
      o.fillStyle = orm(0.35, 0.9);
      o.fillRect(0, y, W, 7);
      for (let b = 0; b < bays; b++) {
        const x = b * BW;
        const k = 0.86 + rng() * 0.28;
        a.fillStyle = rgb(tint[0], tint[1], tint[2], k);
        a.fillRect(x + 1.5, y + 8, BW - 3, FH - 8);
        o.fillStyle = orm(0.1 + rng() * 0.1, 0.5);
        o.fillRect(x + 1.5, y + 8, BW - 3, FH - 8);
        n.fillStyle = `rgb(${128 + Math.round((rng() - 0.5) * 16)},${128 + Math.round((rng() - 0.5) * 16)},255)`;
        n.fillRect(x + 1.5, y + 8, BW - 3, FH - 8);
        if (rng() < floorLit) light(x + 2.5, y + 9, BW - 5, FH - 10, warm, 0.45 + rng() * 0.55);
      }
    }
    // Double-height lobby, lit.
    const ly = (floors - 2) * FH + 8;
    e.fillStyle = rgb(255, 214, 160, 0.5);
    e.fillRect(BW * 1.2, ly, W - BW * 2.4, FH * 2 - 12);
    for (let b = 2; b < bays - 1; b += 2) {
      e.fillStyle = "#000";
      e.fillRect(b * BW - 1.5, ly, 3, FH * 2);
    }
  } else if (style === "ribbon") {
    a.fillStyle = rgb(wall[0], wall[1], wall[2]);
    a.fillRect(0, 0, W, H);
    o.fillStyle = orm(0.92, 0);
    o.fillRect(0, 0, W, H);
    speckle(a, W, H, rng, 0.05, 0.07);
    streaks(a, W, H, rng, bays);
    for (let f = 0; f < floors; f++) {
      const y = f * FH + 7;
      const h = FH * 0.52;
      const floorLit = rng() < 0.25 ? 0.7 : litBase;
      const warm = rng() < 0.6;
      for (let b = 0; b < bays; b++) {
        const x = b * BW + 2;
        const w = BW - 4;
        a.fillStyle = rgb(50, 62, 70, 0.85 + rng() * 0.3);
        a.fillRect(x, y, w, h);
        o.fillStyle = orm(0.14, 0.55);
        o.fillRect(x, y, w, h);
        n.fillStyle = `rgb(${128 + Math.round((rng() - 0.5) * 12)},${128 + Math.round((rng() - 0.5) * 12)},255)`;
        n.fillRect(x, y, w, h);
        if (rng() < floorLit) light(x + 1, y + 1, w - 2, h - 2, warm, 0.4 + rng() * 0.6);
      }
      a.fillStyle = "rgba(0,0,0,0.22)";
      a.fillRect(0, y + h, W, 2); // shadow under the sill
    }
    groundFloor(a, o, e, W, H, bays, rng);
  } else if (style === "punched") {
    a.fillStyle = rgb(wall[0], wall[1], wall[2]);
    a.fillRect(0, 0, W, H);
    o.fillStyle = orm(0.94, 0);
    o.fillRect(0, 0, W, H);
    speckle(a, W, H, rng, 0.06, 0.08);
    for (let f = 0; f < floors; f++) {
      const y = f * FH;
      a.fillStyle = "rgba(0,0,0,0.12)";
      a.fillRect(0, y, W, 2); // floor band
      for (let b = 0; b < bays; b++) {
        const x = b * BW + 6;
        const wy = y + 9;
        const w = BW - 12;
        const h = 17;
        a.fillStyle = rgb(wall[0], wall[1], wall[2], 0.62);
        a.fillRect(x - 3, wy - 4, w + 6, 3); // sunshade
        a.fillStyle = rgb(44, 54, 60, 0.85 + rng() * 0.3);
        a.fillRect(x, wy, w, h);
        o.fillStyle = orm(0.2, 0.55);
        o.fillRect(x, wy, w, h);
        a.fillStyle = "rgba(0,0,0,0.3)";
        a.fillRect(x + w / 2 - 0.5, wy, 1, h);
        if (rng() < litBase) light(x + 1, wy + 1, w - 2, h - 2, rng() < 0.75, 0.4 + rng() * 0.6);
        if (rng() < 0.3) {
          a.fillStyle = rgb(190, 192, 190);
          a.fillRect(x + 2, wy + h + 2, 7, 4); // air-conditioner
          a.fillStyle = "rgba(0,0,0,0.3)";
          a.fillRect(x + 2, wy + h + 6, 7, 1);
        }
      }
    }
    streaks(a, W, H, rng, bays * 2);
    groundFloor(a, o, e, W, H, bays, rng);
  } else if (style === "acp") {
    a.fillStyle = rgb(150, 158, 162);
    a.fillRect(0, 0, W, H);
    o.fillStyle = orm(0.45, 0.55);
    o.fillRect(0, 0, W, H);
    for (let f = 0; f < floors; f++) {
      for (let b = 0; b < bays; b += 2) {
        const k = 0.92 + rng() * 0.16;
        a.fillStyle = rgb(150, 158, 162, k);
        a.fillRect(b * BW + 1, f * FH + 1, BW * 2 - 2, FH - 2);
      }
    }
    groundFloor(a, o, e, W, H, bays, rng, 2);
  } else {
    // Metal shed siding
    for (let x = 0; x < W; x += 4) {
      a.fillStyle = (x / 4) % 2 ? rgb(162, 172, 178) : rgb(140, 150, 156);
      a.fillRect(x, 0, 4, H);
    }
    o.fillStyle = orm(0.55, 0.5);
    o.fillRect(0, 0, W, H);
    streaks(a, W, H, rng, bays);
    for (let b = 1; b < bays - 1; b += 3) {
      a.fillStyle = rgb(70, 78, 84);
      a.fillRect(b * BW + 2, H - FH * 1.4, BW * 1.6, FH * 1.4); // roller door
      if (rng() < 0.5) {
        e.fillStyle = rgb(255, 214, 160, 0.8);
        e.fillRect(b * BW + 4, H - FH * 1.3, BW * 1.6 - 4, FH * 1.3);
      }
    }
  }

  const material = new THREE.MeshStandardMaterial({
    map: tex(cA),
    roughnessMap: tex(cO, false),
    metalnessMap: tex(cO, false),
    roughness: 1,
    metalness: 1,
    emissiveMap: tex(cE),
    emissive: 0xffffff,
    emissiveIntensity: opts.glow ?? 2.4,
    normalMap: tex(cN, false),
    envMap,
    envMapIntensity: 1,
  });
  return { material, bays, floors };
}

/** Shopfronts: lit glass with a blank fascia above, in muted colours. */
function groundFloor(a, o, e, W, H, bays, rng, rows = 1) {
  const y = H - FH * rows;
  const h = FH * rows;
  const fascias = [
    [70, 110, 116],
    [128, 60, 52],
    [58, 70, 96],
    [150, 120, 60],
    [84, 84, 80],
    [46, 92, 70],
  ];
  for (let b = 0; b < bays; ) {
    const span = 1 + Math.floor(rng() * 3);
    const x = b * BW + 1.5;
    const w = Math.min(span, bays - b) * BW - 3;
    const f = fascias[Math.floor(rng() * fascias.length)];
    a.fillStyle = rgb(f[0], f[1], f[2]);
    a.fillRect(x, y + 1, w, 8);
    a.fillStyle = rgb(40, 46, 50);
    a.fillRect(x, y + 10, w, h - 12);
    o.fillStyle = "rgb(255,40,140)";
    o.fillRect(x, y + 10, w, h - 12);
    if (rng() < 0.82) {
      const k = 0.55 + rng() * 0.45;
      e.fillStyle = rgb(255, 206 + rng() * 30, 150 + rng() * 60, k);
      e.fillRect(x + 1, y + 11, w - 2, h - 15);
      e.fillStyle = rgb(f[0], f[1], f[2], 0.5);
      e.fillRect(x, y + 1, w, 8);
    }
    b += span;
  }
}

// ---------- Ground and roof surfaces ----------

export function asphaltTexture(seed) {
  const rng = mulberry32(seed);
  const [c, g] = canvas(512, 512);
  g.fillStyle = rgb(72, 75, 80);
  g.fillRect(0, 0, 512, 512);
  speckle(g, 512, 512, rng, 0.35, 0.07);
  for (let i = 0; i < 26; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const r = 20 + rng() * 70;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    const v = rng() < 0.5 ? 20 : 86;
    grad.addColorStop(0, `rgba(${v},${v},${v},${0.1 + rng() * 0.12})`);
    grad.addColorStop(1, `rgba(${v},${v},${v},0)`);
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return tex(c);
}

/** Paving: a grid of slabs with slight tone differences. `cell` in pixels of a 256 tile. */
export function pavingTexture(seed, base, cell, joint = 0.2) {
  const rng = mulberry32(seed);
  const [c, g] = canvas(256, 256);
  g.fillStyle = rgb(base[0], base[1], base[2], 1 - joint);
  g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += cell) {
    for (let x = 0; x < 256; x += cell) {
      g.fillStyle = rgb(base[0], base[1], base[2], 0.93 + rng() * 0.14);
      g.fillRect(x + 1, y + 1, cell - 1.5, cell - 1.5);
    }
  }
  speckle(g, 256, 256, rng, 0.2, 0.06);
  return tex(c);
}

export function roofTexture(seed, base) {
  const rng = mulberry32(seed);
  const [c, g] = canvas(256, 256);
  g.fillStyle = rgb(base[0], base[1], base[2]);
  g.fillRect(0, 0, 256, 256);
  speckle(g, 256, 256, rng, 0.3, 0.08);
  for (let i = 0; i < 14; i++) {
    const x = rng() * 256;
    const y = rng() * 256;
    const r = 14 + rng() * 50;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, `rgba(30,28,24,${0.08 + rng() * 0.14})`);
    grad.addColorStop(1, "rgba(30,28,24,0)");
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return tex(c);
}

export function grassTexture(seed) {
  const rng = mulberry32(seed);
  const [c, g] = canvas(256, 256);
  g.fillStyle = rgb(62, 84, 46);
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const k = 0.75 + rng() * 0.5;
    g.fillStyle = rgb(62, 84, 46, k);
    g.fillRect(rng() * 256, rng() * 256, 2 + rng() * 5, 2 + rng() * 5);
  }
  return tex(c);
}

/** Corrugated sheet for shed roofs. */
export function sheetTexture() {
  const [c, g] = canvas(64, 64);
  for (let x = 0; x < 64; x += 4) {
    g.fillStyle = (x / 4) % 2 ? rgb(150, 160, 166) : rgb(128, 138, 144);
    g.fillRect(x, 0, 4, 64);
  }
  return tex(c);
}

/** Soft disc for lamp light on the ground. */
export function glowTexture() {
  const [c, g] = canvas(128, 128);
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,200,130,1)");
  grad.addColorStop(0.25, "rgba(255,190,120,0.55)");
  grad.addColorStop(0.6, "rgba(255,180,110,0.16)");
  grad.addColorStop(1, "rgba(255,170,100,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
