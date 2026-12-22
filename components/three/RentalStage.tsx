"use client";

import { useEffect, useRef, useState } from "react";
import SceneCanvas from "./SceneCanvas";
import RentalScene from "./RentalScene";
import { clampStep, RENTAL_STEPS } from "./rentalPoses";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { QualityTier } from "@/stores/experienceStore";
import styles from "./RentalStage.module.scss";

/** What the vehicle is doing at each step, for assistive technology (the canvas shows no text). */
const SCENES = [
  "the vehicle in front of the available fleet",
  "the vehicle from the front three-quarter",
  "the vehicle with a confirmation ring on the floor",
  "the chosen vehicle alone under a spotlight",
  "the vehicle in side profile",
  "the vehicle from the rear three-quarter",
  "the camera stepping round the vehicle for the check-out photos",
  "the vehicle driving with live GPS tracking",
  "the returned vehicle being scanned, a new scuff marked on the rear bumper",
  "the vehicle at rest",
  "the vehicle with a payment confirmation ring",
  "the whole fleet in a grid, most of it on rent",
];

/**
 * The 3D side of the Rent360 journey: one vehicle followed through the twelve
 * steps of a rental. `step` (0..11) selects the pose; every change eases
 * (camera, line-up, road, scan, fleet), or jumps under reduced motion.
 * Renders only while on screen (SceneCanvas pauses it otherwise).
 *
 * A host that overlays something on the right of the stage can set the CSS
 * custom property `--rental-stage-shift` (fraction of the width, e.g. 0.15)
 * on an ancestor: the whole scene is then composed that far to the left.
 */
export default function RentalStage({ step, className }: { step: number; className?: string }) {
  const [tier, setTier] = useState<QualityTier>("medium");
  const reduced = useReducedMotion();
  const flash = useRef<HTMLDivElement>(null);
  const s = clampStep(step);
  const host = useRef<HTMLDivElement>(null);
  const [shift, setShift] = useState(0);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const read = () => {
      const v = parseFloat(getComputedStyle(el).getPropertyValue("--rental-stage-shift"));
      setShift(Number.isFinite(v) ? Math.min(0.3, Math.max(-0.3, v)) : 0);
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={host} className={`${styles.stage} ${className ?? ""}`}>
      <SceneCanvas
        className={styles.canvas}
        label={`3D scene, step ${s + 1} of ${RENTAL_STEPS}: ${SCENES[s]}`}
        camera={{ position: [9, 2.4, 6], fov: 30 }}
        continuous={!reduced}
        maxTier="medium"
        onTier={setTier}
      >
        <RentalScene step={s} tier={tier} reduced={reduced} flash={flash} shift={shift} />
      </SceneCanvas>
      <div className={styles.vignette} aria-hidden="true" />
      <div ref={flash} className={styles.flash} aria-hidden="true" />
    </div>
  );
}
