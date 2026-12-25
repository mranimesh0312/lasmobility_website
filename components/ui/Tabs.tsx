"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import s from "./Tabs.module.css";

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
  disabled?: boolean;
}

interface TabsProps {
  /** Names the set of tabs for screen readers. */
  label: string;
  items: TabItem[];
  initial?: string;
  onChange?: (id: string) => void;
  className?: string;
}

/**
 * Tabs with the usual keyboard: arrows move between tabs, Home and End jump
 * to the ends, Tab goes into the open panel. Tabs wrap on narrow screens
 * instead of scrolling sideways.
 */
export default function Tabs({ label, items, initial, onChange, className }: TabsProps) {
  const uid = useId();
  const [active, setActive] = useState(initial ?? items.find((i) => !i.disabled)?.id ?? "");
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  function select(id: string, focus = false) {
    setActive(id);
    onChange?.(id);
    if (focus) refs.current[id]?.focus();
  }

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    const usable = items.map((it, i) => ({ it, i })).filter(({ it }) => !it.disabled);
    const at = usable.findIndex(({ i }) => i === index);
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (at + 1) % usable.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (at - 1 + usable.length) % usable.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = usable.length - 1;
    if (next < 0) return;
    e.preventDefault();
    select(usable[next].it.id, true);
  }

  return (
    <div className={[s.tabs, className ?? ""].join(" ")}>
      <div className={s.list} role="tablist" aria-label={label}>
        {items.map((it, i) => (
          <button
            key={it.id}
            ref={(el) => {
              refs.current[it.id] = el;
            }}
            type="button"
            role="tab"
            id={`${uid}-tab-${it.id}`}
            className={s.tab}
            aria-selected={it.id === active}
            aria-controls={`${uid}-panel-${it.id}`}
            tabIndex={it.id === active ? 0 : -1}
            disabled={it.disabled}
            onClick={() => select(it.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
          >
            {it.label}
          </button>
        ))}
      </div>
      {items.map((it) => (
        <div
          key={it.id}
          role="tabpanel"
          id={`${uid}-panel-${it.id}`}
          className={s.panel}
          aria-labelledby={`${uid}-tab-${it.id}`}
          hidden={it.id !== active}
          tabIndex={0}
        >
          {it.content}
        </div>
      ))}
    </div>
  );
}
