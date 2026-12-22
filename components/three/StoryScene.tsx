"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { PALETTE } from "@/lib/palette";
import VehicleModel, { defaultAnimState } from "./VehicleModel";
import StudioLighting from "./StudioLighting";
import StudioFloor from "./StudioFloor";
import VehicleShadow from "./VehicleShadow";
import CameraRig from "./CameraRig";
import Highway, { ROAD_SPEED } from "./Highway";
import GpsLayer from "./GpsLayer";
import FleetNetwork from "./FleetNetwork";
import Laptop from "./Laptop";
import Effects from "./Effects";
import { CAMERA_KEYS, CAMERA_KEYS_COMPACT, CHAPTERS, sceneMix, smoothstep } from "./storyMath";
import { createRuntime, damp, INTRO_SECONDS, type StoryRuntime } from "./storyRuntime";
import { HERO_VARIANT, VEHICLE_SPECS, componentPositions, type ComponentId } from "./vehicleSpecs";
import { COMPONENTS, HERO_HOTSPOTS } from "@/data/vehicleHotspots";
import { paintById, useExperienceStore, type QualityTier } from "@/stores/experienceStore";
import type { FeatureEntry, ThemeName } from "@/data/featureManifest";
import styles from "./StoryScene.module.scss";

const SPEC = VEHICLE_SPECS[HERO_VARIANT];
const NODES = componentPositions(HERO_VARIANT);
/** Twin labels drawn to the left of their node so neighbours do not collide. */
const LEFT_LABELS = new Set<string>(["fuel", "doors", "temperature"]);
const BG_DAY = new THREE.Color(PALETTE.studio);
const BG_NIGHT = new THREE.Color(PALETTE.studioNight);
const BG_ROAD = new THREE.Color(PALETTE.studioRoad);

/** First in the tree: advances the shared runtime before any layer reads it. */
function RuntimeDriver({ rt, turntable, still }: { rt: React.MutableRefObject<StoryRuntime>; turntable: boolean; still: boolean }) {
  const turn = useRef(0);
  useFrame((_, delta) => {
    const r = rt.current;
    const dt = Math.min(delta, 0.05);
    r.busy = false;
    if (still) {
      // Reduced motion: every pose is a cut.
      r.intro = 1;
      r.ch = useExperienceStore.getState().progress * (CHAPTERS - 1);
      r.mix = sceneMix(r.ch);
      r.yaw = 0;
      return;
    }
    // Compact stage: nobody can drag the car there, so it turns by itself.
    if (turntable && r.mix.hero > 0.02) {
      turn.current += dt;
      r.yawTarget = Math.sin(turn.current * 0.3) * 0.62;
      r.busy = true;
    }
    if (r.intro < 1) {
      r.intro = Math.min(1, r.intro + dt / INTRO_SECONDS);
      r.busy = true;
    }
    const target = useExperienceStore.getState().progress * (CHAPTERS - 1);
    const ch = damp(r.ch, target, 5, dt);
    if (Math.abs(ch - target) > 1e-4) r.busy = true;
    r.ch = Math.abs(ch - target) < 1e-4 ? target : ch;
    r.mix = sceneMix(r.ch);
    const yaw = damp(r.yaw, r.yawTarget * r.mix.hero, 6, dt);
    if (Math.abs(yaw - r.yaw) > 1e-5) r.busy = true;
    r.yaw = yaw;
  });
  return null;
}

/** Last in the tree: keeps demand rendering alive only while something moves. */
function FrameDriver({ rt, still }: { rt: React.MutableRefObject<StoryRuntime>; still: boolean }) {
  const invalidate = useThree((s) => s.invalidate);
  // Reduced motion: a change may take a few frames to land (lid, fades), but
  // nothing keeps running by itself afterwards.
  const settle = useRef(0);
  useEffect(() => {
    if (!still) return;
    settle.current = 45;
    return useExperienceStore.subscribe(() => void (settle.current = 45));
  }, [still]);
  useFrame(() => {
    if (still) {
      if (rt.current.busy && settle.current-- > 0) invalidate();
      return;
    }
    if (rt.current.busy || useExperienceStore.getState().hazards) invalidate();
  });
  return null;
}

function Atmosphere({ rt, live }: { rt: React.MutableRefObject<StoryRuntime>; live: boolean }) {
  const sweep = useRef(0);
  const scene = useThree((s) => s.scene);
  const lighting = useExperienceStore((s) => s.lighting);
  const bgColor = useMemo(() => BG_DAY.clone(), []);
  const fog = useMemo(() => new THREE.Fog(BG_DAY.clone(), 30, 1000), []);
  // Assigned in a layout effect so the first frame already has them.
  useLayoutEffect(() => {
    scene.background = bgColor;
    scene.fog = fog;
    return () => {
      scene.background = null;
      scene.fog = null;
      scene.environmentRotation.set(0, 0, 0);
    };
  }, [scene, bgColor, fog]);
  useFrame((_, delta) => {
    const r = rt.current;
    const { road, night, hero } = r.mix;
    // Idle life: the studio lights glide slowly along the body (the whole
    // environment turns a few degrees back and forth, which costs nothing).
    if (live) {
      sweep.current += Math.min(delta, 0.05);
      scene.environmentRotation.y = Math.sin(sweep.current * 0.21) * 0.42 * (1 - road);
      if (hero > 0.5) r.busy = true;
    }
    const bg = bgColor;
    bg.copy(BG_DAY).lerp(BG_NIGHT, Math.max(night, lighting === "night" ? 1 : 0)).lerp(BG_ROAD, road * 0.6);
    fog.color.copy(bg);
    fog.near = 30 - road * 12;
    fog.far = 1000 - road * 870;
  });
  return null;
}

/** Showroom floor, faded out while the car is on the road. */
function Floor({ rt, tier }: { rt: React.MutableRefObject<StoryRuntime>; tier: QualityTier }) {
  const opacity = useRef(1);
  useFrame(() => {
    opacity.current = rt.current.mix.studio;
  });
  return <StudioFloor tier={tier} opacity={opacity} radius={38} />;
}

/** DOM overlays anchored to the car (hotspots, telemetry, twin labels). */
function Anchors({ rt, onSelect, focus }: { rt: React.MutableRefObject<StoryRuntime>; onSelect: (id: string | null) => void; focus: string | null }) {
  const hot = useRef<HTMLDivElement[]>([]);
  const tele = useRef<HTMLDivElement[]>([]);
  const twin = useRef<HTMLDivElement[]>([]);

  useFrame(() => {
    const { hero, telemetry, twin: tw } = rt.current.mix;
    const apply = (els: HTMLDivElement[], k: number, interactive: boolean) =>
      els.forEach((el) => {
        if (!el) return;
        el.style.opacity = String(k);
        el.style.pointerEvents = interactive && k > 0.6 ? "auto" : "none";
        el.style.visibility = k < 0.01 ? "hidden" : "visible";
      });
    apply(hot.current, hero, true);
    apply(tele.current, telemetry, false);
    apply(twin.current, tw, false);
  });

  const telemetryCards = [
    { at: [1.2, SPEC.roof + 0.55, 0.4] as const, label: "Speed", value: "62 km/h" },
    { at: [-1.3, SPEC.roof + 0.5, 0.5] as const, label: "Ignition", value: "On · 1 h 12 m" },
    { at: [2.5, 0.95, 1.0] as const, label: "External battery", value: "13.9 V" },
    { at: [-0.9, 0.2, 1.4] as const, label: "Fuel level", value: "64 %" },
    { at: [0.2, SPEC.roof + 0.95, -0.6] as const, label: "GPS fix", value: "14 sats · GSM 4/5" },
  ];

  return (
    <>
      {HERO_HOTSPOTS.map((h, i) => (
        <Html key={h.id} position={NODES[h.id]} center zIndexRange={[20, 0]}>
          <div ref={(el) => void (el && (hot.current[i] = el))} className={styles.hotspotWrap}>
            <button
              type="button"
              className={`${styles.hotspot} ${focus === h.id ? styles.hotspotActive : ""}`}
              aria-pressed={focus === h.id}
              aria-label={`Inspect ${COMPONENTS[h.id].label}`}
              onClick={() => onSelect(focus === h.id ? null : h.id)}
            >
              <span className={styles.hotspotDot} />
            </button>
          </div>
        </Html>
      ))}
      {telemetryCards.map((c, i) => (
        <Html key={c.label} position={c.at as unknown as [number, number, number]} center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
          <div ref={(el) => void (el && (tele.current[i] = el))} className={styles.teleCard} style={{ opacity: 0, visibility: "hidden" }}>
            <span className={styles.teleLabel}>{c.label}</span>
            <span className={styles.teleValue}>{c.value}</span>
          </div>
        </Html>
      ))}
      {(Object.keys(NODES) as (keyof typeof NODES)[]).map((id, i) => (
        <Html key={id} position={NODES[id]} zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
          <div
            ref={(el) => void (el && (twin.current[i] = el))}
            className={`${styles.twinLabel} ${LEFT_LABELS.has(id) ? styles.twinLabelLeft : ""}`}
            style={{ opacity: 0, visibility: "hidden" }}
          >
            {COMPONENTS[id].label}
          </div>
        </Html>
      ))}
    </>
  );
}

interface VehicleProps {
  rt: React.MutableRefObject<StoryRuntime>;
  focus: string | null;
  onSelect: (id: string | null) => void;
  tier: QualityTier;
  compact: boolean;
  still: boolean;
  highlight: ComponentId | null;
  solid: boolean;
  onReady?: () => void;
}

function Vehicle({ rt, focus, onSelect, tier, compact, still, highlight, solid, onReady }: VehicleProps) {
  const solidMix = useRef(0);
  const group = useRef<THREE.Group>(null);
  const anim = useRef(defaultAnimState());
  const paint = paintById(useExperienceStore((s) => s.paintId));
  const headlights = useExperienceStore((s) => s.headlights);
  const hazards = useExperienceStore((s) => s.hazards);

  useFrame((frame, delta) => {
    const r = rt.current;
    const a = anim.current;
    // "solid" brings the painted body back in the twin chapter (paint preview).
    const sTarget = solid ? 1 : 0;
    if (Math.abs(solidMix.current - sTarget) > 0.002) {
      solidMix.current = still ? sTarget : damp(solidMix.current, sTarget, 5, Math.min(delta, 0.05));
      r.busy = true;
    } else solidMix.current = sTarget;
    a.twin = r.mix.twin * (1 - solidMix.current);
    if (compact) {
      // Telemetry on the compact stage: a reading band sweeps along the body.
      a.scan = r.mix.telemetry;
      // It moves with the frames the road already asks for in this chapter;
      // it does not keep the canvas rendering by itself.
      a.scanX = still ? 0.4 : Math.sin(frame.clock.elapsedTime * 1.05) * (SPEC.length / 2 + 0.2) + 0.1;
    }
    a.wheelSpeed = (r.mix.road * ROAD_SPEED) / SPEC.wheelRadius;
    // Lamps come on once the car has settled into its presentation pose.
    a.headlights = headlights ? (0.35 + 0.65 * Math.max(r.mix.night, 0.4)) * smoothstep(0.7, 1, r.intro) : 0;
    a.hazards = hazards;
    if (group.current) {
      group.current.rotation.y = r.yaw;
      // Road feel: a faint high-frequency shimmer plus a slow heave.
      const t = frame.clock.elapsedTime;
      group.current.position.y = (Math.sin(t * 9) * 0.004 + Math.sin(t * 1.7) * 0.006) * r.mix.road;
      group.current.rotation.z = Math.sin(t * 1.3 + 0.6) * 0.0035 * r.mix.road;
    }
  });

  return (
    <group ref={group}>
      <VehicleModel paint={paint} anim={anim} highlight={highlight} lowDetail={tier === "low"} onReady={onReady} />
      {/* Inside the car's group, so the shadow turns with a drag and follows it onto the road. */}
      <VehicleShadow variant={HERO_VARIANT} />
      {compact ? <CompactReadings rt={rt} /> : <Anchors rt={rt} onSelect={onSelect} focus={focus} />}
    </group>
  );
}

/**
 * Compiles every material once, right after mount. The road, the fleet, the
 * GPS layer and the laptop start hidden; without this their shaders compile
 * on the first frame they are needed, which shows up as a hitch in the
 * middle of a scroll.
 */
function Prewarm({ ready }: { ready: number }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    // Synchronous compile() on purpose: compileAsync() polls program status
    // and throws where KHR_parallel_shader_compile is missing.
    const run = () => {
      try {
        gl.compile(scene, camera);
        invalidate();
      } catch {
        // Not fatal: the shaders then compile when first drawn.
      }
    };
    const idle = typeof window.requestIdleCallback === "function";
    const id = idle ? window.requestIdleCallback(run, { timeout: 1200 }) : window.setTimeout(run, 300);
    return () => {
      if (idle) window.cancelIdleCallback(id);
      else window.clearTimeout(id);
    };
  }, [gl, scene, camera, invalidate, ready]);
  return null;
}

const COMPACT_READINGS: { at: [number, number, number]; label: string; value: string }[] = [
  { at: [0.2, SPEC.roof + 0.3, 2.1], label: "Speed", value: "62 km/h" },
  { at: [0, SPEC.roof + 0.82, 0.2], label: "Fuel", value: "64 %" },
  { at: [-0.2, SPEC.roof + 0.2, -2.5], label: "Battery", value: "13.9 V" },
];

/** Three small readings over the car for the compact stage's telemetry chapter. */
function CompactReadings({ rt }: { rt: React.MutableRefObject<StoryRuntime> }) {
  const els = useRef<HTMLDivElement[]>([]);
  useFrame(() => {
    const k = rt.current.mix.telemetry;
    for (const el of els.current) {
      if (!el) continue;
      el.style.opacity = String(k);
      el.style.visibility = k < 0.01 ? "hidden" : "visible";
    }
  });
  return (
    <>
      {COMPACT_READINGS.map((c, i) => (
        <Html key={c.label} position={c.at} center zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
          <div ref={(el) => void (el && (els.current[i] = el))} className={`${styles.teleCard} ${styles.teleCardCompact}`} style={{ opacity: 0, visibility: "hidden" }}>
            <span className={styles.teleLabel}>{c.label}</span>
            <span className={styles.teleValue}>{c.value}</span>
          </div>
        </Html>
      ))}
    </>
  );
}

const tmpProj = new THREE.Vector3();

/** Reports the selected hotspot's screen position, for the DOM connector line. */
function FocusProjector({ focus, onScreen }: { focus: string | null; onScreen?: (p: { x: number; y: number } | null) => void }) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const last = useRef<string | null>(null);
  useFrame(() => {
    if (!onScreen) return;
    if (!focus) {
      if (last.current) onScreen(null);
      last.current = null;
      return;
    }
    last.current = focus;
    const p = NODES[focus as keyof typeof NODES];
    tmpProj.set(p[0], p[1], p[2]).project(camera);
    onScreen({ x: ((tmpProj.x + 1) / 2) * size.width, y: ((1 - tmpProj.y) / 2) * size.height });
  });
  return null;
}

/** Drag to rotate the car while the hero is on screen. */
function DragRotate({ rt, enabled }: { rt: React.MutableRefObject<StoryRuntime>; enabled: boolean }) {
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    if (!enabled) return;
    const el = gl.domElement;
    let startX = 0;
    let startYaw = 0;
    let dragging = false;
    const down = (e: PointerEvent) => {
      if (rt.current.mix.hero < 0.5 || e.pointerType === "touch") return;
      dragging = true;
      startX = e.clientX;
      startYaw = rt.current.yawTarget;
      el.setPointerCapture(e.pointerId);
      el.style.cursor = "grabbing";
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      rt.current.yawTarget = startYaw + ((e.clientX - startX) / el.clientWidth) * Math.PI * 1.6;
      invalidate();
    };
    const up = (e: PointerEvent) => {
      dragging = false;
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      el.style.cursor = "";
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [gl, enabled, rt, invalidate]);
  return null;
}

export interface StorySceneProps {
  tier: QualityTier;
  screens: FeatureEntry[];
  theme: ThemeName;
  interactive: boolean;
  /** Screen position of the selected hotspot (null when none). */
  onFocusScreen?: (p: { x: number; y: number } | null) => void;
  /**
   * A stage with nothing laid over it (the pinned strip on phones, the side
   * column on small desktops): centred framing, no DOM hotspots or drag, and
   * the car turns slowly by itself in the hero.
   */
  compact?: boolean;
  /** Reduced motion: cut between poses, nothing idles. */
  still?: boolean;
  /** Twin component to light up (the compact stage's sensor chips). */
  highlight?: ComponentId | null;
  /** Show the painted body even in the twin chapter (paint preview). */
  solid?: boolean;
}

/** Everything inside the scroll-story canvas. */
export default function StoryScene({ tier, screens, theme, interactive, onFocusScreen, compact = false, still = false, highlight = null, solid = false }: StorySceneProps) {
  const rt = useRef<StoryRuntime>(createRuntime());
  const lighting = useExperienceStore((s) => s.lighting);
  const zoom = useExperienceStore((s) => s.zoom);
  const focus = useExperienceStore((s) => s.focusHotspot);
  const setFocus = useExperienceStore((s) => s.setFocusHotspot);
  const invalidate = useThree((s) => s.invalidate);
  const focusCam = useMemo(() => HERO_HOTSPOTS.find((h) => h.id === focus)?.camera ?? null, [focus]);

  // Any store change (paint, lights, zoom, focus) needs a frame.
  useEffect(() => useExperienceStore.subscribe(() => invalidate()), [invalidate]);

  // The glTF body arriving is one more set of materials to compile.
  const [ready, setReady] = useState(0);
  const onReady = useCallback(() => setReady((n) => n + 1), []);

  // A changed prop (highlight, paint preview) needs a frame on a demand canvas.
  useEffect(() => invalidate(), [highlight, solid, still, invalidate]);

  // Hotspot framing assumes the car's resting orientation.
  useEffect(() => {
    if (focus) rt.current.yawTarget = 0;
  }, [focus]);

  return (
    <>
      <RuntimeDriver rt={rt} turntable={compact} still={still} />
      <Atmosphere rt={rt} live={compact ? !still : interactive && tier !== "low"} />
      <StudioLighting mode={lighting} resolution={tier === "low" ? 128 : 256} />
      <CameraRig
        rt={rt}
        focus={compact ? null : focusCam}
        zoom={compact ? 1 : zoom}
        parallax={interactive && !compact}
        idle={interactive && !compact && tier !== "low"}
        keys={compact ? CAMERA_KEYS_COMPACT : CAMERA_KEYS}
        snap={still}
      />
      {!compact && <FocusProjector focus={focus} onScreen={onFocusScreen} />}
      {!compact && <DragRotate rt={rt} enabled={interactive} />}
      <Floor rt={rt} tier={tier} />
      <Highway rt={rt} lowDetail={tier === "low"} />
      <GpsLayer rt={rt} roofY={SPEC.roof} />
      <FleetNetwork rt={rt} mainRoof={SPEC.roof} labels={!compact} />
      <Vehicle rt={rt} focus={focus} onSelect={setFocus} tier={tier} compact={compact} still={still} highlight={highlight} solid={solid} onReady={compact ? onReady : undefined} />
      <Laptop rt={rt} features={screens} theme={theme} position={[0.1, 0, 4.2]} faceAz={0.74} />
      <Effects tier={tier} />
      {compact && <Prewarm ready={ready} />}
      <FrameDriver rt={rt} still={still} />
    </>
  );
}
