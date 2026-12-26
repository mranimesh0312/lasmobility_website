import type { ReactNode } from "react";
import s from "./Widgets.module.css";

interface SheetProps {
  /** What the widget is: a ledger, a scorecard, a log. */
  title: string;
  /** Which vehicle, driver or period it shows. */
  context?: string;
  children: ReactNode;
  /** A line under the widget: a total, or a rule the product applies. */
  foot?: ReactNode;
}

/**
 * The frame round each of the hub's five product widgets. It names what is
 * shown and always says the figures are demo data.
 */
export default function Sheet({ title, context, children, foot }: SheetProps) {
  return (
    <figure className={s.sheet}>
      <figcaption className={s.bar}>
        <span className={s.names}>
          <span className={s.title}>{title}</span>
          {context ? <span className={`num ${s.context}`}>{context}</span> : null}
        </span>
        <span className="tag">Demo data</span>
      </figcaption>
      <div className={s.body}>{children}</div>
      {foot ? <p className={`num ${s.foot}`}>{foot}</p> : null}
    </figure>
  );
}
