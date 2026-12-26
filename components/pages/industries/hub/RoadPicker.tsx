"use client";

import { useEffect, useRef, useState, type FormEvent, type PointerEvent, type ReactNode } from "react";

interface RoadPickerProps {
  className?: string;
  /** Names the group of choices for screen readers. */
  label: string;
  /** Industry name by slug, for the spoken status line. */
  names: Record<string, string>;
  /** The radios, their vehicles and their panels, rendered on the server. */
  children: ReactNode;
}

/**
 * The road works without this: the choices are native radio buttons and the
 * stylesheet shows the chosen panel. This adds three things once scripts run:
 * the tapped vehicle stays where it is on screen when a panel above it closes,
 * the choice is kept in the address (#slug), and the change is spoken.
 */
export default function RoadPicker({ className, label, names, children }: RoadPickerProps) {
  const root = useRef<HTMLDivElement>(null);
  const pressed = useRef<{ value: string; top: number } | null>(null);
  const [status, setStatus] = useState("");

  // An address such as /industries#field-service opens on that vehicle.
  useEffect(() => {
    const slug = decodeURIComponent(window.location.hash.slice(1));
    if (!slug || !names[slug]) return;
    const input = root.current?.querySelector<HTMLInputElement>(`input[type="radio"][value="${slug}"]`);
    if (input && !input.checked) input.checked = true;
  }, [names]);

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    const el = e.target as HTMLElement;
    pressed.current =
      el instanceof HTMLInputElement && el.type === "radio" ? { value: el.value, top: el.getBoundingClientRect().top } : null;
  }

  function onChange(e: FormEvent<HTMLDivElement>) {
    const input = e.target;
    if (!(input instanceof HTMLInputElement) || input.type !== "radio") return;

    // On phones the open panel sits between the rows. Closing it moves the
    // rows below it up; put the page back so the vehicle stays under the finger.
    const was = pressed.current;
    pressed.current = null;
    const top = input.getBoundingClientRect().top;
    if (was && was.value === input.value) {
      const moved = top - was.top;
      if (Math.abs(moved) > 1) window.scrollBy(0, moved);
    } else {
      // Chosen with the arrow keys: the same closing panel can carry the
      // vehicle up and out of sight. Bring it back to just under the header.
      const edge = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      if (top < edge - 1) window.scrollBy(0, top - edge);
    }

    window.history.replaceState(null, "", `#${input.value}`);
    setStatus(`${names[input.value] ?? ""}: its problems and features are shown below.`);
  }

  return (
    <div ref={root} className={className} role="radiogroup" aria-label={label} onPointerDown={onPointerDown} onChange={onChange}>
      {children}
      <p className="visually-hidden" role="status" aria-live="polite">
        {status}
      </p>
    </div>
  );
}
