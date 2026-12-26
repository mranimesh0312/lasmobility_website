"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import SmoothScroll from "@/components/animations/SmoothScroll";
import { fontVars } from "./fonts";
import compat from "./Compat.module.css";

/* How many tours are on the page: one while a tour runs, none after. */
let live = 0;
/* The class names Lenis writes on <html>. */
const LENIS_CLASSES = ["lenis", "lenis-smooth", "lenis-scrolling", "lenis-stopped", "lenis-locked"];
/* The names the tour's typefaces are registered under (see fonts.ts). */
const TOUR_FAMILY = /^["']?(Inter|Bricolage Grotesque|mono)( Fallback)?["']?$/;

/**
 * Switches the stylesheets that register the tour's typefaces on or off.
 * The typefaces get ordinary family names ("Inter"), and a stylesheet stays
 * in the document after its page is left. Left on, a later page that names
 * Inter would be drawn in it: the product replica on the home page does, and
 * would come out wider after a tour than before one. Off, it is as if the
 * tour had never been opened. The same stylesheets hold the tour's own
 * styles, which nothing else uses.
 */
function tourSheets(on: boolean) {
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue; // A stylesheet from elsewhere: not ours, and not readable.
    }
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSFontFaceRule && TOUR_FAMILY.test(rule.style.getPropertyValue("font-family").trim())) {
        sheet.disabled = !on;
        break;
      }
    }
  }
}

interface ScopeProps {
  /** What the box is, for a screen reader: "3D tour of the platform". */
  label: string;
  className?: string;
  children: ReactNode;
}

/**
 * The box a 3D tour runs in. It gives the tour what the old site's root
 * layout gave it: the old colour variables and reset (Compat.module.css), the
 * old typefaces, and Lenis smooth scrolling. All three stop at this box and
 * at this page: they arrive with the tour and leave when it is left.
 */
export default function Scope({ label, className, children }: ScopeProps) {
  const box = useRef<HTMLDivElement>(null);

  // The tour takes the first screen's place: begin at the top of the page,
  // with the keyboard in the tour (the start button is gone).
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    box.current?.focus({ preventScroll: true });
  }, []);

  // Leaving by a link: the next page must open at its top. The framework
  // sees to that only when the new page's top is out of sight, and the
  // browser, holding what the visitor was looking at in place while the tour
  // is taken down, can leave the page a few pixels short of it. So the page
  // is put at its top here, as the tour goes. Not on Back or Forward: there
  // the browser puts the other page where the visitor left it.
  useLayoutEffect(() => {
    let byHistory = false;
    const traversed = () => {
      byHistory = true;
    };
    const pressed = () => {
      byHistory = false;
    };
    window.addEventListener("popstate", traversed, true);
    window.addEventListener("click", pressed, true);
    return () => {
      window.removeEventListener("popstate", traversed, true);
      window.removeEventListener("click", pressed, true);
      if (!byHistory) window.scrollTo(0, 0);
    };
  }, []);

  // What must not stay behind when the tour is left. Its typefaces: their
  // stylesheets are switched on with the tour and off after it. And a class
  // on <html>: Lenis can put its own back a moment after it has been shut
  // down (a timer it does not cancel), so it is taken off once that is over.
  useLayoutEffect(() => {
    live += 1;
    tourSheets(true);
    return () => {
      live -= 1;
      if (live === 0) tourSheets(false);
      window.setTimeout(() => {
        if (live === 0) document.documentElement.classList.remove(...LENIS_CLASSES);
      }, 600);
    };
  }, []);

  // Lenis takes the mouse wheel for the whole page. The new site's dialogs
  // (the demo form, the question panel, the phone menu) scroll on their own,
  // so each is marked as off limits to it the first time the wheel or a
  // finger moves over it.
  useEffect(() => {
    const marked = new Set<Element>();
    const mark = (event: Event) => {
      const dialog = event.target instanceof Element ? event.target.closest("dialog") : null;
      if (dialog && !dialog.hasAttribute("data-lenis-prevent")) {
        dialog.setAttribute("data-lenis-prevent", "");
        marked.add(dialog);
      }
    };
    window.addEventListener("wheel", mark, { capture: true, passive: true });
    window.addEventListener("touchstart", mark, { capture: true, passive: true });
    return () => {
      window.removeEventListener("wheel", mark, { capture: true });
      window.removeEventListener("touchstart", mark, { capture: true });
      marked.forEach((dialog) => dialog.removeAttribute("data-lenis-prevent"));
    };
  }, []);

  // The rental journey's screen panel closes without saying where the
  // keyboard should go, so the focus fell back to the top of the page. Here it
  // goes back to the button that opened the panel.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const PANEL = '[role="dialog"][aria-modal="true"]';
    let opener: HTMLElement | null = null;
    let frame = 0;
    // A press or the Escape key is what closes a panel. Looked at once it has
    // been handled: if the panel is gone and the focus with it, the focus
    // goes to the button pressed just before the panel opened. (A press
    // outside the panel leaves the focus on the tour's box: that counts too.)
    const afterClose = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const at = document.activeElement;
        const lost = at === null || at === document.body || at === el;
        if (el.querySelector(PANEL) === null && lost && opener?.isConnected) opener.focus({ preventScroll: true });
      });
    };
    const press = (event: Event) => {
      if (el.querySelector(PANEL) !== null) afterClose();
      else opener = event.target instanceof Element ? event.target.closest<HTMLElement>("button, a[href]") : null;
    };
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape" && el.querySelector(PANEL) !== null) afterClose();
    };
    el.addEventListener("click", press, true);
    window.addEventListener("keydown", key, true);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("click", press, true);
      window.removeEventListener("keydown", key, true);
    };
  }, []);

  return (
    <div ref={box} className={`${compat.scope} ${fontVars} ${className ?? ""}`} data-theme="dark" role="region" aria-label={label} tabIndex={-1}>
      <SmoothScroll />
      {children}
    </div>
  );
}
