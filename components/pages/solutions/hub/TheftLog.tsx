import Icon from "@/components/ui/Icon";
import Sheet from "./Sheet";
import s from "./Widgets.module.css";

interface Entry {
  time: string;
  what: string;
  detail?: string;
  /** How the entry is marked: an alert, a refusal, or a step of the command. */
  mark: { kind?: "warn" | "crit" | "ok"; label: string; alert?: boolean };
}

/**
 * One night in a vehicle's log. The first immobilize request is refused
 * because the last position has the ignition on and the vehicle moving; the
 * second, sent after ignition off, goes queued, sent, acknowledged.
 */
const PARTS: { title: string; entries: Entry[] }[] = [
  {
    title: "While it is moving",
    entries: [
      { time: "23:42", what: "Ignition on", detail: "Depot", mark: { kind: "warn", label: "Alert", alert: true } },
      { time: "23:47", what: "Geofence exit", detail: "Depot", mark: { kind: "warn", label: "Alert", alert: true } },
      {
        time: "23:49",
        what: "Immobilize requested",
        detail: "The vehicle is moving with the ignition on.",
        mark: { kind: "crit", label: "Refused" },
      },
    ],
  },
  {
    title: "Once it has stopped",
    entries: [
      { time: "00:06", what: "Ignition off", detail: "Industrial area, phase 2", mark: { kind: "warn", label: "Alert", alert: true } },
      { time: "00:07", what: "Immobilize requested", detail: "Accepted: the vehicle is no longer moving.", mark: { label: "Queued" } },
      { time: "00:07", what: "Command sent", detail: "To the tracker in the vehicle.", mark: { label: "Sent" } },
      { time: "00:08", what: "Tracker confirms", detail: "The vehicle is immobilized.", mark: { kind: "ok", label: "Acknowledged" } },
    ],
  },
];

/**
 * The theft widget: a vehicle's event log for one night. A plain list, in
 * the order things happened, with the refusal left in.
 */
export default function TheftLog() {
  return (
    <Sheet
      title="Vehicle log"
      context="HR 55 M 2087 · one night"
      foot="A command the tracker does not acknowledge within 10 minutes expires. Sending one needs its own permission, and every use is kept in the immobilization log."
    >
      {PARTS.map((part) => (
        <div key={part.title} className={s.logPart}>
          <h3 className={s.logTitle}>{part.title}</h3>
          <ol className={s.log}>
            {part.entries.map((e) => (
              <li key={`${e.time} ${e.what} ${e.mark.label}`}>
                <span className={`num ${s.logTime}`}>{e.time}</span>
                <span className={s.logWhat}>
                  <strong>{e.what}</strong>
                  {e.detail ? <span>{e.detail}</span> : null}
                </span>
                <span className="tag" data-kind={e.mark.kind}>
                  {e.mark.alert ? <Icon name="alert" size={14} /> : null}
                  {e.mark.kind === "ok" ? <Icon name="check" size={14} /> : null}
                  {e.mark.label}
                </span>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </Sheet>
  );
}
