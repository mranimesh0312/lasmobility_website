import DataTable, { type Column } from "@/components/ui/DataTable";
import Screen from "./Screen";
import s from "./ExpenseLedger.module.css";

interface Expense {
  date: string;
  /** Expense types as the product names them. */
  type: "Fueling" | "Toll Tax" | "Service" | "Repair";
  vendor: string;
  amount: number;
}

const EXPENSES: Expense[] = [
  { date: "2 Dec", type: "Fueling", vendor: "Fuel station, ring road", amount: 3150 },
  { date: "4 Dec", type: "Toll Tax", vendor: "Expressway toll plaza", amount: 185 },
  { date: "9 Dec", type: "Service", vendor: "Authorised workshop", amount: 4600 },
  { date: "18 Dec", type: "Repair", vendor: "Brake and clutch shop", amount: 1750 },
];

const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

const COLUMNS: Column<Expense>[] = [
  { key: "date", label: "Date", render: (e) => e.date },
  { key: "type", label: "Type", render: (e) => e.type },
  { key: "vendor", label: "Vendor", render: (e) => e.vendor },
  { key: "amount", label: "Amount", numeric: true, render: (e) => rupees(e.amount) },
];

/** Field service: what one vehicle cost to run in a month, as typed in by staff. */
export default function ExpenseLedger() {
  const total = EXPENSES.reduce((sum, e) => sum + e.amount, 0);

  return (
    <Screen title="Expenses" context="HR 26 EM 7745">
      <DataTable
        caption="December, four entries"
        columns={COLUMNS}
        rows={EXPENSES}
        rowKey={(e) => `${e.date}-${e.type}`}
      />
      <p className={s.total}>
        <span>Total for the month</span>
        <span className="num">{rupees(total)}</span>
      </p>
    </Screen>
  );
}
