import type { CSSProperties } from "react";
import RoadLine from "@/components/art/RoadLine";
import Vehicle from "@/components/art/Vehicle";
import Icon from "@/components/ui/Icon";
import s from "./LogisticsScene.module.css";

interface Stop {
  time: string;
  place: string;
  text: string;
  tag?: { kind: "ok" | "warn" | "crit"; label: string };
  /** The last stop: the truck stands here, inside the yard's geofence. */
  yard?: boolean;
}

const STOPS: Stop[] = [
  { time: "05:40", place: "Depot", text: "Driver key read. The trip is filed under S. Tomar." },
  { time: "09:15", place: "Highway", tag: { kind: "warn", label: "Overspeed" }, text: "Over the limit set for this truck." },
  { time: "13:10", place: "Lay-by", tag: { kind: "crit", label: "Fuel theft" }, text: "38 L gone while the truck stood still." },
  { time: "15:30", place: "Ring road", tag: { kind: "warn", label: "Off route" }, text: "More than 300 m from the saved route." },
  { time: "16:25", place: "Customer yard", tag: { kind: "ok", label: "Geofence entry" }, text: "Arrival logged to the minute.", yard: true },
];

/** The road is drawn once per row: three rows on phones, two on tablets, one from 64em. */
const ROWS = [0, 1, 2];

/**
 * Logistics: one road from depot to customer yard. Five signposts mark where
 * the day's records were made; the truck has arrived inside the yard's
 * geofence. The road wraps into rows on narrow screens.
 */
export default function LogisticsScene() {
  return (
    <div className={s.scene}>
      <p className={`wrap ${s.caption}`}>
        <span className="tag">Example day</span>
        <span className="num">HR 63 D 4172, driver S. Tomar</span>
      </p>

      <ol className={s.trail} aria-label="The truck's day along the road, depot to customer yard">
        {STOPS.map((stop, i) => {
          const place = {
            "--c2": (i % 2) + 1,
            "--r2": 2 * Math.floor(i / 2) + 1,
            "--c3": (i % 3) + 1,
            "--r3": 2 * Math.floor(i / 3) + 1,
            "--c5": i + 2,
          } as CSSProperties;
          const sign = (
            <p className={s.sign}>
              <span className={`num ${s.time}`}>{stop.time}</span>
              <span className={s.place}>{stop.place}</span>
            </p>
          );
          return (
            <li key={stop.time} className={s.stop} style={place}>
              {stop.yard ? (
                <div className={s.fence}>
                  <span className={s.fenceLabel}>Geofence</span>
                  {sign}
                  <Vehicle kind="truck" className={s.truck} scaled />
                </div>
              ) : (
                <div className={s.post}>
                  {sign}
                  <span className={s.pole} aria-hidden="true" />
                </div>
              )}
              <div className={s.note}>
                {stop.tag ? (
                  <span className="tag" data-kind={stop.tag.kind}>
                    {stop.tag.kind === "ok" ? null : <Icon name="alert" size={14} />}
                    {stop.tag.label}
                  </span>
                ) : null}
                <p>{stop.text}</p>
              </div>
            </li>
          );
        })}

        {ROWS.map((row) => (
          <li key={row} className={s.road} style={{ "--row": row } as CSSProperties} aria-hidden="true">
            <RoadLine className={s.lane} />
          </li>
        ))}
      </ol>
    </div>
  );
}
