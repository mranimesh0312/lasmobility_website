import type { ReactNode } from "react";
import Icon from "../Icon";
import s from "./charts.module.css";

/** A number that stands on its own: the value, what it counts, one line of context. */
export function Stat({ value, unit, label, note }: { value: string; unit?: string; label: string; note?: ReactNode }) {
  return (
    <div className={s.stat}>
      <p className={s.statValue}>
        {value}
        {unit ? <small>{unit}</small> : null}
      </p>
      <p className={s.statLabel}>{label}</p>
      {note ? <p className={s.statNote}>{note}</p> : null}
    </div>
  );
}

type State = "ok" | "warn" | "crit";

/** One reading against its range. The fill takes the alert colour with its state. */
export function Meter({
  label,
  value,
  max,
  display,
  state = "ok",
}: {
  label: string;
  value: number;
  max: number;
  /** The reading as text, for example "62 L of 180 L". */
  display: string;
  state?: State;
}) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className={s.meter} data-state={state}>
      <div className={s.meterTop}>
        <span className={s.meterLabel}>{label}</span>
        <span className={s.meterValue}>{display}</span>
      </div>
      <div className={s.track} aria-hidden="true">
        <div className={s.fill} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export interface BarRow {
  label: string;
  value: number;
  /** Printed after the bar; defaults to the value. */
  display?: string;
  state?: State;
  /** Words for the state, shown as a tag: colour never carries it alone. */
  stateLabel?: string;
}

/** Ranked bars. Every value is printed, so the list is its own table. */
export function BarList({ rows, max, unit, label }: { rows: BarRow[]; max?: number; unit?: string; label: string }) {
  const top = max ?? Math.max(...rows.map((r) => r.value));
  return (
    <ul className={s.bars} aria-label={label}>
      {rows.map((r) => (
        <li key={r.label} className={s.barRow} data-state={r.state ?? "ok"}>
          <span className={s.barLabel}>
            {r.label}
            {r.stateLabel ? (
              <span className="tag" data-kind={r.state === "ok" ? "ok" : r.state}>
                {r.state && r.state !== "ok" ? <Icon name="alert" size={14} /> : null}
                {r.stateLabel}
              </span>
            ) : null}
          </span>
          <span className={s.barValue}>
            {r.display ?? r.value}
            {unit ? <small> {unit}</small> : null}
          </span>
          <span className={s.barTrack} aria-hidden="true">
            <span className={s.barFill} style={{ display: "block", width: `${Math.max(0, Math.min(100, (r.value / top) * 100))}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}

/** A small trend beside a number. Decoration: the number says it in words. */
export function Sparkline({ values, width = 120, height = 32 }: { values: number[]; width?: number; height?: number }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const x = (i: number) => 4 + (i / (values.length - 1)) * (width - 8);
  const y = (v: number) => height - 5 - ((v - min) / (max - min || 1)) * (height - 10);
  const d = values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");
  return (
    <svg className={s.spark} viewBox={`0 0 ${width} ${height}`} style={{ maxWidth: width }} aria-hidden="true" focusable="false">
      <path className={s.sparkLine} d={d} />
      <circle className={s.sparkEnd} cx={x(values.length - 1)} cy={y(values[values.length - 1])} r={4} />
    </svg>
  );
}
