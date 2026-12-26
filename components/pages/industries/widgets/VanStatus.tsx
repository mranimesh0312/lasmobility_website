import Icon from "@/components/ui/Icon";
import Screen from "./Screen";
import s from "./VanStatus.module.css";

/** The four live states, named as the product names them. */
type State = "Running" | "Idle" | "Stopped" | "Offline";

interface Van {
  plate: string;
  driver: string;
  state: State;
  detail: string;
  seen: string;
}

const VANS: Van[] = [
  { plate: "DL 1L AD 3391", driver: "I. Ansari", state: "Stopped", detail: "Ignition off for 2 min", seen: "12 s ago" },
  { plate: "DL 1L AC 8102", driver: "R. Yadav", state: "Running", detail: "31 km/h", seen: "4 s ago" },
  { plate: "DL 1L AD 5527", driver: "P. Negi", state: "Idle", detail: "Ignition on, standing 7 min", seen: "9 s ago" },
  { plate: "DL 1L AD 7714", driver: "M. Joseph", state: "Running", detail: "18 km/h", seen: "3 s ago" },
  { plate: "DL 1L AB 2290", driver: "S. Khan", state: "Running", detail: "24 km/h", seen: "6 s ago" },
  { plate: "DL 1L AC 4406", driver: "No driver key read", state: "Offline", detail: "Last position 09:52", seen: "54 min ago" },
];

const STATES: State[] = ["Running", "Idle", "Stopped", "Offline"];

/** Last-mile: the live list of one zone's vans, counted by state. */
export default function VanStatus() {
  return (
    <Screen title="Live" context="North zone, 10:46">
      <dl className={s.counts}>
        {STATES.map((state) => (
          <div key={state}>
            <dt>{state}</dt>
            <dd className="num">{VANS.filter((v) => v.state === state).length}</dd>
          </div>
        ))}
      </dl>

      <ul className={s.vans} aria-label="Vans in the zone">
        {VANS.map((v) => (
          <li key={v.plate}>
            <p className={s.who}>
              <span className={`num ${s.plate}`}>{v.plate}</span>
              <span className={s.driver}>{v.driver}</span>
            </p>
            <span className="tag" data-kind={v.state === "Running" ? "ok" : v.state === "Offline" ? "warn" : undefined}>
              {v.state === "Offline" ? <Icon name="alert" size={14} /> : null}
              {v.state}
            </span>
            <p className={`num ${s.detail}`}>{v.detail}</p>
            <p className={`num ${s.seen}`}>{v.seen}</p>
          </li>
        ))}
      </ul>
    </Screen>
  );
}
