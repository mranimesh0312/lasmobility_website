"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import dynamic from "next/dynamic";
import { LayoutPanelTop, X } from "lucide-react";
import { JOURNEY } from "@/data/rent360";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useInView } from "@/hooks/useInView";
import Rent360Screen from "./Rent360Screens";
import styles from "./Rent360.module.scss";

// three.js stays out of the page bundle: the stage loads when the journey nears the viewport.
const RentalStage = dynamic(() => import("@/components/three/RentalStage"), { ssr: false });
// Fetch the 3D code (and with it the vehicle) while the top of the page is read.
if (typeof window !== "undefined") void import("@/components/three/RentalStage");

const pad = (n: number) => String(n).padStart(2, "0");

const headerHeight = () => (document.querySelector("header") as HTMLElement | null)?.offsetHeight ?? 69;

/**
 * The twelve steps of a rental, enquiry to analytics, led by a 3D stage in
 * which one vehicle goes through the same steps. Plain vertical scrolling
 * drives it on every screen size.
 * Desktop: the journey pins for its length; scrolling advances the step, and
 * the rail, 3D stage, copy and product screen change in place.
 * Phones: the same pinned screen, stacked: step strip, 3D stage, step copy.
 * Nothing scrolls under the stage; the step's product screen opens in a sheet.
 */
export default function Rent360Journey() {
  const [active, setActive] = useState(0);
  const wide = useMediaQuery("(min-width: 992px)");
  const [sheet, setSheet] = useState<number | null>(null);
  const journey = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLOListElement>(null);
  const { ref: stage, inView: stageNear } = useInView<HTMLDivElement>({ rootMargin: "1600px", once: true });

  // The journey pins for its length; the scroll position picks the step.
  useEffect(() => {
    const el = journey.current;
    const pinned = pin.current;
    if (!el || !pinned) return;
    let raf = 0;
    let settle = 0;
    let shown = -1;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const span = r.height - pinned.offsetHeight;
      const p = span > 0 ? Math.min(0.9999, Math.max(0, (headerHeight() - r.top) / span)) : 0;
      const next = Math.floor(p * JOURNEY.length);
      if (next === shown) return;
      // A fast flick passes several steps: wait for the scroll to settle on
      // one instead of flashing through each of them.
      window.clearTimeout(settle);
      settle = window.setTimeout(() => {
        shown = next;
        setActive(next);
      }, 90);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
      window.clearTimeout(settle);
    };
  }, []);

  // Phones: the step's product screen opens in a sheet at full size.
  useEffect(() => {
    if (sheet === null) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheet(null);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [sheet]);

  // Keep the active step centred in the phone rail.
  useEffect(() => {
    const r = rail.current;
    const item = r?.children[active] as HTMLElement | undefined;
    if (!r || !item || wide !== false) return;
    r.scrollTo({ left: item.offsetLeft - (r.clientWidth - item.clientWidth) / 2, behavior: "smooth" });
  }, [active, wide]);

  // Choosing a step scrolls the page to it; the scroll position does the rest.
  const go = (i: number) => {
    const el = journey.current;
    const pinned = pin.current;
    if (!el || !pinned) return;
    const r = el.getBoundingClientRect();
    const span = r.height - pinned.offsetHeight;
    window.scrollTo({ top: window.scrollY + r.top - headerHeight() + (span * (i + 0.5)) / JOURNEY.length, behavior: "smooth" });
  };

  return (
    <div ref={journey} className={styles.journey}>
      <div ref={pin} className={styles.journeyPin}>
        <ol ref={rail} className={styles.rail} style={{ "--progress": active / (JOURNEY.length - 1) } as CSSProperties}>
          {JOURNEY.map((s, i) => (
            <li key={s.label} data-state={i === active ? "active" : i < active ? "done" : "todo"}>
              <button type="button" onClick={() => go(i)} aria-current={i === active ? "step" : undefined}>
                <span className={styles.railNo}>{pad(i + 1)}</span>
                <span className={styles.railLabel}>{s.label}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className={styles.stageCol}>
          <div ref={stage} className={styles.stage3d}>
            {stageNear && <RentalStage step={active} className={styles.stage3dScene} />}
          </div>
          <div className={styles.track}>
            {JOURNEY.map((s, i) => (
              <article
                key={s.label}
                className={styles.panel}
                data-index={i}
                data-active={i === active}
                aria-hidden={i !== active ? true : undefined}
                aria-label={`Step ${i + 1} of ${JOURNEY.length}: ${s.label}`}
              >
                <div className={styles.screen}>
                  <Rent360Screen id={s.screen} focus={s.focus} />
                </div>
                <div className={styles.panelCopy}>
                  <div>
                    <p className={styles.stepNo}>
                      <b>{pad(i + 1)}</b> / {JOURNEY.length} <i>{s.label}</i>
                    </p>
                    <h3>{s.title}</h3>
                    <p className={styles.panelBody}>{s.body}</p>
                  </div>
                  <ul className={styles.ticks}>
                    {s.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                  <button type="button" className={styles.viewScreen} tabIndex={i === active ? 0 : -1} onClick={() => setSheet(i)}>
                    <LayoutPanelTop size={16} aria-hidden="true" /> See this screen in Rent360
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      {sheet !== null && (
        <>
          <div className={styles.sheetScrim} onClick={() => setSheet(null)} aria-hidden="true" />
          <div className={styles.sheet} role="dialog" aria-modal="true" aria-label={`Rent360 screen: ${JOURNEY[sheet].label}`}>
            <div className={styles.sheetBar}>
              <span>
                {pad(sheet + 1)} / {JOURNEY.length} · {JOURNEY[sheet].label}
              </span>
              <button type="button" onClick={() => setSheet(null)} aria-label="Close" autoFocus>
                <X size={18} />
              </button>
            </div>
            <Rent360Screen id={JOURNEY[sheet].screen} />
          </div>
        </>
      )}
    </div>
  );
}
