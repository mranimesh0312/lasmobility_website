import Link from "next/link";
import type { ReactNode } from "react";
import DemoButton from "@/components/shell/DemoButton";
import DemoCall from "@/components/shell/DemoCall";
import Button from "@/components/ui/Button";
import Crumbs from "@/components/ui/Crumbs";
import Faq, { FaqJsonLd } from "@/components/ui/Faq";
import Icon from "@/components/ui/Icon";
import Later from "@/components/ui/Later";
import { featureBySlug, type FeatureLink } from "@/data/site";
import type { FeatureContent } from "./types";
import s from "./FeatureFrame.module.css";

/**
 * The page frame every feature page shares. The order is fixed: a small
 * working demo first, then the problem, how it works, the hardware needed,
 * related features and questions, and the demo call last.
 *
 * A live feature passes `content` and its `demo`, nothing else.
 *
 * A planned feature (one the product does not have yet) also passes
 * `planned`. The frame then says so at the top and on the drawing, prints
 * what is still undecided where the hardware list would be, and offers the
 * features that exist today in place of "related features".
 */
export interface PlannedNotes {
  /** One plain sentence printed beside the "Planned" tag, above the h1. */
  status: string;
  /** Printed on the drawing where a live feature says "Demo data". */
  label: string;
  /** The button that registers interest; `source` goes into the request email. */
  interest: { label: string; source: string };
  /** What has not been decided. `state` can hold a `Need` marker with a fallback. */
  open: {
    title: string;
    intro?: string;
    items: { name: string; detail: string; state: ReactNode }[];
  };
  /** Heading and one line above the links to features that exist today. */
  today: { title: string; intro: string };
  /** The closing demo call's heading and text. */
  call: { title: string; text: string; cardTitle?: string; submitLabel?: string };
}

interface FeatureFrameProps {
  content: FeatureContent;
  /** The page's main visual: a working demo (or, for a planned feature, a drawing). */
  demo: ReactNode;
  planned?: PlannedNotes;
}

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** A planned feature's line starts with "Planned:". Beside a "Planned" tag the word is not said twice. */
function lineOf(feature: FeatureLink) {
  if (feature.status !== "planned") return feature.line;
  const rest = feature.line.replace(/^Planned:\s*/, "");
  return rest.charAt(0).toUpperCase() + rest.slice(1);
}

function Note({ children }: { children: ReactNode }) {
  return (
    <div className={s.note}>
      <Icon name="info" size={22} />
      <div>{children}</div>
    </div>
  );
}

export default function FeatureFrame({ content, demo, planned }: FeatureFrameProps) {
  const feature = featureBySlug(content.slug);
  const name = feature?.name ?? content.title;
  const related = content.related.map((slug) => featureBySlug(slug)).filter((f): f is FeatureLink => Boolean(f));
  const signs = content.problem.signs ?? [];
  const steps = content.how.steps;
  /* Up to five steps share one line; more than that break into two even rows. */
  const stepCols = steps.length <= 5 ? steps.length : Math.ceil(steps.length / 2);

  return (
    <>
      {/* 1. Where we are, the h1 and the lead: compact, so the demo starts on the first screen. */}
      <section className={s.top} data-tone="night" aria-labelledby="page-title">
        <div className={`wrap ${s.topInner}`}>
          <Crumbs trail={[{ href: "/features", label: "Features" }]} here={name} />
          {planned ? (
            <p className={s.status}>
              <span className="tag">Planned</span> <span>{planned.status}</span>
            </p>
          ) : null}
          <div className={s.masthead}>
            <h1 id="page-title" className={s.title}>
              {content.title}
            </h1>
            <div className={s.intro}>
              <p className={`lead ${s.lead}`}>{content.lead}</p>
              {planned ? (
                <div className={s.actions}>
                  <DemoButton source={planned.interest.source}>{planned.interest.label}</DemoButton>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* 2. The demo: the page's main visual, on a calm dark stage. */}
      <section className={s.stage} data-tone="night" aria-labelledby="demo-title">
        <div className="wrap">
          <div className={s.stageHead}>
            <h2 id="demo-title" className={s.stageTitle}>
              {content.demo.title}
            </h2>
            <p className={s.hint}>{content.demo.hint}</p>
            <span className={`tag ${s.stageTag}`}>{planned ? planned.label : "Demo data"}</span>
          </div>
          <div className={s.demo}>{demo}</div>
        </div>
      </section>

      {/* 3. The problem, in the visitor's words. */}
      <Later>
        <section className={`section ${s.problem}`} data-tone="mist" aria-labelledby="problem-title">
          <div className={`wrap ${s.problemGrid}`} data-signs={signs.length ? "" : undefined}>
            <h2 id="problem-title" className={s.problemTitle}>
              {content.problem.title}
            </h2>
            <div className={s.problemBody}>
              {content.problem.body.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </div>
            {signs.length ? (
              <div className={s.signs}>
                <h3>How it shows up</h3>
                <ul>
                  {signs.map((sign) => (
                    <li key={sign}>{sign}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </section>
      </Later>

      {/* 4. How it works: the steps in order along one line. A real ordered list, no printed numerals. */}
      <Later>
        <section className={`section ${s.how}`} data-tone="ink" aria-labelledby="how-title">
          <div className="wrap">
            <h2 id="how-title" className={s.howTitle}>
              {content.how.title}
            </h2>
            <ol className={s.steps} style={{ ["--cols" as string]: stepCols }}>
              {steps.map((step) => (
                <li key={step.title} className={s.step}>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </li>
              ))}
            </ol>
            {content.how.after ? <div className={s.howAfter}>{content.how.after}</div> : null}
            {content.how.note ? <Note>{content.how.note}</Note> : null}
          </div>
        </section>
      </Later>

      {/* 5. Hardware needed. A planned feature has none to list yet: it prints what is still undecided. */}
      {planned ? (
        <Later>
          <section className={`section ${s.hardware}`} data-tone="white" aria-labelledby="open-title">
            <div className="wrap">
              <div className={s.hwHead}>
                <h2 id="open-title">{planned.open.title}</h2>
                {planned.open.intro ? <p className={`lead ${s.hwIntro}`}>{planned.open.intro}</p> : null}
              </div>
              <dl className={s.hwList}>
                {planned.open.items.map((item) => (
                  <div key={item.name} className={s.hwRow}>
                    <dt className={s.hwName}>{item.name}</dt>
                    <dd className={s.hwState}>{item.state}</dd>
                    <dd className={s.hwDetail}>{item.detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        </Later>
      ) : content.hardware.items.length ? (
        <Later>
          <section className={`section ${s.hardware}`} data-tone="white" aria-labelledby="hardware-title">
            <div className="wrap">
              <div className={s.hwHead}>
                <h2 id="hardware-title">{content.hardware.title}</h2>
                {content.hardware.intro ? <p className={`lead ${s.hwIntro}`}>{content.hardware.intro}</p> : null}
              </div>
              <dl className={s.hwList}>
                {content.hardware.items.map((item) => (
                  <div key={item.name} className={s.hwRow}>
                    <dt className={s.hwName}>{item.name}</dt>
                    <dd className={s.hwNeed}>
                      <span className="tag" data-kind={item.need === "required" ? "ok" : undefined}>
                        {item.need === "required" ? "Required" : "Optional"}
                      </span>
                    </dd>
                    <dd className={s.hwDetail}>{item.detail}</dd>
                  </div>
                ))}
              </dl>
              {content.hardware.note ? <Note>{content.hardware.note}</Note> : null}
            </div>
          </section>
        </Later>
      ) : null}

      {/* 6. Related features: plain links, name, one line, arrow. */}
      {related.length ? (
        <Later>
          <section className={`section-tight ${s.related}`} data-tone="mist" aria-labelledby="related-title">
            <div className={`wrap ${s.relGrid}`}>
              <div className={s.relHead}>
                <h2 id="related-title">{planned ? planned.today.title : "Related features"}</h2>
                {planned ? <p>{planned.today.intro}</p> : null}
                <Link href="/features" className={s.all}>
                  All features
                  <Icon name="arrow-right" size={18} />
                </Link>
              </div>
              <ul className={s.relList} data-count={related.length}>
                {related.map((f) => (
                  <li key={f.slug}>
                    <Link href={f.href} className={s.relLink}>
                      {/* The spaces keep the words apart when the link is read out as one name. */}
                      <span className={s.relName}>
                        {f.name} {f.status === "planned" ? <span className="tag">Planned</span> : null}
                      </span>{" "}
                      <Icon name="arrow-right" size={20} className={s.relArrow} />
                      <span className={s.relLine}>{lineOf(f)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </Later>
      ) : null}

      {/* 7. Questions a fleet manager would ask. */}
      <Later>
        <section className={`section ${s.questions}`} data-tone="white" aria-labelledby="questions-title">
          <div className={`wrap ${s.qGrid}`}>
            <div className={s.qHead}>
              <h2 id="questions-title">Questions about {lowerFirst(name)}</h2>
              <Button href="/contact" variant="secondary" icon="arrow-right">
                Ask us something else
              </Button>
            </div>
            <Faq items={content.questions} name={`questions-${content.slug}`} />
          </div>
          <FaqJsonLd items={content.questions} />
        </section>
      </Later>

      {/* 8. The demo call closes the page. */}
      <Later>
        {planned ? (
          <DemoCall
            source={planned.interest.source}
            title={planned.call.title}
            text={planned.call.text}
            cardTitle={planned.call.cardTitle}
            submitLabel={planned.call.submitLabel}
          />
        ) : (
          <DemoCall source={`feature ${content.slug}`} />
        )}
      </Later>
    </>
  );
}
