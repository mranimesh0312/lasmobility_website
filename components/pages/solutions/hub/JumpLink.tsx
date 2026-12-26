"use client";

import type { MouseEvent, ReactNode } from "react";
import { addressChanged } from "./usePicked";

interface JumpLinkProps {
  /** The id of the section on this page to go to. */
  to: string;
  className?: string;
  /** Marks the link as the visitor's present choice. */
  current?: boolean;
  children: ReactNode;
}

/**
 * A link to a section of this page. Without scripts it is an ordinary
 * `href="#id"`. With them it does the same three things itself, at once:
 * adds the address to the history, scrolls to the section and moves focus to
 * it, so the next Tab starts inside.
 *
 * It does so itself because a plain fragment link adds a history entry the
 * router knows nothing about (Back from the next page then shows that page
 * under this page's address), and a router link waits for the server before
 * it moves. `history.pushState` is the route the router supports.
 */
export default function JumpLink({ to, className, current, children }: JumpLinkProps) {
  const jump = (event: MouseEvent<HTMLAnchorElement>) => {
    // Leave new-tab and new-window clicks to the browser.
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(to);
    if (!target) return;
    event.preventDefault();
    if (window.location.hash !== `#${to}`) window.history.pushState(null, "", `#${to}`);
    target.scrollIntoView();
    target.focus({ preventScroll: true });
    addressChanged();
  };

  return (
    <a className={className} href={`#${to}`} aria-current={current ? "true" : undefined} onClick={jump}>
      {children}
    </a>
  );
}
