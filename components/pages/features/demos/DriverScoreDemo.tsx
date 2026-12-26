"use client";

import { Fragment, useState } from "react";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import s from "./DriverScoreDemo.module.css";

/**
 * One driver's last 100 km, drawn as a strip of road seen from above. The
 * visitor adds and removes events with three steppers; each event is marked on
 * the road, and the score and its band answer at once.
 *
 * The sums are the product's own, read in its driver scorecard:
 *   harsh braking and harsh acceleration: events ÷ km × 100
 *   speeding: (seconds over the limit ÷ 10) ÷ km
 *   score: the three added up, lower is better
 *   green up to 1, amber up to 3, red above 3
 *
 * Nothing here runs by itself: the demo only changes when a button is pressed.
 */

type Lane = "brake" | "speed" | "accel";
type Band = "green" | "amber" | "red";

/** The stretch of road the score is worked out over. */
const KM = 100;
/** One press of "Speeding" is one stretch of this many minutes over the limit. */
const STRETCH_MIN = 5;
/** How long that stretch is drawn on the road, in km. */
const STRETCH_KM = 9;

/* Kept in tenths of a point, so the sums stay exact. */
const HARSH_TENTHS = Math.round((1 / KM) * 100 * 10); // one harsh event in 100 km: 1.0
const SPEED_TENTHS = Math.round(((STRETCH_MIN * 60) / 10 / KM) * 10); // 300 s over the limit in 100 km: 0.3

interface LaneSpec {
  id: Lane;
  name: string;
  add: string;
  remove: string;
  most: number;
  /** Where each event is drawn, in km from the start, in the order they are added. */
  at: number[];
}

const LANES: LaneSpec[] = [
  {
    id: "brake",
    name: "Harsh braking",
    add: "Add a harsh braking event",
    remove: "Remove a harsh braking event",
    most: 4,
    at: [51, 28, 76, 8],
  },
  {
    id: "speed",
    name: "Speeding",
    add: `Add ${STRETCH_MIN} minutes over the speed limit`,
    remove: `Remove ${STRETCH_MIN} minutes over the speed limit`,
    most: 4,
    at: [41, 14, 63, 85],
  },
  {
    id: "accel",
    name: "Harsh acceleration",
    add: "Add a harsh acceleration event",
    remove: "Remove a harsh acceleration event",
    most: 4,
    at: [18, 58, 36, 81],
  },
];

const TICKS = [0, 20, 40, 60, 80, 100];

/** The highest score the steppers can reach: the far end of the red band on the scale. */
const MOST_TENTHS = LANES.reduce((sum, lane) => sum + lane.most * (lane.id === "speed" ? SPEED_TENTHS : HARSH_TENTHS), 0);

/**
 * The three bands. `upTo` is where a band ends, in tenths; `share` is how much
 * of the scale's width it is given (the stylesheet draws the same 2 : 3 : 4).
 */
const BANDS: { id: Band; name: string; range: string; upTo: number; share: number }[] = [
  { id: "green", name: "Green", range: "up to 1", upTo: 10, share: 2 },
  { id: "amber", name: "Amber", range: "up to 3", upTo: 30, share: 3 },
  { id: "red", name: "Red", range: "above 3", upTo: MOST_TENTHS, share: 4 },
];

type Counts = Record<Lane, number>;

const FIRST: Counts = { brake: 1, speed: 1, accel: 1 };
const NONE: Counts = { brake: 0, speed: 0, accel: 0 };

const points = (tenths: number) => (tenths / 10).toFixed(1);

/** Where a score sits along the scale, 0 to 1: inside its own band, as far through it as the score is. */
function place(tenths: number) {
  const whole = BANDS.reduce((sum, b) => sum + b.share, 0);
  let from = 0;
  let before = 0;
  for (const b of BANDS) {
    if (tenths <= b.upTo) return (before + ((tenths - from) / (b.upTo - from)) * b.share) / whole;
    from = b.upTo;
    before += b.share;
  }
  return 1;
}

/** Braking points back along the road, acceleration forward. */
function Chevrons({ back }: { back?: boolean }) {
  return (
    <svg className={s.glyph} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={back ? "M11.5 5l-7 7 7 7M19.5 5l-7 7 7 7" : "M12.5 5l7 7-7 7M4.5 5l7 7-7 7"} />
    </svg>
  );
}

export default function DriverScoreDemo() {
  const [n, setN] = useState<Counts>(FIRST);

  const tenths = (n.brake + n.accel) * HARSH_TENTHS + n.speed * SPEED_TENTHS;
  const band: Band = tenths <= 10 ? "green" : tenths <= 30 ? "amber" : "red";
  const bandName = BANDS.find((b) => b.id === band)?.name ?? "";
  const empty = n.brake + n.speed + n.accel === 0;

  const change = (lane: LaneSpec, by: 1 | -1) =>
    setN((now) => {
      const next = now[lane.id] + by;
      return next < 0 || next > lane.most ? now : { ...now, [lane.id]: next };
    });

  const tally = (lane: Lane) =>
    lane === "speed"
      ? `${n.speed * STRETCH_MIN} min, counts ${points(n.speed * SPEED_TENTHS)}`
      : `${n[lane]} per 100 km`;

  const said =
    `Score ${points(tenths)}, ${bandName.toLowerCase()}. ` +
    `Harsh braking: ${n.brake} per 100 km. ` +
    `Harsh acceleration: ${n.accel} per 100 km. ` +
    `Over the speed limit: ${n.speed * STRETCH_MIN} minutes.`;

  return (
    <div className={s.demo}>
      <div className={s.head}>
        <h3 className={s.title}>R. Yadav&rsquo;s last 100 km</h3>
        <p className={`${s.sub} num`}>Truck HR 55 AB 1021</p>
      </div>

      <div className={`${s.ruler} num`} aria-hidden="true">
        {TICKS.map((km) => (
          <span key={km} style={{ left: `${km}%` }}>
            {km === 0 ? "0 km" : km}
          </span>
        ))}
      </div>

      {LANES.map((lane) => {
        const count = n[lane.id];
        const atLeast = count <= 0;
        const atMost = count >= lane.most;
        return (
          <Fragment key={lane.id}>
            {/* The stepper: real buttons. At an end a button stays in the tab order and says it is unavailable. */}
            <div className={s.ctl} data-lane={lane.id} role="group" aria-label={lane.name}>
              {lane.id === "speed" ? <span className={s.swatch} aria-hidden="true" /> : <Chevrons back={lane.id === "brake"} />}
              <p className={s.what}>
                <span className={s.name}>{lane.name}</span> <span className={`${s.tally} num`}>{tally(lane.id)}</span>
              </p>
              <div className={s.stepper}>
                <button
                  type="button"
                  className={s.step}
                  aria-label={lane.remove}
                  aria-disabled={atLeast || undefined}
                  onClick={() => change(lane, -1)}
                >
                  <Icon name="minus" size={20} />
                </button>
                <span className={`${s.count} num`} aria-hidden="true">
                  {count}
                </span>
                <button
                  type="button"
                  className={s.step}
                  aria-label={lane.add}
                  aria-disabled={atMost || undefined}
                  onClick={() => change(lane, 1)}
                >
                  <Icon name="plus" size={20} />
                </button>
              </div>
            </div>

            {/* The same lane on the road. A drawing: what it shows is said by the stepper and the status line. */}
            <div className={s.track} data-lane={lane.id} aria-hidden="true">
              {lane.id === "speed" ? <span className={s.centre} /> : null}
              {lane.at.slice(0, count).map((km) =>
                lane.id === "speed" ? (
                  <span key={km} className={s.over} style={{ left: `${km}%`, width: `${STRETCH_KM}%` }}>
                    <span className={`${s.overLabel} num`}>{STRETCH_MIN} min</span>
                  </span>
                ) : (
                  <span key={km} className={s.mark} style={{ left: `${km}%` }}>
                    <Chevrons back={lane.id === "brake"} />
                    <span className={s.stem} />
                  </span>
                )
              )}
            </div>
          </Fragment>
        );
      })}

      <div className={s.score}>
        <p className={s.scoreLabel}>
          Score <span className={s.lower}>lower is better</span>
        </p>
        <p className={s.result}>
          <strong className={`${s.scoreNum} num`}>{points(tenths)}</strong>{" "}
          <span className={s.band} data-band={band}>
            {bandName}
          </span>
        </p>
      </div>

      <div className={s.scale} aria-hidden="true">
        <div className={s.zones} style={{ ["--at" as string]: place(tenths).toFixed(4) }}>
          <span className={s.pointer} />
          {BANDS.map((b) => (
            <span key={b.id} className={s.zone} data-band={b.id} data-on={b.id === band ? "" : undefined}>
              <span className={s.bar} />
              <span className={s.zoneName}>{b.name}</span>
              <span className={`${s.zoneRange} num`}>{b.range}</span>
            </span>
          ))}
        </div>
      </div>

      <div className={s.foot}>
        <p className={s.note}>
          Each harsh event per 100 km counts 1. Time over the speed limit counts by the ten seconds, divided by the
          kilometres driven. The score is the three added up.
        </p>
        <Button variant="quiet" size="sm" aria-disabled={empty || undefined} onClick={() => setN(NONE)}>
          Clear all events
        </Button>
      </div>

      <p className="visually-hidden" role="status" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
