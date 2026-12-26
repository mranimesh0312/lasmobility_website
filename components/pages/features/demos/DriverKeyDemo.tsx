"use client";

import { useId, useReducer } from "react";
import Vehicle from "@/components/art/Vehicle";
import Button from "@/components/ui/Button";
import s from "./DriverKeyDemo.module.css";

/**
 * Three driver keys, the reader and the ignition in one van's cab, and the
 * trip log they feed. The visitor touches a key to the reader, turns the
 * ignition, and reads the row that is written.
 *
 * It behaves the way the product does (read from the product's driver session
 * and trip services):
 *   - a key read makes that driver the van's driver, and its assigned driver;
 *   - a trip is recorded against the van's driver at the moment it starts;
 *   - so a trip that starts with no key read goes to the assigned driver (the
 *     last one whose key was read), or has no driver when nobody is assigned;
 *   - another driver's key is refused while an identified driver is driving,
 *     and accepted once the ignition is off;
 *   - a key read ends with the trip: the next driver has to touch a key again.
 *
 * Everything is made up for the demo and labelled so by the page frame.
 * Nothing moves by itself: every change is the visitor's own press.
 */

const PLATE = "UP 14 GT 3307";

const DRIVERS = [
  { id: "nair", name: "P. Nair", key: "00B1" },
  { id: "khan", name: "S. Khan", key: "7C2E" },
  { id: "singh", name: "M. Singh", key: "41D9" },
] as const;

/** The demo's clock starts at 08:00. Trips and the gaps between them run to a fixed script. */
const START = 8 * 60;
const LENGTHS = [34, 21, 47, 16];
const GAPS = [14, 25, 9, 40];
const ROWS = 4;

const PROMPT = "Pick a key to touch it to the reader, then press the ignition.";

const pad = (n: number) => String(n).padStart(2, "0");
const clock = (m: number) => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;

interface Trip {
  no: number;
  from: number;
  /** Not set while the trip is under way. */
  to: number | null;
  /** Who the trip is recorded against: an index into DRIVERS, or nobody. */
  driver: number | null;
  /** Whose key had been read when the trip started, or none. */
  key: number | null;
}

interface State {
  clock: number;
  on: boolean;
  /** The driver whose key read is in force. */
  read: number | null;
  readAt: number;
  /** The van's assigned driver: the last one whose key was read. */
  assigned: number | null;
  /** The latest trips, oldest first. */
  trips: Trip[];
  made: number;
  withKey: number;
  without: number;
  /** What the tracker last reported. */
  sent: string;
  said: string;
}

type Action = { type: "tap"; who: number } | { type: "turn" } | { type: "reset" };

const FIRST: State = {
  clock: START,
  on: false,
  read: null,
  readAt: START,
  assigned: null,
  trips: [],
  made: 0,
  withKey: 0,
  without: 0,
  sent: "",
  said: "",
};

function reduce(st: State, act: Action): State {
  if (act.type === "reset") return FIRST;

  if (act.type === "tap") {
    const name = DRIVERS[act.who].name;
    const sent = "key read";
    if (st.read === act.who) return { ...st, sent, said: `${name}'s key is read again. Nothing changes.` };
    if (st.on && st.read !== null) {
      // The identified driver keeps the van until the ignition is off.
      return {
        ...st,
        sent,
        said: `${name}'s key is refused while ${DRIVERS[st.read].name} drives. Ignition off first.`,
      };
    }
    if (st.on) {
      // The trip started with no key read. The driver is known from this read on; the trip keeps how it started.
      const trip = st.trips[st.trips.length - 1];
      const at = trip ? Math.max(st.clock, trip.from + 8) : st.clock;
      return {
        ...st,
        clock: at,
        read: act.who,
        readAt: at,
        assigned: act.who,
        sent,
        said: `${clock(at)} Key read mid-trip. ${name} is the driver from now on.`,
      };
    }
    return {
      ...st,
      read: act.who,
      readAt: st.clock,
      assigned: act.who,
      sent,
      said:
        st.read === null
          ? `${clock(st.clock)} Key read: ${name} is now the driver of this van.`
          : `${clock(st.clock)} Key read: ${name} replaces ${DRIVERS[st.read].name} as the driver.`,
    };
  }

  if (!st.on) {
    // Ignition on: a trip starts and its row is written.
    const from = st.clock + 2;
    const no = st.made + 1;
    const driver = st.read ?? st.assigned;
    const said =
      st.read !== null
        ? `${clock(from)} Ignition on. Trip ${no} is recorded against ${DRIVERS[st.read].name}.`
        : driver !== null
          ? `${clock(from)} No key read. Trip ${no} goes to the assigned driver, ${DRIVERS[driver].name}.`
          : `${clock(from)} No key read. Trip ${no} has no driver: nobody is assigned.`;
    return {
      ...st,
      on: true,
      clock: from,
      made: no,
      withKey: st.withKey + (st.read !== null ? 1 : 0),
      without: st.without + (st.read !== null ? 0 : 1),
      trips: [...st.trips, { no, from, to: null, driver, key: st.read }].slice(-ROWS),
      sent: "ignition on",
      said,
    };
  }

  // Ignition off: the trip ends, and the key read ends with it.
  const trip = st.trips[st.trips.length - 1];
  if (!trip) return { ...st, on: false };
  const length = LENGTHS[(trip.no - 1) % LENGTHS.length];
  const to = trip.from + length;
  return {
    ...st,
    on: false,
    clock: to + GAPS[(trip.no - 1) % GAPS.length],
    read: null,
    trips: [...st.trips.slice(0, -1), { ...trip, to }],
    sent: "ignition off",
    said:
      st.read !== null
        ? `${clock(to)} Ignition off. Trip ${trip.no} ends, and so does the key read.`
        : `${clock(to)} Ignition off. Trip ${trip.no} ends after ${length} min.`,
  };
}

/* ---------- The drawings ---------- */

/** An iButton key: a plastic fob holding the round steel button. */
function FobShape() {
  return (
    <>
      <path className={s.fobBody} d="M22 6h20a5 5 0 0 1 5 5v27a15 15 0 0 1-30 0V11a5 5 0 0 1 5-5Z" />
      <circle className={s.fobHole} cx="32" cy="14" r="3.5" />
      <circle className={s.fobCan} cx="32" cy="38" r="10.5" />
      <circle className={s.fobRim} cx="32" cy="38" r="6" />
    </>
  );
}

function Fob() {
  return (
    <svg className={s.fob} viewBox="14 3 36 53" aria-hidden="true" focusable="false">
      <FobShape />
    </svg>
  );
}

/**
 * The reader on the dash: a plate with a round contact. A key that has been
 * read sits on it, and one ring spreads from the contact as it is read. `who`
 * remounts the ring, so it spreads again when another driver's key is read.
 */
function Reader({ who }: { who: string | null }) {
  return (
    <svg className={s.draw} viewBox="0 0 96 96" data-live={who ? "" : undefined} aria-hidden="true" focusable="false">
      <path className={s.lead} d="M48 0V18" />
      <rect className={s.body} x="18" y="18" width="60" height="60" rx="6" />
      <path className={s.screws} d="M26 26v.01M70 26v.01M26 70v.01M70 70v.01" />
      <circle className={s.ring} cx="48" cy="48" r="19" />
      <circle className={s.contact} cx="48" cy="48" r="10" />
      <circle key={who ?? "none"} className={s.ping} cx="48" cy="48" r="19" />
      <g className={s.seated} transform="translate(16 10) rotate(200 32 38)">
        <FobShape />
      </g>
    </svg>
  );
}

/** The ignition: a barrel whose slot turns from O to I. */
function Ignition({ on }: { on: boolean }) {
  return (
    <svg className={s.draw} viewBox="0 0 96 96" data-live={on ? "" : undefined} aria-hidden="true" focusable="false">
      <path className={s.lead} d="M48 0V19" />
      <circle className={s.body} cx="48" cy="50" r="31" />
      <circle className={s.markO} cx="13" cy="21" r="4" />
      <path className={s.markI} d="M83 16v10" />
      <path className={s.tick} d="M24.3 30.1l-4.6-3.9M71.7 30.1l4.6-3.9" />
      <circle className={s.barrel} cx="48" cy="50" r="19" />
      <rect className={s.slot} x="45.5" y="36" width="5" height="28" rx="2.5" />
    </svg>
  );
}

/** The tracker both are wired to. It reports to the platform over the mobile network. */
function Tracker({ live }: { live: boolean }) {
  return (
    <svg className={s.draw} viewBox="0 0 96 96" data-live={live ? "" : undefined} aria-hidden="true" focusable="false">
      <path className={s.lead} d="M48 0V34" />
      <rect className={s.body} x="12" y="34" width="56" height="42" rx="5" />
      <circle className={s.lamp} cx="24" cy="47" r="3.5" />
      <path className={s.print} d="M34 47h22M24 61h32" />
      <path className={s.waves} d="M75 46a10 10 0 0 1 0 18M81 40a18 18 0 0 1 0 30" />
    </svg>
  );
}

export default function DriverKeyDemo() {
  const [st, act] = useReducer(reduce, FIRST);
  const id = useId();
  const reader = st.read !== null ? DRIVERS[st.read] : null;
  const blanks = Math.max(0, ROWS - st.trips.length);

  return (
    <div className={s.demo}>
      {/* ---------- The keys ---------- */}
      <div className={s.rack}>
        <h3 className={s.title} id={`${id}-keys`}>
          Driver keys
        </h3>
        <div className={s.keys} role="group" aria-labelledby={`${id}-keys`}>
          {DRIVERS.map((d, i) => {
            const out = st.read === i;
            return (
              <button key={d.id} type="button" className={s.key} aria-pressed={out} onClick={() => act({ type: "tap", who: i })}>
                <Fob />
                <span className={s.keyName}>{d.name}</span>{" "}
                <span className={`${s.keyId} num`}>
                  <span className="visually-hidden">iButton key ending </span>
                  <span aria-hidden="true">••••</span>
                  {d.key}
                </span>{" "}
                <span className={s.keyState} aria-hidden="true">
                  {out ? "At reader" : "In rack"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ---------- The cab ---------- */}
      <div className={s.cab}>
        <div className={s.cabHead}>
          <Vehicle kind="van" className={s.art} />
          <h3 className={s.title}>
            In the cab of <span className={`${s.plateNo} num`}>{PLATE}</span>
          </h3>
        </div>

        {/* The reader and the ignition are both wired to the tracker. The wires are drawn by the stylesheet. */}
        <div className={s.bench} data-key={reader ? "" : undefined} data-on={st.on ? "" : undefined}>
          <div className={s.unit}>
            <Reader who={reader ? reader.id : null} />
            <p className={s.unitName}>Reader</p>
            <p className={`${s.unitState} num`}>
              {reader ? (
                <>
                  <span>{reader.name}</span> <span>read {clock(st.readAt)}</span>
                </>
              ) : (
                <span>No key read</span>
              )}
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={st.on}
            aria-label="Ignition"
            className={`${s.unit} ${s.turn}`}
            onClick={() => act({ type: "turn" })}
          >
            <Ignition on={st.on} />
            <span className={s.unitName}>Ignition</span>
            <span className={s.unitState}>
              <span>{st.on ? "On" : "Off"}</span>{" "}
              <span>
                Press<span className={s.more}> to turn {st.on ? "off" : "on"}</span>
              </span>
            </span>
          </button>

          <div className={s.unit}>
            <Tracker live={reader !== null || st.on} />
            <p className={s.unitName}>Tracker</p>
            <p className={s.unitState}>
              <span>{st.sent ? "Sent" : "Nothing"}</span> <span>{st.sent || "sent yet"}</span>
            </p>
          </div>
        </div>
      </div>

      {/* ---------- What just happened ---------- */}
      <p className={`${s.status} num`} role="status" aria-live="polite">
        {st.said || PROMPT}
      </p>

      {/* ---------- The trip log ---------- */}
      <div className={s.log}>
        <div className={s.logHead}>
          <h3 className={s.title} id={`${id}-log`}>
            Trip log
          </h3>
          <p className={s.assigned}>
            Assigned driver: <strong>{st.assigned !== null ? DRIVERS[st.assigned].name : "nobody yet"}</strong>
          </p>
        </div>

        <table className={s.table} role="table" aria-labelledby={`${id}-log`}>
          <thead role="rowgroup">
            <tr role="row">
              <th role="columnheader" scope="col">
                Trip
              </th>
              <th role="columnheader" scope="col">
                From and to
              </th>
              <th role="columnheader" scope="col">
                Length
              </th>
              <th role="columnheader" scope="col">
                Driver
              </th>
              <th role="columnheader" scope="col">
                Identified by
              </th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            {st.trips.map((trip) => {
              const running = trip.to === null;
              const end = trip.to ?? trip.from;
              return (
                <tr key={trip.no} role="row" className={s.row}>
                  <td role="cell" className={`${s.no} num`}>
                    <span className={s.word}>Trip </span>
                    {trip.no}
                  </td>
                  <td role="cell" className={`${s.when} num`}>
                    {running ? `From ${clock(trip.from)}` : `${clock(trip.from)} to ${clock(end)}`}
                  </td>
                  <td role="cell" className={`${s.len} num`}>
                    {running ? "Under way" : `${end - trip.from} min`}
                  </td>
                  <td role="cell" className={s.who} data-how={trip.key !== null ? "key" : trip.driver !== null ? "assigned" : "none"}>
                    {trip.driver !== null ? DRIVERS[trip.driver].name : "No driver"}
                  </td>
                  <td role="cell" className={`${s.by} num`} data-key={trip.key !== null ? "" : undefined}>
                    {trip.key !== null ? (
                      <>
                        iButton tap<span className="visually-hidden">, key ending</span>{" "}
                        <span aria-hidden="true">••••</span>
                        {DRIVERS[trip.key].key}
                      </>
                    ) : trip.driver !== null ? (
                      "No key: assigned driver"
                    ) : (
                      "No key: nobody assigned"
                    )}
                  </td>
                </tr>
              );
            })}
            {Array.from({ length: blanks }, (_, i) => {
              const first = st.trips.length === 0 && i === 0;
              return (
                <tr key={`blank-${i}`} role="row" className={s.blank} aria-hidden={first ? undefined : true}>
                  <td role="cell" colSpan={5}>
                    {first ? "No trips yet. Turn the ignition on to start one." : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className={s.logFoot}>
          <p className={s.tally}>
            <span>
              <span className="num">{st.withKey}</span> with a key read,
            </span>{" "}
            <span>
              <span className="num">{st.without}</span> without
            </span>
          </p>
          <Button size="sm" variant="secondary" icon={null} className={s.again} onClick={() => act({ type: "reset" })}>
            Start again
          </Button>
        </div>
      </div>
    </div>
  );
}
