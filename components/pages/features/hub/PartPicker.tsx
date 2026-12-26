"use client";

import { useEffect, useRef, type FormEvent, type MouseEvent, type ReactNode } from "react";

/** From this width up the part names sit on the drawing and one part is always shown. */
const WIDE = "(min-width: 48em)";

/**
 * The box around the truck drawing and its five radio buttons. Choosing a part
 * works without this script (the stylesheet does it). The script adds three
 * small things. On wide screens it selects the tracker, which the stylesheet
 * already shows, so the radio's state says the same. On a phone it brings the
 * chosen row and its panel on screen, moving the page as little as it can, and
 * lets a second tap on the open row close it again.
 */
export default function PartPicker({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || !window.matchMedia(WIDE).matches) return;
    if (root.querySelector('input[type="radio"]:checked')) return;
    const first = root.querySelector<HTMLInputElement>('input[type="radio"]');
    if (first) first.checked = true;
  }, []);

  const onChange = (event: FormEvent<HTMLDivElement>) => {
    const input = event.target as HTMLInputElement;
    if (input.type !== "radio" || window.matchMedia(WIDE).matches) return;
    requestAnimationFrame(() => {
      input.closest("[data-part]")?.scrollIntoView({ block: "nearest" });
    });
  };

  /* Phones only: the open row's name closes it. A radio cannot be unchecked by
     its own click, so the click on its label is taken over. */
  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia(WIDE).matches) return;
    const label = (event.target as Element).closest<HTMLLabelElement>("label[for]");
    const input = label ? (document.getElementById(label.htmlFor) as HTMLInputElement | null) : null;
    if (!input || input.type !== "radio" || !input.checked) return;
    event.preventDefault();
    input.checked = false;
  };

  return (
    <div ref={ref} className={className} onChange={onChange} onClick={onClick}>
      {children}
    </div>
  );
}
