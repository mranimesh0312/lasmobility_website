import Link from "@/components/ui/NavLink";
import DemoCall from "@/components/shell/DemoCall";
import Crumbs from "@/components/ui/Crumbs";
import Icon from "@/components/ui/Icon";
import Later from "@/components/ui/Later";
import Need from "@/components/ui/Need";
import PhotoSlot from "@/components/ui/PhotoSlot";
import { featureBySlug } from "@/data/site";
import { ABOUT, ABOUT_TRAIL, AI_PAGE, MISSION, PLANNED_PAGE, TECHNOLOGY, WHY } from "../data";
import PageLinks from "../PageLinks";
import s from "./MissionPage.module.css";

/**
 * Mission. The statement is the page: three short sentences set as large as
 * the screen allows, then the same three lines again, each with what the
 * product does about it today and where to check it. A fourth line is about
 * this website.
 *
 * The wording of the statement is a draft made from what the product does;
 * the business is asked to confirm or replace it (see the marker). Every
 * annotation is a behaviour listed in V2-PLAN.md section 5.
 */

const STATEMENT = ["Every vehicle visible.", "Every action recorded.", "A person in charge of every decision."];

interface Line {
  id: string;
  /** A line of the statement, or the one about this website. */
  line: string;
  /** What the product does about it today. Each one can be shown in a demo. */
  today: string[];
  check: { href: string; label: string };
}

const live = featureBySlug("live-tracking");

const LINES: Line[] = [
  {
    id: "visible",
    line: STATEMENT[0],
    today: [
      "Each tracked vehicle is on one map with its speed, its ignition state and the time it last reported.",
      "A vehicle that stops reporting is marked offline and keeps the time of its last update. A tracker going offline or losing GPS is an alert type.",
      "Trips are detected automatically and can be replayed afterwards.",
    ],
    check: { href: live?.href ?? "/features", label: live?.name ?? "Features" },
  },
  {
    id: "recorded",
    line: STATEMENT[1],
    today: [
      "Each person signs in with their own account, and their role sets what they can do in each module.",
      "The changes they make are written to an audit log: what was changed, by whom and when.",
      "Each immobilize command is kept with who asked for it, when, and what the tracker answered.",
    ],
    check: { href: `${TECHNOLOGY.href}#access`, label: "Accounts and access" },
  },
  {
    id: "decided",
    line: STATEMENT[2],
    today: [
      "Immobilizing a vehicle is a person's decision. The command needs its own permission, and the platform refuses it while the vehicle is moving with the ignition on.",
      "The analysis screens and the chat assistant suggest. Nothing acts on its own: the assistant can draft a support ticket, and a person has to confirm it.",
    ],
    check: { href: AI_PAGE.href, label: AI_PAGE.name },
  },
  {
    id: "said",
    line: "And this website says only what the product does.",
    today: [
      "Every claim on this site was checked against the product itself. It names no customer, award or figure that we cannot back.",
      "Where the product does not do something, the page says so. Route planning does not choose the order of your stops. Dash cam video is planned, not built.",
    ],
    check: { href: PLANNED_PAGE.href, label: PLANNED_PAGE.name },
  },
];

export default function MissionPage() {
  return (
    <>
      {/* 1. The statement. Once the photograph exists it stands beside it on wide screens. */}
      <section className={s.top} data-tone="night" aria-labelledby="mission-title">
        <div className="wrap">
          <Crumbs trail={ABOUT_TRAIL} here={MISSION.name} />
          <div className={s.hero}>
            <div className={s.heroCopy}>
              <h1 id="mission-title" className={s.statement}>
                {STATEMENT.map((sentence) => (
                  <span key={sentence}>{sentence} </span>
                ))}
              </h1>
              <p className={`lead ${s.lead}`}>
                That is what we build LAS Mobility for. Under each line is what the product does about it today, and where
                you can check it.
              </p>
              <p className={s.devNote}>
                <Need>the business to confirm this wording of the mission, or to replace it with its own</Need>
              </p>
            </div>
            <PhotoSlot
              className={s.photo}
              width={1600}
              height={2000}
              brief="One person from the team at work on the product: at their desk with the live map on the screen, seen from the side, face in view if they agree. Daylight, the office visible behind them. The screen shows demo data only. Avoid: customer data on screen, pointing at the monitor, headset-and-smile call centre poses."
            />
          </div>
        </div>
      </section>

      {/* 2. The same lines, each with what the product does about it. */}
      <Later>
        <section className="section" data-tone="white" aria-labelledby="today-title">
          <div className="wrap">
            <h2 id="today-title" className={s.todayTitle}>
              In the product today
            </h2>
            <ol className={s.lines}>
              {LINES.map((row) => (
                <li key={row.id} className={s.line}>
                  <h3 className={s.lineTitle}>{row.line}</h3>
                  <ul className={s.notes}>
                    {row.today.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                  <p className={s.check}>
                    <span className={s.checkKey}>Check it: </span>
                    <Link href={row.check.href}>
                      {row.check.label}
                      <Icon name="arrow-right" size={18} />
                    </Link>
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </Later>

      {/* 3. On to the list for a demo, or back to the company. */}
      <Later>
        <section className="section-tight" data-tone="mist" aria-labelledby="next-title">
          <div className={`wrap ${s.next}`}>
            <h2 id="next-title" className={s.nextTitle}>
              Keep reading.
            </h2>
            <PageLinks links={[WHY, ABOUT]} labelledBy="next-title" />
          </div>
        </section>
      </Later>

      <Later>
        <DemoCall source="about mission" />
      </Later>
    </>
  );
}
