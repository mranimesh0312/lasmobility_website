import Link from "@/components/ui/NavLink";
import Faq, { FaqJsonLd, type FaqItem } from "@/components/ui/Faq";
import Icon from "@/components/ui/Icon";
import { featureBySlug } from "@/data/site";
import s from "./Questions.module.css";

const QUESTIONS: FaqItem[] = [
  {
    q: "Does the AI act on its own?",
    a: "No. Every finding is a line on a screen for your staff. Nothing is sent to a vehicle or a driver, and no setting is changed, until a person does it.",
  },
  {
    q: "Can it immobilize a vehicle?",
    a: "No. Immobilizing is a command an authorised person sends by hand, and the product refuses it while the vehicle is moving. No analysis screen and no assistant answer can send it.",
  },
  {
    q: "What does it need to work?",
    a: "Trackers that report, and some history to compare with. A vehicle gets its own fuel model once it has 8 days of measured fuel from a fuel probe. A place counts as usual after the vehicle has stopped there 3 times. A service date needs a schedule with a kilometre interval and at least 7 days of driving.",
  },
  {
    q: "How accurate is it?",
    a: "We do not publish an accuracy figure, because it depends on your data. Each finding compares a vehicle with its own history and prints the numbers it used, so a person can check it against the trip, the fuel record or the driver before acting. Where history is thin the models hold back: a driver with under 50 km in the period is not graded.",
  },
  {
    q: "Does it learn from other companies' fleets?",
    a: "No. The models are fitted to your own vehicles. A vehicle with little history is compared with the rest of your fleet until it has enough of its own.",
  },
  {
    q: "Do the screens need extra hardware?",
    a: "No. They read what the tracker already reports. Findings about measured fuel need a fuel probe on the vehicle.",
  },
];

/** Where the readings on this page come from: three features and the reports. */
const SOURCES = [
  ...["fuel-monitoring", "driver-safety", "smart-alerts"]
    .map((slug) => featureBySlug(slug))
    .filter((f): f is NonNullable<typeof f> => Boolean(f))
    .map((f) => ({ href: f.href, name: f.name, line: f.line })),
  { href: "/about/fleet-intelligence", name: "Reports", line: "46 standard reports, and a builder for your own" },
];

export default function Questions() {
  return (
    <section className="section" data-tone="night" aria-labelledby="ai-questions-title">
      <div className={`wrap ${s.grid}`}>
        <div className={s.side}>
          <h2 id="ai-questions-title">Questions about the AI</h2>

          <nav className={s.sources} aria-labelledby="ai-sources-title">
            <h3 id="ai-sources-title">Where the readings come from</h3>
            <ul>
              {SOURCES.map((src) => (
                <li key={src.href}>
                  <Link href={src.href} className={s.source}>
                    <span className={s.sourceName}>{src.name}</span>{" "}
                    <Icon name="arrow-right" size={20} className={s.arrow} />
                    <span className={s.sourceLine}>{src.line}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <Faq items={QUESTIONS} name="questions-ai" />
      </div>
      <FaqJsonLd items={QUESTIONS} />
    </section>
  );
}
