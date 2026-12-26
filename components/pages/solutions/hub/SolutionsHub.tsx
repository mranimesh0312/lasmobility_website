import Link from "@/components/ui/NavLink";
import type { ReactNode } from "react";
import DemoCall from "@/components/shell/DemoCall";
import Icon from "@/components/ui/Icon";
import Later from "@/components/ui/Later";
import { OPERATIONS } from "@/data/site";
import DriverEvents from "./DriverEvents";
import DueList from "./DueList";
import FuelLedger from "./FuelLedger";
import JumpLink from "./JumpLink";
import ProblemPicker, { PickedTag } from "./ProblemPicker";
import { HUB_PROBLEMS, type Problem } from "./problems";
import TheftLog from "./TheftLog";
import TripRecord from "./TripRecord";
import s from "./Hub.module.css";

type Tone = "night" | "ink" | "mist" | "white";

/**
 * How each problem's section is set out. No two neighbours share a shape:
 * the widget sits right, left, across the page, beside the heading with the
 * detail in a band under both, then left again.
 */
const SET: Record<string, { tone: Tone; shape: "right" | "left" | "across" | "band"; widget: ReactNode }> = {
  "fuel-cost": { tone: "mist", shape: "right", widget: <FuelLedger /> },
  safety: { tone: "ink", shape: "left", widget: <DriverEvents /> },
  delays: { tone: "white", shape: "across", widget: <TripRecord /> },
  theft: { tone: "night", shape: "band", widget: <TheftLog /> },
  paperwork: { tone: "mist", shape: "left", widget: <DueList /> },
};

function ProblemSection({ p }: { p: Problem }) {
  const { tone, shape, widget } = SET[p.id];
  return (
    <section
      id={p.id}
      className={`section ${s.problem}`}
      data-tone={tone}
      data-shape={shape}
      aria-labelledby={`${p.id}-title`}
      tabIndex={-1}
    >
      <div className={`wrap ${s.grid}`}>
        <div className={s.head}>
          <p className={s.kicker}>
            <span>{p.name}</span>
            <PickedTag id={p.id} />
          </p>
          <h2 id={`${p.id}-title`}>{p.title}</h2>
          <p className="lead">{p.text}</p>
        </div>

        <div className={s.widget}>{widget}</div>

        <dl className={s.facts}>
          <div>
            <dt>How it shows up</dt>
            <dd>{p.shows}</dd>
          </div>
          <div>
            <dt>What the platform records</dt>
            <dd>{p.records}</dd>
          </div>
          <div>
            <dt>What you can then do</dt>
            <dd>{p.then}</dd>
          </div>
        </dl>

        <div className={s.links}>
          <h3>Where to go for {p.name.toLowerCase()}</h3>
          <ul>
            {p.links.map((l) => (
              <li key={l.href}>
                <Link className={s.link} href={l.href}>
                  <span className={s.linkName}>{l.name}</span>
                  <span className={s.linkLine}>{l.line}</span>
                  <Icon name="arrow-right" size={20} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/**
 * The solutions page. It starts from the visitor's problem, not from a
 * product category: the first screen asks what is going wrong and offers
 * five answers in the visitor's own words. Each answer leads to a section
 * with one product widget and the features that deal with it. The six
 * operation pages are listed after the problems.
 */
export default function SolutionsHub() {
  return (
    <>
      <section className={s.top} data-tone="night" aria-labelledby="page-title">
        <div className="wrap">
          <div className={s.topHead}>
            <h1 id="page-title">What is going wrong in your fleet?</h1>
            <p className="lead">
              Pick the sentence you say most often to see what the platform records and which features deal with it.
            </p>
          </div>
          <ProblemPicker rows={HUB_PROBLEMS.map(({ id, name, said }) => ({ id, name, said }))} />
          <p className={s.topAside}>
            <JumpLink to="operations">
              Or start from how your fleet runs
              <Icon name="arrow-down" size={18} />
            </JumpLink>
          </p>
        </div>
      </section>

      {HUB_PROBLEMS.map((p) => (
        <Later key={p.id}>
          <ProblemSection p={p} />
        </Later>
      ))}

      <Later>
        <section id="operations" className={`section ${s.ops}`} data-tone="white" aria-labelledby="operations-title" tabIndex={-1}>
          <div className={`wrap ${s.opsGrid}`}>
            <div className={s.opsHead}>
              <h2 id="operations-title">Or start from how your fleet runs.</h2>
              <p className="lead">
                Six kinds of operation. Each page follows one run from start to finish and shows what the platform has
                on record at every stage.
              </p>
              <p className={s.opsAside}>
                Looking for your kind of fleet instead? <Link href="/industries">The industry pages</Link> start from
                the vehicles you run and list the problems they meet every day.
              </p>
            </div>
            <ul className={s.opsList}>
              {OPERATIONS.map((o) => (
                <li key={o.slug}>
                  <Link className={s.op} href={o.href}>
                    <span className={s.opName}>{o.name}</span>
                    <span className={s.opLine}>{o.line}</span>
                    <Icon name="arrow-right" size={24} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </Later>

      <Later>
        <DemoCall source="solutions hub" />
      </Later>
    </>
  );
}
