import { Meter } from "@/components/ui/charts/Figures";
import Icon from "@/components/ui/Icon";
import Screen from "./Screen";
import s from "./EngineHours.module.css";

/** Every machine here is serviced on the same interval, with the same reminder. */
const INTERVAL = 250;
const REMIND = 20;

interface Machine {
  name: string;
  /** Engine hours run since the last service. */
  run: number;
}

const MACHINES: Machine[] = [
  { name: "Excavator 2", run: 96 },
  { name: "Tipper 4", run: 212 },
  { name: "Backhoe loader 1", run: 236 },
  { name: "Concrete mixer 3", run: 256 },
];

function standing(run: number) {
  const left = INTERVAL - run;
  if (left < 0) return { state: "crit" as const, tag: "Overdue", text: `${-left} h past the service` };
  if (left <= REMIND) return { state: "warn" as const, tag: "Due soon", text: `${left} h to the next service` };
  return { state: "ok" as const, tag: null, text: `${left} h to the next service` };
}

/** Construction: service schedules that run on engine hours. */
export default function EngineHours() {
  return (
    <Screen title="Maintenance" context="Schedules by engine hours">
      <p className={s.note}>
        Service every {INTERVAL} engine hours. Reminder {REMIND} hours before.
      </p>
      <ul className={s.machines}>
        {MACHINES.map((m) => {
          const now = standing(m.run);
          return (
            <li key={m.name}>
              <Meter label={m.name} value={m.run} max={INTERVAL} display={`${m.run} of ${INTERVAL} h`} state={now.state} />
              <p className={s.left}>
                {now.tag ? (
                  <span className="tag" data-kind={now.state}>
                    <Icon name="alert" size={14} />
                    {now.tag}
                  </span>
                ) : null}
                <span className="num">{now.text}</span>
              </p>
            </li>
          );
        })}
      </ul>
    </Screen>
  );
}
