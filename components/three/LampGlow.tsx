"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { VehicleAnimState } from "./vehicleShared";

function glowTexture(size = 64) {
  const data = new Uint8Array(size * size * 4);
  const c = (size - 1) / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const r = Math.min(1, Math.hypot(x - c, y - c) / c);
      const v = Math.round(255 * Math.pow(1 - r, 2.6));
      const i = (y * size + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = v;
      data[i + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.magFilter = tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

const toCamera = new THREE.Vector3();
const forward = new THREE.Vector3();
const ramp = (v: number) => {
  const t = Math.min(1, Math.max(0, (v + 0.15) / 0.5));
  return t * t * (3 - 2 * t);
};

interface Props {
  state: MutableRefObject<VehicleAnimState>;
  /** Headlamp centres (car space). */
  front: [number, number, number][];
  /** Tail lamp centres. */
  rear: [number, number, number][];
  /** Where the low beam lands on the ground, metres ahead of the origin. */
  beamFrom: number;
}

/**
 * Lamp halos and the low-beam pool on the ground: additive sprites, so the
 * lamps read as lit on every tier (bloom only exists on the high tier and
 * only adds to this). Follows the headlight, twin and ghost state.
 */
export default function LampGlow({ state, front, rear, beamFrom }: Props) {
  const tex = useMemo(() => glowTexture(), []);
  const mats = useMemo(() => {
    const make = (color: string) =>
      new THREE.SpriteMaterial({ map: tex, color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });
    return {
      head: make("#DCEBFF"),
      tail: make("#FF2A36"),
      beam: new THREE.MeshBasicMaterial({ map: tex, color: "#C9DCF5", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }),
    };
  }, [tex]);
  const group = useRef<THREE.Group>(null);
  useEffect(
    () => () => {
      tex.dispose();
      Object.values(mats).forEach((m) => m.dispose());
    },
    [tex, mats]
  );

  useFrame(({ camera }) => {
    const s = state.current;
    const k = s.headlights * (1 - s.twin) * (1 - (s.ghost ?? 0));
    const g = group.current;
    if (!g) return;
    g.visible = k > 0.005;
    if (!g.visible) return;
    // A halo belongs to a lamp you can see: fade it when the lamp faces away.
    const e = g.matrixWorld.elements;
    forward.set(e[0], e[1], e[2]).normalize();
    toCamera.set(camera.position.x - e[12], camera.position.y - e[13], camera.position.z - e[14]).normalize();
    const facing = toCamera.dot(forward);
    mats.head.opacity = 0.5 * k * ramp(facing);
    mats.tail.opacity = 0.36 * k * ramp(-facing);
    mats.beam.opacity = 0.11 * k;
  });

  return (
    <group ref={group}>
      {front.map((p, i) => (
        <sprite key={`f${i}`} position={p} scale={[0.95, 0.5, 1]} material={mats.head} />
      ))}
      {rear.map((p, i) => (
        <sprite key={`r${i}`} position={p} scale={[1.1, 0.42, 1]} material={mats.tail} />
      ))}
      <mesh rotation-x={-Math.PI / 2} position={[beamFrom + 3.1, 0.016, 0]} scale={[7, 4.2, 1]} material={mats.beam} renderOrder={2}>
        <planeGeometry />
      </mesh>
    </group>
  );
}
