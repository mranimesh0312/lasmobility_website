import Sheet from "./Sheet";
import s from "./Widgets.module.css";

const KM = 2000;

/**
 * What one driver's score is made of, as the product works it out: harsh
 * events per 100 km, plus time over the limit counted in ten-second steps
 * and divided by the kilometres driven. 24 and 14 events over 2,000 km are
 * 1.20 and 0.70; 50 minutes is 300 steps, which adds 0.15.
 */
const PARTS = [
  { kind: "Harsh braking", count: 24, unit: "events in 2,000 km", adds: 1.2 },
  { kind: "Harsh acceleration", count: 14, unit: "events in 2,000 km", adds: 0.7 },
  { kind: "Over the speed limit", count: 17, unit: "times, 50 min in all", adds: 0.15 },
];

const SCORE = PARTS.reduce((total, p) => total + p.adds, 0);

/** One upright mark per event, in fives, the way a tally is kept by hand. */
function Tally({ count }: { count: number }) {
  const fives = Array.from({ length: Math.ceil(count / 5) }, (_, i) => Math.min(5, count - i * 5));
  return (
    <span className={s.tally} aria-hidden="true">
      {fives.map((n, i) => (
        <span key={i} className={s.five}>
          {Array.from({ length: n }, (_, j) => (
            <i key={j} />
          ))}
        </span>
      ))}
    </span>
  );
}

/**
 * The unsafe-driving widget: one driver's score with the events behind it,
 * set out as a sum. A tally mark stands for each event.
 */
export default function DriverEvents() {
  return (
    <Sheet
      title="Driver scorecard"
      context={`A. Dahiya · 30 days · ${KM.toLocaleString("en-IN")} km`}
      foot="Harsh events count per 100 km. Time over the limit counts in ten-second steps, divided by the kilometres. Lower is better: up to 1 is green, up to 3 amber, above 3 red."
    >
      <div className={s.score}>
        <p className={s.scoreTop}>
          <span className={s.scoreLabel}>Score</span>
          <span className={`num ${s.scoreValue}`}>{SCORE.toFixed(2)}</span>
          <span className="tag" data-kind="warn">
            Amber
          </span>
        </p>

        <table className={s.parts}>
          <caption className="visually-hidden">The events behind the score, and what each kind adds to it</caption>
          <thead>
            <tr>
              <th scope="col">Recorded</th>
              <th scope="col">Adds to the score</th>
            </tr>
          </thead>
          <tbody>
            {PARTS.map((p) => (
              <tr key={p.kind}>
                <th scope="row">
                  <span className={s.part}>
                    <span className={s.partKind}>{p.kind}</span>
                    <span className={`num ${s.partCount}`}>
                      {p.count} {p.unit}
                    </span>
                    <Tally count={p.count} />
                  </span>
                </th>
                <td className="num">{p.adds.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Score</th>
              <td className="num">{SCORE.toFixed(2)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </Sheet>
  );
}
