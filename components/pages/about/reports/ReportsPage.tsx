import DemoCall from "@/components/shell/DemoCall";
import Button from "@/components/ui/Button";
import Crumbs from "@/components/ui/Crumbs";
import Later from "@/components/ui/Later";
import Need from "@/components/ui/Need";
import PhotoSlot from "@/components/ui/PhotoSlot";
import { ABOUT_TRAIL, AI_PAGE, REPORTS_PAGE } from "../data";
import { EXPORT_FORMATS, REPORT_CATEGORIES, REPORT_TOTAL, type ReportCategory } from "./catalogue";
import s from "./ReportsPage.module.css";

/**
 * Reports and analytics (/about/fleet-intelligence). The main visual is the
 * product's report index set like the contents page of a book: nine
 * categories, the number of reports in each on a dotted leader, and a few of
 * their names. The page is set on white, as paper, from the first line.
 * Then what can be done with a report, and the hand-over to the AI page.
 *
 * Category names, counts and report names were read in the product source
 * (see catalogue.ts). The business is asked to confirm the total.
 */

const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const inWords = (n: number) => WORDS[n] ?? String(n);

/** "Among them" when only some are named; otherwise say that the list is complete. */
function namesLine(category: ReportCategory) {
  const names = category.examples.join(", ");
  if (category.examples.length < category.count) return `Among them: ${names}.`;
  return category.count === 1 ? `It is the ${names.toLowerCase()} report.` : `All ${inWords(category.count)}: ${names}.`;
}

/** What can be done with any report. Read in the product's report screens. */
const USES: { name: string; choices: readonly string[]; text: string }[] = [
  {
    name: "Export",
    choices: EXPORT_FORMATS,
    text: "Download a report as a PDF, an Excel sheet, a CSV file or a Word document.",
  },
  {
    name: "Schedule",
    choices: ["Daily", "Weekly", "Monthly"],
    text: "Have a report arrive by email at the time you set, in the formats you tick, at the addresses you list.",
  },
  {
    name: "Build",
    choices: ["Table", "Visual"],
    text: "When no standard report fits, the custom report builder makes one: a table of the columns you choose, or charts and figures laid out as a PDF.",
  },
];

/** The five analysis screens, as the product names them (V2-PLAN.md section 5). */
const AI_SCREENS = ["Driver Intelligence", "Risk and Anomalies", "Fuel Efficiency", "Fleet Utilization", "Smart Insights"];

export default function ReportsPage() {
  return (
    <>
      {/* 1. The heading and the index. */}
      <section className={s.top} data-tone="white" aria-labelledby="reports-title">
        <div className="wrap">
          <Crumbs trail={ABOUT_TRAIL} here={REPORTS_PAGE.name} />
          <div className={s.head}>
            <h1 id="reports-title" className={s.title}>
              <span className="num">{REPORT_TOTAL}</span> standard reports, in {inWords(REPORT_CATEGORIES.length)} categories.
            </h1>
            <p className={`lead ${s.lead}`}>
              A report is a table of what happened: trips, stops, fuel, alerts. These are the ones the product comes with.
              When none fits, you build your own.
            </p>
          </div>

          <div className={s.index}>
            <h2 id="index-title" className={s.indexTitle}>
              <span>Standard reports, by category</span>
              <span className="num" aria-hidden="true">
                {REPORT_TOTAL}
              </span>
            </h2>
            <ol className={s.entries} aria-labelledby="index-title">
              {REPORT_CATEGORIES.map((category) => (
                <li key={category.key} className={s.entry}>
                  <h3 className={s.entryHead}>
                    <span className={s.entryName}>{category.name}</span>
                    <span className={s.leader} aria-hidden="true" />
                    <span className={`${s.count} num`}>
                      {category.count}
                      <span className="visually-hidden"> {category.count === 1 ? "report" : "reports"}</span>
                    </span>
                  </h3>
                  <p className={s.entryLine}>{category.line}</p>
                  <p className={s.entryNames}>{namesLine(category)}</p>
                </li>
              ))}
            </ol>
            <p className={s.devNote}>
              <Need>
                the business to confirm the number of standard reports. The product&apos;s main list holds 46 in these nine
                categories; a second list in the product adds five more (Daily distance, Events, Activity, RAG, Road
                safety), which would make 51
              </Need>
            </p>
          </div>
        </div>
      </section>

      {/* 2. What can be done with a report.
          Not wrapped in <Later>: it holds no link or button, and the index above it is long. A Tab press
          goes from the breadcrumb straight to the button in section 3; if this section were still unpainted
          at that moment it would grow by the height of its photograph afterwards and push the focused
          button off a phone's screen (measured at 390 px). */}
      <section className="section" data-tone="ink" aria-labelledby="uses-title">
        <div className="wrap">
          <h2 id="uses-title" className={s.usesTitle}>
            What you can do with a report.
          </h2>
          <div className={s.usesGrid}>
            <PhotoSlot
              className={s.photo}
              width={1200}
              height={1500}
              brief="A fleet manager at their desk reading a printed report, pen in hand, with the same report open on the screen beside them. Both the page and the screen show demo data only. Avoid: real customer names, vehicle numbers or driver names that can be read, a posed smile at the camera."
            />
            <dl className={s.uses}>
              {USES.map((use) => (
                <div key={use.name} className={s.use}>
                  <dt>{use.name}</dt>
                  <dd>
                    <ul className={s.choices} aria-label={`${use.name}: the choices`}>
                      {use.choices.map((choice) => (
                        <li key={choice}>{choice}</li>
                      ))}
                    </ul>
                    <p>{use.text}</p>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* 3. Hand-over: reports list, the analysis screens read. */}
      <Later>
        <section className="section" data-tone="mist" aria-labelledby="ai-title">
          <div className={`wrap ${s.handover}`}>
            <div className={s.handoverCopy}>
              <h2 id="ai-title">Reports list what happened. The analysis screens read it for you.</h2>
              <p className="lead">
                Five analysis screens work on the same data. They are built on statistics and rules. They suggest, and
                nothing acts on its own.
              </p>
              <Button href={AI_PAGE.href} icon="arrow-right">
                {AI_PAGE.name}
              </Button>
            </div>
            <ol className={s.screens} aria-label="The five analysis screens">
              {AI_SCREENS.map((screen) => (
                <li key={screen}>{screen}</li>
              ))}
            </ol>
          </div>
        </section>
      </Later>

      <Later>
        <DemoCall source="about reports" />
      </Later>
    </>
  );
}
