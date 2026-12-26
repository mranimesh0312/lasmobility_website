import type { ReactNode } from "react";
import Crumbs, { type Crumb } from "./Crumbs";
import s from "./PageHead.module.css";

interface PageHeadProps {
  /** Pages above this one. Leave out on a top-level page. */
  trail?: Crumb[];
  /** This page's short name, for the breadcrumb. */
  here?: string;
  title: ReactNode;
  lead?: ReactNode;
  /** Buttons or a status tag under the lead. */
  children?: ReactNode;
  tone?: "night" | "ink" | "teal" | "mist" | "white";
  /** Id for the h1, so the section can be labelled by it. */
  id?: string;
  /** Less space under the text, when the page's main visual follows directly. */
  tight?: boolean;
}

/**
 * The words at the top of an inner page: where it sits, its one h1 and a lead.
 * It sets only type and spacing. The page's main visual is the page's own job.
 */
export default function PageHead({ trail, here, title, lead, children, tone = "night", id = "page-title", tight }: PageHeadProps) {
  return (
    <section className={s.head} data-tone={tone} data-tight={tight || undefined} aria-labelledby={id}>
      <div className={`wrap ${s.inner}`}>
        {trail && here ? <Crumbs trail={trail} here={here} /> : null}
        <h1 id={id} className={s.title}>
          {title}
        </h1>
        {lead ? <p className={`lead ${s.lead}`}>{lead}</p> : null}
        {children ? <div className={s.actions}>{children}</div> : null}
      </div>
    </section>
  );
}
