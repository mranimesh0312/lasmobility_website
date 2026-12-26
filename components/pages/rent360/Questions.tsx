import Button from "@/components/ui/Button";
import Faq, { FaqJsonLd, type FaqItem } from "@/components/ui/Faq";
import s from "./Questions.module.css";

/** Answers checked against the product source and V2-PLAN.md, section 5. */
const ITEMS: FaqItem[] = [
  {
    q: "Can customers pay online?",
    a: "No. Payments are recorded by your staff, as cash, card, UPI, bank transfer or cheque, and each one gets a numbered receipt. There is no online payment today.",
  },
  {
    q: "Is there a booking website for my customers?",
    a: "No. Bookings are made by your staff in Rent360. There is no public booking page and no customer app today.",
  },
  {
    q: "Does a quotation hold the vehicle?",
    a: "No. A quotation is a price. The vehicle is held only when the booking is reserved, and a second reservation that overlaps is refused.",
  },
  {
    q: "How does the customer sign?",
    a: "At check-out and again at return they acknowledge the photos and the recorded condition: with a signature drawn on the screen, with a one-time code, or in person. The rental agreement itself is a PDF with a signature line.",
  },
  {
    q: "Which taxes does it apply?",
    a: "One tax, with the name and rate you set, applied to every line. There are no country-specific tax rules built in.",
  },
  {
    q: "What happens when a vehicle comes back late?",
    a: "Once the grace period you set has passed, a late-return fee is added. Staff can waive it with a reason, which is recorded. Extra distance and missing fuel are charged from the readings taken at check-out and at return.",
  },
];

export default function Questions() {
  return (
    <section className="section" data-tone="white" aria-labelledby="rent360-questions-title">
      <div className={`wrap ${s.grid}`}>
        <div className={s.copy}>
          <h2 id="rent360-questions-title">Questions about Rent360.</h2>
          <p className="lead">Including the two things it does not do.</p>
          <Button href="/contact" variant="secondary" icon="arrow-right">
            Ask us something else
          </Button>
        </div>
        <Faq items={ITEMS} name="rent360-questions" />
      </div>
      <FaqJsonLd items={ITEMS} />
    </section>
  );
}
