import Link from "@/components/ui/NavLink";
import Logo from "@/components/brand/Logo";
import DemoButton from "@/components/shell/DemoButton";
import DemoCall from "@/components/shell/DemoCall";
import Crumbs from "@/components/ui/Crumbs";
import Icon from "@/components/ui/Icon";
import Later from "@/components/ui/Later";
import Need from "@/components/ui/Need";
import PhotoSlot from "@/components/ui/PhotoSlot";
import { COMPANY } from "@/data/company";
import { PROBLEMS, SITE, featureBySlug } from "@/data/site";
import { ABOUT_TRAIL, AI_PAGE, countWord, PARTNERS, PLANNED_PAGE, RENT360_PAGE, TECHNOLOGY, WHY } from "../data";
import PageLinks from "../PageLinks";
import { PrintButton, TickCount } from "./SheetControls";
import s from "./WhyPage.module.css";

/**
 * Why LAS Mobility. The page is one sheet: seven things that are different,
 * each with what to ask for on a demo call and a box to tick once it has been
 * shown. Printed, the sheet is all that prints (see the print rules in the
 * stylesheet). Below it, the other half of an honest list: what the product
 * does not do today, each line linked to the page that answers it in full.
 *
 * Nothing is compared with another product. Every line is a behaviour listed
 * in V2-PLAN.md section 5; the things to ask for were read in the product
 * source (the Immobilization log report, the franchise form, the language
 * menu, the assistant's draft ticket).
 */

interface Item {
  id: string;
  /** What is different, as a claim someone can check. It labels the tick box. */
  claim: string;
  /** What the product does. */
  fact: string;
  /** What to ask for on the call. */
  ask: string;
  /** Where the site says more. */
  read: { href: string; label: string };
}

const NOT_TODAY_ID = "not-today";

const fuel = featureBySlug("fuel-monitoring");
const theft = PROBLEMS.find((p) => p.id === "theft");

const ITEMS: Item[] = [
  {
    id: "immobilizer",
    claim: "The immobilizer refuses a moving vehicle.",
    fact: "Stopping a vehicle from the screen needs a permission of its own. The platform refuses the command while the vehicle is moving with the ignition on, and keeps every command with who asked for it and how it ended.",
    ask: "An immobilize command being refused for a moving vehicle, and the Immobilization log report that lists every command.",
    read: { href: theft?.href ?? "/solutions", label: theft?.name ?? "Solutions" },
  },
  {
    id: "fuel",
    claim: "Fuel theft is read from the tank.",
    fact: "With a level probe in the tank and its calibration table entered, a sudden fall while the vehicle stands raises a fuel theft alert: the litres that left, the level before and after, the time and the place.",
    ask: "A fuel theft alert, and the report that lists every refuel and every drop.",
    read: { href: fuel?.href ?? "/features", label: fuel?.name ?? "Features" },
  },
  {
    id: "rental",
    claim: "Rental and tracking are one platform.",
    fact: "Rent360 runs quotations, bookings, inspections and invoices on the platform that tracks the fleet. A booking carries the vehicle's live reading from its tracker: ignition, speed, odometer and fuel.",
    ask: "A booking with the live reading on it, and Track live opening that vehicle on the map.",
    read: { href: RENT360_PAGE.href, label: RENT360_PAGE.name },
  },
  {
    id: "ai",
    claim: "The AI suggests. A person decides.",
    fact: "Five analysis screens and a chat assistant work from your fleet's own data. Nothing acts on its own: the assistant can draft a support ticket, and a person creates it or cancels it.",
    ask: "The assistant drafting a support ticket, and the two choices it leaves to you.",
    read: { href: AI_PAGE.href, label: AI_PAGE.name },
  },
  {
    id: "white-label",
    claim: "Your name on it, and a database of your own.",
    fact: "A franchise can run the platform under its own logo, theme and domain. Each franchise's data is kept in a database of its own, apart from every other.",
    ask: "The form where a franchise's logo, theme and domain are set.",
    read: { href: `${TECHNOLOGY.href}#white-label`, label: "Under your own name" },
  },
  {
    id: "languages",
    claim: "12 languages, and Arabic set right to left.",
    fact: "Each person picks their own language from 12, among them Hindi, Tamil, Kannada, Telugu and Arabic. In Arabic the screens run right to left.",
    ask: "The app switched to Arabic, and back again.",
    read: { href: `${TECHNOLOGY.href}#languages`, label: "In 12 languages" },
  },
  {
    id: "said",
    claim: "This website says only what the product does.",
    fact: "Every claim on it was checked against the product. It names no customer, award or figure that we cannot back, and where the product does not do something, the page says so.",
    ask: "Any sentence on this site that you doubt.",
    read: { href: `#${NOT_TODAY_ID}`, label: "What it does not do today" },
  },
];

const COUNT_WORD = countWord(ITEMS.length, true);

interface NotToday {
  id: string;
  /** Finishes the sentence "The product does not ...". */
  text: string;
  /** The page that gives the answer in full, and where on it. */
  href: string;
  label: string;
}

const answers = (slug: string): { href: string; label: string } => {
  const f = featureBySlug(slug);
  return { href: `${f?.href ?? "/features"}#questions-title`, label: f?.name ?? "Features" };
};

/** Each line repeats a "No" that the linked page gives in full. None is new here. */
const NOT_TODAY: NotToday[] = [
  { id: "routes", text: "Work out the best order for your stops, or predict arrival times.", ...answers("route-optimization") },
  { id: "video", text: "Record video. Dash cam is planned, and there is no date yet.", ...answers("dash-cam-dvr") },
  {
    id: "messages",
    text: "Send alerts by SMS, WhatsApp or push. Alerts arrive in the app, and an automation playbook can send an email or call a webhook.",
    ...answers("smart-alerts"),
  },
  { id: "fuel-cards", text: "Check refuels against fuel cards or pump bills.", ...answers("fuel-monitoring") },
  { id: "fridge", text: "Control the fridge unit, or sense the doors.", ...answers("temperature-monitoring") },
  {
    id: "payments",
    text: "Take online payments, or give rental customers a booking website.",
    href: `${RENT360_PAGE.href}#rent360-questions-title`,
    label: RENT360_PAGE.name,
  },
  { id: "api", text: "Offer a public API.", href: `${TECHNOLOGY.href}#questions-title`, label: TECHNOLOGY.name },
];

const LIST_ID = "demo-list";

export default function WhyPage() {
  return (
    <>
      {/* 1. The heading, and the sheet. Printed, only the sheet is left. */}
      <section className={s.top} data-tone="mist" aria-labelledby="why-title">
        <div className="wrap">
          <div className="no-print">
            <Crumbs trail={ABOUT_TRAIL} here={WHY.name} />
          </div>

          <div className={`${s.head} no-print`}>
            <div className={s.headCopy}>
              <h1 id="why-title" className={s.title}>
                Bring this list to the demo.
              </h1>
              <div className={s.headSide}>
                <p className={`lead ${s.lead}`}>
                  {COUNT_WORD} things that are different about LAS Mobility. Each one can be shown in the product, so
                  ask to see it.
                </p>
                <div className={s.actions}>
                  <DemoButton source="about why">Book a demo</DemoButton>
                  <PrintButton />
                </div>
                <p className={s.devNote}>
                  <Need>
                    the business to confirm that each of the {COUNT_WORD.toLowerCase()} can be shown on a demo call
                    today, or to say which to take off the list
                  </Need>
                </p>
              </div>
            </div>
            <PhotoSlot
              className={s.photo}
              width={1600}
              height={1067}
              brief="A demo call in progress: one person from the team at their desk, sharing the product's live map from their screen, seen over the shoulder so that the screen and their profile are both in frame. Daylight. The screen shows demo data only. Avoid: customer data on screen, a slide deck on the screen, a staged audience, headset-and-smile call centre poses."
            />
          </div>

          <div className={s.sheet} data-tone="white">
            <div className={s.sheetHead}>
              <div className={s.sheetCopy}>
                <h2 id="sheet-title" className={s.sheetTitle}>
                  {COUNT_WORD} things to see in the product.
                </h2>
                <p className={s.sheetHow}>Tick each one once you have seen it on the call.</p>
              </div>
              <Logo on="light" reuse className={s.sheetLogo} />
              {/* Lines to write on. They exist on paper only. */}
              <dl className={s.fields} aria-hidden="true">
                <div>
                  <dt>Date</dt>
                  <dd />
                </div>
                <div>
                  <dt>Shown by</dt>
                  <dd />
                </div>
              </dl>
            </div>

            {/* Column names for the eye, where the rows are set in columns. Each row says the same in words. */}
            <p className={s.columns} aria-hidden="true">
              <span>Seen</span>
              <span>What is different</span>
              <span>Ask us to show you</span>
            </p>

            <ul id={LIST_ID} className={s.items} aria-labelledby="sheet-title">
              {ITEMS.map((item) => (
                <li key={item.id} className={s.item}>
                  <span className={s.tick}>
                    <input type="checkbox" id={`seen-${item.id}`} className={s.box} autoComplete="off" />
                    <span className={s.boxArt} aria-hidden="true" />
                  </span>
                  <div className={s.claim}>
                    <h3>
                      <label htmlFor={`seen-${item.id}`}>{item.claim}</label>
                    </h3>
                    <p>{item.fact}</p>
                  </div>
                  <div className={s.ask}>
                    <p>
                      <span className={s.askKey}>Ask us to show you: </span>
                      {item.ask}
                    </p>
                    <Link href={item.read.href} className={s.read}>
                      {item.read.label}
                      <Icon name="arrow-right" size={18} />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>

            <div className={s.sheetFoot}>
              <TickCount listId={LIST_ID} total={ITEMS.length} className={`${s.count} no-print`} />
              <p className={`${s.kept} no-print`}>Ticks are kept only while this page is open. Print the sheet to keep them.</p>
              {/* On paper: where the list came from, and how to book the call. */}
              <p className={s.address}>
                {SITE.url.replace(/^https?:\/\//, "")}
                {WHY.href}
              </p>
              <p className={s.address}>
                Book a demo: {COMPANY.phone} or {COMPANY.email}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. The other half of the list. The last line of the sheet links here. */}
      <Later>
        <section id={NOT_TODAY_ID} className="section no-print" data-tone="ink" aria-labelledby="not-title">
          <div className={`wrap ${s.split}`}>
            <div className={s.splitCopy}>
              <h2 id="not-title">What it does not do today.</h2>
              <p className="lead">
                The other half of an honest list. Each line is answered in full on the page it belongs to.
              </p>
            </div>
            <div>
              <p id="not-label" className={s.notLabel}>
                The product does not
              </p>
              <ul className={s.nots} aria-labelledby="not-label">
                {NOT_TODAY.map((row) => (
                  <li key={row.id} className={s.not}>
                    <p>{row.text}</p>
                    <Link href={row.href} className={s.read}>
                      <span className="visually-hidden">Answered on </span>
                      {row.label}
                      <Icon name="arrow-right" size={18} />
                    </Link>
                  </li>
                ))}
              </ul>
              <p className={s.planned}>
                What is planned, and not in the product today, has a page of its own.{" "}
                <Link href={PLANNED_PAGE.href} className={s.read}>
                  {PLANNED_PAGE.name}
                  <Icon name="arrow-right" size={18} />
                </Link>
              </p>
            </div>
          </div>
        </section>
      </Later>

      {/* 3. How it is built, and the hardware it reads. */}
      <Later>
        <section className="section-tight no-print" data-tone="mist" aria-labelledby="next-title">
          <div className={`wrap ${s.next}`}>
            <h2 id="next-title" className={s.nextTitle}>
              Keep reading.
            </h2>
            <PageLinks links={[TECHNOLOGY, PARTNERS]} labelledBy="next-title" />
          </div>
        </section>
      </Later>

      {/* The demo call is a shared section: the wrapper keeps it off the printed sheet. */}
      <div className="no-print">
        <Later>
          <DemoCall
            source="about why"
            title="Book the demo. Bring the list."
            text="Tell us how many vehicles you run. On the call, ask to see each line, on the parts that matter to you."
          />
        </Later>
      </div>
    </>
  );
}
