"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { MeshReflectorMaterial } from "@react-three/drei";
import * as THREE from "three";
import { PALETTE } from "@/lib/palette";
import type { QualityTier } from "@/stores/experienceStore";

const smooth = (e0: number, e1: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

/**
 * Radial textures for the floor disc (its UVs map the disc to the unit
 * square). `fade` is the alpha: opaque under the car, gone well before the
 * rim, so the floor dissolves into whatever the background colour is and no
 * edge or horizon line can show from any camera. `pool` is an unlit pool of
 * light around the car for tiers without a reflective floor.
 */
function radial(kind: "fade" | "pool", size = 128) {
  const data = new Uint8Array(size * size * 4);
  const c = (size - 1) / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const r = Math.hypot(x - c, y - c) / c;
      const i = (y * size + x) * 4;
      if (kind === "fade") {
        const a = (1 - smooth(0.14, 0.9, r)) ** 2;
        data[i] = data[i + 1] = data[i + 2] = Math.round(255 * a);
        data[i + 3] = 255;
      } else {
        data[i] = data[i + 1] = data[i + 2] = 255;
        data[i + 3] = Math.round(255 * (1 - smooth(0.0, 0.95, r)) ** 2.2);
      }
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

interface Props {
  tier: QualityTier;
  /** 0..1 visibility, read every frame (the story fades the studio out on the road). */
  opacity?: MutableRefObject<number>;
  radius?: number;
  color?: string;
  /** Multiplier on the pool of light (a spot-lit moment), read every frame. */
  boost?: MutableRefObject<number>;
  /** Tint of the pool of light under the car. */
  poolColor?: string;
}

/**
 * Showroom floor. High tier: a blurred planar reflection of the car and the
 * studio lights. Below that: an unlit pool of light, which costs one textured
 * disc. Both fade out radially instead of ending.
 */
export default function StudioFloor({ tier, opacity, radius = 34, color = PALETTE.studioFloor, boost, poolColor = "#5C6B78" }: Props) {
  const group = useRef<THREE.Group>(null);
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  const poolMat = useRef<THREE.MeshBasicMaterial>(null);
  const reflective = tier === "high";
  const fade = useMemo(() => radial("fade"), []);
  const pool = useMemo(() => radial("pool"), []);
  useEffect(
    () => () => {
      fade.dispose();
      pool.dispose();
    },
    [fade, pool]
  );

  useFrame(() => {
    const k = opacity ? opacity.current : 1;
    if (group.current) group.current.visible = k > 0.01;
    if (mat.current) mat.current.opacity = k;
    if (poolMat.current) poolMat.current.opacity = Math.min(1, (reflective ? 0.2 : 0.5) * k * (boost ? boost.current : 1));
  });

  return (
    <group ref={group}>
      {reflective && (
        <mesh rotation-x={-Math.PI / 2} renderOrder={-2}>
          <circleGeometry args={[radius, 72]} />
          <MeshReflectorMaterial
            ref={mat as never}
            transparent
            alphaMap={fade}
            depthWrite={false}
            blur={[280, 70]}
            resolution={1024}
            mixBlur={0.9}
            mixStrength={9}
            mixContrast={1}
            roughness={1}
            depthScale={1.1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.3}
            color={color}
            metalness={0.35}
            mirror={0.6}
            envMapIntensity={0}
          />
        </mesh>
      )}
      <mesh rotation-x={-Math.PI / 2} position-y={0.004} renderOrder={-1}>
        <circleGeometry args={[radius * 0.5, 48]} />
        <meshBasicMaterial ref={poolMat} map={pool} color={poolColor} transparent depthWrite={false} toneMapped={false} fog={false} />
      </mesh>
    </group>
  );
}
