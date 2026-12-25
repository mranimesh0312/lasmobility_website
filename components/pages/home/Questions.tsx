import Button from "@/components/ui/Button";
import Faq, { FaqJsonLd, type FaqItem } from "@/components/ui/Faq";
import s from "./Questions.module.css";

/** Answers checked against the product (V2-PLAN.md, section 5). */
const ITEMS: FaqItem[] = [
  {
    q: "Which GPS trackers does it work with?",
    a: "Teltonika devices that use Codec 8 or 8E, Concox GT06 and Galileosky. Fuel probes, temperature probes, driver keys and OBD or CAN data are read through the tracker.",
  },
  {
    q: "Can I stop a vehicle from my screen?",
    a: "Yes, if an immobilizer is fitted. The command is queued, sent, and recorded when the device confirms it. The platform refuses it while the vehicle is moving with the ignition on. It needs its own permission and every use is logged.",
  },
  {
    q: "How do alerts reach my team?",
    a: "Alerts appear in the app. Automation rules can also send an email or call a webhook. SMS and WhatsApp alerts are not available today.",
  },
  {
    q: "Does it handle rentals as well as tracking?",
    a: "Yes. Rent360 covers quotations, bookings, agreements, check-out and return inspections with photos, deposits, fines, invoices and receipts. Payments are recorded by your staff: there is no online payment or public booking page today.",
  },
  {
    q: "Can it carry our own name and logo?",
    a: "Yes. The platform can run under your logo, colours and domain, and each franchise has its own database.",
  },
  {
    q: "What does it cost?",
    a: "It depends on how many vehicles you run, which trackers and sensors they need, and whether you use Rent360. Tell us your fleet size and we will quote for it.",
  },
];

export default function Questions() {
  return (
    <section className={`section ${s.questions}`} data-tone="white" aria-labelledby="questions-title">
      <div className={`wrap ${s.grid}`}>
        <div className={s.copy}>
          <h2 id="questions-title">Questions, answered plainly.</h2>
          <p className="lead">Including what the product does not do yet.</p>
          <Button href="/contact" variant="secondary" icon="arrow-right">
            Ask us something else
          </Button>
        </div>
        <Faq items={ITEMS} name="home-questions" />
      </div>
      <FaqJsonLd items={ITEMS} />
    </section>
  );
}
