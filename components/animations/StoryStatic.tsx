"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { X } from "lucide-react";
import HeroCopy from "./HeroCopy";
import HeroReel from "./HeroReel";
import ChapterDetail, { hasChapterDetail } from "./ChapterDetail";
import HeroControls from "./HeroControls";
import ScreenshotViewer from "@/components/showcase/ScreenshotViewer";
import DeviceMockup from "@/components/showcase/DeviceMockup";
import { STORY_CHAPTERS, STORY_SCREEN_IDS } from "@/data/storyChapters";
import { featureById, type FeatureEntry } from "@/data/featureManifest";
import { COMPONENTS, HERO_HOTSPOTS } from "@/data/vehicleHotspots";
import type { ComponentId } from "@/components/three/vehicleSpecs";
import { useExperienceStore, type QualityTier } from "@/stores/experienceStore";
import { useTheme } from "@/context/ThemeContext";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import styles from "./StoryStatic.module.scss";

const SceneCanvas = dynamic(() => import("@/components/three/SceneCanvas"), { ssr: false });
const StoryScene = dynamic(() => import("@/components/three/StoryScene"), { ssr: false });

/**
 * Scene timeline position (chapter float, see storyMath) reached when each
 * block is being read: the hero, then one per chapter card. The last card
 * stops on the laptop, short of the desktop story's closing shot.
 */
const SCENE_AT = [0, 1, 2, 3, 4, 5, 6, 7.15];

/** Seconds the painted body stays up in the twin chapter after a paint change. */
const PAINT_PREVIEW_MS = 3600;

/** One demo vehicle's status over the hero stage; the speed ticks gently. */
function LiveChip() {
  const [t, setT] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => !document.hidden && setT((x) => x + 1), 1600);
    return () => window.clearInterval(id);
  }, []);
  return (
    <p className={styles.liveChip} aria-hidden="true">
      <span className={styles.statusDot} data-status="ok" />
      DEMO-101 <i>Moving</i>
      <b>{Math.round(58 + 5 * Math.sin(t / 2.2))} km/h</b>
    </p>
  );
}

/** Bottom sheet with one telematics component's details. */
function SensorSheet({ id, onClose }: { id: ComponentId; onClose: () => void }) {
  const info = COMPONENTS[id];
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    close.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      prev?.focus();
    };
  }, [onClose]);
  return (
    <>
      <div className={styles.sheetScrim} onClick={onClose} aria-hidden="true" />
      <div className={styles.sheet} role="dialog" aria-modal="true" aria-labelledby="sensor-sheet-title">
        <span className={styles.sheetGrip} aria-hidden="true" />
        <button ref={close} type="button" className={styles.sheetClose} aria-label="Close" onClick={onClose}>
          <X size={18} />
        </button>
        <p className={styles.kicker}>Telematics component</p>
        <h3 id="sensor-sheet-title" className={styles.sheetTitle}>
          {info.label}
        </h3>
        <p className={styles.sheetBody}>{info.summary}</p>
        <dl className={styles.readings}>
          {info.readings.map((r) => (
            <div key={r.label}>
              <dt>{r.label}</dt>
              <dd>{r.value}</dd>
            </div>
          ))}
        </dl>
        <p className={styles.sample}>Illustrative demo values{info.deviceDependent ? " · depends on the installed device" : ""}</p>
      </div>
    </>
  );
}

/**
 * Story for phones, tablets, low-tier and reduced-motion visitors. One WebGL
 * stage is pinned under the site header (beside the copy on wide screens)
 * for the hero and every chapter; the page scrolls normally underneath it
 * and the scene follows whichever chapter is being read. Nothing hijacks or
 * snaps the scroll. Without WebGL the stage is the hero footage and the
 * chapters are plain reading.
 */
export default function StoryStatic({ webgl }: { webgl: boolean }) {
  const { theme } = useTheme();
  const reduced = useReducedMotion();
  const setProgress = useExperienceStore((s) => s.setProgress);
  const paintId = useExperienceStore((s) => s.paintId);
  const screens = useMemo(() => STORY_SCREEN_IDS.map((id) => featureById(id)).filter(Boolean) as FeatureEntry[], []);
  const [tier, setTier] = useState<QualityTier>("medium");
  const [sensor, setSensor] = useState<ComponentId | null>(null);
  const closeSensor = useCallback(() => setSensor(null), []);
  const [inHero, setInHero] = useState(true);
  const [solid, setSolid] = useState(false);

  const stage = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLElement>(null);
  const cards = useRef<(HTMLLIElement | null)[]>([]);

  // The scene follows the reading position. Offsets are measured once (and
  // again when the layout changes); the scroll handler itself only reads
  // scrollY, at most once per frame.
  useEffect(() => {
    if (!webgl) return;
    const count = useExperienceStore.getState().chapterCount;
    let tops: number[] = [];
    let line = 0;
    let enter = 0;
    let raf = 0;
    let wasHero = true;

    const update = () => {
      raf = 0;
      const y = window.scrollY;
      let ch = 0;
      for (let k = 0; k < tops.length; k++) {
        const top = tops[k] - y;
        if (top >= enter) break;
        // Card k arrives: the scene moves on as it rises to the reading line.
        const t = Math.min(1, (enter - top) / Math.max(1, enter - line));
        ch = SCENE_AT[k] + (SCENE_AT[k + 1] - SCENE_AT[k]) * t;
      }
      setProgress(ch / (count - 1));
      const isHero = ch < 0.5;
      if (isHero !== wasHero) {
        wasHero = isHero;
        setInHero(isHero);
      }
    };

    const measure = () => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      tops = cards.current.map((el) => (el ? el.getBoundingClientRect().top + y : Infinity));
      const el = stage.current;
      const beside = window.matchMedia("(min-width: 992px)").matches;
      // Stacked: just under the pinned stage. Side by side: mid-screen.
      line = beside || !el ? vh * 0.42 : (parseFloat(getComputedStyle(el).top) || 0) + el.offsetHeight + 28;
      // The change starts once a card is well into view, so the foot of the
      // previous one (the twin's sensor chips and paint) keeps its scene.
      enter = line + (vh - line) * (beside ? 0.66 : 0.62);
      update();
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    const ro = new ResizeObserver(measure);
    if (hero.current?.parentElement) ro.observe(hero.current.parentElement);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      ro.disconnect();
      cancelAnimationFrame(raf);
      setProgress(0);
    };
  }, [webgl, setProgress]);

  // The twin chapter shows the car as an x-ray. Changing the paint brings the
  // painted body back for a moment so the new colour can be seen.
  const firstPaint = useRef(true);
  useEffect(() => {
    if (firstPaint.current) {
      firstPaint.current = false;
      return;
    }
    setSolid(true);
    const id = window.setTimeout(() => setSolid(false), PAINT_PREVIEW_MS);
    return () => window.clearTimeout(id);
  }, [paintId]);

  const pickSensor = (id: ComponentId) => {
    setSolid(false);
    setSensor(id);
  };

  return (
    <section className={`${styles.static} ${webgl ? "" : styles.flat} theme-dark-scope`} aria-label="LAS Mobility platform story" data-hero={inHero}>
      <div ref={stage} className={styles.stage}>
        {webgl ? (
          <SceneCanvas className={styles.canvas} label="3D vehicle following the story" camera={{ position: [5, 1.3, 4.4], fov: 30 }} maxTier="medium" onTier={setTier}>
            <StoryScene tier={tier} screens={screens} theme={theme} interactive={false} compact still={reduced} highlight={sensor} solid={solid} />
          </SceneCanvas>
        ) : (
          <HeroReel className={styles.reel} />
        )}
        <div className={styles.stageFade} aria-hidden="true" />
        <LiveChip />
      </div>

      <div className={styles.flow}>
        <header ref={hero} className={styles.heroCopy}>
          <HeroCopy />
        </header>

        <ol className={styles.chapters}>
          {STORY_CHAPTERS.map((c, i) => (
            <li key={c.id} ref={(el) => void (cards.current[i] = el)} className={styles.chapter}>
              <p className={styles.kicker}>{c.eyebrow}</p>
              <h2 className={styles.title}>{c.title}</h2>
              <p className={styles.body}>{c.body}</p>
              <ChapterDetail id={c.id} />
              {c.points && !hasChapterDetail(c.id) && (
                <ul className={styles.points}>
                  {c.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              )}

              {c.id === "twin" && (
                <div className={styles.twinTools}>
                  <p className={styles.toolLabel}>Tap a sensor to see what it reports</p>
                  <ul className={styles.chips}>
                    {HERO_HOTSPOTS.map((h) => (
                      <li key={h.id}>
                        <button type="button" className={styles.chip} aria-haspopup="dialog" onClick={() => pickSensor(h.id)}>
                          {COMPONENTS[h.id].label}
                        </button>
                      </li>
                    ))}
                  </ul>
                  {webgl && (
                    <>
                      <p className={styles.toolLabel}>Paint and lights</p>
                      <div className={styles.configurator}>
                        <HeroControls showZoom={false} />
                      </div>
                    </>
                  )}
                </div>
              )}

              {c.id === "screens" && (
                <div className={styles.screens} aria-label="Product screens">
                  {screens.map((f, n) => (
                    <figure key={f.id} className={styles.screen} aria-label={`${n + 1} of ${screens.length}: ${f.title}`}>
                      <DeviceMockup>
                        <ScreenshotViewer feature={f} sizes="(min-width: 992px) 40vw, 88vw" />
                      </DeviceMockup>
                      <figcaption>{f.title}</figcaption>
                    </figure>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ol>
      </div>

      {sensor && <SensorSheet id={sensor} onClose={closeSensor} />}
    </section>
  );
}
