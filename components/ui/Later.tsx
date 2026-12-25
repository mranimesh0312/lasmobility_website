import { Suspense, type ReactNode } from "react";

/**
 * Wraps a section that starts below the first screen. The browser lays it out
 * and paints it as it nears the screen (the `later` class in base.css), and
 * React makes it interactive in a turn of its own, after what is on screen.
 * Nothing is hidden from search engines or screen readers: the markup is all
 * in the page.
 */
export default function Later({ children }: { children: ReactNode }) {
  return (
    <div className="later">
      <Suspense>{children}</Suspense>
    </div>
  );
}
