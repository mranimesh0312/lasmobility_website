import Icon from "@/components/ui/Icon";
import s from "./DataPath.module.css";

/**
 * The page's main visual: the path of a tracker's message to the screen, and
 * the path of an immobilize command back to the vehicle. Two lanes of four
 * boxes; the same four places in each, passed in opposite directions. On a
 * wide screen the lanes run left to right and right to left, one above the
 * other. On a tablet they stand side by side, one running down and one up.
 * On a phone each is read top to bottom.
 *
 * All words are HTML, so nothing shrinks with the drawing. The arrows are two
 * plain shapes each; they say nothing a screen reader needs beyond "next".
 *
 * Checked in the product source (parser, ingestor and the platform's command
 * handler): trackers open the connection; the parser finds the franchise by
 * IMEI; one queue topic and one database per franchise; a message leaves the
 * queue only after the database confirms the write; a command is refused
 * while the vehicle moves with the ignition on, one is allowed per vehicle at
 * a time, it waits while the tracker is offline and expires 10 minutes after
 * it was asked for.
 */

interface Stop {
  title: string;
  text: string;
  /** How it got here from the stop before. Empty for a plain arrow; left out on the first stop. */
  via?: string;
}

const DATA: Stop[] = [
  {
    title: "In the vehicle",
    text: "A tracker reads position, speed and ignition, and the sensors wired to it.",
  },
  {
    via: "Mobile network",
    title: "Parser",
    text: "Finds the tracker's franchise by its IMEI and decodes its messages.",
  },
  {
    via: "Queue",
    title: "Database",
    text: "Each franchise's records are written to a database of its own.",
  },
  {
    via: "",
    title: "Your screen",
    text: "The web app and the mobile app show the map, alerts, reports and AI screens.",
  },
];

const COMMAND: Stop[] = [
  {
    title: "A person asks",
    text: "Someone who holds the immobilize permission gives the command.",
  },
  {
    via: "",
    title: "The platform checks",
    text: "Refused while the vehicle is moving with the ignition on. One command per vehicle at a time. Who asked, and when, is recorded.",
  },
  {
    via: "Queued",
    title: "The parser sends",
    text: "Down the connection the tracker already holds open. If the tracker is offline, the command waits.",
  },
  {
    via: "Mobile network",
    title: "The tracker answers",
    text: "Its answer is recorded. With no answer within 10 minutes of the request, the command expires.",
  },
];

function Lane({ stops, back }: { stops: Stop[]; back?: boolean }) {
  return (
    <ol className={`${s.lane} ${back ? s.back : s.forth}`}>
      {stops.map((stop) => (
        <li key={stop.title} className={s.stop}>
          {stop.via !== undefined ? (
            <p className={s.via}>
              <span className={s.arrow} aria-hidden="true">
                <span className={s.shaft} />
                <span className={s.head} />
              </span>
              {stop.via ? (
                <span className={s.viaText}>
                  <span className="visually-hidden">Then, by way of: </span>
                  {stop.via}
                </span>
              ) : (
                <span className="visually-hidden">Then:</span>
              )}
            </p>
          ) : null}
          <div className={s.box}>
            <h3>{stop.title}</h3>
            <p>{stop.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function DataPath() {
  return (
    <div className={s.diagram}>
      <h2 className={`${s.laneTitle} ${s.titleData}`}>
        Data: from the vehicle to your screen
        <Icon name="arrow-right" size={20} className={s.dir} />
      </h2>
      <Lane stops={DATA} />

      <h2 className={`${s.laneTitle} ${s.titleCommand}`}>
        Commands: from your screen to the vehicle
        <Icon name="arrow-right" size={20} className={`${s.dir} ${s.dirBack}`} />
      </h2>
      <Lane stops={COMMAND} back />
    </div>
  );
}
