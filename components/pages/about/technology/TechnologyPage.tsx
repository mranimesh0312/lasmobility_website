import Link from "@/components/ui/NavLink";
import DemoCall from "@/components/shell/DemoCall";
import Crumbs from "@/components/ui/Crumbs";
import Faq, { FaqJsonLd, type FaqItem } from "@/components/ui/Faq";
import Icon from "@/components/ui/Icon";
import Later from "@/components/ui/Later";
import Need from "@/components/ui/Need";
import PhotoSlot from "@/components/ui/PhotoSlot";
import { ABOUT_TRAIL, FEATURES_HUB, LANGUAGES, PARTNERS, TECHNOLOGY } from "../data";
import { SHOW_NEEDS } from "../dev";
import PageLinks from "../PageLinks";
import DataPath from "./DataPath";
import s from "./TechnologyPage.module.css";

/**
 * Technology. The main visual is the data path (DataPath): what happens
 * between a tracker and the screen, and how a command gets back. Then the
 * same four places in a little more detail, accounts and access, running
 * under a franchise's own name, languages, and questions.
 *
 * Security certifications, encryption, hosting region and uptime are not
 * stated anywhere on this page: nothing in the repo backs a claim. Each is
 * asked for in a marker that visitors never see.
 */

interface Stage {
  name: string;
  text: string;
  link?: { href: string; label: string };
}

/** Read from the parser, the ingestor and the platform's own README. */
const STAGES: Stage[] = [
  {
    name: "In the vehicle",
    text: "Fuel level probes, up to four Dallas temperature probes per vehicle, iButton and RFID driver keys, and OBD and CAN data are all read through the tracker. What a given tracker can carry depends on its make.",
    link: { href: PARTNERS.href, label: "Trackers we support" },
  },
  {
    name: "Parser",
    text: "Three protocols are decoded: Teltonika Codec 8 and 8E, Concox GT06 and Galileosky. The tracker opens the connection, and commands go back down that same connection.",
  },
  {
    name: "Queue and database",
    text: "The queue is Apache Kafka, with a topic for each franchise. The databases are PostgreSQL, one for each franchise. A message leaves the queue only after the database has confirmed it is stored.",
  },
  {
    name: "Your screen",
    text: "The web app's map updates as new positions arrive. There is one mobile app, for Android and iOS.",
    link: { href: FEATURES_HUB.href, label: "What the screens do" },
  },
];

const ACCESS: { name: string; text: string }[] = [
  {
    name: "Roles",
    text: "Each person has an account of their own and a role. The role sets what they can do in each module.",
  },
  {
    name: "Signing in",
    text: "Sign-in can ask for a second step: a code from an authenticator app, or a one-time code sent by email or WhatsApp.",
  },
  {
    name: "Audit log",
    text: "The changes people make are written to an audit log: the module, what was changed, who changed it and when.",
  },
  {
    name: "Immobilizer",
    text: "Immobilizing a vehicle needs a permission of its own, and every command is logged with who asked for it.",
  },
];

const BRAND: { name: string; text: string }[] = [
  { name: "Logo", text: "Yours, in place of ours." },
  { name: "Theme", text: "The colours of the app, set for the franchise." },
  { name: "Domain", text: "The app answers at an address of your own." },
  { name: "Database", text: "One for each franchise, kept apart from the others." },
];

/** Printed only while developing: what the business is asked to supply before anything is said. */
const NOT_STATED: { name: string; need: string }[] = [
  {
    name: "Security certifications",
    need: "any security certification the company holds (for example ISO 27001 or SOC 2), with the certificate and its date, or confirmation that there is none",
  },
  {
    name: "Encryption",
    need: "how data is encrypted in transit and at rest, in words the business can back with evidence",
  },
  {
    name: "Hosting",
    need: "the cloud provider, and the region or country where customer data is stored",
  },
  {
    name: "Uptime",
    need: "a measured uptime figure and the period it covers, or the service level written into customer contracts",
  },
];

/** Answers checked against the product (V2-PLAN.md section 5 and the product source). */
const QUESTIONS: FaqItem[] = [
  {
    q: "Which trackers does the parser read?",
    a: "Teltonika devices that use Codec 8 or 8E, Concox GT06 and Galileosky. What each one can carry differs: a Concox GT06 reports position, speed and ignition, and no fuel or temperature probes.",
    more: (
      <Link href={PARTNERS.href} className={s.more}>
        The table of what each tracker reads
        <Icon name="arrow-right" size={18} />
      </Link>
    ),
  },
  {
    q: "Is one franchise's data kept apart from another's?",
    a: "Yes. Each franchise has a database of its own. The parser finds a tracker's franchise by its IMEI, and its messages go to that franchise's queue and database only.",
  },
  {
    q: "What happens to an immobilize command if the tracker is offline?",
    a: "It waits for the tracker. If the tracker has not acknowledged the command within 10 minutes of the request, the command expires and is recorded as timed out.",
  },
  {
    q: "Can the platform stop a vehicle that is moving?",
    a: "No. The command is refused while the vehicle is moving with the ignition on. Ask again once it has stopped.",
  },
  {
    q: "Is there a public API?",
    a: "Not today. An automation rule can send an email or call a webhook when an alert is raised.",
  },
  {
    q: "Is there a mobile app?",
    a: "Yes, one app, for Android and iOS. Ask to see it in the demo.",
    more: (
      <p className={s.devNote}>
        <Need>whether the mobile app is in the app stores today, and how a customer's team gets it</Need>
      </p>
    ),
  },
];

export default function TechnologyPage() {
  return (
    <>
      {/* 1. The first screen: the heading and the data path. */}
      <section className={s.top} data-tone="night" aria-labelledby="technology-title">
        <div className="wrap">
          <Crumbs trail={ABOUT_TRAIL} here={TECHNOLOGY.name} />
          <div className={s.head}>
            <div className={s.headCopy}>
              <h1 id="technology-title">From the vehicle to your screen.</h1>
              <p className={`lead ${s.lead}`}>
                The path a tracker&apos;s message takes to reach the map in front of you, and the path an immobilize command
                takes back.
              </p>
            </div>
            <PhotoSlot
              className={s.photo}
              width={1600}
              height={1067}
              brief="A tracker in a technician's hand beside the open dashboard it is about to go behind: the device, its connector and its antenna leads in sharp focus, the cab out of focus behind. Avoid: stickers of tracker makes the platform does not read, number plates that can be read, library pictures of circuit boards."
            />
          </div>
          <DataPath />
        </div>
      </section>

      {/* 2. The same four places, with what was left out of the boxes. */}
      <Later>
        <section className="section" data-tone="white" aria-labelledby="stages-title">
          <div className={`wrap ${s.split}`}>
            <div className={s.splitCopy}>
              <h2 id="stages-title">Stage by stage.</h2>
              <p className="lead">What the boxes above leave out.</p>
            </div>
            <dl className={s.rows}>
              {STAGES.map((stage) => (
                <div key={stage.name} className={s.row}>
                  <dt>{stage.name}</dt>
                  <dd>
                    <p>{stage.text}</p>
                    {stage.link ? (
                      <Link href={stage.link.href} className={s.more}>
                        {stage.link.label}
                        <Icon name="arrow-right" size={18} />
                      </Link>
                    ) : null}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </Later>

      {/* 3. Accounts and access. Other pages link here by this id. */}
      <Later>
        <section id="access" className="section" data-tone="ink" aria-labelledby="access-title">
          <div className={`wrap ${s.split}`}>
            <div className={s.splitCopy}>
              <h2 id="access-title">Accounts and access.</h2>
              <p className="lead">Who can see and do what, and the record of what they did.</p>
            </div>
            <dl className={s.rows}>
              {ACCESS.map((item) => (
                <div key={item.name} className={s.row}>
                  <dt>{item.name}</dt>
                  <dd>
                    <p>{item.text}</p>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </Later>

      {/* 4. Under a franchise's own name, and in its own language. The "why" page links to both halves by id. */}
      <Later>
        <section id="white-label" className="section" data-tone="mist" aria-labelledby="brand-title">
          <div className={`wrap ${s.pair}`}>
            <div className={s.brand}>
              <h2 id="brand-title">Under your own name.</h2>
              <p className={s.pairLead}>
                A franchise can run the platform as its own product. Four things change with the franchise; the software
                underneath is the same.
              </p>
              <dl className={s.brandRows}>
                {BRAND.map((item) => (
                  <div key={item.name}>
                    <dt>{item.name}</dt>
                    <dd>{item.text}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div id="languages" className={s.languages}>
              <h2 id="languages-title">In 12 languages.</h2>
              <p className={s.pairLead}>Each person picks their own. Arabic is set right to left.</p>
              <ul className={s.languageList} aria-labelledby="languages-title">
                {LANGUAGES.map((language) => (
                  <li key={language}>{language}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </Later>

      {/* 5. What this page does not say. Printed only while developing. */}
      {SHOW_NEEDS ? (
        <Later>
          <section className="section-tight" data-tone="ink" aria-labelledby="unsaid-title" data-dev-only="">
            <div className={`wrap ${s.split}`}>
              <div className={s.splitCopy}>
                <h2 id="unsaid-title">Not stated on this page.</h2>
                <p>
                  The old page gave certifications, encryption standards and an uptime figure with nothing behind them. None
                  is printed here. This block is for the business and is never shown to visitors.
                </p>
              </div>
              <dl className={s.rows}>
                {NOT_STATED.map((item) => (
                  <div key={item.name} className={s.row}>
                    <dt>{item.name}</dt>
                    <dd>
                      <p>
                        <Need>{item.need}</Need>
                      </p>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        </Later>
      ) : null}

      {/* 6. Questions. */}
      <Later>
        <section className="section" data-tone="white" aria-labelledby="questions-title">
          <div className={`wrap ${s.split}`}>
            <div className={s.splitCopy}>
              <h2 id="questions-title">Questions an IT team asks.</h2>
              <p className="lead">Answered from what the product does today.</p>
            </div>
            <Faq items={QUESTIONS} name="technology-questions" />
          </div>
          <FaqJsonLd items={QUESTIONS} />
        </section>
      </Later>

      {/* 7. The hardware, and what the screens do. */}
      <Later>
        <section className="section-tight" data-tone="mist" aria-labelledby="next-title">
          <div className={`wrap ${s.next}`}>
            <h2 id="next-title" className={s.nextTitle}>
              Keep reading.
            </h2>
            <PageLinks links={[PARTNERS, FEATURES_HUB]} labelledBy="next-title" />
          </div>
        </section>
      </Later>

      <Later>
        <DemoCall source="about technology" />
      </Later>
    </>
  );
}
