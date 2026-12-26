import { R } from "./data";
import { Kv } from "./Shot";
import c from "./screens.module.css";

/** One line of the booking's itemised ledger. */
export interface Charge {
  desc: string;
  stage: "Quote" | "Return";
  qty: string;
  amount: string;
  tax: string;
  total: string;
}

/* The product writes these descriptions itself, from the rate card and the
   readings (backend/internal/rental/domain/pricing.go). */
export const QUOTE_LINES: Charge[] = [
  { desc: "Daily rental (4 days)", stage: "Quote", qty: "4", amount: R.daily, tax: "\u20B91,296.00", total: "\u20B98,496.00" },
  {
    desc: "Additional driver \u00D7 1 for 4 days",
    stage: "Quote",
    qty: "4",
    amount: R.extra,
    tax: "\u20B9108.00",
    total: "\u20B9708.00",
  },
];

export const RETURN_LINES: Charge[] = [
  {
    desc: "Excess mileage (78 km over 1000 km allowance)",
    stage: "Return",
    qty: "78",
    amount: "\u20B9780.00",
    tax: "\u20B9140.40",
    total: R.excess,
  },
  {
    desc: "Fuel refill (15% below checkout level)",
    stage: "Return",
    qty: "15",
    amount: "\u20B9750.00",
    tax: "\u20B9135.00",
    total: R.fuel,
  },
  { desc: "Damage: Rear bumper scuff", stage: "Return", qty: "1", amount: "\u20B91,500.00", tax: "\u20B9270.00", total: R.damage },
];

/** Charges: the booking page's ledger of what the customer owes, line by line. */
export function ChargesCard({ lines, sub }: { lines: Charge[]; sub?: boolean }) {
  return (
    <div className={c.card}>
      <p className={c.h}>Charges</p>
      {sub ? <p className={c.sub}>Itemised ledger. Corrections appear as negative lines, never deletions.</p> : null}
      <table className={c.table}>
        <thead>
          <tr>
            <th>Description</th>
            <th>Stage</th>
            <th className={c.n}>Qty</th>
            <th className={c.n}>Amount</th>
            <th className={c.n}>Tax</th>
            <th className={c.n}>Total</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((l) => (
            <tr key={l.desc}>
              <td>{l.desc}</td>
              <td data-l="Stage">{l.stage}</td>
              <td className={c.n} data-l="Qty">
                {l.qty}
              </td>
              <td className={c.n} data-l="Amount">
                {l.amount}
              </td>
              <td className={c.n} data-l="Tax">
                {l.tax}
              </td>
              <td className={c.n} data-l="Total">
                {l.total}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Customer: who the booking is for, and who drives. */
export function CustomerCard() {
  return (
    <div className={c.card}>
      <p className={c.cardHead}>
        <b>Customer</b>
        <span className={c.btn}>Profile</span>
      </p>
      <Kv
        rows={[
          ["Name", R.customer],
          ["Number", R.customerNo],
          ["Driver", R.driver],
          ["Licence", R.licence],
        ]}
      />
    </div>
  );
}

/** Vehicle: the registration, and the tracker's latest reading under it. */
export function VehicleCard({ reading, mark }: { reading: string[]; mark?: boolean }) {
  return (
    <div className={`${c.card} ${mark ? c.mark : ""}`}>
      <p className={c.h}>Vehicle</p>
      <Kv
        rows={[
          ["Registration", R.plate],
          ["Model", R.model],
        ]}
      />
      <p className={c.tele}>
        <b>{reading[0]}</b>
        {reading.slice(1).map((r) => (
          <span key={r}>&middot; {r}</span>
        ))}
      </p>
    </div>
  );
}

/** The four money tiles of a booking that has not been returned yet. */
export const KPIS_OPEN = [
  { label: "Total charges", value: R.total, sub: "2 line items" },
  { label: "Paid", value: R.advance },
  { label: "Balance due", value: R.balanceOnRent, tone: "due" as const },
  { label: "Deposit held", value: R.deposit, sub: `Required ${R.deposit}` },
];
