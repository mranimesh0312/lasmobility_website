import { useEffect } from "react";

/**
 * Makes every in-page jump link (`href="#id"`: the skip link, a contents
 * list, "Watch the film") safe for the Back button.
 *
 * Left to the browser, such a link adds a history entry the router knows
 * nothing about. After one more link, Back then shows that later page under
 * this page's address. So the jump is made here, through history.pushState,
 * which the router does keep track of: add the address, scroll to the target
 * and move the keyboard to it, as the browser would.
 *
 * One listener on the document covers every such link on every page. Without
 * scripts the links are plain anchors and still work.
 */
export function useJumpLinks() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      // A link that handled itself, or a click meant for a new tab or window: not ours.
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a[href^='#']") : null;
      const href = link?.getAttribute("href");
      if (!href || href.length < 2) return;

      let id = href.slice(1);
      try {
        id = decodeURIComponent(id);
      } catch {
        // Keep the raw text: it is still a valid id to look for.
      }
      const target = document.getElementById(id);
      if (!target) return;

      event.preventDefault();
      if (window.location.hash !== href) window.history.pushState(null, "", href);
      target.scrollIntoView();

      // The next Tab should start inside the target. An element that cannot
      // take focus is allowed to for as long as it holds it.
      if (target.tabIndex < 0 && !target.hasAttribute("tabindex")) {
        target.setAttribute("tabindex", "-1");
        target.addEventListener("blur", () => target.removeAttribute("tabindex"), { once: true });
      }
      target.focus({ preventScroll: true });
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
}
