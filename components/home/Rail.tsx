"use client";

import { useRef, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import s from "./Home.module.scss";

/** A horizontal snap rail. Swipes on touch; the arrows page it with a mouse. */
export default function Rail({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const page = (dir: 1 | -1) => {
    const el = ref.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (!el || !first) return;
    el.scrollBy({ left: dir * (first.offsetWidth + 16) * 2, behavior: "smooth" });
  };
  return (
    <div className={s.railWrap}>
      <div ref={ref} className={s.rail} role="group" aria-label={label} tabIndex={0}>
        {children}
      </div>
      <div className={s.railNav}>
        <button type="button" onClick={() => page(-1)} aria-label="Scroll back">
          <ArrowLeft size={18} />
        </button>
        <button type="button" onClick={() => page(1)} aria-label="Scroll forward">
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}
