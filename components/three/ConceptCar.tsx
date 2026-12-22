"use client";

import { useEffect, useMemo, useRef } from "react";
import type { MutableRefObject } from "react";
import { useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { PALETTE } from "@/lib/palette";
import type { ComponentId } from "./vehicleSpecs";
import { adoptMaterial, createVehicleMaterials, defaultAnimState, disposeMaterials, useVehicleRuntime, type PaintSpec, type VehicleAnimState, type VehicleMaterials, type WheelSpinner } from "./vehicleShared";
import TwinNodes from "./TwinNodes";
import LampGlow from "./LampGlow";

/** Self-hosted, meshopt-compressed (decoder ships in the JS bundle). Credits: public/models/CREDITS.txt */
export const CONCEPT_CAR_URL = "/models/concept-car.glb";
/** The model faces +Z with its wheelbase centred here; the scene wants +X and the origin. */
const WHEELBASE_CENTRE = 0.086;

const loadArgs = [CONCEPT_CAR_URL, false, true] as const;
/** Start the download as soon as any 3D surface is imported, before its canvas mounts. */
export const preloadConceptCar = () => useGLTF.preload(...loadArgs);

/** Lamp centres in car space, read off the model. */
const HEADLAMPS: [number, number, number][] = [
  [2.14, 0.655, 0.62],
  [2.14, 0.655, -0.62],
];
const TAIL_LAMPS: [number, number, number][] = [
  [-1.68, 0.96, 0.4],
  [-1.68, 0.96, -0.4],
];

const WHEEL_NAMES = ["WheelFrontL", "WheelFrontR", "WheelRearL", "WheelRearR"];
/** Cabin materials dropped on low-tier devices, where the glass goes near-opaque instead. */
const CABIN = new Set(["Interior 1", "Interior 2", "Interior 3 Carmine", "Floormat", "Panel Sides", "Dashboard", "Hardware"]);
/** Body surfaces that carry the x-ray shell and the scan band. */
const SHELL = /^(Paint|Glass|Tire|Rim2)/;

interface Built {
  root: THREE.Group;
  wheels: WheelSpinner[];
  holo: THREE.Object3D[];
}

function hasMaterial(o: THREE.Object3D, name: string) {
  let found = false;
  o.traverse((c) => {
    const m = (c as THREE.Mesh).material as THREE.Material | undefined;
    if (m && m.name === name) found = true;
  });
  return found;
}

/**
 * Clones the cached glTF scene for one vehicle instance and swaps in that
 * instance's materials. Geometry and textures stay shared with the cache.
 */
function build(source: THREE.Object3D, mats: VehicleMaterials, lowDetail: boolean): Built {
  const model = source.clone(true);
  const root = new THREE.Group();
  model.rotation.y = Math.PI / 2;
  model.position.x = -WHEELBASE_CENTRE;
  root.add(model);

  const cloned = new Map<THREE.Material, THREE.Material>();
  const pick = (src: THREE.MeshStandardMaterial): THREE.Material => {
    const n = src.name;
    const shared =
      n.startsWith("Paint 1") ? mats.paint
      : n.startsWith("Paint 2") ? mats.paintAlt
      : n === "Glass" ? mats.glass
      : n === "Headlight" ? mats.headlight
      : n === "Brakelight" ? mats.tail
      : n === "Signallight" ? mats.indicator
      : n === "Mirror" ? mats.chrome
      : n === "Brake" ? mats.caliper
      : n === "Rim2" ? mats.rim
      : null;
    if (shared) {
      // Keep the baked ambient occlusion: it grounds the panels and shut lines.
      const s = shared as THREE.MeshStandardMaterial;
      if (src.aoMap && !s.aoMap && s !== mats.glass && !s.emissiveIntensity) {
        s.aoMap = src.aoMap;
        s.aoMapIntensity = 1;
        s.needsUpdate = true;
      }
      return shared;
    }
    let c = cloned.get(src);
    if (!c) {
      const m = src.clone();
      m.name = n;
      m.envMapIntensity = 1;
      if (n === "Interior 3 Carmine") m.color.set(PALETTE.accentStrong).multiplyScalar(0.55);
      else if (n === "Dashboard") {
        m.emissive.set(PALETTE.accentText);
        m.emissiveIntensity = 1.6;
      } else if (n === "Tireside") {
        m.color.set("#0D0E0F");
        m.roughness = 0.78;
      } else if (n === "Tiretread") m.roughness = 0.85;
      else if (n === "Rim1") {
        // rim barrel and spoke flanks: gunmetal under the bright spoke faces
        m.color.set("#3B4047");
        m.metalness = 1;
        m.roughness = 0.34;
      }
      adoptMaterial(mats, m, n.startsWith("Tire") || n === "Rim1" || n === "Disc" ? 0.3 : 0.14);
      cloned.set(src, m);
      c = m;
    }
    return c;
  };

  const meshes: THREE.Mesh[] = [];
  model.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh);
  });
  const holo: THREE.Object3D[] = [];
  for (const mesh of meshes) {
    const src = mesh.material as THREE.MeshStandardMaterial;
    if (lowDetail && CABIN.has(src.name)) {
      mesh.visible = false;
      continue;
    }
    mesh.material = pick(src);
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    if (SHELL.test(src.name) && mesh.parent) {
      const shell = new THREE.Mesh(mesh.geometry, mats.holo);
      shell.position.copy(mesh.position);
      shell.quaternion.copy(mesh.quaternion);
      shell.scale.copy(mesh.scale);
      shell.visible = false;
      shell.renderOrder = 5;
      shell.raycast = () => undefined;
      mesh.parent.add(shell);
      holo.push(shell);
    }
  }

  // Wheels: everything but the caliper turns, about the axle.
  root.updateMatrixWorld(true);
  const wheels: WheelSpinner[] = [];
  const q = new THREE.Quaternion();
  for (const name of WHEEL_NAMES) {
    const wheel = model.getObjectByName(name);
    if (!wheel) continue;
    const spinner = new THREE.Group();
    for (const child of [...wheel.children]) if (!hasMaterial(child, "Brake")) spinner.add(child);
    wheel.add(spinner);
    wheel.getWorldQuaternion(q).invert();
    wheels.push({ obj: spinner, axis: new THREE.Vector3(0, 0, 1).applyQuaternion(q).normalize() });
  }
  return { root, wheels, holo };
}

export interface ConceptCarProps {
  paint: PaintSpec;
  anim?: MutableRefObject<VehicleAnimState>;
  highlight?: ComponentId | null;
  onComponentSelect?: (id: ComponentId) => void;
  lowDetail?: boolean;
  scanColor?: string;
  onReady?: () => void;
}

/**
 * The hero vehicle: a glTF concept car with the site's own clearcoat paint,
 * tinted glass, alloy, rubber and emissive lamp materials. Suspends while the
 * file loads; VehicleModel shows the procedural stand-in meanwhile.
 */
export default function ConceptCar({ paint, anim, highlight = null, onComponentSelect, lowDetail = false, scanColor, onReady }: ConceptCarProps) {
  const gltf = useGLTF(...loadArgs);
  const mats = useMemo(() => createVehicleMaterials({ glassOpacity: lowDetail ? 0.93 : 0.58, doubleSidedPaint: true, scanColor }), [lowDetail, scanColor]);
  const built = useMemo(() => build(gltf.scene, mats, lowDetail), [gltf.scene, mats, lowDetail]);
  const localAnim = useRef<VehicleAnimState>(defaultAnimState());
  const state = anim ?? localAnim;
  const root = useRef<THREE.Object3D | null>(built.root);
  const wheels = useRef<WheelSpinner[]>(built.wheels);
  const holoObjects = useRef<THREE.Object3D[]>(built.holo);
  root.current = built.root;
  wheels.current = built.wheels;
  holoObjects.current = built.holo;

  // Geometry and textures belong to the loader cache; only our materials go.
  useEffect(() => () => disposeMaterials(mats), [mats]);
  // A demand-rendered canvas has to be told the model has arrived.
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    invalidate();
    onReady?.();
  }, [built, onReady, invalidate]);

  useVehicleRuntime({ mats, paint, state, wheels, root, holoObjects });

  return (
    <group>
      <primitive object={built.root} />
      <LampGlow state={state} front={HEADLAMPS} rear={TAIL_LAMPS} beamFrom={2.2} />
      <TwinNodes variant="concept" mats={mats} highlight={highlight} onComponentSelect={onComponentSelect} />
    </group>
  );
}
