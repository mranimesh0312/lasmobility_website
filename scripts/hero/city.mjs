/**
 * Builds the hero district as a three.js scene: an Indian business district
 * around one junction. Low buildings stand on the camera's side of the
 * streets so the lanes stay in view; the towers stand behind them.
 */
import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { AVE_A, AVE_B, BAYS, BLOCKS, EAST_X, EXTENT, NORTH_Z, SIDE, SOUTH_Z, WEST_X, bayFrame } from "./world.mjs";
import {
  asphaltTexture,
  glowTexture,
  grassTexture,
  makeFacade,
  mulberry32,
  pavingTexture,
  roofTexture,
  sheetTexture,
} from "./textures.mjs";
import { buildVehicle } from "./vehicles.mjs";

const FLOOR = 3.9;
const BAY = 3.0;
const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
const UNIT_CYL = new THREE.CylinderGeometry(1, 1, 1, 14);

/** Many small solids in one mesh, coloured per vertex. */
class Batch {
  constructor(noise = 0, seed = 5) {
    this.geos = [];
    this.noise = noise;
    this.rng = mulberry32(seed);
  }
  add(geo, color, matrix) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(matrix);
    const c = new THREE.Color(color);
    const n = g.attributes.position.count;
    const col = new Float32Array(n * 3);
    for (let i = 0; i < n; i += 3) {
      // One tone per triangle, so foliage reads as leaves and not as a smooth ball.
      const k = 1 + (this.rng() - 0.5) * this.noise;
      for (let j = i; j < i + 3 && j < n; j++) {
        col[j * 3] = c.r * k;
        col[j * 3 + 1] = c.g * k;
        col[j * 3 + 2] = c.b * k;
      }
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    this.geos.push(g);
  }
  box(cx, cy, cz, sx, sy, sz, color, rotY = 0) {
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(cx, cy, cz),
      new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotY),
      new THREE.Vector3(sx, sy, sz)
    );
    this.add(UNIT_BOX, color, m);
  }
  cyl(cx, cy, cz, r, h, color) {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(cx, cy, cz), new THREE.Quaternion(), new THREE.Vector3(r, h, r));
    this.add(UNIT_CYL, color, m);
  }
  mesh(material, shadows = true) {
    if (!this.geos.length) return new THREE.Group();
    const mesh = new THREE.Mesh(mergeGeometries(this.geos), material);
    mesh.castShadow = shadows;
    mesh.receiveShadow = true;
    return mesh;
  }
}

export function buildCity({ envMap, vehicleMats, seed = 7 }) {
  const rng = mulberry32(seed);
  const rand = (a, b) => a + rng() * (b - a);
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  const scene = new THREE.Scene();
  const emissive = [...vehicleMats.emissive];
  const env = [...vehicleMats.env];
  /** Solids that can hide a vehicle or put it in shadow: used for the lane flags. */
  const boxes = [];
  const spheres = [];
  const glow = new THREE.Group(); // lamp light on the ground, drawn in the light pass only
  scene.add(glow);

  const std = (o) => new THREE.MeshStandardMaterial(o);
  const solid = std({ vertexColors: true, roughness: 0.85 });
  const metal = std({ vertexColors: true, roughness: 0.4, metalness: 0.7, envMap, envMapIntensity: 1 });
  const paint = std({ vertexColors: true, roughness: 0.8 });
  const lampMat = std({ color: 0xffffff, emissive: 0xffd9a0, emissiveIntensity: 9 });
  const signalMat = std({ color: 0x331111, emissive: 0xff3b2a, emissiveIntensity: 5 });
  emissive.push(lampMat, signalMat);
  env.push(metal);

  const props = new Batch(0.06, 31); // concrete, plaster, plastic
  const steel = new Batch(0.04, 32); // poles, tanks, plant
  const marks = new Batch(0.1, 33); // road paint
  const leaves = new Batch(0.5, 34);

  // ---------- Ground ----------

  const asphalt = asphaltTexture(11);
  const W = EXTENT.x1 - EXTENT.x0;
  const D = EXTENT.z1 - EXTENT.z0;
  asphalt.repeat.set(W / 40, D / 40);
  const asphaltMat = std({ map: asphalt, roughness: 0.9 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(W, D), asphaltMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set((EXTENT.x0 + EXTENT.x1) / 2, 0, (EXTENT.z0 + EXTENT.z1) / 2);
  ground.receiveShadow = true;
  scene.add(ground);

  const pavers = pavingTexture(21, [150, 146, 138], 32);
  pavers.repeat.set(0.25, 0.25);
  const paverMat = std({ map: pavers, roughness: 0.9 });
  const stoneMat = std({ map: pavingTexture(22, [176, 170, 158], 64, 0.12), roughness: 0.82 });
  const concreteMat = std({ map: pavingTexture(23, [132, 132, 128], 128, 0.08), roughness: 0.9 });
  const grassMat = std({ map: grassTexture(24), roughness: 1 });
  const lotMat = std({ map: asphaltTexture(12), roughness: 0.95 });
  const bayMat = std({ map: asphaltTexture(13), roughness: 0.9 });

  /** A flat slab lying on the ground: x0..x1, z0..z1, top at y. */
  function slab(mat, x0, x1, z0, z1, y, tile = 8) {
    const geo = new THREE.BoxGeometry(x1 - x0, 0.3, z1 - z0);
    const uv = geo.attributes.uv;
    for (let i = 8; i < 12; i++) uv.setXY(i, (uv.getX(i) * (x1 - x0)) / tile, (uv.getY(i) * (z1 - z0)) / tile);
    const m = new THREE.Mesh(geo, mat);
    m.position.set((x0 + x1) / 2, y - 0.15, (z0 + z1) / 2);
    m.receiveShadow = true;
    scene.add(m);
    return m;
  }

  /** Raised footpath plate around a block, with rounded corners. */
  function plate(x0, x1, z0, z1) {
    const r = 5;
    const s = new THREE.Shape();
    s.moveTo(x0 + r, -z0);
    s.lineTo(x1 - r, -z0);
    s.quadraticCurveTo(x1, -z0, x1, -z0 - r);
    s.lineTo(x1, -z1 + r);
    s.quadraticCurveTo(x1, -z1, x1 - r, -z1);
    s.lineTo(x0 + r, -z1);
    s.quadraticCurveTo(x0, -z1, x0, -z1 + r);
    s.lineTo(x0, -z0 - r);
    s.quadraticCurveTo(x0, -z0, x0 + r, -z0);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: false, curveSegments: 6 });
    geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, paverMat);
    m.receiveShadow = m.castShadow = true;
    scene.add(m);
  }

  // Street grid: centre lines and half carriageway widths.
  const XS = [
    { c: -245, hc: 7 },
    { c: WEST_X, hc: SIDE.half - SIDE.footpath },
    { c: 0, hc: AVE_B.half - AVE_B.footpath, median: AVE_B.median },
    { c: EAST_X, hc: SIDE.half - SIDE.footpath },
    { c: 225, hc: 7 },
  ];
  const ZS = [
    { c: -235, hc: 7 },
    { c: NORTH_Z, hc: SIDE.half - SIDE.footpath },
    { c: 0, hc: AVE_A.half - AVE_A.footpath, median: AVE_A.median },
    { c: SOUTH_Z, hc: SIDE.half - SIDE.footpath },
    { c: 219, hc: 7 },
  ];
  // Plates fill the gaps between carriageways.
  const xEdges = [EXTENT.x0 - 20, ...XS.flatMap((s) => [s.c - s.hc, s.c + s.hc]), EXTENT.x1 + 20];
  const zEdges = [EXTENT.z0 - 20, ...ZS.flatMap((s) => [s.c - s.hc, s.c + s.hc]), EXTENT.z1 + 20];
  const cells = [];
  for (let i = 0; i < xEdges.length; i += 2) {
    for (let j = 0; j < zEdges.length; j += 2) {
      plate(xEdges[i], xEdges[i + 1], zEdges[j], zEdges[j + 1]);
      cells.push({ i: i / 2, j: j / 2, x0: xEdges[i], x1: xEdges[i + 1], z0: zEdges[j], z1: zEdges[j + 1] });
    }
  }

  // ---------- Road paint ----------

  const WHITE = 0xbfc2be;
  const YELLOW = 0xb09a52;
  const junctionGap = (centres, pad) => centres.map((s) => [s.c - s.hc - pad, s.c + s.hc + pad]);
  function runs(from, to, gaps) {
    const out = [];
    let a = from;
    for (const [g0, g1] of gaps.slice().sort((p, q) => p[0] - q[0])) {
      if (g0 > a) out.push([a, Math.min(g0, to)]);
      a = Math.max(a, g1);
    }
    if (a < to) out.push([a, to]);
    return out;
  }
  function lineX(z, width, dash, gap, color = WHITE) {
    for (const [a, b] of runs(EXTENT.x0, EXTENT.x1, junctionGap(XS, 10))) {
      if (!dash) marks.box((a + b) / 2, 0.012, z, b - a, 0.02, width, color);
      else for (let x = a; x + dash <= b; x += dash + gap) marks.box(x + dash / 2, 0.012, z, dash, 0.02, width, color);
    }
  }
  function lineZ(x, width, dash, gap, color = WHITE) {
    for (const [a, b] of runs(EXTENT.z0, EXTENT.z1, junctionGap(ZS, 10))) {
      if (!dash) marks.box(x, 0.012, (a + b) / 2, width, 0.02, b - a, color);
      else for (let z = a; z + dash <= b; z += dash + gap) marks.box(x, 0.012, z + dash / 2, width, 0.02, dash, color);
    }
  }
  for (const s of ZS) {
    if (s.median) {
      for (const k of [1, 2]) for (const sign of [-1, 1]) lineX(s.c + sign * (s.median / 2 + 3.5 * k), 0.2, 3, 6);
      for (const sign of [-1, 1]) lineX(s.c + sign * (s.hc - 0.25), 0.16, 0, 0);
      for (const sign of [-1, 1]) lineX(s.c + sign * (s.median / 2 + 0.3), 0.16, 0, 0, YELLOW);
    } else {
      lineX(s.c - 0.22, 0.14, 0, 0, YELLOW);
      lineX(s.c + 0.22, 0.14, 0, 0, YELLOW);
      for (const sign of [-1, 1]) lineX(s.c + sign * 3.5, 0.18, 3, 6);
    }
  }
  for (const s of XS) {
    if (s.median) {
      for (const sign of [-1, 1]) lineZ(s.c + sign * (s.median / 2 + 3.5), 0.2, 3, 6);
      for (const sign of [-1, 1]) lineZ(s.c + sign * (s.hc - 0.25), 0.16, 0, 0);
      for (const sign of [-1, 1]) lineZ(s.c + sign * (s.median / 2 + 0.3), 0.16, 0, 0, YELLOW);
    } else {
      lineZ(s.c - 0.22, 0.14, 0, 0, YELLOW);
      lineZ(s.c + 0.22, 0.14, 0, 0, YELLOW);
      for (const sign of [-1, 1]) lineZ(s.c + sign * 3.5, 0.18, 3, 6);
    }
  }
  // Crossings and stop lines at every junction.
  for (const xs of XS) {
    for (const zs of ZS) {
      for (const sign of [-1, 1]) {
        // Arms along x (east and west of the junction)
        const x = xs.c + sign * (xs.hc + 6.5);
        for (let z = zs.c - zs.hc + 0.6; z < zs.c + zs.hc - 0.6; z += 1.2) marks.box(x, 0.012, z + 0.3, 3, 0.02, 0.6, WHITE);
        // Traffic keeps left: the east arm is approached on its north half, the west arm on its south half.
        marks.box(x + sign * 2.6, 0.012, zs.c - (sign * zs.hc) / 2, 0.45, 0.02, zs.hc - 0.6, WHITE);
        // Arms along z (north and south of the junction)
        const z = zs.c + sign * (zs.hc + 6.5);
        for (let xx = xs.c - xs.hc + 0.6; xx < xs.c + xs.hc - 0.6; xx += 1.2) marks.box(xx + 0.3, 0.012, z, 0.6, 0.02, 3, WHITE);
        // The south arm is approached on its east half, the north arm on its west half.
        marks.box(xs.c + (sign * xs.hc) / 2, 0.012, z + sign * 2.6, xs.hc - 0.6, 0.02, 0.45, WHITE);
      }
    }
  }

  // ---------- Trees ----------

  const BLOB = (() => {
    const g = mergeVertices(new THREE.IcosahedronGeometry(1, 2));
    const p = g.attributes.position;
    const r = mulberry32(99);
    for (let i = 0; i < p.count; i++) {
      const k = 0.78 + r() * 0.44;
      p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.8, p.getZ(i) * k);
    }
    g.computeVertexNormals();
    return g;
  })();
  const GREENS = [0x3a5a2e, 0x466634, 0x33512a, 0x52703a, 0x415d28, 0x4a6332, 0x5a6f3a];
  function blob(x, y, z, r, color) {
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rng() * 0.5, rng() * 6.28, rng() * 0.5)),
      new THREE.Vector3(r, r * rand(0.8, 1.05), r)
    );
    leaves.add(BLOB, color, m);
    spheres.push({ x, y, z, r: r * 0.92 });
  }
  function tree(x, z, s = 1) {
    const h = rand(4.2, 6.4) * s;
    const r = rand(2.3, 3.4) * s;
    const color = pick(GREENS);
    props.box(x, h / 2, z, 0.36 * s, h, 0.36 * s, 0x4a3b2c);
    blob(x, h + r * 0.25, z, r, color);
    blob(x + rand(-1.3, 1.3) * s, h + r * 0.6, z + rand(-1.3, 1.3) * s, r * 0.7, pick(GREENS));
    blob(x + rand(-1.7, 1.7) * s, h + r * 0.05, z + rand(-1.7, 1.7) * s, r * 0.66, color);
    if (rng() < 0.6) blob(x + rand(-1.6, 1.6) * s, h + r * 0.35, z + rand(-1.6, 1.6) * s, r * 0.58, pick(GREENS));
  }
  function bush(x, z, s = 1) {
    blob(x, 0.75 * s, z, 0.95 * s, pick(GREENS));
  }

  // ---------- Medians, lamps, signals ----------

  const POOL_GEO = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const poolMat = new THREE.MeshBasicMaterial({
    map: glowTexture(),
    color: 0xffffff,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  glow.userData.material = poolMat;

  function lamp(x, z, dirX, dirZ, double = false) {
    steel.cyl(x, 4.6, z, 0.11, 9.2, 0x4b5257);
    for (const s of double ? [-1, 1] : [1]) {
      const ax = dirX * s;
      const az = dirZ * s;
      steel.box(x + ax * 1.1, 9.1, z + az * 1.1, Math.abs(ax) * 2.2 + 0.1, 0.1, Math.abs(az) * 2.2 + 0.1, 0x4b5257);
      const head = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(ax) * 0.7 + 0.3, 0.14, Math.abs(az) * 0.7 + 0.3), lampMat);
      head.position.set(x + ax * 2.2, 9.02, z + az * 2.2);
      scene.add(head);
      const pool = new THREE.Mesh(POOL_GEO, poolMat);
      pool.position.set(x + ax * 3.4, 0.24, z + az * 3.4);
      pool.scale.setScalar(15);
      glow.add(pool);
    }
  }

  // Avenue A median: planted, lamps with two arms.
  for (const [a, b] of runs(EXTENT.x0, EXTENT.x1, junctionGap(XS, 7))) {
    props.box((a + b) / 2, 0.14, 0, b - a, 0.28, AVE_A.median, 0x8f8d87);
    props.box((a + b) / 2, 0.3, 0, b - a - 1, 0.08, AVE_A.median - 0.8, 0x3f5433);
    for (let x = a + 6; x < b - 4; x += 30) lamp(x, 0, 0, 1, true);
    for (let x = a + 3; x < b - 2; x += 4.5) if (rng() < 0.8) bush(x + rand(-0.6, 0.6), 0, rand(0.7, 1.1));
  }
  // Avenue B median: narrow kerb with lamps.
  for (const [a, b] of runs(EXTENT.z0, EXTENT.z1, junctionGap(ZS, 7))) {
    props.box(0, 0.14, (a + b) / 2, AVE_B.median, 0.28, b - a, 0x8f8d87);
    for (let z = a + 8; z < b - 4; z += 32) lamp(0, z, 1, 0, true);
  }
  // Kerb lamps on the side streets.
  for (const s of ZS.filter((q) => !q.median)) {
    for (let x = EXTENT.x0 + 20; x < EXTENT.x1; x += 34) {
      if (XS.some((q) => Math.abs(q.c - x) < q.hc + 9)) continue;
      lamp(x, s.c + s.hc + 0.8, 0, -1);
    }
  }
  for (const s of XS.filter((q) => !q.median)) {
    for (let z = EXTENT.z0 + 24; z < EXTENT.z1; z += 34) {
      if (ZS.some((q) => Math.abs(q.c - z) < q.hc + 9)) continue;
      lamp(s.c - s.hc - 0.8, z, 1, 0);
    }
  }
  // Signals at the four corners of the main junction.
  for (const [sx, sz] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ]) {
    const x = sx * (AVE_B.half - 3.2);
    const z = sz * (AVE_A.half - 1.6);
    steel.cyl(x, 2.6, z, 0.1, 5.2, 0x33393d);
    steel.box(x, 5.0, z, 0.42, 1.1, 0.42, 0x16191b);
    const lens = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.26, 0.46), signalMat);
    lens.position.set(x, 5.32, z);
    scene.add(lens);
  }

  // ---------- Buildings ----------

  const roofMats = [
    [176, 172, 164],
    [150, 148, 142],
    [118, 116, 112],
    [146, 118, 100],
    [196, 192, 184],
    [128, 132, 130],
  ].map((c, i) => std({ map: roofTexture(40 + i, c), roughness: 0.92 }));

  /** Growing triangle lists, one per material, turned into one mesh each at the end. */
  const newGroup = () => ({ pos: [], nor: [], uv: [], col: [], idx: [] });
  const roofGroups = roofMats.map(() => newGroup());
  function quad(g, a, b, c, d, n, uvs, tint) {
    const base = g.pos.length / 3;
    g.pos.push(...a, ...b, ...c, ...d);
    for (let i = 0; i < 4; i++) {
      g.nor.push(...n);
      g.col.push(tint.r, tint.g, tint.b);
    }
    g.uv.push(...uvs);
    g.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  function groupMesh(g, material) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(g.pos, 3));
    geo.setAttribute("normal", new THREE.Float32BufferAttribute(g.nor, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(g.uv, 2));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(g.col, 3));
    geo.setIndex(g.idx);
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  }

  // A few facades per style, shared by many buildings. Each building picks its own
  // slice of the pattern and its own wall tint, so no two look the same.
  const SPEC = { glass: { floors: 18, n: 4 }, ribbon: { floors: 12, n: 4 }, punched: { floors: 12, n: 5 }, acp: { floors: 3, n: 2 }, shed: { floors: 2, n: 1 } };
  const FAC_BAYS = 16;
  let facadeSeed = 300;
  const facades = new Map();
  function facadeFor(style, opts, unique) {
    const spec = SPEC[style];
    const key = unique ? "u" + facadeSeed : style + "|" + Math.floor(rng() * spec.n);
    if (!facades.has(key)) {
      const base = unique ? opts : { wall: [236, 232, 224], ...opts };
      const f = makeFacade(style, FAC_BAYS, unique && opts.floors ? opts.floors : spec.floors, facadeSeed++, envMap, base);
      f.material.vertexColors = true;
      emissive.push(f.material);
      env.push(f.material);
      facades.set(key, { ...f, group: newGroup() });
    }
    return facades.get(key);
  }

  const PLASTER = [0xe2d8c0, 0xdedcd4, 0xe3d3a2, 0xd9b3a1, 0xbfcfd9, 0xc5d6c4, 0xb9b7b0, 0xcfae7a, 0xc9998a, 0xd8d2c6, 0xe6e0d2];
  const plaster = () => new THREE.Color(pick(PLASTER)).multiplyScalar(rand(0.86, 1.0));
  const neutral = () => new THREE.Color().setScalar(rand(0.86, 1.04));

  /**
   * One box of a building. Returns the height of its roof.
   * 'ledge': 0 none, 1 sunshades over the windows, 2 balconies.
   */
  function building({ x0, x1, z0, z1, floors, style, base = 0, opts = {}, unique = false, tint, roof = true, level = 1, ledge = 0 }) {
    const fac = facadeFor(style, { ...opts, floors: unique ? floors : undefined }, unique);
    const F = fac.floors;
    const upper = base > 0 && F > 2; // upper parts skip the shopfront row
    const f = Math.min(floors, F - (upper ? 1 : 0));
    const y0 = base;
    const y1 = base + f * FLOOR;
    const v0 = upper ? 1 / F : 0;
    const v1 = v0 + f / F;
    const c = tint || (style === "punched" || style === "ribbon" ? plaster() : neutral());
    const g = fac.group;
    const face = (ax, az, bx, bz, nx, nz) => {
      const u0 = Math.floor(rng() * FAC_BAYS) / FAC_BAYS;
      const u1 = u0 + Math.hypot(bx - ax, bz - az) / (FAC_BAYS * BAY);
      quad(g, [ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az], [nx, 0, nz], [u0, v0, u1, v0, u1, v1, u0, v1], c);
    };
    face(x0, z1, x1, z1, 0, 1); // south
    face(x0, z0, x0, z1, -1, 0); // west
    face(x1, z1, x1, z0, 1, 0); // east
    face(x1, z0, x0, z0, 0, -1); // north
    const rk = Math.floor(rng() * roofMats.length);
    const white = new THREE.Color(1, 1, 1);
    quad(roofGroups[rk], [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [0, 1, 0], [x0 / 18, z0 / 18, x0 / 18, z1 / 18, x1 / 18, z1 / 18, x1 / 18, z0 / 18], white);
    boxes.push({ x0, x1, y0, y1: y1 + (roof ? 1 : 0), z0, z1 });
    if (roof) roofKit(x0, x1, z0, z1, y1, level, c);
    if (ledge) {
      const lc = c.clone().multiplyScalar(0.92).getHex();
      const w = x1 - x0;
      const d = z1 - z0;
      for (let k = 1; k <= f; k++) {
        if (ledge === 1) {
          const y = y0 + k * FLOOR - 1.0;
          props.box((x0 + x1) / 2, y, z1 + 0.3, w, 0.12, 0.6, lc);
          props.box(x0 - 0.3, y, (z0 + z1) / 2, 0.6, 0.12, d, lc);
        } else if (k < f) {
          const y = y0 + k * FLOOR;
          props.box((x0 + x1) / 2, y, z1 + 0.55, w - 1, 0.14, 1.1, lc);
          props.box((x0 + x1) / 2, y + 0.55, z1 + 1.06, w - 1, 1.0, 0.08, lc);
          props.box(x0 - 0.55, y, (z0 + z1) / 2, 1.1, 0.14, d - 1, lc);
          props.box(x0 - 1.06, y + 0.55, (z0 + z1) / 2, 0.08, 1.0, d - 1, lc);
        }
      }
    }
    return y1;
  }

  /** Parapet and the usual things on an Indian roof. 'level': 0 bare, 1 small, 2 large plant. */
  function roofKit(x0, x1, z0, z1, y, level, wallTint) {
    const w = x1 - x0;
    const d = z1 - z0;
    const cx = (x0 + x1) / 2;
    const cz = (z0 + z1) / 2;
    const P = wallTint ? wallTint.clone().multiplyScalar(0.9).getHex() : 0xa9a59c;
    props.box(cx, y + 0.5, z0 + 0.12, w, 1.0, 0.24, P);
    props.box(cx, y + 0.5, z1 - 0.12, w, 1.0, 0.24, P);
    props.box(x0 + 0.12, y + 0.5, cz, 0.24, 1.0, d, P);
    props.box(x1 - 0.12, y + 0.5, cz, 0.24, 1.0, d, P);
    if (level === 0 || w < 6 || d < 6) return;
    const inX = (m = 2.2) => rand(x0 + Math.min(m, w / 2 - 0.2), x1 - Math.min(m, w / 2 - 0.2));
    const inZ = (m = 2.2) => rand(z0 + Math.min(m, d / 2 - 0.2), z1 - Math.min(m, d / 2 - 0.2));
    // Stair or lift head
    if (level === 2 || rng() < 0.62) {
      const bw = Math.min(rand(2.4, 3.8), w * 0.42);
      const bd = Math.min(rand(2.4, 3.6), d * 0.42);
      const bx = rand(x0 + bw / 2 + 0.3, x1 - bw / 2 - 0.3);
      const bz = rand(z0 + bd / 2 + 0.3, z1 - bd / 2 - 0.3);
      const bh = rand(2.3, 2.9);
      props.box(bx, y + bh / 2, bz, bw, bh, bd, P);
      props.box(bx, y + bh + 0.08, bz, bw + 0.4, 0.16, bd + 0.4, 0x8d8a82);
    }
    // Water tanks on a stand
    const tanks = 1 + Math.floor(rng() * (level === 2 ? 4 : 3));
    const tx = inX(3);
    const tz = inZ(3);
    for (let i = 0; i < tanks; i++) {
      const px = Math.min(tx + (i % 2) * 2.3, x1 - 1.4);
      const pz = Math.min(tz + Math.floor(i / 2) * 2.3, z1 - 1.4);
      steel.box(px, y + 0.55, pz, 1.9, 0.12, 1.9, 0x5b5f61);
      steel.cyl(px, y + 1.5, pz, 0.92, 1.8, rng() < 0.78 ? 0x17191b : 0xd8dad6);
      steel.cyl(px, y + 2.45, pz, 0.4, 0.12, 0x101213);
    }
    // Split air-conditioner outdoor units in a row
    if (rng() < 0.8 && w > 9 && d > 9) {
      const along = rng() < 0.5;
      const count = 3 + Math.floor(rng() * (level === 2 ? 9 : 4));
      const ax = along ? rand(x0 + 1.5, Math.max(x0 + 1.6, x1 - 1.5 - count * 1.25)) : inX();
      const az = along ? inZ() : rand(z0 + 1.5, Math.max(z0 + 1.6, z1 - 1.5 - count * 1.25));
      for (let i = 0; i < count; i++) {
        const px = ax + (along ? i * 1.25 : 0);
        const pz = az + (along ? 0 : i * 1.25);
        if (px > x1 - 1 || pz > z1 - 1) break;
        steel.box(px, y + 0.45, pz, 0.95, 0.7, 0.42, 0xd2d4d0, along ? 0 : Math.PI / 2);
      }
    }
    if (level === 2 && w > 14 && d > 14) {
      // Cooling towers and a duct run
      for (let i = 0; i < 2; i++) {
        const px = inX(3.5);
        const pz = inZ(3.5);
        steel.box(px, y + 1.4, pz, 3.6, 2.8, 3.6, 0x9aa1a4);
        steel.cyl(px, y + 2.95, pz, 1.4, 0.3, 0x2c3033);
      }
      steel.box(cx, y + 0.35, cz + d * 0.22, w * 0.5, 0.3, 0.5, 0x8b9194);
    }
    if (rng() < 0.3 && w > 14 && d > 12) {
      // Solar panels in rows
      const sx = rand(x0 + 3, x1 - 9.5);
      const sz = rand(z0 + 3, z1 - 7.5);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) steel.box(sx + c * 1.8, y + 0.55, sz + r * 1.9, 1.6, 0.08, 1.1, 0x1c2c44);
    }
  }

  /** A tower on a podium: the usual shape of a new office building. */
  function podiumTower({ x0, x1, z0, z1, floors, style, opts, unique, podium = 2, inset = 0.16, podiumStyle = "ribbon", tint }) {
    const w = x1 - x0;
    const d = z1 - z0;
    const top = building({ x0, x1, z0, z1, floors: podium, style: podiumStyle, level: 0, tint });
    const ix = w * inset;
    const iz = d * inset;
    const y = building({ x0: x0 + ix, x1: x1 - ix, z0: z0 + iz, z1: z1 - iz, floors: floors - podium, style, base: top, opts, unique, level: 2 });
    // Plant floor set back on the roof
    const cx = (x0 + x1) / 2;
    const cz = (z0 + z1) / 2;
    props.box(cx, y + 2.2, cz, (w - 2 * ix) * 0.55, 4.4, (d - 2 * iz) * 0.55, 0x8f969a);
    boxes.push({ x0: cx - (w - 2 * ix) * 0.28, x1: cx + (w - 2 * ix) * 0.28, y0: y, y1: y + 4.4, z0: cz - (d - 2 * iz) * 0.28, z1: cz + (d - 2 * iz) * 0.28 });
    return y;
  }

  function parked(kind, x, z, heading, y = 0.2, tint = 0) {
    const v = buildVehicle(kind, vehicleMats, tint);
    v.position.set(x, y, z);
    v.rotation.y = heading;
    scene.add(v);
  }
  /** A row of parked cars with painted bays; 'along' is "x" or "z". */
  function carRow(x, z, count, along, heading, y, fill = 0.75) {
    for (let i = 0; i < count; i++) {
      if (rng() > fill) continue;
      const k = i * 2.7;
      parked("car", x + (along === "x" ? k : 0), z + (along === "z" ? k : 0), heading + (rng() < 0.5 ? Math.PI : 0), y, Math.floor(rng() * 6));
    }
    for (let i = 0; i <= count; i++) {
      const k = i * 2.7 - 1.35;
      const px = x + (along === "x" ? k : 0);
      const pz = z + (along === "z" ? k : 0);
      marks.box(px, y + 0.005, pz, along === "x" ? 0.12 : 4.6, 0.02, along === "x" ? 4.6 : 0.12, WHITE);
    }
  }
  /** A row of parked two-wheelers. */
  const BIKES = [0x1c1d20, 0x2a2c30, 0x7a1f1c, 0x1d3f6b, 0x8b8f93, 0x101112];
  function bikeRow(x, z, count, along, y = 0.2) {
    for (let i = 0; i < count; i++) {
      if (rng() < 0.2) continue;
      const k = i * 0.85;
      const px = x + (along === "x" ? k : 0);
      const pz = z + (along === "z" ? k : 0);
      props.box(px, y + 0.5, pz, along === "x" ? 0.55 : 1.8, 0.7, along === "x" ? 1.8 : 0.55, pick(BIKES));
      props.box(px, y + 0.95, pz, along === "x" ? 0.5 : 0.7, 0.25, along === "x" ? 0.7 : 0.5, 0x0e0f10);
    }
  }
  /** Three-wheeler: green body, yellow hood. */
  function auto(x, z, heading, y = 0.2) {
    const c = Math.cos(heading);
    const sn = Math.sin(heading);
    props.box(x, y + 0.75, z, 2.6, 1.1, 1.3, 0x2c6b46, -heading);
    props.box(x - c * 0.15, y + 1.5, z - sn * 0.15, 2.1, 0.45, 1.34, 0xd2ab1f, -heading);
    props.box(x + c * 1.05, y + 1.0, z + sn * 1.05, 0.5, 0.9, 1.0, 0x1a1c1e, -heading);
  }
  /** Hand cart under a cloth shade. */
  const CLOTH = [0xa63a2b, 0x2f5f8f, 0xc77f24, 0x3f7a4f, 0x8a8f96, 0xb9a24a];
  function stall(x, z, y = 0.2) {
    props.box(x, y + 0.55, z, 1.8, 0.7, 1.1, 0x6b4f35);
    props.box(x, y + 2.1, z, 2.4, 0.08, 2.0, pick(CLOTH), rand(0, 1.5));
    steel.cyl(x - 0.8, y + 1.1, z, 0.04, 2.0, 0x3a3d40);
    steel.cyl(x + 0.8, y + 1.1, z, 0.04, 2.0, 0x3a3d40);
  }

  // ----- South-west block: depot, market row, small office. Kept low. -----
  {
    const b = BLOCKS.sw;
    slab(concreteMat, b.x0 + 2, -56, 40, b.z1 - 1.5, 0.2, 12); // depot yard
    slab(stoneMat, -52, b.x1 - 1, b.z0 + 1, 38, 0.2, 6); // corner plaza
    slab(lotMat, -52, b.x1 - 6, 70, b.z1 - 2, 0.19, 10); // car park

    // Warehouse with a pitched sheet roof
    building({ x0: -103, x1: -59, z0: 42, z1: 68, floors: 2, style: "shed", roof: false, opts: { glow: 2 } });
    boxes.push({ x0: -103.5, x1: -58.5, y0: 0, y1: 10.2, z0: 42, z1: 68 });
    const sheet = sheetTexture();
    sheet.repeat.set(14, 1);
    const sheetMat = std({ map: sheet, roughness: 0.5, metalness: 0.5, envMap, envMapIntensity: 1 });
    env.push(sheetMat);
    for (const s of [-1, 1]) {
      const half = new THREE.Mesh(new THREE.BoxGeometry(45, 0.16, 13.7), sheetMat);
      half.position.set(-81, 2 * FLOOR + 1.3, 55 + s * 6.6);
      half.rotation.x = s * 0.19;
      half.castShadow = half.receiveShadow = true;
      scene.add(half);
    }
    // Gable ends under the roof
    {
      const tri = new THREE.Shape();
      tri.moveTo(-13, 0);
      tri.lineTo(13, 0);
      tri.lineTo(0, 2.45);
      tri.closePath();
      const geo = new THREE.ExtrudeGeometry(tri, { depth: 43.9, bevelEnabled: false });
      geo.rotateY(Math.PI / 2);
      const gable = new THREE.Mesh(geo, std({ color: 0x8e999f, roughness: 0.6, metalness: 0.4 }));
      gable.position.set(-81 - 43.9 / 2, 2 * FLOOR, 55);
      gable.castShadow = gable.receiveShadow = true;
      scene.add(gable);
    }
    for (let i = 0; i < 5; i++) steel.cyl(-98 + i * 8.5, 2 * FLOOR + 2.85, 55, 0.45, 0.6, 0x6f777b); // roof vents
    // Trucks at the loading docks, and a spare row
    for (let i = 0; i < 4; i++) parked(i === 1 ? "reefer" : "truck", -97 + i * 9.2, 73.6, Math.PI / 2);
    parked("van", -60.5, 74, Math.PI / 2);
    parked("truck", -98, 91, 0);
    parked("reefer", -84, 91, 0);
    parked("van", -62, 90.5, Math.PI);
    // Fuel point under a canopy
    props.box(-66.5, 5.0, 84, 6.5, 0.3, 4.6, 0xc8ccca);
    for (const [px, pz] of [
      [-69, 82.4],
      [-64, 82.4],
      [-69, 85.6],
      [-64, 85.6],
    ])
      steel.cyl(px, 2.5, pz, 0.12, 5, 0x555b5f);
    steel.box(-66.5, 0.95, 84, 0.7, 1.5, 0.5, 0x1f8f95);
    // Stacked pallets and drums in the yard
    for (let i = 0; i < 9; i++) props.box(rand(-102, -90), 0.2 + 0.6, rand(78, 86), 1.2, 1.2, 1.2, pick([0x8a6a45, 0x9b7a50, 0x6f5a40]));
    for (let i = 0; i < 6; i++) steel.cyl(rand(-78, -72), 0.2 + 0.45, rand(78, 82), 0.3, 0.9, pick([0x1f5f8f, 0x8f2f1f, 0x2f6f4f]));
    // Yard wall with a gate opening at the depot bay
    const wallC = 0x9c9890;
    props.box((b.x0 + 2 + -79) / 2, 1.1, b.z1 - 1.2, -79 - (b.x0 + 2), 2.2, 0.3, wallC);
    props.box((-65 + -56) / 2, 1.1, b.z1 - 1.2, 9, 2.2, 0.3, wallC);
    props.box(b.x0 + 2, 1.1, (40 + b.z1 - 1.2) / 2, 0.3, 2.2, b.z1 - 1.2 - 40, wallC);
    props.box(-56, 1.1, (72 + b.z1 - 1.2) / 2, 0.3, 2.2, b.z1 - 1.2 - 72, wallC);
    props.box(-62.5, 1.5, b.z1 - 3.4, 3, 3, 3, 0xc9c5ba); // gate cabin
    props.box(-62.5, 3.1, b.z1 - 3.4, 3.8, 0.18, 3.8, 0x6d6a64);

    // Market row facing the avenue: one and two storeys, shop lights on
    let mx = -106;
    while (mx < -62) {
      const w = rand(6.5, 10.5);
      building({ x0: mx, x1: Math.min(mx + w, -58), z0: 24 + rand(0, 0.8), z1: 33 + rand(-1, 2), floors: 1, style: "punched", level: 0, ledge: 1, opts: { lit: 0.6, glow: 2.6 } });
      if (rng() < 0.6) steel.cyl(mx + w / 2, FLOOR + 1.0, 30, 0.8, 1.5, 0x17191b);
      mx += w + rand(0.1, 0.5);
    }
    bikeRow(-104, 20.8, 26, "x");
    bikeRow(-78, 20.8, 14, "x");
    for (let i = 0; i < 4; i++) stall(-56 + i * 0.2 - i * 3.4 + 12, 19.5 + rand(-0.4, 0.4));
    // Small office
    building({ x0: -50, x1: -26, z0: 44, z1: 64, floors: 3, style: "punched", ledge: 1, opts: { lit: 0.4 } });
    carRow(-49, 78, 11, "x", Math.PI / 2, 0.19);
    carRow(-49, 91.5, 11, "x", Math.PI / 2, 0.19, 0.6);
    bikeRow(-49, 66.4, 22, "x", 0.19);
    // Plaza trees, a kiosk and an auto stand
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) tree(-48 + i * 8.5, 22 + j * 9, 0.85);
    props.box(-20.5, 1.7, 30.5, 4, 3, 4, 0xd0c8b4);
    props.box(-20.5, 3.3, 30.5, 5.2, 0.16, 5.2, 0x1f8f95);
    for (let i = 0; i < 3; i++) auto(-30 + i * 3.4, 18.6, 0);
    for (let i = 0; i < 3; i++) stall(-34 + i * 4.2, 35 + rand(-0.5, 0.5));
    for (let z = 44; z < 96; z += 13) if (Math.abs(z - 64) > 15) tree(b.x1 - 3.2, z, 0.9);
    for (let x = -104; x < -56; x += 12) tree(x, 37.5, 0.75);
  }

  // ----- South-east block: forecourt, two offices behind it. -----
  {
    const b = BLOCKS.se;
    slab(stoneMat, b.x0 + 1, b.x1 - 1, b.z0 + 1, 43, 0.2, 6);
    slab(lotMat, b.x0 + 2, 54, 22, 41, 0.21, 10);
    carRow(17, 26.5, 13, "x", Math.PI / 2, 0.21, 0.8);
    carRow(17, 36.5, 13, "x", Math.PI / 2, 0.21, 0.65);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) tree(59 + i * 5.6, 22 + j * 7.5, 0.7);
    podiumTower({ x0: 17, x1: 53, z0: 48, z1: 92, floors: 6, style: "ribbon", podium: 1, inset: 0.06, podiumStyle: "acp", opts: { lit: 0.42 } });
    podiumTower({ x0: 58, x1: 82, z0: 50, z1: 94, floors: 7, style: "glass", podium: 1, inset: 0.05, podiumStyle: "acp", opts: { lit: 0.38 } });
    props.box(35, 4.4, 46.4, 14, 0.3, 4, 0xd9d6cc); // entrance canopy
    bikeRow(18, 44.6, 18, "x");
    for (let z = 24; z < 96; z += 12) tree(b.x0 + 3, z + 4, 0.85);
  }

  // ----- North-east block: the towers. -----
  {
    const b = BLOCKS.ne;
    slab(stoneMat, b.x0 + 1, b.x1 - 1, -44, b.z1 - 1, 0.2, 6);
    podiumTower({ x0: 44, x1: 82, z0: -66, z1: -28, floors: 19, style: "glass", unique: true, podium: 2, inset: 0.07, opts: { lit: 0.36, tint: [140, 170, 182] } });
    podiumTower({ x0: 16, x1: 44, z0: -97, z1: -62, floors: 13, style: "glass", unique: true, podium: 2, inset: 0.08, opts: { lit: 0.32, tint: [158, 172, 170] } });
    building({ x0: 48, x1: 83, z0: -97, z1: -70, floors: 4, style: "ribbon", level: 2, opts: { lit: 0.5 } });
    building({ x0: 18, x1: 36, z0: -37, z1: -25, floors: 1, style: "acp", level: 0, opts: { glow: 3 } }); // pavilion
    slab(grassMat, 16, 40, -58, -40, 0.24, 6);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) tree(19 + i * 8, -55 + j * 9, 0.9);
    for (let i = 0; i < 4; i++) tree(40 + i * 3.4, -21, 0.55);
    // Water feature in the plaza
    props.box(60, 0.32, -21.5, 12, 0.2, 4.4, 0x8a8880);
    steel.box(60, 0.45, -21.5, 11, 0.06, 3.4, 0x2f5a66);
  }

  // ----- North-west block: park to the south, flats to the north. -----
  {
    const b = BLOCKS.nw;
    slab(grassMat, b.x0 + 2, b.x1 - 2, -62, b.z1 - 2, 0.22, 8);
    slab(stoneMat, -64, -58, -62, b.z1 - 2, 0.24, 6); // path
    slab(stoneMat, b.x0 + 2, b.x1 - 2, -42, -38, 0.24, 6);
    for (let i = 0; i < 46; i++) {
      const x = rand(b.x0 + 5, b.x1 - 5);
      const z = rand(-59, b.z1 - 5);
      if (Math.abs(x + 61) < 5 || Math.abs(z + 40) < 4) continue;
      tree(x, z, rand(0.8, 1.25));
    }
    building({ x0: -104, x1: -76, z0: -94, z1: -68, floors: 7, style: "punched", level: 2, ledge: 2 });
    building({ x0: -70, x1: -46, z0: -94, z1: -70, floors: 5, style: "punched", level: 1, ledge: 2 });
    building({ x0: -41, x1: -22, z0: -94, z1: -70, floors: 3, style: "ribbon", level: 1 });
    carRow(-103, -65, 9, "x", Math.PI / 2, 0.17, 0.7);
  }

  // ----- Everything beyond the four blocks: packed plots, by zone. -----
  const dirtMat = std({ map: pavingTexture(25, [150, 132, 108], 256, 0.02), roughness: 1 });

  /** Tallest building that still leaves the lanes behind it in view. */
  function heightCap(r, cell) {
    let cap = 99;
    if (cell.j === 4 && (cell.i === 2 || cell.i === 3)) cap = Math.min(cap, (r.z0 - 106) / 1.17 - 3.5);
    if (cell.i === 1 && (cell.j === 2 || cell.j === 3)) cap = Math.min(cap, (-116 - r.x1) / 0.82 - 3.5);
    return Math.max(1, Math.floor(cap / FLOOR));
  }

  function plot(r, zone, cell) {
    const w = r.x1 - r.x0;
    const d = r.z1 - r.z0;
    if (w < 5 || d < 5) return;
    const roll = rng();
    if (roll < 0.07) {
      // Vacant or planted plot
      if (rng() < 0.5) slab(dirtMat, r.x0, r.x1, r.z0, r.z1, 0.18, 30);
      const n = Math.max(1, Math.round((w * d) / 90));
      for (let k = 0; k < n; k++) tree(rand(r.x0 + 1, r.x1 - 1), rand(r.z0 + 1, r.z1 - 1), rand(0.7, 1.15));
      return;
    }
    if (roll < 0.1 && w > 12) {
      slab(lotMat, r.x0, r.x1, r.z0, r.z1, 0.18, 10);
      carRow(r.x0 + 2, (r.z0 + r.z1) / 2, Math.floor((w - 3) / 2.7), "x", Math.PI / 2, 0.18, 0.7);
      return;
    }
    const cap = heightCap(r, cell);
    const g = rand(0, 0.7);
    const box = { x0: r.x0 + g, x1: r.x1 - g, z0: r.z0 + g, z1: r.z1 - g };
    if (zone === "low") {
      const floors = Math.min(cap, pick([1, 2, 2, 2, 3, 3, 4]));
      const style = rng() < 0.84 ? "punched" : pick(["acp", "ribbon"]);
      building({ ...box, floors: style === "acp" ? Math.min(floors, 3) : floors, style, level: 1, ledge: floors >= 2 ? pick([0, 1, 1, 2]) : pick([0, 1]) });
    } else if (zone === "mid") {
      const floors = Math.min(cap, 3 + Math.floor(rng() * 6));
      const style = pick(["punched", "punched", "ribbon", "ribbon", "glass"]);
      if (rng() < 0.3 && w > 16 && d > 16 && floors > 4) podiumTower({ ...box, floors, style, podium: 1 + (rng() < 0.4 ? 1 : 0), inset: rand(0.08, 0.2) });
      else building({ ...box, floors, style, level: floors > 5 ? 2 : 1, ledge: style === "punched" ? pick([0, 1, 2, 2]) : 0 });
    } else {
      const floors = Math.min(cap, 7 + Math.floor(rng() * 11));
      const style = floors > 12 ? "glass" : pick(["glass", "glass", "ribbon", "punched"]);
      if (rng() < 0.6 && w > 16 && d > 16) podiumTower({ ...box, floors, style, podium: 2, inset: rand(0.08, 0.22) });
      else building({ ...box, floors, style, level: 2, ledge: style === "punched" ? 2 : 0 });
    }
  }

  /** Cut a block into plots of about the right size for its zone. */
  function divide(r, zone, cell, depth = 0) {
    const w = r.x1 - r.x0;
    const d = r.z1 - r.z0;
    const max = zone === "low" ? rand(11, 19) : zone === "mid" ? rand(20, 30) : rand(28, 40);
    if ((Math.max(w, d) <= max && Math.min(w, d) <= max * 1.25) || depth > 7) return plot(r, zone, cell);
    const gap = rng() < 0.22 ? rand(3, 5) : rand(0.3, 1.4);
    const t = rand(0.36, 0.64);
    if (w >= d) {
      const cut = r.x0 + w * t;
      divide({ ...r, x1: cut - gap / 2 }, zone, cell, depth + 1);
      divide({ ...r, x0: cut + gap / 2 }, zone, cell, depth + 1);
    } else {
      const cut = r.z0 + d * t;
      divide({ ...r, z1: cut - gap / 2 }, zone, cell, depth + 1);
      divide({ ...r, z0: cut + gap / 2 }, zone, cell, depth + 1);
    }
  }

  const core = new Set(["2,2", "3,2", "2,3", "3,3"]);
  for (const c of cells) {
    if (core.has(c.i + "," + c.j)) continue;
    const x0 = Math.max(c.x0, EXTENT.x0) + 3.5;
    const x1 = Math.min(c.x1, EXTENT.x1) - 3.5;
    const z0 = Math.max(c.z0, EXTENT.z0) + 3.5;
    const z1 = Math.min(c.z1, EXTENT.z1) - 3.5;
    if (x1 - x0 < 12 || z1 - z0 < 12) continue;
    // Split each block into quarters first so that zones can change inside it.
    const mx = (x0 + x1) / 2;
    const mz = (z0 + z1) / 2;
    for (const q of [
      { x0, x1: mx - 1.5, z0, z1: mz - 1.5 },
      { x0: mx + 1.5, x1, z0, z1: mz - 1.5 },
      { x0, x1: mx - 1.5, z0: mz + 1.5, z1 },
      { x0: mx + 1.5, x1, z0: mz + 1.5, z1 },
    ]) {
      // How far "behind" the junction this piece is, as the camera sees it.
      const depth = ((q.x0 + q.x1) / 2) * 0.574 - ((q.z0 + q.z1) / 2) * 0.819;
      const zone = depth < -45 ? "low" : depth < 75 ? "mid" : "high";
      divide(q, zone, c);
    }
    // Trees along the kerb, except where they would stand between the camera and a lane.
    const skipNorth = c.j === 4 && (c.i === 2 || c.i === 3);
    const skipEast = c.i === 1 && (c.j === 2 || c.j === 3);
    for (let x = x0; x < x1; x += rand(11, 19)) {
      if (!skipNorth && rng() < 0.6) tree(x, z0 - 1.9, rand(0.6, 0.85));
      if (rng() < 0.6) tree(x, z1 + 1.9, rand(0.6, 0.85));
    }
    for (let z = z0; z < z1; z += rand(11, 19)) {
      if (rng() < 0.6) tree(x0 - 1.9, z, rand(0.6, 0.85));
      if (!skipEast && rng() < 0.6) tree(x1 + 1.9, z, rand(0.6, 0.85));
    }
  }

  // ---------- Street trees, bays, shelter ----------

  const frames = BAYS.map((bay) => ({ bay, f: bayFrame(bay) }));
  /** True when a tree at (x, z) would stand in or just beside a bay. */
  const nearBay = (x, z) =>
    frames.some(({ bay, f }) => {
      const dx = x - bay.x;
      const dz = z - bay.z;
      const along = Math.abs(dx * f.tx + dz * f.tz);
      const across = dx * f.lx + dz * f.lz;
      return along < bay.length / 2 + 5 && across > -1 && across < 9;
    });
  for (let x = -104; x < 84; x += 13) {
    if (Math.abs(x) < 22) continue;
    if (Math.round((x + 104) / 13) % 2 === 0 && !nearBay(x, AVE_A.half - 1.3)) tree(x, AVE_A.half - 1.3, 0.62); // south footpath of avenue A
    if (!nearBay(x + 5, -(AVE_A.half - 1.3))) tree(x + 5, -(AVE_A.half - 1.3), 0.8);
  }
  for (let z = -94; z < 96; z += 12) {
    if (Math.abs(z) < 24) continue;
    if (!nearBay(-(AVE_B.half - 2.2), z)) tree(-(AVE_B.half - 2.2), z, 0.8);
    if (!nearBay(AVE_B.half - 2.2, z + 5)) tree(AVE_B.half - 2.2, z + 5, 0.8);
  }

  for (const { bay, f } of frames) {
    // The lay-by: carriageway surface set into the footpath, with a broken edge line.
    const cx = bay.x + f.lx * 3.25;
    const cz = bay.z + f.lz * 3.25;
    const hx = Math.abs(f.tx) * bay.length * 0.5 + Math.abs(f.lx) * 1.5;
    const hz = Math.abs(f.tz) * bay.length * 0.5 + Math.abs(f.lz) * 1.5;
    slab(bayMat, cx - hx, cx + hx, cz - hz, cz + hz, 0.19, 40);
    const ex = bay.x + f.lx * 1.75;
    const ez = bay.z + f.lz * 1.75;
    for (let k = -bay.length / 2; k < bay.length / 2; k += 2.4) {
      marks.box(ex + f.tx * (k + 0.6), 0.2, ez + f.tz * (k + 0.6), Math.abs(f.tx) * 1.2 + 0.16, 0.02, Math.abs(f.tz) * 1.2 + 0.16, WHITE);
    }
  }
  // Bus shelter behind the bus bay
  {
    const sx = -64;
    const sz = AVE_A.half + 1.5;
    props.box(sx, 2.75, sz, 9, 0.14, 2.0, 0x1f8f95);
    props.box(sx, 1.4, sz + 0.85, 9, 2.6, 0.08, 0xb7c4c6);
    for (const dx of [-4.2, 0, 4.2]) steel.cyl(sx + dx, 1.4, sz - 0.8, 0.07, 2.7, 0x4b5257);
    props.box(sx, 0.66, sz + 0.3, 6, 0.1, 0.45, 0x6f6c66);
  }

  for (const f of facades.values()) if (f.group.idx.length) scene.add(groupMesh(f.group, f.material));
  roofGroups.forEach((g, i) => {
    if (g.idx.length) scene.add(groupMesh(g, roofMats[i]));
  });
  scene.add(props.mesh(solid));
  scene.add(steel.mesh(metal));
  scene.add(marks.mesh(paint, false));
  scene.add(leaves.mesh(std({ vertexColors: true, roughness: 0.95 })));

  return { scene, emissive, env, boxes, spheres, glow };
}
