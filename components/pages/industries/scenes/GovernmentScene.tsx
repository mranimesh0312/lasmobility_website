import Vehicle from "@/components/art/Vehicle";
import Icon from "@/components/ui/Icon";
import s from "./GovernmentScene.module.css";

interface Bay {
  plate: string;
  /** A short state for the tag, and the line under it. */
  state: string;
  detail: string;
  kind?: "ok" | "warn" | "crit";
  /** The vehicle is on the road: its bay stands empty. */
  out?: boolean;
}

const BAYS: Bay[] = [
  { plate: "HR 26 GA 0412", state: "Stopped", detail: "In the pool" },
  { plate: "HR 26 GA 0415", state: "Expiring soon", detail: "Insurance, in 12 days", kind: "warn" },
  { plate: "HR 26 GA 0418", state: "Running", detail: "Out since 09:10, R. Saini", kind: "ok", out: true },
  { plate: "HR 26 GA 0421", state: "Expired", detail: "Pollution certificate", kind: "crit" },
  { plate: "HR 26 GA 0427", state: "Due soon", detail: "Service, in 300 km", kind: "warn" },
  { plate: "HR 26 GA 0430", state: "Stopped", detail: "In the pool" },
];

/**
 * Government: the pool shed. Six bays under one roof, one of them empty, and
 * under each bay what the platform holds on that vehicle this morning.
 */
export default function GovernmentScene() {
  return (
    <div className={`wrap ${s.scene}`}>
      <p className={s.caption}>
        <span className="tag">Example morning</span>
        <span className="num">Vehicle pool, six bays, 09:25</span>
      </p>

      <ul className={s.shed}>
        {BAYS.map((bay) => (
          <li key={bay.plate} className={s.bay}>
            <div className={s.stall} aria-hidden="true">
              {bay.out ? <span className={s.gap} /> : <Vehicle kind="suv" className={s.suv} scaled />}
            </div>
            <div className={s.plate}>
              <p className={`num ${s.reg}`}>{bay.plate}</p>
              <span className="tag" data-kind={bay.kind}>
                {bay.kind === "warn" || bay.kind === "crit" ? <Icon name="alert" size={14} /> : null}
                {bay.state}
              </span>
              <p className={`num ${s.detail}`}>{bay.detail}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
