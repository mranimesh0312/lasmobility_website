"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { VEHICLE_SPECS } from "./vehicleSpecs";
import { cabinShape, extrudeSide, lowerBodyShape } from "./ProceduralVehicle";

const ROW_GAP = 6.6;
const COL_GAP = 3.5;

interface Props {
  /** 0..1 reveal, read every frame. */
  mix: MutableRefObject<number>;
  rows?: number;
  cols?: number;
  /** Paint of vehicles that are out on rent / available in the yard. */
  onRent: string;
  available: string;
}

const smooth = (e0: number, e1: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

/**
 * The fleet as a yard of instanced cars around the hero vehicle (which keeps
 * the slot at the origin). Three draw calls for the whole grid: bodies with a
 * per-instance paint, the dark glass and tyres, and a glow under every car
 * that is on rent.
 */
export default function FleetGrid({ mix, rows = 6, cols = 9, onRent, available }: Props) {
  const group = useRef<THREE.Group>(null);
  const bodies = useRef<THREE.InstancedMesh>(null);
  const darks = useRef<THREE.InstancedMesh>(null);
  const glows = useRef<THREE.InstancedMesh>(null);
  const last = useRef(-1);

  const res = useMemo(() => {
    const spec = VEHICLE_SPECS.sedan;
    const body = extrudeSide(lowerBodyShape(spec), spec.width, 0.14, 2, 10);
    const cabin = extrudeSide(cabinShape(spec), spec.width * 0.84, 0.1, 2, 8);
    const wheels = [1, -1].flatMap((sx) =>
      [1, -1].map((sz) => {
        const g = new THREE.CylinderGeometry(spec.wheelRadius, spec.wheelRadius, 0.24, 16).rotateX(Math.PI / 2).translate((sx * spec.wheelbase) / 2, spec.wheelRadius, sz * (spec.width / 2 - 0.14));
        const flat = g.toNonIndexed();
        g.dispose();
        return flat;
      })
    );
    const parts = [cabin, ...wheels].map((g) => {
      const flat = g.index ? g.toNonIndexed() : g;
      for (const name of Object.keys(flat.attributes)) if (!["position", "normal", "uv"].includes(name)) flat.deleteAttribute(name);
      return flat;
    });
    const dark = mergeGeometries(parts) ?? cabin.clone();
    parts.forEach((g) => g.dispose());

    // glow texture
    const size = 64;
    const data = new Uint8Array(size * size * 4);
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        const r = Math.min(1, Math.hypot((x - 31.5) / 31.5, (y - 31.5) / 31.5));
        const i = (y * size + x) * 4;
        data[i] = data[i + 1] = data[i + 2] = Math.round(255 * Math.pow(1 - r, 2));
        data[i + 3] = 255;
      }
    const glowTex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
    glowTex.magFilter = glowTex.minFilter = THREE.LinearFilter;
    glowTex.needsUpdate = true;

    const slots: { x: number; z: number; rent: boolean; delay: number }[] = [];
    const mid = (cols - 1) / 2;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        if (r === 0 && c === Math.round(mid)) continue; // the hero car's bay
        const x = -r * ROW_GAP;
        const z = (c - mid) * COL_GAP;
        const h = Math.abs(Math.sin((r * 12.9898 + c * 78.233) * 43.7585)) % 1;
        slots.push({ x, z, rent: h > 0.24, delay: 0 });
      }
    const far = Math.max(...slots.map((s) => Math.hypot(s.x, s.z)));
    slots.forEach((s) => (s.delay = (Math.hypot(s.x, s.z) / far) * 0.62));

    return {
      body,
      dark,
      plane: new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
      glowTex,
      slots,
      rented: slots.filter((s) => s.rent),
      mats: {
        body: new THREE.MeshStandardMaterial({ color: "#FFFFFF", metalness: 0.55, roughness: 0.32, transparent: true }),
        dark: new THREE.MeshStandardMaterial({ color: "#06080A", metalness: 0.3, roughness: 0.35, transparent: true }),
        glow: new THREE.MeshBasicMaterial({ map: glowTex, color: onRent, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }),
      },
    };
  }, [rows, cols, onRent]);

  useEffect(
    () => () => {
      res.body.dispose();
      res.dark.dispose();
      res.plane.dispose();
      res.glowTex.dispose();
      Object.values(res.mats).forEach((m) => m.dispose());
    },
    [res]
  );

  // Per-instance paint.
  useEffect(() => {
    const mesh = bodies.current;
    if (!mesh) return;
    const rent = new THREE.Color(onRent);
    const idle = new THREE.Color(available);
    res.slots.forEach((s, i) => mesh.setColorAt(i, s.rent ? rent : idle));
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    last.current = -1;
  }, [res, onRent, available]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(() => {
    const k = mix.current;
    const g = group.current;
    if (!g) return;
    g.visible = k > 0.004;
    if (!g.visible || Math.abs(k - last.current) < 1e-4) return;
    last.current = k;
    const fade = smooth(0, 0.25, k);
    res.mats.body.opacity = fade;
    res.mats.dark.opacity = fade;
    res.mats.glow.opacity = 0.55 * smooth(0.3, 1, k);
    res.slots.forEach((s, i) => {
      const a = smooth(s.delay, s.delay + 0.38, k);
      dummy.position.set(s.x, (1 - a) * -0.35, s.z);
      dummy.scale.setScalar(0.82 + 0.18 * a);
      dummy.updateMatrix();
      bodies.current?.setMatrixAt(i, dummy.matrix);
      darks.current?.setMatrixAt(i, dummy.matrix);
    });
    res.rented.forEach((s, i) => {
      dummy.position.set(s.x, 0.02, s.z);
      dummy.scale.set(7.4, 1, 4.4);
      dummy.updateMatrix();
      glows.current?.setMatrixAt(i, dummy.matrix);
    });
    for (const m of [bodies.current, darks.current, glows.current]) if (m) m.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={group} visible={false}>
      <instancedMesh ref={glows} args={[res.plane, res.mats.glow, res.rented.length]} frustumCulled={false} renderOrder={1} />
      <instancedMesh ref={bodies} args={[res.body, res.mats.body, res.slots.length]} frustumCulled={false} />
      <instancedMesh ref={darks} args={[res.dark, res.mats.dark, res.slots.length]} frustumCulled={false} />
    </group>
  );
}
