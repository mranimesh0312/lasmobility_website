import Icon from "@/components/ui/Icon";
import { DEMAND, FUEL_DAYS, SERVICE, STOPS, STOP_DAY, type CaseId } from "./cases";
import s from "./BenchCharts.module.css";

/* The four readings, drawn for this page from the demo figures in cases.ts.
   Bars and lines only. Every label is HTML, so text keeps its size when a
   chart is squeezed onto a phone; amber marks what the model flags. */

const pct = (part: number, whole: number) => `${((part / whole) * 100).toFixed(2)}%`;

/** 10000 as "10,000": the same on the server and in every browser. */
const thousands = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

const clock = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

/** Horizontal rules across the plot with their values at the left. */
function Scale({ ticks, max, min = 0, unit }: { ticks: number[]; max: number; min?: number; unit?: string }) {
  return (
    <div className={s.scale} aria-hidden="true">
      {ticks.map((t, i) => (
        <span key={t} className={s.tick} style={{ bottom: pct(t - min, max - min) }}>
          <span className={`${s.tickLabel} num`}>
            {thousands(t)}
            {unit && i === ticks.length - 1 ? ` ${unit}` : ""}
          </span>
        </span>
      ))}
    </div>
  );
}

/* ---------- Fuel use ---------- */

const FUEL_MAX = 90;
const fuelExpected = FUEL_DAYS.reduce((sum, d) => sum + d.expected, 0);
const fuelMeasured = FUEL_DAYS.reduce((sum, d) => sum + d.measured, 0);

function FuelChart() {
  return (
    <figure className={s.chart}>
      <div
        className={s.plot}
        role="img"
        aria-label={`Bar chart, seven days. Each day shows the litres this truck's own model expected beside the litres measured. Thursday and Saturday are well above expected: 82.6 against 70.2 litres, and 84.1 against 73.9. Over the week the model expected ${fuelExpected.toFixed(1)} litres and ${fuelMeasured.toFixed(1)} were measured.`}
      >
        <Scale ticks={[0, 30, 60, 90]} max={FUEL_MAX} unit="L" />
        <div className={s.cols}>
          {FUEL_DAYS.map((d) => {
            const over = d.measured - d.expected;
            return (
              <div key={d.day} className={s.pair}>
                <span className={s.expected} style={{ height: pct(d.expected, FUEL_MAX) }} />
                <span className={s.measured} style={{ height: pct(d.measured, FUEL_MAX) }}>
                  {over > 0 ? <span className={s.over} style={{ height: pct(over, d.measured) }} /> : null}
                </span>
              </div>
            );
          })}
        </div>
      </div>
      <div className={s.xAxis} aria-hidden="true">
        {FUEL_DAYS.map((d) => (
          <span key={d.day}>{d.day}</span>
        ))}
      </div>
      <figcaption className={s.caption}>
        <ul className={s.key}>
          <li>
            <i className={s.swExpected} /> Expected by its model
          </li>
          <li>
            <i className={s.swMeasured} /> Measured
          </li>
          <li>
            <i className={s.swOver} /> Above expected
          </li>
        </ul>
        <p className="num">
          Expected {fuelExpected.toFixed(1)} L. Measured {fuelMeasured.toFixed(1)} L. That is {(fuelMeasured - fuelExpected).toFixed(1)} L more.
        </p>
      </figcaption>
    </figure>
  );
}

/* ---------- A stop somewhere new ---------- */

const DAY_SPAN = STOP_DAY.end - STOP_DAY.start;
const HOURS = [6, 9, 12, 15, 18];

function StopChart() {
  return (
    <figure className={s.chart}>
      <div
        className={s.day}
        role="img"
        aria-label="Timeline of one day from 06:00 to 18:00 with five stops. Four are at places the van has used before. One, from 13:02 to 13:49, is at a place it has not."
      >
        <div className={s.dayTrack}>
          {STOPS.map((st) => (
            <span
              key={st.from}
              className={s.stopBar}
              data-new={st.before === 0 || undefined}
              style={{ left: pct(st.from - STOP_DAY.start, DAY_SPAN), width: pct(st.to - st.from, DAY_SPAN) }}
            />
          ))}
        </div>
        <div className={s.hours} aria-hidden="true">
          {HOURS.map((h) => (
            <span key={h} className="num" style={{ left: pct(h * 60 - STOP_DAY.start, DAY_SPAN) }}>
              {clock(h * 60)}
            </span>
          ))}
        </div>
      </div>
      <table className={s.stops}>
        <caption className="visually-hidden">The van&apos;s stops on this day</caption>
        <thead>
          <tr>
            <th scope="col">Stopped</th>
            <th scope="col">Place</th>
            <th scope="col">Earlier stops there</th>
          </tr>
        </thead>
        <tbody>
          {STOPS.map((st) => (
            <tr key={st.from} data-new={st.before === 0 || undefined}>
              <td className="num">
                {clock(st.from)} to {clock(st.to)}
              </td>
              <td>
                {st.before === 0 ? <Icon name="alert" size={18} className={s.flag} /> : null}
                {st.place}
              </td>
              <td className="num">{st.before === 0 ? "None" : st.before}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

/* ---------- Weekday demand ---------- */

function DemandChart() {
  const peak = Math.max(...DEMAND.days.map((d) => d.inUse));
  return (
    <figure className={s.chart}>
      <div
        className={s.plot}
        role="img"
        aria-label={`Bar chart of vehicles in use by weekday: ${DEMAND.days.map((d) => `${d.day} ${d.inUse}`).join(", ")}. The fleet has ${DEMAND.fleet} vehicles. The busiest weekdays use ${peak}; with one spare that is ${DEMAND.needed}.`}
      >
        <Scale ticks={[0, 10, 20]} max={DEMAND.fleet} />
        <span className={s.mark} data-kind="flag" style={{ bottom: pct(DEMAND.needed, DEMAND.fleet) }} aria-hidden="true">
          <span>Needed {DEMAND.needed}</span>
        </span>
        <span className={s.mark} data-kind="top" style={{ bottom: "100%" }} aria-hidden="true">
          <span>Fleet {DEMAND.fleet}</span>
        </span>
        <div className={s.cols}>
          {DEMAND.days.map((d) => (
            <div key={d.day} className={s.single}>
              <span className={s.measured} style={{ height: pct(d.inUse, DEMAND.fleet) }}>
                <span className={`${s.value} num`}>{d.inUse}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className={s.xAxis} aria-hidden="true">
        {DEMAND.days.map((d) => (
          <span key={d.day}>{d.day}</span>
        ))}
      </div>
      <figcaption className={s.caption}>
        <ul className={s.key}>
          <li>
            <i className={s.swMeasured} /> Vehicles in use, 9 days in 10
          </li>
          <li>
            <i className={s.swFlagLine} /> Busiest weekday plus one spare
          </li>
        </ul>
        <p className="num">
          Busiest weekdays {peak}. With one spare {DEMAND.needed}. The fleet has {DEMAND.fleet}.
        </p>
      </figcaption>
    </figure>
  );
}

/* ---------- Next service date ---------- */

function ServiceChart() {
  const { from, to, kmFrom, kmTo, measured, intervalKm, reachedInDays, bookedInDays } = SERVICE;
  const x = (day: number) => ((day - from) / (to - from)) * 100;
  const y = (km: number) => 100 - ((km - kmFrom) / (kmTo - kmFrom)) * 100;
  const today = measured[measured.length - 1];
  const line = measured.map((p) => `${x(p.day).toFixed(2)},${y(p.km).toFixed(2)}`).join(" ");
  return (
    <figure className={s.chart}>
      <div
        className={s.plot}
        role="img"
        aria-label={`Line chart of kilometres since the last service. Over the last 30 days the truck went from ${thousands(measured[0].km)} to ${thousands(today.km)} km. At that rate it reaches ${thousands(intervalKm)} km in about ${reachedInDays} days. The service is booked in ${bookedInDays} days.`}
      >
        <Scale ticks={[6000, 8000, 10000]} min={kmFrom} max={kmTo} unit="km" />
        <svg className={s.lines} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <line className={s.limit} x1="0" x2="100" y1={y(intervalKm)} y2={y(intervalKm)} vectorEffect="non-scaling-stroke" />
          <line className={s.booked} x1={x(bookedInDays)} x2={x(bookedInDays)} y1="0" y2="100" vectorEffect="non-scaling-stroke" />
          <line className={s.now} x1={x(0)} x2={x(0)} y1="0" y2="100" vectorEffect="non-scaling-stroke" />
          <polyline className={s.driven} points={line} vectorEffect="non-scaling-stroke" />
          <line
            className={s.projected}
            x1={x(0)}
            y1={y(today.km)}
            x2={x(reachedInDays)}
            y2={y(intervalKm)}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <span className={s.dot} style={{ left: `${x(0)}%`, top: `${y(today.km)}%` }} aria-hidden="true" />
        <span className={s.dot} data-kind="flag" style={{ left: `${x(reachedInDays)}%`, top: `${y(intervalKm)}%` }} aria-hidden="true" />
      </div>
      <div className={s.xMarks} aria-hidden="true">
        <span style={{ left: "0%" }} data-at="start">
          30 days ago
        </span>
        <span style={{ left: `${x(0)}%` }}>Today</span>
        <span style={{ left: `${x(reachedInDays)}%` }} data-kind="flag">
          {reachedInDays} days
        </span>
        <span style={{ left: `${x(bookedInDays)}%` }} data-at="end">
          {bookedInDays} days
        </span>
      </div>
      <figcaption className={s.caption}>
        <ul className={s.key}>
          <li>
            <i className={s.swLine} /> Driven since the last service
          </li>
          <li>
            <i className={s.swDash} /> At 84.0 km a day
          </li>
        </ul>
        <p className="num">
          Reaches {thousands(intervalKm)} km in about {reachedInDays} days. Booked in {bookedInDays} days.
        </p>
      </figcaption>
    </figure>
  );
}

export default function BenchChart({ id }: { id: CaseId }) {
  if (id === "fuel") return <FuelChart />;
  if (id === "stop") return <StopChart />;
  if (id === "demand") return <DemandChart />;
  return <ServiceChart />;
}
