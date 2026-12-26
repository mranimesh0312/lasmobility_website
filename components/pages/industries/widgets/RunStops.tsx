import Icon from "@/components/ui/Icon";
import Screen from "./Screen";
import s from "./RunStops.module.css";

interface Stop {
  name: string;
  /** The time the bus came inside the stop's radius. Missing: not yet reached. */
  reached?: string;
}

const STOPS: Stop[] = [
  { name: "Sector 9 market", reached: "06:52" },
  { name: "Park gate", reached: "06:58" },
  { name: "Canal road crossing", reached: "07:05" },
  { name: "Old bus stand", reached: "07:13" },
  { name: "Temple corner", reached: "07:21" },
  { name: "Railway colony" },
  { name: "School gate" },
];

/** Education: one saved route with its checkpoints, part way through the morning run. */
export default function RunStops() {
  const done = STOPS.filter((stop) => stop.reached).length;

  return (
    <Screen title="Route 4, morning run" context="HR 51 BK 2087, 07:22">
      <dl className={s.facts}>
        <div>
          <dt>Departed</dt>
          <dd className="num">06:40</dd>
        </div>
        <div>
          <dt>Planned arrival</dt>
          <dd className="num">07:40</dd>
        </div>
        <div>
          <dt>Stops reached</dt>
          <dd className="num">
            {done} of {STOPS.length}
          </dd>
        </div>
      </dl>

      <ol className={s.stops} aria-label="Stops on the run, in order">
        {STOPS.map((stop) => (
          <li key={stop.name} data-reached={stop.reached ? "" : undefined}>
            <span className={s.mark} aria-hidden="true">
              {stop.reached ? <Icon name="check" size={14} /> : null}
            </span>
            <span className={s.name}>{stop.name}</span>
            <span className={`num ${s.state}`}>{stop.reached ? `Reached ${stop.reached}` : "Pending"}</span>
          </li>
        ))}
      </ol>
    </Screen>
  );
}
