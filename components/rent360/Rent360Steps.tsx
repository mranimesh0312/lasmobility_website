"use client";

import { useEffect, useState } from "react";
import { LayoutPanelTop, X } from "lucide-react";
import { JOURNEY } from "@/data/rent360";
import Rent360Screen from "./Rent360Screens";
import styles from "./Rent360.module.scss";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The twelve steps of a rental as a plain, normally scrolling list: no
 * pinning and no WebGL (the 3D telling of the same journey is a page of its
 * own, /rent360/experience). Wide screens show each step's product screen
 * beside its copy; phones keep the list short and open the screen in a sheet
 * at full size.
 */
export default function Rent360Steps() {
  const [sheet, setSheet] = useState<number | null>(null);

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

  return (
    <>
      <ol className={`${styles.beyond} ${styles.steps}`}>
        {JOURNEY.map((s, i) => (
          <li key={s.label} className={`${styles.beyondRow} ${styles.stepRow}`}>
            <div className={styles.screen}>
              <Rent360Screen id={s.screen} focus={s.focus} />
            </div>
            <div className={styles.beyondCopy}>
              <p className={styles.stepNo}>
                <b>{pad(i + 1)}</b> / {JOURNEY.length} <i>{s.label}</i>
              </p>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
              <ul className={styles.ticks}>
                {s.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <button type="button" className={styles.viewScreen} onClick={() => setSheet(i)}>
                <LayoutPanelTop size={16} aria-hidden="true" /> See this screen in Rent360
              </button>
            </div>
          </li>
        ))}
      </ol>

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
    </>
  );
}
