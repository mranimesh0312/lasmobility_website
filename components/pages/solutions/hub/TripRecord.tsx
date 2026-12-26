import Icon from "@/components/ui/Icon";
import Need from "@/components/ui/Need";
import Sheet from "./Sheet";
import s from "./Widgets.module.css";

type Kind = "plan" | "start" | "reached" | "missed" | "stopped" | "off" | "end";

interface Row {
  /** Clock time the platform stored, or empty when the record has none. */
  time: string;
  kind: Kind;
  what: string;
  where?: string;
  /** What the record says about it. */
  note?: string;
  /** Set when the platform raised an alert. */
  alert?: string;
}

/**
 * One planned trip as the platform records it. The plan has two times only,
 * a start and an end: the product keeps no planned time per checkpoint, so
 * none is shown. "Trip not started" is raised when the planned start passes
 * with the vehicle still waiting, "Trip delayed" 30 minutes before the
 * planned end if the trip is still open, and a trip with a missed mandatory
 * checkpoint closes as partially completed.
 */
const ROWS: Row[] = [
  { time: "06:40", kind: "plan", what: "Planned start", where: "Depot", note: "The bus has not moved.", alert: "Trip not started" },
  { time: "06:52", kind: "start", what: "Trip started", where: "Depot", note: "12 minutes after the planned start." },
  { time: "07:05", kind: "reached", what: "Checkpoint 1", where: "Sector 14 stop", note: "Reached." },
  { time: "07:12", kind: "stopped", what: "Stopped, engine off", where: "Old market road", note: "26 minutes, until 07:38." },
  {
    time: "",
    kind: "missed",
    what: "Checkpoint 2",
    where: "Canal bridge stop",
    note: "Never within 100 m of it. Marked missed at 07:59, on reaching checkpoint 3.",
    alert: "Checkpoint missed",
  },
  { time: "", kind: "off", what: "Off the planned line", where: "Between checkpoints 1 and 3", note: "By more than 300 m. Drawn on the trip; not an alert." },
  { time: "07:45", kind: "plan", what: "30 minutes to the planned end", where: "Still on the road", alert: "Trip delayed" },
  { time: "07:59", kind: "reached", what: "Checkpoint 3", where: "Bus stand", note: "Reached." },
  { time: "08:11", kind: "end", what: "Arrived", where: "School gate", note: "Planned end 08:15." },
];

/**
 * The delays widget: a trip set out like a timetable, plan against record.
 * It answers "why was it late" from what was stored: a late start, a stop
 * nobody planned, a checkpoint skipped.
 */
export default function TripRecord() {
  return (
    <Sheet
      title="Trip record"
      context="Morning run · bus HR 26 CT 5521"
      foot={
        <>
          Trip status: partially completed. Checkpoint 2 was mandatory, and it was missed.{" "}
          <Need>
            confirm that the three trip alerts shown here (trip not started, checkpoint missed, trip delayed) are live for customers: the
            product code says none was ever raised before a fix made on 17 October 2026. If the fix is not live, these alerts come off
            the Solutions pages
          </Need>
        </>
      }
    >
      <p className={`num ${s.plan}`}>
        <span>
          <strong>Plan</strong> Start 06:40, end 08:15
        </span>
        <span>Three checkpoints, in the order they were entered</span>
      </p>
      <ol className={s.trip}>
        {ROWS.map((r) => (
          <li key={`${r.what} ${r.where}`} data-kind={r.kind}>
            <span className={`num ${s.tripTime}`}>{r.time || <span className="visually-hidden">No time of its own</span>}</span>
            <span className={s.tripMark} aria-hidden="true" />
            <span className={s.tripWhat}>
              <strong>{r.what}</strong>
              {r.where ? <span className={s.tripWhere}>{r.where}</span> : null}
            </span>
            <span className={`num ${s.tripNote}`}>
              {r.alert ? (
                <span className="tag" data-kind="warn">
                  <Icon name="alert" size={14} />
                  {r.alert}
                </span>
              ) : null}
              {r.note ? <span>{r.note}</span> : null}
            </span>
          </li>
        ))}
      </ol>
    </Sheet>
  );
}
