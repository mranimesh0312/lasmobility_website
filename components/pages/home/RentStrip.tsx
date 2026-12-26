import Button from "@/components/ui/Button";
import s from "./RentStrip.module.css";

/**
 * One example rental. Every step is a record Rent360 keeps (V2-PLAN.md,
 * section 5), in the order the product keeps them: the check-out inspection
 * comes before the handover, and the agreement is issued at the handover.
 * The times match the rental followed on /rent360.
 */
const LEDGER = [
  { when: "Mon 09:10", step: "Quotation", kept: "Vehicle, dates and price, saved as a quotation." },
  { when: "Mon 11:40", step: "Reservation", kept: "Dates held on the calendar. Deposit recorded." },
  { when: "Tue 08:00", step: "Inspection", kept: "Photos and damage marks, acknowledged by signature or one-time code." },
  { when: "Tue 08:15", step: "Handover", kept: "Fuel level and odometer noted. Agreement issued as a PDF." },
  { when: "Fri 18:05", step: "Return", kept: "Second inspection. New damage marked on the diagram." },
  { when: "Fri 18:20", step: "Invoice", kept: "Invoice and receipt PDFs. Payment recorded by staff." },
];

export default function RentStrip() {
  return (
    <section className={`section ${s.rent}`} data-tone="white" aria-labelledby="rent-title">
      <div className={`wrap ${s.grid}`}>
        <div className={s.copy}>
          <p className="label">Rent360</p>
          <h2 id="rent-title">A rental, from enquiry to invoice.</h2>
          <p className="lead">Rent360 is the rental desk inside LAS Mobility. The booking, the agreement, the handover photos and the invoice sit beside the vehicle&rsquo;s live position.</p>
          <Button href="/rent360" variant="secondary" icon="arrow-right">
            See Rent360
          </Button>
        </div>

        <div className={s.ledger}>
          <p className={s.ledgerHead}>
            <span>One rental, as the system keeps it</span>
            <span className="tag">Example</span>
          </p>
          <ol>
            {LEDGER.map((row) => (
              <li key={row.step}>
                <span className={`${s.when} num`}>{row.when}</span>
                <span className={s.step}>{row.step}</span>
                <span className={s.kept}>{row.kept}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
