import type { ReactNode } from "react";
import s from "./Screen.module.css";

interface ScreenProps {
  /** The screen's name in the product. */
  title: string;
  /** What is open on it: a vehicle, a route, a period. */
  context?: string;
  children: ReactNode;
}

/**
 * The frame every industry page puts round its one product widget. It names
 * the screen and always says that the figures in it are demo data.
 */
export default function Screen({ title, context, children }: ScreenProps) {
  return (
    <figure className={s.screen}>
      <figcaption className={s.bar}>
        <span className={s.names}>
          <span className={s.title}>{title}</span>
          {context ? <span className={`num ${s.context}`}>{context}</span> : null}
        </span>
        <span className="tag">Demo data</span>
      </figcaption>
      <div className={s.body}>{children}</div>
    </figure>
  );
}
