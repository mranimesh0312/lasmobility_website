import type { CSSProperties } from "react";
import RoadLine from "@/components/art/RoadLine";
import Vehicle from "@/components/art/Vehicle";
import Icon from "@/components/ui/Icon";
import s from "./LastMileScene.module.css";

type Status = "reached" | "missed" | "here" | "pending";

interface Door {
  /** How tall the front is, in rem: the street is not one building. */
  height: number;
  status: Status;
  /** What the platform recorded, and the time it recorded it. */
  word: string;
  time?: string;
}

const DOORS: Door[] = [
  { height: 5.5, status: "reached", word: "Reached", time: "09:12" },
  { height: 7, status: "reached", word: "Reached", time: "09:31" },
  { height: 6, status: "reached", word: "Reached", time: "09:58" },
  { height: 7.5, status: "missed", word: "Passed at", time: "10:31" },
  { height: 5.5, status: "here", word: "Stopped since", time: "10:44" },
  { height: 6.5, status: "pending", word: "Not yet reached" },
];

/** One road per row: two rows of three doors on phones, one row of six from 48em. */
const ROWS = [0, 1];

/**
 * Last-mile: a street of six doors, each a checkpoint on the round. Three are
 * reached, one was passed without stopping, the van stands at the fifth.
 */
export default function LastMileScene() {
  return (
    <div className={s.scene}>
      <p className={`wrap ${s.caption}`}>
        <span className="tag">Example round</span>
        <span className="num">DL 1L AD 3391, driver I. Ansari, 10:46</span>
      </p>

      <ol className={s.street} aria-label="Six stops on the round, in the order entered">
        {DOORS.map((door, i) => {
          const place = {
            "--c3": (i % 3) + 2,
            "--r3": 2 * Math.floor(i / 3) + 1,
            "--c6": i + 2,
            "--h": `${door.height}rem`,
          } as CSSProperties;
          return (
            <li key={i} className={s.stop} style={place} data-status={door.status}>
              <div className={s.kerbside}>
                <span className={s.front} aria-hidden="true">
                  <span className={s.window} />
                  <span className={s.door} />
                </span>
                {door.status === "here" ? <Vehicle kind="van" className={s.van} scaled /> : null}
              </div>
              <div className={s.plate}>
                <p className={s.name}>
                  <span className={s.mark} aria-hidden="true">
                    {door.status === "reached" ? <Icon name="check" size={14} /> : null}
                    {door.status === "missed" ? <Icon name="close" size={14} /> : null}
                  </span>
                  Stop {i + 1}
                </p>
                {door.status === "missed" ? (
                  <span className="tag" data-kind="warn">
                    <Icon name="alert" size={14} />
                    Missed
                  </span>
                ) : null}
                {door.status === "here" ? <span className="tag" data-kind="ok">Van here</span> : null}
                <p className={s.detail}>
                  <span>{door.word}</span>
                  {door.time ? <span className="num"> {door.time}</span> : null}
                </p>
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
