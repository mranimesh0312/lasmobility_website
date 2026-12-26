import type { CSSProperties } from "react";
import DemoButton from "@/components/shell/DemoButton";
import DemoCall from "@/components/shell/DemoCall";
import Button from "@/components/ui/Button";
import Crumbs from "@/components/ui/Crumbs";
import Icon from "@/components/ui/Icon";
import Later from "@/components/ui/Later";
import Need from "@/components/ui/Need";
import PhotoSlot from "@/components/ui/PhotoSlot";
import { COMPANY } from "@/data/company";
import { ABOUT_TRAIL, countWord, PARTNERS, TECHNOLOGY, WHY } from "../data";
import { SHOW_NEEDS } from "../dev";
import PageLinks from "../PageLinks";
import { READ_ROWS, TRACKER_MAKES } from "./hardware";
import s from "./PartnersPage.module.css";

/**
 * Partners. The main visual is the compatibility table: the three makes of
 * tracker the platform reads, and what is read through each. On phones it is
 * one ruled list per make; on wide screens the same lists line up as the
 * columns of one table (see the stylesheet).
 *
 * Then what the platform gives the people who fit trackers, and the two
 * kinds of franchise it can run for a company that sells it on. No partner
 * is named: none has agreed to be. The terms the business offers are not
 * known either, so the page says what the platform does and asks for the
 * rest in markers.
 */

interface Row {
  name: string;
  text: string;
}

/** Read in the product's device and vehicle set-up screens and in the parser. */
const FITTING: Row[] = [
  {
    name: "Register it",
    text: "Each tracker is entered once: its IMEI, its SIM number, its make, model and protocol. A tracker that is switched off on the platform is refused when it connects.",
  },
  {
    name: "See it report",
    text: "Before a tracker is linked to a vehicle, the platform says whether it has sent any data yet. Once linked, the vehicle is on the live map with the time it last reported.",
  },
  {
    name: "Wire the immobilizer",
    text: "Where a relay is fitted, the tracker's record holds which output drives it and which signal immobilizes. The command is refused while the vehicle is moving with the ignition on.",
  },
  {
    name: "Calibrate the tank",
    text: "A fuel probe needs a calibration table for its tank: the probe's reading at known amounts of fuel. Refuels and drops are worked out from it.",
  },
];

/** What the platform gives each. The two kinds of franchise are the product's own (its franchise form). */
const WAYS: Row[] = [
  {
    name: "Installers",
    text: "You fit the tracker and its sensors. Roles are set module by module, so an installer's account can be kept to the device screens: register the tracker, see it report, set its immobilizer output.",
  },
  {
    name: "Resellers",
    text: "Your customers run in a franchise of your own, with its own database, its own users and its own roles. It carries the LAS Mobility name.",
  },
  {
    name: "White-label franchises",
    text: "The same franchise under your logo, your theme and your domain. Your customers see your name; the software underneath is the same.",
  },
];

export default function PartnersPage() {
  return (
    <>
      {/* 1. The heading and the table. */}
      <section className={s.top} data-tone="white" aria-labelledby="partners-title">
        <div className="wrap">
          <Crumbs trail={ABOUT_TRAIL} here={PARTNERS.name} />

          <div className={s.head}>
            <div className={s.headCopy}>
              <h1 id="partners-title">Trackers the platform reads.</h1>
              <div className={s.headSide}>
                <p className={`lead ${s.lead}`}>
                  The platform reads {countWord(TRACKER_MAKES.length)} makes of tracker today. The table shows what is read
                  through each one.
                </p>
                <Button href="#work" variant="secondary" icon="arrow-down">
                  How to work with us
                </Button>
              </div>
            </div>
            <PhotoSlot
              className={s.photo}
              width={1600}
              height={1067}
              brief="The hardware the platform reads, laid out on a workbench and seen from above: one tracker of each make in the table, a fuel level probe, a temperature probe, a driver key with its reader, and a relay, each clearly apart from the next. Even light, a plain surface. Avoid: stickers of makes the platform does not read, retail packaging, pictures from a manufacturer's catalogue."
            />
          </div>

          <h2 id="table-title" className={s.tableTitle}>
            What is read through each make
          </h2>
          {/* The rows: the protocol, then one for each thing that can be read. */}
          <div className={s.matrix} style={{ "--rows": READ_ROWS.length + 1 } as CSSProperties}>
            {/* Row names for the eye, where the makes stand side by side. Every cell also carries its own. */}
            <div className={s.rowNames} aria-hidden="true">
              <span>Make</span>
              <span>Protocol</span>
              {READ_ROWS.map((row) => (
                <span key={row.key}>{row.name}</span>
              ))}
            </div>

            {TRACKER_MAKES.map((make) => (
              <div key={make.id} className={s.make} role="group" aria-labelledby={`make-${make.id}`}>
                <div className={s.makeHead}>
                  <h3 id={`make-${make.id}`}>{make.name}</h3>
                </div>
                <dl className={s.reads}>
                  <div className={s.cell}>
                    <dt>Protocol</dt>
                    <dd>{make.protocol}</dd>
                  </div>
                  {READ_ROWS.map((row) => {
                    const reading = make.reads[row.key];
                    return (
                      <div key={row.key} className={s.cell} data-ok={reading.ok ? "yes" : "no"}>
                        <dt>{row.name}</dt>
                        <dd>
                          <span className={s.mark}>
                            <Icon name={reading.ok ? "check" : "minus"} size={20} />
                            {reading.ok ? "Yes" : "No"}
                          </span>
                          {reading.note ? <span className={s.note}>{reading.note}</span> : null}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </div>
            ))}
          </div>

          <p className={s.tableNote}>
            This is what the platform&apos;s parser reads today. A make is named here because the platform reads its
            trackers, and for no other reason. Two trackers of one make can differ by model, so tell us the model before
            you buy or fit one.
          </p>
          {SHOW_NEEDS ? (
            <ul className={s.needs} data-dev-only="">
              <li>
                <Need>
                  the tracker models the business has fitted and tested, by make. The parser has handling of its own for
                  the Teltonika FMC920 and FMB003
                </Need>
              </li>
              <li>
                <Need>
                  the business to confirm whether a Galileosky tracker can be immobilized from the platform. The parser
                  builds the command for Teltonika and Concox only, so the table says No
                </Need>
              </li>
            </ul>
          ) : null}
        </div>
      </section>

      {/* 2. For whoever fits the tracker: the steps in the order they are done. */}
      <Later>
        <section className="section" data-tone="mist" aria-labelledby="fitting-title">
          <div className="wrap">
            <div className={s.fitHead}>
              <h2 id="fitting-title">Before the vehicle goes back out.</h2>
              <p className="lead">What the platform asks of whoever fits the tracker, in the order it is done.</p>
            </div>
            <ol className={s.steps}>
              {FITTING.map((row) => (
                <li key={row.name} className={s.step}>
                  <h3>{row.name}</h3>
                  <p>{row.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </Later>

      {/* 3. Working with us. The heading link in the first screen jumps here. */}
      <Later>
        <section id="work" className="section" data-tone="night" aria-labelledby="work-title">
          <div className={`wrap ${s.work}`}>
            <div className={s.workCopy}>
              <h2 id="work-title">How to work with us.</h2>
              <p className="lead">What the platform gives each kind of partner. Tell us which one you are.</p>
            </div>
            <div className={s.workRows}>
              <dl className={s.rows}>
                {WAYS.map((row) => (
                  <div key={row.name} className={s.row}>
                    <dt>{row.name}</dt>
                    <dd>{row.text}</dd>
                  </div>
                ))}
              </dl>
              {SHOW_NEEDS ? (
                <ul className={s.needs} data-dev-only="">
                  <li>
                    <Need>
                      the terms on which the business works with installers, resellers and white-label franchises today:
                      who can apply, in which regions, and what each is offered. Until then this page says only what the
                      platform does
                    </Need>
                  </li>
                  <li>
                    <Need>
                      partners who have agreed in writing to be named: installers, resellers or hardware suppliers, and
                      the region each covers. No partner is named on this page until then
                    </Need>
                  </li>
                </ul>
              ) : null}
            </div>
            {/* After the rows on a phone; under the heading on a wide screen. */}
            <div className={s.reach}>
              <DemoButton source="partners">Book a demo</DemoButton>
              <p>
                Or write to <a href={COMPANY.emailHref}>{COMPANY.email}</a>.
              </p>
            </div>
          </div>
        </section>
      </Later>

      {/* 4. How the data travels, and the list for a demo. */}
      <Later>
        <section className="section-tight" data-tone="white" aria-labelledby="next-title">
          <div className={`wrap ${s.next}`}>
            <h2 id="next-title" className={s.nextTitle}>
              Keep reading.
            </h2>
            <PageLinks links={[TECHNOLOGY, WHY]} labelledBy="next-title" />
          </div>
        </section>
      </Later>

      <Later>
        <DemoCall source="about partners" />
      </Later>
    </>
  );
}
