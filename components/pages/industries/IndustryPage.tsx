import Link from "@/components/ui/NavLink";
import type { ReactNode } from "react";
import RoadLine from "@/components/art/RoadLine";
import Vehicle from "@/components/art/Vehicle";
import DemoCall from "@/components/shell/DemoCall";
import Crumbs from "@/components/ui/Crumbs";
import Faq, { FaqJsonLd } from "@/components/ui/Faq";
import Icon from "@/components/ui/Icon";
import Later from "@/components/ui/Later";
import ArrowText from "./ArrowText";
import { neighbours } from "./content";
import type { IndustryContent } from "./types";
import s from "./IndustryPage.module.css";

interface IndustryPageProps {
  content: IndustryContent;
  /** The page's main visual. Each industry draws its own. */
  scene: ReactNode;
  /** One product screen with demo data, different on every page. */
  widget: ReactNode;
}

/**
 * The shape all eight industry pages share: where the page sits, its h1 and
 * main visual; the fleet's day, problem by problem, each with the feature
 * that deals with it; one product screen; questions; where to go next.
 * The words come from content.ts. The scene and the screen are the page's own.
 */
export default function IndustryPage({ content: c, scene, widget }: IndustryPageProps) {
  const [before, after] = neighbours(c.slug);
  const onward = c.twin
    ? { href: c.twin.href, title: "How a day runs on the platform", text: `${c.twin.label}: ${c.twin.text.charAt(0).toLowerCase()}${c.twin.text.slice(1)}.` }
    : c.related
      ? { href: c.related.href, title: c.related.label, text: c.related.text }
      : null;

  return (
    <>
      <section className={s.head} data-tone={c.tones.head} data-layout={c.layout} aria-labelledby="page-title">
        <div className={`wrap ${s.headInner}`}>
          <div className={s.words}>
            <Crumbs trail={[{ href: "/industries", label: "Industries" }]} here={c.name} />
            <h1 id="page-title">{c.title}</h1>
            <p className="lead">{c.lead}</p>
          </div>
          {c.layout === "side" ? <div className={s.sceneSide}>{scene}</div> : null}
        </div>
        {c.layout === "wide" ? <div className={s.sceneWide}>{scene}</div> : null}
      </section>

      <Later>
        <section className="section" data-tone={c.tones.day} aria-labelledby="day-title">
          <div className="wrap">
            <div className="intro">
              <h2 id="day-title">{c.day.title}</h2>
              <p className="lead">{c.day.intro}</p>
            </div>

            <p className={s.dayCols} aria-hidden="true">
              <span>When and where</span>
              <span>What goes wrong</span>
              <span>What deals with it</span>
            </p>
            <ol className={s.day}>
              {c.day.moments.map((m) => (
                <li key={m.time}>
                  <div className={s.when}>
                    <p className={s.clock}>
                      <span className={`num ${s.time}`}>{m.time}</span>
                      <span className={s.place}>{m.place}</span>
                    </p>
                    {m.alert ? (
                      <span className="tag" data-kind={m.alert.kind}>
                        <Icon name="alert" size={14} />
                        {m.alert.label}
                      </span>
                    ) : null}
                  </div>
                  <p className={s.problem}>
                    <span className="visually-hidden">Problem: </span>
                    {m.problem}
                  </p>
                  <div className={s.answer}>
                    <Link className={s.feature} href={m.answer.href}>
                      <ArrowText>{m.answer.label}</ArrowText>
                    </Link>
                    <p>{m.shows}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </Later>

      <Later>
        <section className="section" data-tone={c.tones.screen} aria-labelledby="screen-title">
          <div className={`wrap ${s.screen}`}>
            <div className={s.screenCopy}>
              <h2 id="screen-title">What you would see on the screen.</h2>
              <p className="lead">{c.screen.text}</p>
              <ul className={s.points}>
                {c.screen.points.map((point) => (
                  <li key={point}>
                    <Icon name="check" size={20} />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className={s.widget}>{widget}</div>
          </div>
        </section>
      </Later>

      <Later>
        <section className="section" data-tone={c.tones.questions} aria-labelledby="questions-title">
          <div className={`wrap ${s.questions}`}>
            <h2 id="questions-title">Questions about tracking {c.fleetWord}.</h2>
            <Faq items={c.questions} name={`questions-${c.slug}`} />
          </div>
          <FaqJsonLd items={c.questions} />
        </section>
      </Later>

      <Later>
        <section className="section" data-tone={c.tones.next} aria-labelledby="next-title">
          <div className={`wrap ${s.next}`}>
            <h2 id="next-title" className="visually-hidden">
              Where to go next
            </h2>

            {onward ? (
              <div className={s.onward}>
                <Link className={s.onwardLink} href={onward.href}>
                  <ArrowText size={28}>{onward.title}</ArrowText>
                </Link>
                <p className="lead">{onward.text}</p>
              </div>
            ) : null}

            <div className={s.beside}>
              <p className={s.besideLabel}>Parked either side of the {c.vehicleWord} on the industries road</p>
              <ul className={s.others}>
                {[before, after].map((n) => (
                  <li key={n.slug}>
                    <Link className={s.other} href={n.href}>
                      <Vehicle kind={n.vehicle} className={s.parked} scaled />
                      <span className={s.otherName}>
                        <ArrowText>{n.name}</ArrowText>
                      </span>{" "}
                      <span className={s.otherLine}>{n.line}</span>
                    </Link>
                  </li>
                ))}
                <li className={s.road} aria-hidden="true">
                  <RoadLine className={s.lane} />
                </li>
              </ul>
              <Link className={s.all} href="/industries">
                <ArrowText>All eight industries</ArrowText>
              </Link>
            </div>
          </div>
        </section>
      </Later>

      <Later>
        <DemoCall source={`industry ${c.slug}`} />
      </Later>
    </>
  );
}
