/**
 * Vehicle models for the hero: built from simple solids, sized in metres,
 * facing +x with wheels on y = 0. Used twice: parked in the city render, and
 * turned through 32 headings for the sprite sheets.
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const VEHICLE_SIZE = {
  truck: { l: 9.4, w: 2.5, h: 3.75 },
  reefer: { l: 9.4, w: 2.5, h: 3.85 },
  bus: { l: 11.8, w: 2.55, h: 3.35 },
  van: { l: 5.5, w: 2.02, h: 2.55 },
  car: { l: 4.2, w: 1.76, h: 1.5 },
};

const CAR_TINTS = [0xe6e8e7, 0x9da3a8, 0x353a40, 0x6f2b27, 0x48607a, 0xc9c2b2];

export function makeVehicleMaterials(envMap) {
  const std = (o) => new THREE.MeshStandardMaterial(o);
  const m = {
    white: std({ color: 0xeef0ee, roughness: 0.42, metalness: 0.05 }),
    box: std({ color: 0xd2d8da, roughness: 0.62, metalness: 0.05 }),
    boxRoof: std({ color: 0xbfc6c9, roughness: 0.75 }),
    reeferBox: std({ color: 0xf4f6f6, roughness: 0.5 }),
    teal: std({ color: 0x2aa3a8, roughness: 0.5 }),
    dark: std({ color: 0x1a1d20, roughness: 0.7 }),
    grey: std({ color: 0x7c8287, roughness: 0.55, metalness: 0.4 }),
    tyre: std({ color: 0x0d0e0f, roughness: 0.95 }),
    glass: std({ color: 0x9fb3bb, roughness: 0.08, metalness: 1, envMap, envMapIntensity: 1 }),
    head: std({ color: 0xffffff, emissive: 0xfff1d0, emissiveIntensity: 6 }),
    tail: std({ color: 0x551111, emissive: 0xff2a1a, emissiveIntensity: 4 }),
    marker: std({ color: 0x553a11, emissive: 0xffa53a, emissiveIntensity: 3 }),
  };
  m.cars = CAR_TINTS.map((c) => std({ color: c, roughness: 0.38, metalness: 0.25 }));
  m.emissive = [m.head, m.tail, m.marker];
  m.env = [m.glass];
  return m;
}

function box(mat, l, h, w, x, y, z, r = 0) {
  const geo = r > 0 ? new RoundedBoxGeometry(l, h, w, 3, r) : new THREE.BoxGeometry(l, h, w);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

function wheel(mat, hub, r, width, x, z) {
  const g = new THREE.Group();
  const tyre = new THREE.Mesh(new THREE.CylinderGeometry(r, r, width, 20), mat);
  tyre.rotation.x = Math.PI / 2;
  tyre.castShadow = tyre.receiveShadow = true;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.55, r * 0.55, width + 0.03, 14), hub);
  cap.rotation.x = Math.PI / 2;
  g.add(tyre, cap);
  g.position.set(x, r, z);
  return g;
}

function axle(g, m, r, width, x, track, dual = false) {
  const off = track / 2 - width / 2;
  g.add(wheel(m.tyre, m.grey, r, dual ? width * 1.9 : width, x, off - (dual ? width * 0.45 : 0)));
  g.add(wheel(m.tyre, m.grey, r, dual ? width * 1.9 : width, x, -off + (dual ? width * 0.45 : 0)));
}

function lamps(g, m, xFront, xRear, y, w) {
  for (const s of [-1, 1]) {
    g.add(box(m.head, 0.08, 0.2, 0.34, xFront, y, s * (w / 2 - 0.32)));
    g.add(box(m.tail, 0.08, 0.22, 0.3, xRear, y + 0.1, s * (w / 2 - 0.3)));
  }
}

function cab(g, m, xBack, w) {
  // Cab-over: flat nose, tall screen.
  const l = 2.15;
  const x = xBack + l / 2;
  g.add(box(m.white, l, 2.45, w - 0.1, x, 0.95 + 2.45 / 2, 0, 0.16));
  g.add(box(m.glass, 0.06, 0.95, w - 0.5, xBack + l + 0.005, 2.62, 0));
  for (const s of [-1, 1]) {
    g.add(box(m.glass, 1.0, 0.7, 0.05, x + 0.3, 2.62, s * (w / 2 - 0.04)));
    g.add(box(m.dark, 0.1, 0.42, 0.22, xBack + l - 0.25, 2.5, s * (w / 2 + 0.16)));
  }
  g.add(box(m.dark, 0.3, 0.42, w - 0.05, xBack + l + 0.05, 0.82, 0, 0.06));
  g.add(box(m.teal, l + 0.02, 0.3, w - 0.08, x, 1.55, 0));
  g.add(box(m.white, 1.5, 0.32, w - 0.6, x - 0.2, 3.5, 0, 0.12)); // roof deflector
}

function truck(m, reefer) {
  const { l, w } = VEHICLE_SIZE.truck;
  const g = new THREE.Group();
  const x0 = -l / 2;
  const boxL = 6.85;
  // Chassis
  g.add(box(m.dark, l - 0.5, 0.32, 1.9, 0, 0.78, 0));
  // Load body
  const body = reefer ? m.reeferBox : m.box;
  g.add(box(body, boxL, 2.62, w, x0 + boxL / 2, 1.1 + 2.62 / 2, 0, 0.05));
  if (reefer) {
    g.add(box(m.grey, 0.55, 1.15, 1.9, x0 + boxL + 0.26, 3.1, 0, 0.06)); // cooling unit over the cab
    g.add(box(m.dark, 0.06, 0.7, 1.4, x0 + boxL + 0.55, 3.12, 0));
    g.add(box(m.teal, boxL + 0.02, 0.36, w + 0.02, x0 + boxL / 2, 1.75, 0));
    g.add(box(m.grey, 0.06, 2.3, 0.08, x0 - 0.01, 2.4, 0)); // door seam
  } else {
    g.add(box(m.boxRoof, boxL - 0.1, 0.06, w - 0.1, x0 + boxL / 2, 3.75, 0));
    for (let i = 1; i < 7; i++) g.add(box(m.grey, 0.08, 2.5, w + 0.04, x0 + (boxL / 7) * i, 2.4, 0));
    g.add(box(m.teal, boxL + 0.02, 0.3, w + 0.03, x0 + boxL / 2, 1.5, 0));
  }
  cab(g, m, x0 + boxL + 0.35, w);
  // Tank and under-run
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.3, 14), m.grey);
  tank.rotation.z = Math.PI / 2;
  tank.position.set(0.6, 0.75, w / 2 - 0.36);
  tank.castShadow = true;
  g.add(tank);
  g.add(box(m.dark, 0.12, 0.3, w - 0.2, x0 + 0.1, 0.62, 0));
  axle(g, m, 0.5, 0.3, l / 2 - 1.35, w);
  axle(g, m, 0.5, 0.3, x0 + 1.55, w, true);
  axle(g, m, 0.5, 0.3, x0 + 2.85, w, true);
  lamps(g, m, l / 2 + 0.03, x0 - 0.02, 0.95, w);
  for (const s of [-1, 1]) g.add(box(m.marker, 0.1, 0.08, 0.14, x0 + boxL - 0.1, 3.72, s * (w / 2 - 0.1)));
  return g;
}

function bus(m) {
  const { l, w, h } = VEHICLE_SIZE.bus;
  const g = new THREE.Group();
  g.add(box(m.white, l, h - 0.55, w, 0, 0.42 + (h - 0.55) / 2, 0, 0.22));
  // Window band and windscreen
  for (const s of [-1, 1]) {
    g.add(box(m.glass, l - 1.6, 0.95, 0.05, -0.2, 2.2, s * (w / 2 + 0.005)));
    g.add(box(m.teal, l - 0.5, 0.22, 0.05, 0, 1.45, s * (w / 2 + 0.005)));
    for (let i = 0; i < 7; i++) g.add(box(m.white, 0.12, 0.98, 0.07, -l / 2 + 1.6 + i * 1.42, 2.2, s * (w / 2 + 0.01)));
    g.add(box(m.dark, 0.1, 0.4, 0.2, l / 2 - 0.25, 2.3, s * (w / 2 + 0.16)));
  }
  g.add(box(m.glass, 0.06, 1.25, w - 0.35, l / 2 + 0.005, 2.1, 0));
  g.add(box(m.glass, 0.06, 0.8, w - 0.6, -l / 2 - 0.005, 2.3, 0));
  g.add(box(m.dark, 0.25, 0.4, w - 0.1, l / 2 + 0.03, 0.62, 0, 0.06));
  // Roof: two air-conditioning pods and hatches
  g.add(box(m.grey, 2.6, 0.26, 1.7, 1.8, h + 0.02, 0, 0.1));
  g.add(box(m.grey, 2.2, 0.24, 1.7, -2.6, h + 0.02, 0, 0.1));
  g.add(box(m.grey, 0.7, 0.08, 0.7, -0.4, h - 0.1, 0));
  axle(g, m, 0.5, 0.3, l / 2 - 2.5, w);
  axle(g, m, 0.5, 0.3, -l / 2 + 3.1, w, true);
  lamps(g, m, l / 2 + 0.03, -l / 2 - 0.02, 0.95, w);
  return g;
}

function van(m) {
  const { l, w, h } = VEHICLE_SIZE.van;
  const g = new THREE.Group();
  const cargoL = 3.7;
  g.add(box(m.white, cargoL, h - 0.5, w, -l / 2 + cargoL / 2, 0.4 + (h - 0.5) / 2, 0, 0.16));
  // Cab steps down to a short bonnet.
  g.add(box(m.white, 1.15, 1.55, w - 0.04, l / 2 - 1.2, 0.4 + 1.55 / 2 + 0.25, 0, 0.18));
  g.add(box(m.white, 0.95, 0.75, w - 0.06, l / 2 - 0.5, 0.42 + 0.75 / 2, 0, 0.16));
  const screen = box(m.glass, 0.06, 0.95, w - 0.3, l / 2 - 0.72, 1.72, 0);
  screen.rotation.z = -0.5;
  g.add(screen);
  for (const s of [-1, 1]) {
    g.add(box(m.glass, 0.8, 0.55, 0.05, l / 2 - 1.3, 1.78, s * (w / 2 - 0.01)));
    g.add(box(m.teal, cargoL - 0.1, 0.26, 0.05, -l / 2 + cargoL / 2, 1.2, s * (w / 2 + 0.005)));
    g.add(box(m.dark, 0.08, 0.3, 0.16, l / 2 - 0.95, 1.7, s * (w / 2 + 0.12)));
  }
  g.add(box(m.dark, 0.2, 0.3, w - 0.1, l / 2 - 0.02, 0.5, 0, 0.05));
  axle(g, m, 0.36, 0.24, l / 2 - 1.0, w);
  axle(g, m, 0.36, 0.24, -l / 2 + 1.15, w);
  lamps(g, m, l / 2 + 0.0, -l / 2 - 0.02, 0.8, w);
  return g;
}

function car(m, tint = 0) {
  const { l, w } = VEHICLE_SIZE.car;
  const paint = m.cars[tint % m.cars.length];
  const g = new THREE.Group();
  g.add(box(paint, l, 0.62, w, 0, 0.3 + 0.31, 0, 0.2));
  g.add(box(m.glass, 2.25, 0.52, w - 0.22, -0.2, 1.14, 0, 0.16));
  g.add(box(paint, 1.5, 0.08, w - 0.3, -0.25, 1.42, 0, 0.03));
  g.add(box(m.dark, 0.15, 0.22, w - 0.1, l / 2 - 0.03, 0.42, 0, 0.05));
  axle(g, m, 0.31, 0.2, l / 2 - 0.8, w);
  axle(g, m, 0.31, 0.2, -l / 2 + 0.78, w);
  lamps(g, m, l / 2 + 0.0, -l / 2 - 0.0, 0.68, w);
  return g;
}

export function buildVehicle(kind, m, tint = 0) {
  if (kind === "truck") return truck(m, false);
  if (kind === "reefer") return truck(m, true);
  if (kind === "bus") return bus(m);
  if (kind === "van") return van(m);
  return car(m, tint);
}
