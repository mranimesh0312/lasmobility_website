import s from "./Included.module.css";

interface Part {
  name: string;
  line: string;
}

/* Each line states what the product does today, read in its source. */
const GROUPS: { when: string; parts: Part[] }[] = [
  {
    when: "Before the rental",
    parts: [
      { name: "Quotations", line: "Priced line by line from the rate card. A quotation does not hold a vehicle." },
      { name: "Bookings", line: "Reserving allocates the vehicle. A second reservation that overlaps is refused." },
      { name: "Calendar", line: "One row for each vehicle and one bar for each booking, by week, fortnight or month." },
    ],
  },
  {
    when: "During the rental",
    parts: [
      {
        name: "Inspections",
        line: "Numbered photos from set positions, damage marks and an acknowledgement, at check-out and again at return.",
      },
      {
        name: "Agreements",
        line: "Created at check-out and printed as a PDF, with the agreed charges and the vehicle\u2019s condition.",
      },
      { name: "Deposits", line: "Held on a ledger of their own, never counted as revenue, then applied or released after the return." },
    ],
  },
  {
    when: "After the rental",
    parts: [
      {
        name: "Invoices and receipts",
        line: "A final invoice at return and a numbered receipt for every payment, each with a code to verify it.",
      },
      { name: "Fines and tolls", line: "Matched to the rental that had the vehicle at the time printed on the notice." },
      { name: "Damage claims", line: "The estimate, the repairer, the actual cost and who pays: insurer, customer or company." },
    ],
  },
  {
    when: "Around every rental",
    parts: [
      {
        name: "Corporate accounts",
        line: "A credit limit, payment terms, authorised signatories and documents with expiry dates.",
      },
      { name: "Leasing", line: "Long-term leases and lease-to-own, billed on a schedule." },
      {
        name: "Approvals",
        line: "Rules that send a discount, a refund, a write-off or a request to immobilize a vehicle to an approver first.",
      },
      { name: "Branches", line: "Pickup locations with their address, phone number and opening hours." },
    ],
  },
];

/** What is included: the parts of the rental desk, as a ruled index. */
export default function Included() {
  return (
    <section className="section" data-tone="mist" aria-labelledby="included-title">
      <div className="wrap">
        <div className={s.intro}>
          <h2 id="included-title">What is included.</h2>
          <p className="lead">Every part listed here is in the product today.</p>
        </div>

        <div className={s.index}>
          {GROUPS.map((group) => (
            <div className={s.group} key={group.when}>
              <h3>{group.when}</h3>
              <dl>
                {group.parts.map((part) => (
                  <div className={s.part} key={part.name}>
                    <dt>{part.name}</dt>
                    <dd>{part.line}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
