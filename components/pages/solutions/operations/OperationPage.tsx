import Link from "@/components/ui/NavLink";
import type { ReactNode } from "react";
import DemoCall from "@/components/shell/DemoCall";
import Crumbs from "@/components/ui/Crumbs";
import Faq, { FaqJsonLd } from "@/components/ui/Faq";
import Icon from "@/components/ui/Icon";
import Later from "@/components/ui/Later";
import { FEATURES } from "@/data/site";
import ArrowText from "../ArrowText";
import type { OperationContent } from "./types";
import s from "./OperationPage.module.css";

interface OperationPageProps {
  content: OperationContent;
  /** The page's main visual: the run sheet, or for the enterprise page the organisation. */
  visual: ReactNode;
}

/**
 * The shape the six operation pages share, kept short on purpose: where the
 * page sits, its h1 and the run; what the office sees of it; the features
 * behind it and the matching industry page; a few questions.
 *
 * An industry page lists a fleet's problems. This page follows one run.
 */
export default function OperationPage({ content: c, visual }: OperationPageProps) {
  const features = c.features.map((slug) => {
    const f = FEATURES.find((item) => item.slug === slug);
    if (!f) throw new Error(`Unknown feature: ${slug}`);
    return f;
  });

  return (
    <>
      <section className={s.head} data-tone={c.tones.head} aria-labelledby="page-title">
        <div className="wrap">
          <div className={s.words}>
            <Crumbs trail={[{ href: "/solutions", label: "Solutions" }]} here={c.name} />
            <h1 id="page-title">{c.title}</h1>
            <p className="lead">{c.lead}</p>
          </div>
          <div className={s.visual}>{visual}</div>
        </div>
      </section>

      <Later>
        <section className="section" data-tone={c.tones.office} aria-labelledby="office-title">
          <div className={`wrap ${s.office}`}>
            <div className={s.officeHead}>
              <h2 id="office-title">What the office sees.</h2>
              <p className="lead">{c.office.intro}</p>
            </div>
            <ul className={s.rows}>
              {c.office.rows.map((row) => (
                <li key={row.name} className={s.row}>
                  <h3 className={s.rowName}>{row.name}</h3>
                  <span className={`tag ${s.rowKind}`} data-kind={row.kind === "Alerts" ? "warn" : undefined}>
                    {row.kind}
                  </span>
                  <p className={s.rowShows}>{row.shows}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </Later>

      <Later>
        <section className="section" data-tone={c.tones.next} aria-labelledby="next-title">
          <div className={`wrap ${s.next}`}>
            <div className={s.features}>
              <h2 id="next-title">The features behind it.</h2>
              <ul className={s.featureList}>
                {features.map((f) => (
                  <li key={f.slug}>
                    <Link className={s.feature} href={f.href}>
                      <span className={s.featureName}>{f.name}</span>
                      <span className={s.featureLine}>{f.line}</span>
                      <Icon name="arrow-right" size={20} />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className={s.twin}>
              <p className={s.twinLabel}>{c.twin.label}</p>
              <Link className={s.twinLink} href={c.twin.href}>
                <ArrowText size={28}>{c.twin.title}</ArrowText>
              </Link>
              <p className={s.twinText}>{c.twin.text}</p>
              <Link className={s.all} href="/solutions">
                <ArrowText>All solutions, by problem</ArrowText>
              </Link>
            </div>
          </div>
        </section>
      </Later>

      <Later>
        <section className="section" data-tone={c.tones.questions} aria-labelledby="questions-title">
          <div className={`wrap ${s.questions}`}>
            <h2 id="questions-title">Questions about {c.asked}.</h2>
            <Faq items={c.questions} name={`questions-${c.slug}`} />
          </div>
          <FaqJsonLd items={c.questions} />
        </section>
      </Later>

      <Later>
        <DemoCall source={`solution ${c.slug}`} />
      </Later>
    </>
  );
}
