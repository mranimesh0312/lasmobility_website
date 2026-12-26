import Vehicle from "@/components/art/Vehicle";
import Icon from "@/components/ui/Icon";
import s from "./CorporateScene.module.css";

interface Span {
  from: string;
  to: string;
  what: string;
  kind: "run" | "idle";
}

/** One staff bus across a day: three runs, and one wait with the engine on. */
const SPANS: Span[] = [
  { from: "05:30", to: "06:30", what: "Morning pick-up run", kind: "run" },
  { from: "14:00", to: "14:20", what: "Standing at the gate, engine on", kind: "idle" },
  { from: "14:30", to: "15:40", what: "Shift change run", kind: "run" },
  { from: "21:45", to: "23:10", what: "Night drop", kind: "run" },
];

const C = 180;
const RING = 140;

const hours = (clock: string) => {
  const [h, m] = clock.split(":").map(Number);
  return h + m / 60;
};

/** A point on the dial: midnight at the top, the day running clockwise. */
function point(r: number, h: number): [string, string] {
  const a = (h / 24) * 2 * Math.PI - Math.PI / 2;
  return [(C + r * Math.cos(a)).toFixed(1), (C + r * Math.sin(a)).toFixed(1)];
}

function arc(from: number, to: number) {
  const [x1, y1] = point(RING, from);
  const [x2, y2] = point(RING, to);
  return `M${x1} ${y1}A${RING} ${RING} 0 ${to - from > 12 ? 1 : 0} 1 ${x2} ${y2}`;
}

const HOURS = Array.from({ length: 24 }, (_, h) => h);

/**
 * Corporate mobility: a 24-hour dial. The bus works three shifts, so the
 * picture is the whole day, not one road. The list beside it says the same
 * thing in words.
 */
export default function CorporateScene() {
  return (
    <div className={s.scene}>
      <p className={s.caption}>
        <span className="tag">Example day</span>
        <span className="num">HR 55 AC 6120, one bus, three shifts</span>
      </p>

      <div className={s.dial}>
        <svg viewBox="-22 -22 404 404" aria-hidden="true" focusable="false">
          <circle className={s.base} cx={C} cy={C} r={RING} />
          {HOURS.map((h) => {
            const [x1, y1] = point(RING + 17, h);
            const [x2, y2] = point(RING + (h % 6 === 0 ? 29 : 23), h);
            return <line key={h} className={s.tick} x1={x1} y1={y1} x2={x2} y2={y2} />;
          })}
          {[0, 6, 12, 18].map((h) => {
            const [x, y] = point(RING + 47, h);
            return (
              <text key={h} className={s.hour} x={x} y={y}>
                {String(h).padStart(2, "0")}
              </text>
            );
          })}
          {SPANS.map((span) => (
            <path key={span.from} className={s.span} data-kind={span.kind} d={arc(hours(span.from), hours(span.to))} />
          ))}
        </svg>

        <div className={s.centre}>
          <Vehicle kind="bus" className={s.bus} scaled />
          <p className={s.total}>
            <span className="num">3 trips</span>
            <span className="num">3 h 35 min driven</span>
          </p>
        </div>
      </div>

      <ul className={s.legend} aria-label="What the bus did, by time of day">
        {SPANS.map((span) => (
          <li key={span.from} data-kind={span.kind}>
            <span className={s.swatch} aria-hidden="true" />
            <span className={`num ${s.times}`}>
              {span.from} to {span.to}
            </span>
            <span className={s.what}>
              {span.what}
              {span.kind === "idle" ? (
                <span className="tag" data-kind="warn">
                  <Icon name="alert" size={14} />
                  Idle
                </span>
              ) : null}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
