import { Fragment } from "react";
import Icon from "@/components/ui/Icon";
import Sheet from "./Sheet";
import s from "./Widgets.module.css";

interface FuelEvent {
  kind: "refuel" | "theft";
  time: string;
  /** Litres in the tank before and after. */
  from: number;
  to: number;
  place: string;
}

interface Day {
  day: string;
  filled: number;
  burned: number;
  lost: number;
  event?: FuelEvent;
}

/**
 * One truck's week. The figures add up: 96 L on Monday morning, plus 380 L
 * filled, less 369 L burned and 35 L lost, leaves 72 L on Sunday night.
 */
const WEEK: Day[] = [
  { day: "Mon", filled: 180, burned: 64, lost: 0, event: { kind: "refuel", time: "07:12", from: 91, to: 271, place: "Fuel station, NH 48" } },
  { day: "Tue", filled: 0, burned: 71, lost: 0 },
  { day: "Wed", filled: 0, burned: 52, lost: 35, event: { kind: "theft", time: "02:36", from: 141, to: 106, place: "Parked at Transport Nagar, ignition off" } },
  { day: "Thu", filled: 200, burned: 66, lost: 0, event: { kind: "refuel", time: "06:48", from: 49, to: 249, place: "Fuel station, Ring road" } },
  { day: "Fri", filled: 0, burned: 69, lost: 0 },
  { day: "Sat", filled: 0, burned: 47, lost: 0 },
  { day: "Sun", filled: 0, burned: 0, lost: 0 },
];

const MOST = Math.max(...WEEK.map((d) => d.burned));
const sum = (pick: (d: Day) => number) => WEEK.reduce((total, d) => total + pick(d), 0);

function litres(n: number) {
  return n === 0 ? <span className={s.none}>0</span> : `${n} L`;
}

/**
 * The fuel-cost widget: a week of one truck's fuel as a ledger. Each day has
 * the litres filled, burned and lost, with a small bar for the last two, and
 * each fill or drop is written out underneath with its time and place.
 */
export default function FuelLedger() {
  return (
    <Sheet
      title="Fuel, day by day"
      context="HR 38 Y 6410 · one week"
      foot={`Week: ${sum((d) => d.filled)} L filled, ${sum((d) => d.burned)} L burned, ${sum((d) => d.lost)} L flagged as theft. 1,476 km at 4.0 km per litre.`}
    >
      <table className={s.ledger}>
        <caption className="visually-hidden">Litres filled, burned and flagged as theft on each day of one week, for one truck</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Filled</th>
            <th scope="col">Burned</th>
            <th scope="col">Theft</th>
          </tr>
        </thead>
        <tbody>
          {WEEK.map((d) => (
            <Fragment key={d.day}>
              <tr data-event={d.event ? "" : undefined}>
                <th scope="row">{d.day}</th>
                <td className="num">{litres(d.filled)}</td>
                <td className="num">
                  {litres(d.burned)}
                  <span className={s.dayBar} style={{ ["--w" as string]: (d.burned / MOST) * 100 }} aria-hidden="true" />
                </td>
                <td className="num" data-lost={d.lost ? "" : undefined}>
                  {litres(d.lost)}
                  <span className={s.dayBar} style={{ ["--w" as string]: (d.lost / MOST) * 100 }} aria-hidden="true" />
                </td>
              </tr>
              {d.event ? (
                <tr className={s.event}>
                  <td colSpan={4}>
                    <div className={s.eventLine}>
                      <span className="tag" data-kind={d.event.kind === "theft" ? "crit" : undefined}>
                        {d.event.kind === "theft" ? <Icon name="alert" size={14} /> : null}
                        {d.event.kind === "theft" ? "Fuel theft" : "Refuel"}
                      </span>
                      <span className={`num ${s.eventWhat}`}>
                        {d.event.time}, {d.event.from} L to {d.event.to} L
                      </span>
                      <span className={s.eventPlace}>{d.event.place}</span>
                    </div>
                  </td>
                </tr>
              ) : null}
            </Fragment>
          ))}
        </tbody>
      </table>
    </Sheet>
  );
}
