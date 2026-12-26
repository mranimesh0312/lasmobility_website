import Sheet from "./Sheet";
import s from "./Widgets.module.css";

interface Due {
  name: string;
  /** For a service: the interval it runs on. */
  basis?: string;
  /** How far away it is. */
  left: string;
  status: { kind?: "warn" | "crit" | "ok"; label: string };
}

/** Documents use the product's three states: valid, expiring soon, expired. */
const DOCUMENTS: Due[] = [
  { name: "Pollution certificate", left: "Expired 3 days ago", status: { kind: "crit", label: "Expired" } },
  { name: "Insurance", left: "Expires in 12 days", status: { kind: "warn", label: "Expiring soon" } },
  { name: "Fitness certificate", left: "Expires in 141 days", status: { kind: "ok", label: "Valid" } },
  { name: "National permit", left: "Expires in 302 days", status: { kind: "ok", label: "Valid" } },
];

/** A schedule runs on distance, dates or engine hours, and warns ahead of the due point. */
const SERVICES: Due[] = [
  { name: "Engine oil and filters", basis: "Every 10,000 km", left: "420 km to go", status: { kind: "warn", label: "Due soon" } },
  { name: "Brake inspection", basis: "Every 90 days", left: "Due in 31 days", status: { label: "Upcoming" } },
  { name: "Greasing and chassis check", basis: "Every 250 engine hours", left: "12 hours over", status: { kind: "crit", label: "Overdue" } },
];

function Rows({ title, note, items }: { title: string; note: string; items: Due[] }) {
  return (
    <div className={s.dueGroup}>
      <h3 className={s.dueTitle}>{title}</h3>
      <p className={s.dueNote}>{note}</p>
      <ul className={s.due}>
        {items.map((d) => (
          <li key={d.name}>
            <span className={s.dueName}>
              <strong>{d.name}</strong>
              {d.basis ? <span>{d.basis}</span> : null}
            </span>
            <span className={`num ${s.dueLeft}`}>{d.left}</span>
            <span className="tag" data-kind={d.status.kind}>
              {d.status.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The paperwork widget: what is due on one vehicle, documents beside
 * maintenance schedules, each with how far away it is. They are two parts of
 * the platform; the foot says they are set side by side here.
 */
export default function DueList() {
  return (
    <Sheet
      title="Documents and maintenance"
      context="HR 38 Y 6410 · box truck"
      foot="Documents and maintenance are two parts of the platform, set side by side here for one truck."
    >
      <div className={s.dueGroups}>
        <Rows title="Documents" note="Each warns 30 days before it expires, unless you set another figure." items={DOCUMENTS} />
        <Rows title="Maintenance schedules" note="By distance, by date or by engine hours." items={SERVICES} />
      </div>
    </Sheet>
  );
}
