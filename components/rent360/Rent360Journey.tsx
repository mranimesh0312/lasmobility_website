"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import dynamic from "next/dynamic";
import { JOURNEY } from "@/data/rent360";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useInView } from "@/hooks/useInView";
import Rent360Screen from "./Rent360Screens";
import styles from "./Rent360.module.scss";

// three.js stays out of the page bundle: the stage loads when the journey nears the viewport.
const RentalStage = dynamic(() => import("@/components/three/RentalStage"), { ssr: false });

const pad = (n: number) => String(n).padStart(2, "0");

const headerHeight = () => (document.querySelector("header") as HTMLElement | null)?.offsetHeight ?? 69;

/**
 * The twelve steps of a rental, enquiry to analytics, led by a 3D stage in
 * which one vehicle goes through the same steps. Plain vertical scrolling
 * drives it on every screen size.
 * Desktop: the journey pins for its length; scrolling advances the step, and
 * the rail, 3D stage, copy and product screen change in place.
 * Phones: the 3D stage pins under the header and the steps are a column of
 * cards; the card at the reading line sets the step.
 */
export default function Rent360Journey() {
  const [active, setActive] = useState(0);
  const wide = useMediaQuery("(min-width: 992px)");
  const journey = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLOListElement>(null);
  const { ref: stage, inView: stageNear } = useInView<HTMLDivElement>({ rootMargin: "500px", once: true });

  // The scroll position picks the step.
  useEffect(() => {
    const el = journey.current;
    if (!el || wide === null) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      if (wide) {
        const r = el.getBoundingClientRect();
        const head = headerHeight();
        const span = r.height - (window.innerHeight - head);
        const p = span > 0 ? Math.min(0.9999, Math.max(0, (head - r.top) / span)) : 0;
        setActive(Math.floor(p * JOURNEY.length));
        return;
      }
      const cards = track.current?.children;
      if (!cards) return;
      // Reading line: a little below the pinned stage.
      const line = (stage.current?.getBoundingClientRect().bottom ?? headerHeight()) + 96;
      let next = 0;
      for (let i = 0; i < cards.length; i++) {
        if (cards[i].getBoundingClientRect().top <= line) next = i;
        else break;
      }
      setActive(next);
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
    };
  }, [wide, stage]);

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
    if (!el) return;
    const head = headerHeight();
    if (wide) {
      const r = el.getBoundingClientRect();
      const span = r.height - (window.innerHeight - head);
      window.scrollTo({ top: window.scrollY + r.top - head + (span * (i + 0.5)) / JOURNEY.length, behavior: "smooth" });
      return;
    }
    const card = track.current?.children[i] as HTMLElement | undefined;
    if (!card) return;
    const stageH = stage.current?.offsetHeight ?? 0;
    window.scrollTo({ top: window.scrollY + card.getBoundingClientRect().top - head - stageH - 16, behavior: "smooth" });
  };

  return (
    <div ref={journey} className={styles.journey}>
      <div className={styles.journeyPin}>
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
          <div ref={track} className={styles.track}>
            {JOURNEY.map((s, i) => (
              <article
                key={s.label}
                className={styles.panel}
                data-index={i}
                data-active={i === active}
                aria-hidden={wide === true && i !== active ? true : undefined}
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
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
