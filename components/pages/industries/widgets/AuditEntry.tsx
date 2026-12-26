import Icon from "@/components/ui/Icon";
import Screen from "./Screen";
import s from "./AuditEntry.module.css";

interface Change {
  field: string;
  before: string;
  after: string;
}

interface Entry {
  time: string;
  user: string;
  module: string;
  record: string;
  operation: "Create" | "Update";
  changes: Change[];
}

const ENTRIES: Entry[] = [
  {
    time: "16:02",
    user: "S. Verma",
    module: "Documents",
    record: "Pollution certificate, HR 26 GA 0421",
    operation: "Update",
    changes: [
      { field: "Expiry date", before: "14 Sep 2026", after: "14 Mar 2027" },
      { field: "Document number", before: "PUC 0318", after: "PUC 0921" },
    ],
  },
  {
    time: "15:40",
    user: "S. Verma",
    module: "Maintenance",
    record: "Service schedule, HR 26 GA 0427",
    operation: "Create",
    changes: [
      { field: "Interval", before: "None", after: "10,000 km" },
      { field: "Reminder", before: "None", after: "500 km before" },
    ],
  },
  {
    time: "11:18",
    user: "S. Verma",
    module: "Vehicles",
    record: "HR 26 GA 0418",
    operation: "Update",
    changes: [{ field: "Odometer", before: "48,210 km", after: "48,960 km" }],
  },
];

/**
 * Government: the audit log, filtered to one user. Each entry opens to show
 * the fields that changed. Plain details elements: no script needed.
 */
export default function AuditEntry() {
  return (
    <Screen title="Audit log" context="User: S. Verma, today">
      <ul className={s.log}>
        {ENTRIES.map((entry, i) => (
          <li key={entry.time}>
            <details className={s.entry} open={i === 0}>
              <summary>
                <span className={`num ${s.time}`}>{entry.time}</span>{" "}
                <span className={s.what}>
                  <span className={s.module}>{entry.module}</span>{" "}
                  <span className={`num ${s.record}`}>{entry.record}</span>
                </span>{" "}
                <span className="tag">{entry.operation}</span>
                <Icon name="chevron-down" size={20} className={s.chevron} />
              </summary>

              <table className={s.changes}>
                <caption className="visually-hidden">Changed fields</caption>
                <thead>
                  <tr>
                    <th scope="col">Changed field</th>
                    <th scope="col">Before</th>
                    <th scope="col">After</th>
                  </tr>
                </thead>
                <tbody>
                  {entry.changes.map((change) => (
                    <tr key={change.field}>
                      <th scope="row">{change.field}</th>
                      <td className="num">{change.before}</td>
                      <td className="num">{change.after}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </li>
        ))}
      </ul>
    </Screen>
  );
}
