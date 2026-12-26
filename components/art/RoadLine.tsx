import type { ReactNode } from "react";
import s from "./RoadLine.module.css";

interface RoadLineProps {
  /** Vehicles or markers standing on the road. */
  children?: ReactNode;
  className?: string;
  /** Road only, no kerb line above it. */
  bare?: boolean;
}

/**
 * The road from the logo, laid flat: a dark carriageway with a broken centre
 * line. Used where a page needs a ground line, never as a divider on its own.
 */
export default function RoadLine({ children, className, bare }: RoadLineProps) {
  return (
    <div className={[s.road, className ?? ""].join(" ")} data-bare={bare ? "" : undefined}>
      {children ? <div className={s.onRoad}>{children}</div> : null}
      <div className={s.lane} aria-hidden="true" />
    </div>
  );
}
