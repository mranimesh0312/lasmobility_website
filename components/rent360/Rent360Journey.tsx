"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { JOURNEY } from "@/data/rent360";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import styles from "./Rent360.module.scss";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The twelve steps of a rental, enquiry to analytics. Desktop: a rail of
 * steps beside one large screen. Phones: the same panels become a swipeable
 * snap carousel and the rail turns into a scrolling strip of step numbers.
 */
export default function Rent360Journey() {
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState<Set<number>>(() => new Set([0, 1]));
  const wide = useMediaQuery("(min-width: 992px)");
  const track = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLOListElement>(null);

  // Phones: follow whichever panel is swiped into view.
  useEffect(() => {
    const el = track.current;
    if (!el || wide !== false) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.index))),
      { root: el, threshold: 0.6 }
    );
    Array.from(el.children).forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, [wide]);

  // Keep the active step centred in the phone rail.
  useEffect(() => {
    const r = rail.current;
    const item = r?.children[active] as HTMLElement | undefined;
    if (!r || !item || wide !== false) return;
    r.scrollTo({ left: item.offsetLeft - (r.clientWidth - item.clientWidth) / 2, behavior: "smooth" });
  }, [active, wide]);

  useEffect(() => {
    setSeen((s) => (s.has(active) && s.has(active + 1) ? s : new Set(s).add(active).add(active + 1)));
  }, [active]);

  const go = (i: number) => {
    const next = (i + JOURNEY.length) % JOURNEY.length;
    setActive(next);
    const el = track.current;
    const target = el?.children[next] as HTMLElement | undefined;
    if (el && target && wide === false) {
      el.scrollTo({ left: target.offsetLeft - parseFloat(getComputedStyle(el).paddingLeft), behavior: "smooth" });
    }
  };

  return (
    <div className={styles.journey}>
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
              <figure className={styles.shot} style={{ "--fx": `${s.fx}%`, "--fy": `${s.fy}%` } as CSSProperties}>
                {(wide !== true || seen.has(i)) && (
                  <Image src={s.screen} alt={s.alt} fill sizes="(min-width: 992px) 60vw, 180vw" loading={i === 0 ? "eager" : "lazy"} />
                )}
                <figcaption>Rent360 · demo data</figcaption>
              </figure>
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

        <div className={styles.pager}>
          <button type="button" onClick={() => go(active - 1)} aria-label="Previous step">
            <ArrowLeft size={18} />
          </button>
          <span aria-live="polite">
            {pad(active + 1)} <i>/ {JOURNEY.length}</i>
          </span>
          <button type="button" onClick={() => go(active + 1)} aria-label="Next step">
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
