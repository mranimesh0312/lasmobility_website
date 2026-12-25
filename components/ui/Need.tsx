import type { ReactNode } from "react";

/**
 * Marks a fact the business still has to supply, as "[NEED: ...]".
 * Shown while developing and on a build made with NEXT_PUBLIC_SHOW_NEEDS=1.
 * A normal production build prints `fallback` instead (nothing, by default),
 * so a visitor never sees a gap marker. Every use is also listed in V2-NEEDS.md.
 */
export default function Need({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  const show = process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_SHOW_NEEDS === "1";
  if (!show) return <>{fallback}</>;
  return <span className="need">[NEED: {children}]</span>;
}
