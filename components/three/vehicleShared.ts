"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { PALETTE } from "@/lib/palette";

/** Per-frame animation inputs, written by whoever drives the scene. */
export interface VehicleAnimState {
  /** 0 = painted vehicle, 1 = x-ray digital twin. */
  twin: number;
  /** Wheel angular speed, rad/s. */
  wheelSpeed: number;
  /** 0..1 headlight intensity. */
  headlights: number;
  hazards: boolean;
  /** 0 = solid, 1 = faded out completely (line-ups, cross-fades). */
  ghost?: number;
  /** Inspection scan: 0..1 strength of a light band sweeping the body. */
  scan?: number;
  /** Position of that band along the car, metres from the wheelbase centre. */
  scanX?: number;
}

export const defaultAnimState = (): VehicleAnimState => ({ twin: 0, wheelSpeed: 0, headlights: 1, hazards: false });

export interface PaintSpec {
  color: string;
  metalness: number;
  roughness: number;
}

const TWIN_COLOR = new THREE.Color(PALETTE.accent);

/** A material that fades with the digital twin / ghost state. */
interface Fader {
  m: THREE.Material;
  /** Opacity when solid. */
  base: number;
  /** Opacity at twin = 1. */
  twin: number;
  /** Authored as transparent (glass); never switched back to opaque. */
  always: boolean;
}

export interface VehicleMaterials {
  paint: THREE.MeshPhysicalMaterial;
  /** Secondary body colour: gloss black roof, splitter and inserts. */
  paintAlt: THREE.MeshPhysicalMaterial;
  glass: THREE.MeshPhysicalMaterial;
  trim: THREE.MeshStandardMaterial;
  cladding: THREE.MeshStandardMaterial;
  chrome: THREE.MeshStandardMaterial;
  tire: THREE.MeshStandardMaterial;
  rim: THREE.MeshStandardMaterial;
  disc: THREE.MeshStandardMaterial;
  caliper: THREE.MeshStandardMaterial;
  headlight: THREE.MeshStandardMaterial;
  drl: THREE.MeshStandardMaterial;
  tail: THREE.MeshStandardMaterial;
  indicator: THREE.MeshStandardMaterial;
  twinLines: THREE.LineBasicMaterial;
  node: THREE.MeshStandardMaterial;
  nodeActive: THREE.MeshStandardMaterial;
  /** Additive fresnel shell: the x-ray look and the inspection scan band. */
  holo: THREE.ShaderMaterial;
  faders: Fader[];
  /** Emissive lamp materials, faded together with a ghosted vehicle. */
  lamps: THREE.MeshStandardMaterial[];
  /** Everything created here or registered later, for disposal. */
  owned: THREE.Material[];
}

const HOLO_VERT = /* glsl */ `
varying vec3 vWorld;
varying vec3 vNormalW;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const HOLO_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uScanColor;
uniform float uOpacity;
uniform float uTime;
uniform float uScan;
uniform float uScanX;
uniform vec3 uOrigin;
uniform vec3 uForward;
varying vec3 vWorld;
varying vec3 vNormalW;
void main() {
  vec3 v = normalize(cameraPosition - vWorld);
  float fres = pow(1.0 - abs(dot(normalize(vNormalW), v)), 2.2);
  float lines = 0.72 + 0.28 * sin(vWorld.y * 70.0 - uTime * 1.6);
  float shell = (0.06 + fres) * lines * uOpacity;
  float d = dot(vWorld - uOrigin, uForward) - uScanX;
  float band = (smoothstep(0.34, 0.0, abs(d)) * 0.35 + smoothstep(0.035, 0.0, abs(d))) * uScan;
  vec3 col = uColor * shell + uScanColor * band * (0.4 + 0.6 * fres);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export interface MaterialOptions {
  /** Glass opacity when solid: low for a modelled cabin, high for a hollow shell. */
  glassOpacity?: number;
  /** Paint both faces (open shells from a glTF body). */
  doubleSidedPaint?: boolean;
  scanColor?: string;
}

/**
 * The shared automotive material set: clearcoat paint, tinted glass, rubber,
 * alloy, chrome and emissive lamps. One set per vehicle instance, because
 * paint colour and the twin fade are per vehicle.
 */
export function createVehicleMaterials({ glassOpacity = 0.94, doubleSidedPaint = false, scanColor = PALETTE.accentText }: MaterialOptions = {}): VehicleMaterials {
  const side = doubleSidedPaint ? THREE.DoubleSide : THREE.FrontSide;
  const paint = new THREE.MeshPhysicalMaterial({ clearcoat: 1, clearcoatRoughness: 0.035, envMapIntensity: 1.3, side });
  const paintAlt = new THREE.MeshPhysicalMaterial({
    color: "#07090B", metalness: 0.55, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.1, side,
  });
  const glass = new THREE.MeshPhysicalMaterial({
    color: "#05090C", metalness: 0, roughness: 0.02, ior: 1.52, specularIntensity: 1, envMapIntensity: 1.25,
    transparent: true, opacity: glassOpacity, depthWrite: glassOpacity > 0.9,
  });
  const trim = new THREE.MeshStandardMaterial({ color: "#0C0E11", metalness: 0.4, roughness: 0.35 });
  const cladding = new THREE.MeshStandardMaterial({ color: "#16181B", metalness: 0, roughness: 0.82 });
  const chrome = new THREE.MeshStandardMaterial({ color: "#E3E7EC", metalness: 1, roughness: 0.06, envMapIntensity: 1.3 });
  const tire = new THREE.MeshStandardMaterial({ color: "#0E0F10", metalness: 0, roughness: 0.86 });
  const rim = new THREE.MeshStandardMaterial({ color: "#C4C9D0", metalness: 1, roughness: 0.16, envMapIntensity: 1.2 });
  const disc = new THREE.MeshStandardMaterial({ color: "#5A5E63", metalness: 0.9, roughness: 0.42 });
  const caliper = new THREE.MeshStandardMaterial({ color: PALETTE.accentMid, metalness: 0.35, roughness: 0.3 });
  const headlight = new THREE.MeshStandardMaterial({ color: "#F4F8FF", emissive: "#EAF4FF", emissiveIntensity: 4, roughness: 0.1 });
  const drl = new THREE.MeshStandardMaterial({ color: "#E8FBFF", emissive: "#CFF7FA", emissiveIntensity: 3, roughness: 0.1 });
  const tail = new THREE.MeshStandardMaterial({ color: "#3A0508", emissive: "#FF1F2E", emissiveIntensity: 2.4, roughness: 0.2 });
  const indicator = new THREE.MeshStandardMaterial({ color: "#3A2606", emissive: "#FFA51F", emissiveIntensity: 0, roughness: 0.2 });
  const twinLines = new THREE.LineBasicMaterial({ color: TWIN_COLOR, transparent: true, opacity: 0, depthWrite: false });
  const node = new THREE.MeshStandardMaterial({ color: PALETTE.stageRaised, emissive: TWIN_COLOR, emissiveIntensity: 1.2, transparent: true, opacity: 0, depthTest: false });
  const nodeActive = new THREE.MeshStandardMaterial({ color: PALETTE.stageRaised, emissive: PALETTE.accentText, emissiveIntensity: 4, transparent: true, opacity: 0, depthTest: false });
  const holo = new THREE.ShaderMaterial({
    vertexShader: HOLO_VERT,
    fragmentShader: HOLO_FRAG,
    uniforms: {
      uColor: { value: TWIN_COLOR.clone() },
      uScanColor: { value: new THREE.Color(scanColor) },
      uOpacity: { value: 0 },
      uTime: { value: 0 },
      uScan: { value: 0 },
      uScanX: { value: 0 },
      uOrigin: { value: new THREE.Vector3() },
      uForward: { value: new THREE.Vector3(1, 0, 0) },
    },
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false,
  });

  const solid = (m: THREE.Material, twin: number): Fader => ({ m, base: 1, twin, always: false });
  const faders: Fader[] = [
    solid(paint, 0.12),
    solid(paintAlt, 0.12),
    { m: glass, base: glassOpacity, twin: Math.min(glassOpacity, 0.1), always: true },
    solid(trim, 0.2),
    solid(cladding, 0.2),
    solid(chrome, 0.25),
    solid(tire, 0.3),
    solid(rim, 0.3),
    solid(disc, 0.3),
    solid(caliper, 0.5),
  ];
  const owned: THREE.Material[] = [paint, paintAlt, glass, trim, cladding, chrome, tire, rim, disc, caliper, headlight, drl, tail, indicator, twinLines, node, nodeActive, holo];
  // The twin and ghost fades switch these to their transparent shader variant.
  for (const f of faders) if (!f.always) declareWarmVariant(f.m);
  for (const m of [headlight, drl, tail, indicator]) declareWarmVariant(m);
  return { paint, paintAlt, glass, trim, cladding, chrome, tire, rim, disc, caliper, headlight, drl, tail, indicator, twinLines, node, nodeActive, holo, faders, lamps: [headlight, drl, tail, indicator], owned };
}

/**
 * Tells the canvas warm-up (SceneCanvas) that this material is switched to
 * transparent at runtime. Transparent and opaque are different shader
 * programs: without this the second one is compiled the moment the fade
 * starts, which froze the page for seconds on entering the twin chapter.
 */
function declareWarmVariant(m: THREE.Material) {
  m.userData.warmVariants = [{ transparent: true }];
}

/** Registers an extra per-instance material (cloned glTF materials) for fading and disposal. */
export function adoptMaterial(mats: VehicleMaterials, m: THREE.Material, twinOpacity = 0.14) {
  if (!m.transparent) declareWarmVariant(m);
  mats.owned.push(m);
  mats.faders.push({ m, base: m.transparent ? m.opacity : 1, twin: twinOpacity, always: m.transparent });
}

export interface WheelSpinner {
  obj: THREE.Object3D;
  /** Axle in the spinner's own frame, pointing to the car's right (+Z in car space). */
  axis: THREE.Vector3;
}

interface RuntimeArgs {
  mats: VehicleMaterials;
  paint: PaintSpec;
  state: MutableRefObject<VehicleAnimState>;
  wheels: MutableRefObject<WheelSpinner[]>;
  /** The vehicle's root group: the scan band is measured along its +X. */
  root: MutableRefObject<THREE.Object3D | null>;
  /** Objects shown only while the hologram shell is lit. */
  holoObjects?: MutableRefObject<THREE.Object3D[]>;
}

/**
 * Everything a vehicle animates each frame, shared by the glTF and the
 * procedural bodies: paint cross-fade, wheel spin, lamps, hazards, the twin
 * and ghost fades and the scan band. Allocation-free in the frame loop.
 */
export function useVehicleRuntime({ mats, paint, state, wheels, root, holoObjects }: RuntimeArgs) {
  // Paint changes cross-fade (~0.6 s) instead of snapping. On a demand-rendered
  // canvas the tween must keep requesting frames itself.
  const invalidate = useThree((s) => s.invalidate);
  const target = useRef({ color: new THREE.Color(paint.color), metalness: paint.metalness, roughness: paint.roughness });
  const initFor = useRef<VehicleMaterials | null>(null);
  const fadeWasOn = useRef(false);
  const holoWasOn = useRef<boolean | null>(null);

  useEffect(() => {
    const t = target.current;
    t.color.set(paint.color);
    t.metalness = paint.metalness;
    t.roughness = paint.roughness;
    // A fresh material set (first mount, tier change) starts on the colour.
    if (initFor.current !== mats) {
      initFor.current = mats;
      mats.paint.color.copy(t.color);
      mats.paint.metalness = t.metalness;
      mats.paint.roughness = t.roughness;
    }
    invalidate();
  }, [mats, paint.color, paint.metalness, paint.roughness, invalidate]);

  useFrame((frame, delta) => {
    const s = state.current;
    const dt = Math.min(delta, 0.05);
    const time = frame.clock.elapsedTime;

    const t = target.current;
    const p = mats.paint;
    const k = 1 - Math.exp(-7 * dt);
    const dc = Math.abs(p.color.r - t.color.r) + Math.abs(p.color.g - t.color.g) + Math.abs(p.color.b - t.color.b);
    if (dc > 0.002 || Math.abs(p.metalness - t.metalness) > 0.002) {
      p.color.lerp(t.color, k);
      p.metalness += (t.metalness - p.metalness) * k;
      p.roughness += (t.roughness - p.roughness) * k;
      invalidate();
    } else if (dc > 0) {
      p.color.copy(t.color);
      p.metalness = t.metalness;
      p.roughness = t.roughness;
    }

    if (s.wheelSpeed !== 0) {
      const a = -s.wheelSpeed * dt;
      const list = wheels.current;
      for (let i = 0; i < list.length; i++) list[i].obj.rotateOnAxis(list[i].axis, a);
    }

    const ghost = s.ghost ?? 0;
    const solidity = 1 - ghost;
    const blinkOn = s.hazards && Math.floor(time * 1.6) % 2 === 0;
    mats.indicator.emissiveIntensity = (blinkOn ? 5 : 0) * solidity;
    mats.headlight.emissiveIntensity = (0.25 + 4.6 * s.headlights) * solidity;
    mats.drl.emissiveIntensity = (0.6 + 2.8 * s.headlights) * solidity;
    mats.tail.emissiveIntensity = (0.5 + 2.4 * s.headlights) * solidity;

    // Twin / ghost: fade the solid shell, light the hologram and components.
    const twin = s.twin;
    const fading = twin > 0.001 || ghost > 0.001;
    const faders = mats.faders;
    if (fading !== fadeWasOn.current) {
      fadeWasOn.current = fading;
      for (let i = 0; i < faders.length; i++) {
        const f = faders[i];
        if (f.always) continue;
        f.m.transparent = fading;
        f.m.needsUpdate = true;
      }
    }
    const writeDepth = twin < 0.5 && ghost < 0.6;
    for (let i = 0; i < faders.length; i++) {
      const f = faders[i];
      f.m.opacity = (f.base + (f.twin - f.base) * twin) * solidity;
      if (!f.always) f.m.depthWrite = writeDepth;
    }
    const lit = ghost > 0.999 ? 0 : solidity;
    const ghosted = ghost > 0.001;
    for (let i = 0; i < mats.lamps.length; i++) {
      const m = mats.lamps[i];
      if (m.transparent !== ghosted) {
        m.transparent = ghosted;
        m.needsUpdate = true;
      }
      m.opacity = lit;
    }
    mats.twinLines.opacity = 0.85 * twin * solidity;
    mats.node.opacity = twin * solidity;
    mats.nodeActive.opacity = twin * solidity;
    mats.node.emissiveIntensity = 1 + 0.6 * Math.sin(time * 3);

    const scan = (s.scan ?? 0) * solidity;
    const u = mats.holo.uniforms;
    u.uOpacity.value = twin * solidity;
    u.uScan.value = scan;
    u.uScanX.value = s.scanX ?? 0;
    u.uTime.value = time;
    const holoOn = twin * solidity > 0.001 || scan > 0.001;
    if (holoOn && root.current) {
      const e = root.current.matrixWorld.elements;
      (u.uOrigin.value as THREE.Vector3).set(e[12], e[13], e[14]);
      (u.uForward.value as THREE.Vector3).set(e[0], e[1], e[2]).normalize();
    }
    if (holoObjects && holoOn !== holoWasOn.current) {
      holoWasOn.current = holoOn;
      const list = holoObjects.current;
      for (let i = 0; i < list.length; i++) list[i].visible = holoOn;
    }
  });
}

export function disposeMaterials(mats: VehicleMaterials) {
  for (const m of mats.owned) m.dispose();
}
