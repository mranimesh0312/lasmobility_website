"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { VEHICLE_SPECS, type VehicleVariant } from "./vehicleSpecs";

const W = 192;
const H = 112;
/** Metres of soft falloff around the body footprint. */
const MARGIN = 1.1;

/**
 * Soft ground shadow computed once from the vehicle's footprint: a blurred
 * rounded rectangle (ambient occlusion under the body) with a darker contact
 * patch at each tyre. A texture instead of a rendered depth pass, so it costs
 * nothing per frame, cannot go stale and looks the same on every tier.
 */
function shadowTexture(length: number, width: number, wheelbase: number) {
  const data = new Uint8Array(W * H * 4);
  const sx = length + MARGIN * 2;
  const sz = width + MARGIN * 2;
  const hx = length / 2 - 0.25;
  const hz = width / 2 - 0.22;
  const corner = 0.45;
  const smooth = (e0: number, e1: number, v: number) => {
    const t = Math.min(1, Math.max(0, (v - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  };
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      const x = ((i + 0.5) / W - 0.5) * sx;
      const z = ((j + 0.5) / H - 0.5) * sz;
      // signed distance to the rounded footprint
      const qx = Math.abs(x) - (hx - corner);
      const qz = Math.abs(z) - (hz - corner);
      const d = Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - corner;
      let a = 0.78 * (1 - smooth(-0.55, 0.85, d)) ** 1.35;
      // tyre contact patches
      const wx = Math.abs(Math.abs(x) - wheelbase / 2);
      const wz = Math.abs(Math.abs(z) - (width / 2 - 0.16));
      a = Math.max(a, 0.96 * (1 - smooth(0.05, 0.62, Math.hypot(wx * 0.8, wz * 1.25))));
      const k = (j * W + i) * 4;
      data[k] = data[k + 1] = data[k + 2] = 0;
      data[k + 3] = Math.round(255 * Math.min(1, a));
    }
  }
  const tex = new THREE.DataTexture(data, W, H, THREE.RGBAFormat);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return { tex, sx, sz };
}

export default function VehicleShadow({ variant, opacity = 1 }: { variant: VehicleVariant; opacity?: number }) {
  const spec = VEHICLE_SPECS[variant];
  const { tex, sx, sz } = useMemo(() => shadowTexture(spec.length, spec.width, spec.wheelbase), [spec]);
  useEffect(() => () => tex.dispose(), [tex]);
  // The concept model overhangs further at the nose than the tail.
  const offset = variant === "concept" ? 0.15 : 0;
  return (
    <mesh rotation-x={-Math.PI / 2} position={[offset, 0.012, 0]} renderOrder={1}>
      <planeGeometry args={[sx, sz]} />
      <meshBasicMaterial map={tex} transparent opacity={opacity} depthWrite={false} toneMapped={false} fog={false} />
    </mesh>
  );
}
