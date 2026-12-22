"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { preload } from "react-dom";
import { ArrowRight, Box, CalendarCheck } from "lucide-react";
import styles from "./ScrollStory.module.scss";

const at = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

/** Document-timeline time the first hero reveal started (ms). */
let introStart: number | null = null;

/**
 * Hero headline + CTAs, shared by the home film hero (`experienceLink`: its
 * second action opens the 3D page) and the 3D story's heroes. The opening reveal is CSS only (masked headline, short stagger,
 * done by ~1 s) so it runs from the first paint and needs no JavaScript.
 */
/** Start fetching the 3D page's code and model as soon as the visitor aims at its button. */
function warmExperience() {
  void import("./HomeExperience");
  preload("/models/concept-car.glb", { as: "fetch", crossOrigin: "anonymous" });
}

export default function HeroCopy({ experienceLink = false }: { experienceLink?: boolean }) {
  const root = useRef<HTMLDivElement>(null);

  // The copy is painted by the server shell first and remounted when the 3D
  // story loads. Later mounts resume the reveal where it had got to instead
  // of replaying it.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || typeof document.timeline === "undefined") return;
    const now = Number(document.timeline.currentTime ?? 0);
    if (introStart === null) {
      const anim = el.querySelector("h1")?.getAnimations()[0];
      introStart = anim?.startTime != null ? Number(anim.startTime) : now;
      return;
    }
    el.style.setProperty("--o", `${-(now - introStart) / 1000}s`);
  }, []);

  return (
    <div ref={root} style={{ display: "contents" }}>
      <p className={`${styles.badge} ${styles.introRise}`} style={at(0)}>AI-powered fleet intelligence</p>
      <h1 className={`${styles.heroTitle} ${styles.introMask}`}>
        Your fleet, <span className={styles.accent}>live</span> on one screen.
      </h1>
      <p className={`${styles.heroBody} ${styles.introRise}`} style={at(0.3)}>
        Track every vehicle in real time, coach drivers, control fuel and maintenance costs, and act on AI insights from one command platform.
      </p>
      <div className={`${styles.ctaRow} ${styles.introRise}`} style={at(0.42)}>
        <Link href="/contact" className={styles.ctaPrimary}>
          <CalendarCheck size={16} /> Book a free demo
        </Link>
        {experienceLink ? (
          <Link href="/experience" className={styles.ctaGhost} onPointerEnter={warmExperience} onFocus={warmExperience} onTouchStart={warmExperience}>
            <Box size={16} /> Explore in 3D
          </Link>
        ) : (
          <Link href="/features" className={styles.ctaGhost}>
            Explore platform <ArrowRight size={16} />
          </Link>
        )}
      </div>
      <ul className={`${styles.proof} ${styles.introRise}`} style={at(0.54)}>
        <li>Live GPS tracking</li>
        <li>Remote immobilize</li>
        <li>Fuel &amp; cold-chain sensors</li>
        <li>Web &amp; mobile</li>
      </ul>
    </div>
  );
}
