"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { cameraAt, CAMERA_KEYS, type CameraKey } from "./storyMath";
import { damp, introEase, type StoryRuntime } from "./storyRuntime";

interface Props {
  rt: MutableRefObject<StoryRuntime>;
  /** Camera framing for a selected hero hotspot. */
  focus: CameraKey | null;
  zoom: number;
  /** Subtle pointer parallax (desktop, motion allowed). */
  parallax: boolean;
  /** Slow drift around the car after a few seconds without input. */
  idle?: boolean;
  /** Camera key set (defaults to the desktop story's). */
  keys?: CameraKey[];
  /** Cut to each pose instead of easing (reduced motion). */
  snap?: boolean;
}

/** Seconds without input before the idle drift starts. */
const IDLE_AFTER = 4;

const tmpTarget = new THREE.Vector3();
const tmpPos = new THREE.Vector3();

/**
 * Drives the camera from the story timeline: spherical keyframes around a
 * target, a hotspot override near the top of the page, zoom, and a little
 * mouse parallax. Everything is damped so scroll jumps never cut.
 */
export default function CameraRig({ rt, focus, zoom, parallax, idle = false, keys = CAMERA_KEYS, snap = false }: Props) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const pointer = useThree((s) => s.pointer);
  const size = useThree((s) => s.size);
  // Keys are framed for ~16:10. Narrower stages pull back so the car keeps
  // clear of the copy column and the screen edges.
  const aspectPullback = Math.min(keys === CAMERA_KEYS ? 1.35 : 1.6, Math.max(1, 1.6 / (size.width / Math.max(1, size.height))));
  const look = useRef(new THREE.Vector3(0, 0.8, 0));
  const sph = useRef({ az: 0.72, el: 0.16, r: 8.4, fov: 30, focusMix: 0 });
  const initialised = useRef(false);
  const lastInput = useRef(0);
  const idleMix = useRef(0);
  const idleClock = useRef(0);

  // Any input pauses the idle drift; it eases back in once the visitor rests.
  useEffect(() => {
    if (!idle) return;
    lastInput.current = performance.now();
    const mark = () => void (lastInput.current = performance.now());
    const events = ["pointermove", "pointerdown", "wheel", "keydown", "scroll", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, mark, { passive: true }));
    return () => events.forEach((e) => window.removeEventListener(e, mark));
  }, [idle]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const r = rt.current;
    const key = cameraAt(r.ch, keys);
    const hero = r.mix.hero;
    const s = sph.current;

    s.focusMix = damp(s.focusMix, focus && hero > 0.5 ? 1 : 0, 4, dt);
    const f = focus ?? key;
    const m = s.focusMix;

    // Opening: the camera swings in from a wider, lower angle and settles.
    const settle = 1 - introEase(r);

    // Idle drift: a slow sway around the car while nobody is interacting.
    const resting = idle && !focus && hero > 0.5 && performance.now() - lastInput.current > IDLE_AFTER * 1000;
    idleMix.current = damp(idleMix.current, resting ? 1 : 0, 1.2, dt);
    if (idleMix.current > 0.001) {
      idleClock.current += dt;
      r.busy = true;
    }
    const drift = Math.sin(idleClock.current * 0.22) * 0.16 * idleMix.current;

    const az = key.az + (f.az - key.az) * m + (parallax ? pointer.x * 0.06 * hero : 0) + 0.5 * settle + drift;
    const el = key.el + (f.el - key.el) * m + (parallax ? pointer.y * 0.035 * hero : 0) - 0.05 * settle;
    const rad = (key.r + (f.r - key.r) * m) * (1 + (zoom - 1) * hero) * aspectPullback * (1 + 0.3 * settle);
    const fov = key.fov + (f.fov - key.fov) * m;
    tmpTarget.set(
      key.target[0] + (f.target[0] - key.target[0]) * m,
      key.target[1] + (f.target[1] - key.target[1]) * m,
      key.target[2] + (f.target[2] - key.target[2]) * m
    );

    if (!initialised.current || snap) {
      Object.assign(s, { az, el, r: rad, fov });
      look.current.copy(tmpTarget);
      initialised.current = true;
    }

    const before = s.az + s.el + s.r + look.current.x + look.current.y + look.current.z;
    s.az = damp(s.az, az, 3.2, dt);
    s.el = damp(s.el, el, 3.2, dt);
    s.r = damp(s.r, rad, 3.2, dt);
    s.fov = damp(s.fov, fov, 3.2, dt);
    look.current.x = damp(look.current.x, tmpTarget.x, 3.2, dt);
    look.current.y = damp(look.current.y, tmpTarget.y, 3.2, dt);
    look.current.z = damp(look.current.z, tmpTarget.z, 3.2, dt);
    const after = s.az + s.el + s.r + look.current.x + look.current.y + look.current.z;
    if (Math.abs(after - before) > 1e-4) r.busy = true;

    tmpPos.set(Math.cos(s.az) * Math.cos(s.el), Math.sin(s.el), Math.sin(s.az) * Math.cos(s.el)).multiplyScalar(s.r).add(look.current);
    camera.position.copy(tmpPos);
    camera.lookAt(look.current);
    if (Math.abs(camera.fov - s.fov) > 0.01) {
      camera.fov = s.fov;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
