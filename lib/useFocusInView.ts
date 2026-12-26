import { useEffect } from "react";

/** What the Tab key can land on. Jump targets (tabindex="-1") are left alone. */
const CONTROL = "a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex='-1'])";

/**
 * Keeps the control that has keyboard focus on screen.
 *
 * Sections below the first screen are laid out late (the "later" class in
 * base.css). A Tab that lands beyond one can find the page grown above it a
 * moment afterwards, with the focused control pushed out of view or under
 * the header or the phone bar. Two frames after a keyboard focus change this
 * looks once more and, only if the control is not fully in view, brings it
 * back. A control that is already in view is never moved.
 *
 * One listener on the document covers every page.
 */
export function useFocusInView() {
  useEffect(() => {
    let frame = 0;

    const onFocus = (event: FocusEvent) => {
      const el = event.target;
      if (!(el instanceof HTMLElement) || !el.matches(CONTROL) || !el.matches(":focus-visible")) return;
      // The header, the phone bar and dialogs stay put when the page scrolls.
      if (!el.closest("main, footer") || el.closest("dialog, [role='dialog']")) return;

      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          if (document.activeElement !== el) return;
          const box = el.getBoundingClientRect();
          if (box.width === 0 && box.height === 0) return;

          // The same room the browser keeps clear for a jump: the header above, the phone bar below.
          const root = getComputedStyle(document.documentElement);
          const top = parseFloat(root.scrollPaddingTop) || 0;
          const bottom = window.innerHeight - (parseFloat(root.scrollPaddingBottom) || 0);

          const fits = box.height <= bottom - top;
          const inView = fits ? box.top >= top - 1 && box.bottom <= bottom + 1 : box.top < bottom && box.bottom > top;
          if (!inView) el.scrollIntoView({ block: "nearest", inline: "nearest" });
        });
      });
    };

    document.addEventListener("focusin", onFocus);
    return () => {
      document.removeEventListener("focusin", onFocus);
      cancelAnimationFrame(frame);
    };
  }, []);
}
