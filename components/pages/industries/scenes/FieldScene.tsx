import Vehicle from "@/components/art/Vehicle";
import s from "./FieldScene.module.css";

interface Hop {
  place: string;
  /** The halt as the stoppage report gives it. */
  halt: string;
  /** The trip that leaves this place: distance and duration. */
  trip?: string;
  /** Where the pickup is standing now. */
  here?: boolean;
}

const HOPS: Hop[] = [
  { place: "Yard", halt: "Left at 08:10", trip: "9 km, 24 min" },
  { place: "First job", halt: "08:34 to 09:26, stopped 52 min", trip: "6 km, 19 min" },
  { place: "Second job", halt: "09:45 to 11:15, stopped 90 min", trip: "11 km, 31 min" },
  { place: "Third job", halt: "Stopped since 11:46", here: true },
];

/**
 * Field service: a morning of short hops. Each arc is a trip the tracker
 * recorded on its own; each mark is a halt with its start, end and length.
 */
export default function FieldScene() {
  return (
    <div className={`wrap ${s.scene}`}>
      <p className={s.caption}>
        <span className="tag">Example morning</span>
        <span className="num">HR 26 EM 7745, technician N. Bisht, 12:20</span>
      </p>

      <ol className={s.hops}>
        {HOPS.map((hop) => (
          <li key={hop.place} data-here={hop.here ? "" : undefined}>
            <span className={s.mark} aria-hidden="true" />
            <div className={s.stop}>
              <p className={s.place}>{hop.place}</p>
              <p className={`num ${s.halt}`}>{hop.halt}</p>
            </div>
            {hop.trip ? (
              <p className={s.trip}>
                <span className={s.arc} aria-hidden="true" />
                <span className={s.tripText}>
                  <span className={s.tripWord}>Trip: </span>
                  <span className="num">{hop.trip}</span>
                </span>
              </p>
            ) : null}
            {hop.here ? <Vehicle kind="pickup" className={s.pickup} scaled /> : null}
          </li>
        ))}
      </ol>
    </div>
  );
}
