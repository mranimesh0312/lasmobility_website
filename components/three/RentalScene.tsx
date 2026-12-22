"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MutableRefObject, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { PALETTE } from "@/lib/palette";
import { PAINTS, type QualityTier } from "@/stores/experienceStore";
import VehicleModel, { defaultAnimState } from "./VehicleModel";
import VehicleShadow from "./VehicleShadow";
import StudioLighting from "./StudioLighting";
import StudioFloor from "./StudioFloor";
import Highway, { ROAD_SPEED } from "./Highway";
import GpsLayer from "./GpsLayer";
import FleetGrid from "./FleetGrid";
import Effects from "./Effects";
import { createRuntime, damp, type StoryRuntime } from "./storyRuntime";
import { HERO_VARIANT, VEHICLE_SPECS, type VehicleVariant } from "./vehicleSpecs";
import { INSPECT_HOLD, INSPECT_VIEWS, RENT, RENTAL_POSES, type RentalPose } from "./rentalPoses";

const SPEC = VEHICLE_SPECS[HERO_VARIANT];
const BG = new THREE.Color("#0A0D11");
const BG_ROAD = new THREE.Color(PALETTE.studioRoad);
const TWO_PI = Math.PI * 2;

const paint = (id: string) => PAINTS.find((p) => p.id === id) ?? PAINTS[0];
const HERO_PAINT = paint("silver");

/** The rest of the available fleet, parked behind the hero car at the enquiry. */
const LINEUP: { variant: VehicleVariant; paint: string; at: [number, number, number]; yaw: number }[] = [
  { variant: "suv", paint: "graphite", at: [-6.0, 0, 2.2], yaw: 0.22 },
  { variant: "sedan", paint: "obsidian", at: [-6.9, 0, -3.6], yaw: 0.05 },
  { variant: "van", paint: "glacier", at: [-5.6, 0, -8.2], yaw: -0.16 },
];

type MixKey = Exclude<keyof RentalPose, "cam" | "sway" | "dolly">;
const MIX_KEYS: MixKey[] = ["lineup", "spot", "pulse", "inspect", "scratch", "road", "gps", "scan", "scuff", "fleet"];

interface Runtime {
  mix: Record<MixKey, number>;
  /** Seconds of animated time (frozen under reduced motion). */
  t: number;
  /** Inspection sequence clock. */
  seq: number;
  /** Scan band position along the car. */
  scanX: number;
}

const createRentalRuntime = (step: number): Runtime => {
  const p = RENTAL_POSES[step];
  const mix = Object.fromEntries(MIX_KEYS.map((k) => [k, p[k]])) as Record<MixKey, number>;
  return { mix, t: 0, seq: 0, scanX: 0.4 };
};

interface DriverProps {
  step: number;
  reduced: boolean;
  rr: MutableRefObject<Runtime>;
  story: MutableRefObject<StoryRuntime>;
  flash: RefObject<HTMLDivElement | null>;
  /** Fraction of the width the picture is moved left (room for an overlay on the right). */
  shift: number;
}

/** First in the tree: eases every mix and the camera towards the current step's pose. */
function Driver({ step, reduced, rr, story, flash, shift }: DriverProps) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  const scene = useThree((s) => s.scene);
  const sph = useRef({ az: RENTAL_POSES[step].cam.az, el: RENTAL_POSES[step].cam.el, r: RENTAL_POSES[step].cam.r * 1.25, fov: RENTAL_POSES[step].cam.fov });
  const look = useRef(new THREE.Vector3(...RENTAL_POSES[step].cam.target));
  const bg = useMemo(() => BG.clone(), []);
  const fog = useMemo(() => new THREE.Fog(BG.clone(), 30, 1000), []);
  const snap = useRef(true);

  useLayoutEffect(() => {
    scene.background = bg;
    scene.fog = fog;
    return () => {
      scene.background = null;
      scene.fog = null;
      scene.environmentRotation.set(0, 0, 0);
    };
  }, [scene, bg, fog]);

  // Off-centre projection: the scene keeps its perspective, the frame slides.
  useEffect(() => {
    if (shift) camera.setViewOffset(size.width, size.height, shift * size.width, 0, size.width, size.height);
    else camera.clearViewOffset();
    invalidate();
    return () => camera.clearViewOffset();
  }, [camera, size.width, size.height, shift, invalidate]);

  // Demand rendering (reduced motion): a step change must ask for its frame.
  useEffect(() => {
    if (reduced) snap.current = true;
    invalidate();
  }, [step, reduced, invalidate]);

  useFrame((_, delta) => {
    const r = rr.current;
    const pose = RENTAL_POSES[step];
    const jump = reduced || snap.current;
    const dt = jump ? 0 : Math.min(delta, 0.05);
    if (!reduced) r.t += dt;
    const ease = (cur: number, to: number, lambda: number) => (jump ? to : damp(cur, to, lambda, dt));

    for (let i = 0; i < MIX_KEYS.length; i++) {
      const key = MIX_KEYS[i];
      // Things leave faster than they arrive, so two steps never pile up.
      r.mix[key] = ease(r.mix[key], pose[key], pose[key] > r.mix[key] ? 2.4 : 4.2);
    }
    const m = r.mix;

    // The story layers (highway, GPS) read their own runtime shape.
    const s = story.current;
    s.mix.road = m.road;
    s.mix.studio = 1 - m.road;
    s.mix.gps = m.gps;
    s.mix.night = m.road * 0.7;

    bg.copy(BG).lerp(BG_ROAD, m.road * 0.6);
    fog.color.copy(bg);
    fog.near = 30 - m.road * 12;
    fog.far = 1000 - m.road * 870;
    scene.environmentRotation.y = reduced ? 0 : Math.sin(r.t * 0.19) * 0.4 * (1 - m.road);

    // Camera target for this frame.
    let az = pose.cam.az;
    let rad = pose.cam.r;
    let flashNow = 0;
    if (pose.inspect > 0.5) {
      if (reduced) r.seq = INSPECT_HOLD * 1.5; // hold on the left side, where the note is
      else r.seq += dt;
      const turn = Math.floor(r.seq / INSPECT_HOLD);
      const view = INSPECT_VIEWS[turn % INSPECT_VIEWS.length];
      az = view.az - Math.floor(turn / INSPECT_VIEWS.length) * TWO_PI;
      rad = view.r;
      // shutter: a short white frame late in each hold, once the camera has settled
      const into = r.seq - turn * INSPECT_HOLD - INSPECT_HOLD * 0.62;
      if (!reduced && into > 0) flashNow = Math.exp(-into / 0.11) * 0.8;
    } else {
      r.seq = 0;
      az += reduced ? 0 : Math.sin(r.t * 0.24) * pose.sway;
    }
    // Take the short way round to the new azimuth.
    const c = sph.current;
    az += Math.round((c.az - az) / TWO_PI) * TWO_PI;
    // Poses are framed for 16:9; narrower stages (phones) pull back.
    const aspect = size.width / Math.max(1, size.height);
    // Without the floating card (phones) the car has the stage to itself.
    const tight = shift ? 1 : 0.8 + 0.14 * pose.lineup;
    const pullback = Math.min(1.5, Math.max(1, 1.62 / aspect)) * tight;
    const dolly = reduced ? 0 : Math.sin(r.t * 0.2) * pose.dolly;

    const lambda = pose.inspect > 0.5 ? 3.6 : 2.3;
    c.az = ease(c.az, az, lambda);
    c.el = ease(c.el, pose.cam.el, lambda);
    c.r = ease(c.r, rad * pullback, lambda);
    c.fov = ease(c.fov, pose.cam.fov, lambda);
    look.current.x = ease(look.current.x, pose.cam.target[0] + dolly, lambda);
    look.current.y = ease(look.current.y, pose.cam.target[1], lambda);
    look.current.z = ease(look.current.z, pose.cam.target[2], lambda);
    camera.position
      .set(Math.cos(c.az) * Math.cos(c.el), Math.sin(c.el), Math.sin(c.az) * Math.cos(c.el))
      .multiplyScalar(c.r)
      .add(look.current);
    camera.lookAt(look.current);
    if (Math.abs(camera.fov - c.fov) > 0.01) {
      camera.fov = c.fov;
      camera.updateProjectionMatrix();
    }

    // Scan band: sweeps nose to tail and back while the check-in is on.
    r.scanX = reduced ? 0.4 : Math.sin(r.t * 1.15) * (SPEC.length / 2 + 0.25) + 0.15;
    if (flash.current) flash.current.style.opacity = flashNow > 0.004 ? flashNow.toFixed(3) : "0";
    snap.current = false;
  });
  return null;
}

/** Hero car: wheels, lamps and the scan band follow the runtime. */
function HeroCar({ rr, tier }: { rr: MutableRefObject<Runtime>; tier: QualityTier }) {
  const group = useRef<THREE.Group>(null);
  const anim = useRef(defaultAnimState());
  useFrame(() => {
    const r = rr.current;
    const a = anim.current;
    a.wheelSpeed = (r.mix.road * ROAD_SPEED) / SPEC.wheelRadius;
    a.headlights = 0.45 + 0.55 * r.mix.road;
    a.scan = r.mix.scan;
    a.scanX = r.scanX;
    if (group.current) group.current.position.y = (Math.sin(r.t * 9) * 0.004 + Math.sin(r.t * 1.7) * 0.006) * r.mix.road;
  });
  return (
    <group ref={group}>
      <VehicleModel paint={HERO_PAINT} anim={anim} lowDetail={tier === "low"} scanColor={RENT.ink} />
      <VehicleShadow variant={HERO_VARIANT} />
    </group>
  );
}

function LineupCar({ rr, item, tier }: { rr: MutableRefObject<Runtime>; item: (typeof LINEUP)[number]; tier: QualityTier }) {
  const group = useRef<THREE.Group>(null);
  const anim = useRef({ ...defaultAnimState(), headlights: 0.25 });
  const shadow = useRef<THREE.Group>(null);
  useFrame(() => {
    const k = rr.current.mix.lineup;
    anim.current.ghost = 1 - k;
    if (group.current) group.current.visible = k > 0.01;
    if (shadow.current) shadow.current.visible = k > 0.5;
  });
  return (
    <group ref={group} position={item.at} rotation-y={item.yaw}>
      <VehicleModel variant={item.variant} paint={paint(item.paint)} anim={anim} lowDetail={tier !== "high"} />
      <group ref={shadow}>
        <VehicleShadow variant={item.variant} opacity={0.85} />
      </group>
    </group>
  );
}

/** Confirmation rings spreading across the floor from the car. */
function FloorPulse({ rr }: { rr: MutableRefObject<Runtime> }) {
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  const res = useMemo(
    () => ({
      geo: new THREE.RingGeometry(0.965, 1, 128),
      mats: [RENT.teal, RENT.blue].map((c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })),
    }),
    []
  );
  useEffect(
    () => () => {
      res.geo.dispose();
      res.mats.forEach((m) => m.dispose());
    },
    [res]
  );
  useFrame(() => {
    const r = rr.current;
    const k = r.mix.pulse;
    rings.current.forEach((ring, i) => {
      if (!ring) return;
      ring.visible = k > 0.01;
      if (!ring.visible) return;
      const phase = (r.t * 0.36 + i * 0.5) % 1;
      const s = 2.5 + phase * 4.6;
      ring.scale.set(s * 1.35, s, 1);
      res.mats[i].opacity = k * Math.pow(1 - phase, 1.4) * 0.95;
    });
  });
  return (
    <>
      {[0, 1].map((i) => (
        <mesh key={i} ref={(el) => void (rings.current[i] = el)} geometry={res.geo} material={res.mats[i]} rotation-x={-Math.PI / 2} position-y={0.02} visible={false} renderOrder={3} />
      ))}
    </>
  );
}

/** A small pulsing note pinned to the bodywork (existing scratch, new scuff). */
function DamageMarker({ rr, mixKey, color, position }: { rr: MutableRefObject<Runtime>; mixKey: "scratch" | "scuff"; color: string; position: [number, number, number] }) {
  const group = useRef<THREE.Group>(null);
  const halo = useRef<THREE.Sprite>(null);
  const res = useMemo(() => {
    const size = 64;
    const disc = new Uint8Array(size * size * 4);
    const ring = new Uint8Array(size * size * 4);
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        const r = Math.hypot((x - 31.5) / 31.5, (y - 31.5) / 31.5);
        const i = (y * size + x) * 4;
        disc[i] = disc[i + 1] = disc[i + 2] = 255;
        ring[i] = ring[i + 1] = ring[i + 2] = 255;
        // filled dot with a white core rim
        disc[i + 3] = Math.round(255 * Math.min(1, Math.max(0, (0.62 - r) / 0.08)));
        ring[i + 3] = Math.round(255 * Math.max(0, 1 - Math.abs(r - 0.86) / 0.1));
      }
    const tex = (d: Uint8Array<ArrayBuffer>) => {
      const t = new THREE.DataTexture(d, size, size, THREE.RGBAFormat);
      t.magFilter = t.minFilter = THREE.LinearFilter;
      t.needsUpdate = true;
      return t;
    };
    const discTex = tex(disc);
    const ringTex = tex(ring);
    return {
      discTex,
      ringTex,
      dot: new THREE.SpriteMaterial({ map: discTex, color, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, fog: false }),
      halo: new THREE.SpriteMaterial({ map: ringTex, color, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, fog: false }),
    };
  }, [color]);
  useEffect(
    () => () => {
      res.discTex.dispose();
      res.ringTex.dispose();
      res.dot.dispose();
      res.halo.dispose();
    },
    [res]
  );
  useFrame(() => {
    const r = rr.current;
    const k = r.mix[mixKey];
    if (group.current) group.current.visible = k > 0.02;
    if (k <= 0.02) return;
    const phase = (r.t * 0.7) % 1;
    res.dot.opacity = k;
    res.halo.opacity = k * (1 - phase) * 0.9;
    if (halo.current) halo.current.scale.setScalar(0.2 + phase * 0.46);
  });
  return (
    <group ref={group} position={position} visible={false}>
      <sprite material={res.dot} scale={0.16} renderOrder={6} />
      <sprite ref={halo} material={res.halo} scale={0.3} renderOrder={6} />
    </group>
  );
}

export interface RentalSceneProps {
  step: number;
  tier: QualityTier;
  reduced: boolean;
  flash: RefObject<HTMLDivElement | null>;
  shift?: number;
}

/** Everything inside the Rent360 journey canvas. */
export default function RentalScene({ step, tier, reduced, flash, shift = 0 }: RentalSceneProps) {
  const rr = useRef<Runtime>(createRentalRuntime(step));
  const story = useRef<StoryRuntime>(createRuntime());
  const floorOpacity = useRef(1);
  const poolBoost = useRef(1);
  const fleetMix = useRef(0);

  // Every layer is mounted from the start, so the canvas compiles all of their
  // shaders in the background before the first frame and none of them hitches
  // in mid-scroll. Low-tier devices (software rendering, no parallel compile)
  // still mount the heavy ones the first time the journey gets near them.
  const eager = tier !== "low";
  const [seen, setSeen] = useState({ lineup: eager || step <= 3, road: eager || Math.abs(step - 7) <= 1, fleet: eager || step >= 10 });
  useEffect(() => {
    setSeen((s) => {
      const next = { lineup: s.lineup || step <= 3, road: s.road || Math.abs(step - 7) <= 1, fleet: s.fleet || step >= 10 };
      return next.lineup === s.lineup && next.road === s.road && next.fleet === s.fleet ? s : next;
    });
  }, [step]);

  useFrame(() => {
    const m = rr.current.mix;
    floorOpacity.current = 1 - m.road;
    poolBoost.current = 1 + 0.9 * m.spot - 0.35 * m.fleet;
    fleetMix.current = m.fleet;
  });

  const lineup = tier === "low" ? LINEUP.slice(0, 2) : LINEUP;

  return (
    <>
      <Driver step={step} reduced={reduced} rr={rr} story={story} flash={flash} shift={shift} />
      <StudioLighting mode="day" resolution={tier === "low" ? 128 : 256} accent={RENT.teal} />
      <StudioFloor tier={tier} opacity={floorOpacity} boost={poolBoost} radius={40} color="#0E1216" poolColor="#566878" />
      {seen.road && (
        <>
          <Highway rt={story} lowDetail={tier === "low"} />
          <GpsLayer rt={story} roofY={SPEC.roof} accent={RENT.teal} accentLight={RENT.ink} />
        </>
      )}
      {seen.fleet && <FleetGrid mix={fleetMix} rows={tier === "low" ? 4 : 6} cols={tier === "low" ? 7 : 9} onRent={RENT.teal} available="#39414B" />}
      {seen.lineup && lineup.map((item) => <LineupCar key={item.variant} rr={rr} item={item} tier={tier} />)}
      <HeroCar rr={rr} tier={tier} />
      <FloorPulse rr={rr} />
      {/* existing scratch: left flank behind the door; new scuff: rear bumper, right corner */}
      <DamageMarker rr={rr} mixKey="scratch" color={RENT.amber} position={[-0.92, 0.62, -1.16]} />
      <DamageMarker rr={rr} mixKey="scuff" color={RENT.orange} position={[-2.0, 0.52, 0.62]} />
      <Effects tier={tier} />
    </>
  );
}
