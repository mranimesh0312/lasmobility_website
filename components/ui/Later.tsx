import { Suspense, type ReactNode } from "react";

interface LaterProps {
  children: ReactNode;
  /**
   * Also leave the section's layout and painting until it nears the screen
   * (the `later` class in base.css). For a long page of heavy sections: the
   * home page. Measured there, it is worth five points of Lighthouse
   * performance; on the other pages it made no difference.
   */
  paintLate?: boolean;
}

/**
 * Wraps a section that starts below the first screen, so React makes it
 * interactive in a turn of its own, after what is on screen. The section's
 * markup is all in the page as it is sent. With scripts switched off it is
 * shown by the rule in the root layout's <noscript>.
 */
export default function Later({ children, paintLate }: LaterProps) {
  return (
    <div className={paintLate ? "later" : undefined}>
      <Suspense>{children}</Suspense>
    </div>
  );
}
