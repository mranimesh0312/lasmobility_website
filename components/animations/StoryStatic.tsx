"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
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
import { useDeviceQuality } from "@/hooks/useDeviceQuality";
import { useTheme } from "@/context/ThemeContext";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import styles from "./StoryStatic.module.scss";

const SceneCanvas = dynamic(() => import("@/components/three/SceneCanvas"), { ssr: false });
const StoryScene = dynamic(() => import("@/components/three/StoryScene"), { ssr: false });

/** From here up the stage sits beside the copy and the copy scrolls normally. */
const WIDE = "(min-width: 992px)";

/**
 * Scene timeline position (chapter float, see storyMath) for the hero and
 * then each chapter. The last one stops on the laptop, short of the desktop
 * story's closing shot.
 */
const SCENE_AT = [0, 1, 2, 3, 4, 5, 6, 7.15];

/**
 * Scroll length of the pinned story, in svh: a short stretch for the hero,
 * then one for each chapter. Mirrored by $hero-span / $chapter-span in the
 * stylesheet, which sets the height of the scroll container.
 */
const HERO_SPAN = 30;
const CHAPTER_SPAN = 54;
/** The hero copy hands over once the scene is well on its way to chapter one. */
const HERO_HANDOVER = 0.7;
/** Half-width of the scene change around a chapter boundary, in chapters. */
const BLEND = 0.22;

/** Scene position for a slide float `u` (0 hero, 1..7 chapters). */
function sceneAt(u: number) {
  if (u < 1) return SCENE_AT[0] + (SCENE_AT[1] - SCENE_AT[0]) * Math.min(1, Math.max(0, (u - 0.1) / 0.9));
  const k = Math.min(SCENE_AT.length - 1, Math.floor(u));
  const f = u - k;
  if (f > 1 - BLEND && k < SCENE_AT.length - 1) return SCENE_AT[k] + (SCENE_AT[k + 1] - SCENE_AT[k]) * ((f - (1 - BLEND)) / (2 * BLEND));
  if (f < BLEND && k >= 2) return SCENE_AT[k - 1] + (SCENE_AT[k] - SCENE_AT[k - 1]) * (0.5 + f / (2 * BLEND));
  return SCENE_AT[k];
}

/** A chapter is shown once the scroll has rested on it this long (ms): a flick does not flash through the ones it passes. */
const SETTLE_MS = 90;
/** Distance past a boundary (in chapters) before the copy changes, so resting on one does not flip it back and forth. */
const HYSTERESIS = 0.04;

/** Stable reference: a new object would make R3F rebuild the camera on every render. */
const CAMERA = { position: [5, 1.3, 4.4] as [number, number, number], fov: 30 };

/** Seconds the painted body stays up in the twin chapter after a paint change. */
const PAINT_PREVIEW_MS = 3600;

/** What each chapter's button opens (the demo UI does not fit under the copy on a phone). */
const MORE: Record<string, string> = {
  fleet: "See the fleet breakdown",
  road: "See a trip in progress",
  gps: "See the route and geofence",
  telemetry: "See the live data stream",
  twin: "See the sensors on board",
  product: "See what the platform covers",
  screens: "Browse the product screens",
};

type SheetState = { kind: "chapter"; id: string } | { kind: "sensor"; id: ComponentId } | null;

/** One demo vehicle's status over the hero stage; the speed ticks gently while it shows. */
function LiveChip({ live }: { live: boolean }) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!live) return;
    const id = window.setInterval(() => !document.hidden && setT((x) => x + 1), 1600);
    return () => window.clearInterval(id);
  }, [live]);
  return (
    <p className={styles.liveChip} aria-hidden="true">
      <span className={styles.statusDot} data-status="ok" />
      DEMO-101 <i>Moving</i>
      <b>{Math.round(58 + 5 * Math.sin(t / 2.2))} km/h</b>
    </p>
  );
}

/** Bottom sheet: a chapter's demo UI, the product screens or one sensor. */
function Sheet({ label, title, onClose, children }: { label: string; title: string; onClose: () => void; children: ReactNode }) {
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    close.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
      prev?.focus();
    };
  }, [onClose]);
  return (
    <>
      <div className={styles.sheetScrim} onClick={onClose} aria-hidden="true" />
      <div className={styles.sheet} role="dialog" aria-modal="true" aria-labelledby="story-sheet-title" data-lenis-prevent>
        <span className={styles.sheetGrip} aria-hidden="true" />
        <button ref={close} type="button" className={styles.sheetClose} aria-label="Close" onClick={onClose}>
          <X size={18} />
        </button>
        <p className={styles.kicker}>{label}</p>
        <h3 id="story-sheet-title" className={styles.sheetTitle}>
          {title}
        </h3>
        {children}
      </div>
    </>
  );
}

/**
 * Story for phones, tablets, low-tier and reduced-motion visitors, led by one
 * WebGL stage that follows plain vertical scrolling.
 *
 * Below 992px the story is one pinned screen: the stage on top, the copy
 * under it. The hero and the seven chapters change in place as the page
 * scrolls, so nothing ever slides under the stage; each chapter's demo UI
 * opens in a bottom sheet. From 992px the stage is pinned beside the copy,
 * which scrolls normally with its demo UI inline.
 *
 * Nothing hijacks or snaps the scroll. Without WebGL the stage is the hero
 * footage and the chapters are plain stacked reading.
 */
export default function StoryStatic({ webgl }: { webgl: boolean }) {
  const { theme } = useTheme();
  const reduced = useReducedMotion();
  const setProgress = useExperienceStore((s) => s.setProgress);
  const paintId = useExperienceStore((s) => s.paintId);
  const screens = useMemo(() => STORY_SCREEN_IDS.map((id) => featureById(id)).filter(Boolean) as FeatureEntry[], []);
  // Known before the canvas mounts, so the scene never swaps detail after its
  // first frame. SceneCanvas reports later step-downs (desktop only).
  const caps = useDeviceQuality();
  const [reported, setTier] = useState<QualityTier | null>(null);
  const tier: QualityTier = reported ?? (caps.tier === "low" ? "low" : "medium");
  const [wide, setWide] = useState(() => typeof window !== "undefined" && window.matchMedia(WIDE).matches);
  /** 0 is the hero, 1..7 the chapters. */
  const [active, setActive] = useState(0);
  const [sheet, setSheet] = useState<SheetState>(null);
  const closeSheet = useCallback(() => setSheet(null), []);
  const [solid, setSolid] = useState(false);
  /** One pinned screen whose content changes in place. */
  const pinned = webgl && !wide;

  const story = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const mq = window.matchMedia(WIDE);
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  // The scene and the visible chapter follow the scroll position. Offsets are
  // measured once (and again when the layout changes); a scroll frame only
  // reads scrollY, writes the store when the scene position moved, and sets
  // React state when the chapter changes.
  useEffect(() => {
    if (!webgl) return;
    const count = useExperienceStore.getState().chapterCount;
    const last = SCENE_AT.length - 1;
    let raf = 0;
    let sentCh = -1;
    let want = 0;
    let shown = 0;
    let settle = 0;
    // pinned
    let start = 0;
    let span = 1;
    // side by side
    let tops: number[] = [];
    let line = 0;
    let enter = 0;

    const send = (ch: number, a: number) => {
      if (Math.abs(ch - sentCh) > 1e-4) {
        sentCh = ch;
        setProgress(ch / (count - 1));
      }
      if (a === want) return;
      want = a;
      window.clearTimeout(settle);
      if (a !== shown) {
        settle = window.setTimeout(() => {
          shown = a;
          setActive(a);
        }, SETTLE_MS);
      }
    };

    /** The chapter under slide float `u`, holding the current one near a boundary. */
    const chapterAt = (u: number) => {
      const a = u < HERO_HANDOVER ? 0 : Math.max(1, Math.floor(u));
      if (a === want) return a;
      const edge = Math.max(a, want) === 1 ? HERO_HANDOVER : Math.max(a, want);
      return Math.abs(a - want) === 1 && Math.abs(u - edge) < HYSTERESIS ? want : a;
    };

    const update = () => {
      raf = 0;
      const y = window.scrollY;
      if (wide) {
        let ch = 0;
        let a = 0;
        for (let k = 0; k < tops.length; k++) {
          const top = tops[k] - y;
          if (top >= enter) break;
          // Chapter k arrives: the scene moves on as it rises to the reading line.
          const t = Math.min(1, (enter - top) / Math.max(1, enter - line));
          ch = SCENE_AT[k] + (SCENE_AT[k + 1] - SCENE_AT[k]) * t;
          a = t > 0.5 ? k + 1 : k;
        }
        send(ch, a);
        return;
      }
      const x = (Math.min(span, Math.max(0, y - start)) / span) * (HERO_SPAN + last * CHAPTER_SPAN);
      const u = x < HERO_SPAN ? x / HERO_SPAN : Math.min(last + 0.999, 1 + (x - HERO_SPAN) / CHAPTER_SPAN);
      send(sceneAt(u), chapterAt(u));
    };

    const measure = () => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      if (wide) {
        tops = cards.current.map((el) => (el ? el.getBoundingClientRect().top + y : Infinity));
        line = vh * 0.42;
        enter = line + (vh - line) * 0.66;
      } else if (story.current && pin.current) {
        start = story.current.getBoundingClientRect().top + y - (parseFloat(getComputedStyle(pin.current).top) || 0);
        span = Math.max(1, story.current.offsetHeight - pin.current.offsetHeight);
      }
      update();
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    const ro = new ResizeObserver(measure);
    if (story.current) ro.observe(story.current);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      ro.disconnect();
      cancelAnimationFrame(raf);
      window.clearTimeout(settle);
      setProgress(0);
    };
  }, [webgl, wide, setProgress]);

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
    setSheet({ kind: "sensor", id });
  };

  const sensorChips = (
    <ul className={styles.chips}>
      {HERO_HOTSPOTS.map((h) => (
        <li key={h.id}>
          <button type="button" className={styles.chip} aria-haspopup="dialog" onClick={() => pickSensor(h.id)}>
            {COMPONENTS[h.id].label}
          </button>
        </li>
      ))}
    </ul>
  );

  const screenFigures = screens.map((f, n) => (
    <figure key={f.id} className={styles.screen} aria-label={`${n + 1} of ${screens.length}: ${f.title}`}>
      <DeviceMockup>
        <ScreenshotViewer feature={f} sizes="(min-width: 992px) 40vw, 92vw" />
      </DeviceMockup>
      <figcaption>{f.title}</figcaption>
    </figure>
  ));

  // Memoised: a chapter change re-renders the copy, never the 3D tree.
  const highlight = sheet?.kind === "sensor" ? sheet.id : null;
  const scene = useMemo(
    () =>
      caps.webgl === null ? null : (
        <SceneCanvas className={styles.canvas} label="3D vehicle following the story" camera={CAMERA} maxTier="medium" onTier={setTier}>
          <StoryScene tier={tier} screens={screens} theme={theme} interactive={false} compact still={reduced} highlight={highlight} solid={solid} />
        </SceneCanvas>
      ),
    [caps.webgl, tier, screens, theme, reduced, highlight, solid]
  );

  const sheetChapter = sheet?.kind === "chapter" ? STORY_CHAPTERS.find((c) => c.id === sheet.id) : undefined;
  const sheetSensor = sheet?.kind === "sensor" ? COMPONENTS[sheet.id] : undefined;

  return (
    <section
      className={`${styles.static} ${webgl ? "" : styles.flat} theme-dark-scope`}
      aria-label="LAS Mobility platform story"
      data-hero={active === 0}
    >
      <div ref={story} className={styles.story}>
        <div ref={pin} className={styles.pin}>
          <div className={styles.stage}>
            {webgl ? (
              scene
            ) : (
              <HeroReel className={styles.reel} />
            )}
            <div className={styles.stageFade} aria-hidden="true" />
            <LiveChip live={active === 0} />
          </div>

          <div className={styles.panels}>
            <header
              className={`${styles.panel} ${styles.heroPanel}`}
              data-active={!pinned || active === 0}
              aria-hidden={pinned && active !== 0 ? true : undefined}
            >
              <HeroCopy />
            </header>

            {STORY_CHAPTERS.map((c, i) => {
              const on = !pinned || active === i + 1;
              const Icon = c.icon;
              return (
                <article
                  key={c.id}
                  ref={(el) => void (cards.current[i] = el)}
                  className={styles.panel}
                  data-active={on}
                  aria-hidden={on ? undefined : true}
                >
                  <p className={styles.kicker}>{c.eyebrow}</p>
                  <h2 className={styles.title}>{c.title}</h2>
                  <p className={styles.body}>{c.body}</p>

                  {wide ? (
                    <>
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
                          {sensorChips}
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
                          {screenFigures}
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      {/* Paint acts on the 3D car, so it stays in view of it. Mounted
                          only while its chapter shows: it listens to the whole store. */}
                      {c.id === "twin" && webgl && <div className={styles.configurator}>{active === i + 1 && <HeroControls showZoom={false} />}</div>}
                      <button
                        type="button"
                        className={styles.more}
                        aria-haspopup="dialog"
                        tabIndex={on ? 0 : -1}
                        onClick={() => setSheet({ kind: "chapter", id: c.id })}
                      >
                        <Icon size={16} aria-hidden="true" /> {MORE[c.id]}
                      </button>
                    </>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </div>

      {sheetChapter && (
        <Sheet label={sheetChapter.eyebrow} title={sheetChapter.title} onClose={closeSheet}>
          <div className={styles.sheetContent}>
            <ChapterDetail id={sheetChapter.id} />
            {sheetChapter.points && !hasChapterDetail(sheetChapter.id) && (
              <ul className={styles.points}>
                {sheetChapter.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            )}
            {sheetChapter.id === "twin" && (
              <div className={styles.twinTools}>
                <p className={styles.toolLabel}>Tap a sensor to see what it reports</p>
                {sensorChips}
              </div>
            )}
            {sheetChapter.id === "screens" && <div className={styles.screenList}>{screenFigures}</div>}
          </div>
        </Sheet>
      )}

      {sheetSensor && (
        <Sheet label="Telematics component" title={sheetSensor.label} onClose={closeSheet}>
          <p className={styles.sheetBody}>{sheetSensor.summary}</p>
          <dl className={styles.readings}>
            {sheetSensor.readings.map((r) => (
              <div key={r.label}>
                <dt>{r.label}</dt>
                <dd>{r.value}</dd>
              </div>
            ))}
          </dl>
          <p className={styles.sample}>Illustrative demo values{sheetSensor.deviceDependent ? " · depends on the installed device" : ""}</p>
        </Sheet>
      )}
    </section>
  );
}
