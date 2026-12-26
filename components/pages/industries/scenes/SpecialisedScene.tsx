import RoadLine from "@/components/art/RoadLine";
import Vehicle from "@/components/art/Vehicle";
import Icon from "@/components/ui/Icon";
import s from "./SpecialisedScene.module.css";

interface Check {
  label: string;
  value: string;
  /** Set when the platform has something to flag. */
  flag?: string;
}

const CHECKS: Check[] = [
  { label: "Position", value: "At the station. Updated 8 s ago." },
  { label: "Driver", value: "K. Thomas. Key read at 06:02." },
  { label: "Vehicle battery", value: "No low battery alert." },
  { label: "Next service", value: "In 3 days.", flag: "Due soon" },
];

/**
 * Specialised fleets: one ambulance at shift change, drawn large, with the
 * four things the platform holds on it before it is sent out.
 */
export default function SpecialisedScene() {
  return (
    <div className={s.scene}>
      <p className={s.caption}>
        <span className="tag">Example shift change</span>
        <span className="num">HR 26 AM 0921, 06:05</span>
      </p>

      <RoadLine className={s.lane}>
        <div className={s.bay} aria-hidden="true">
          <Vehicle kind="ambulance" className={s.ambulance} scaled />
        </div>
      </RoadLine>

      <ul className={s.checks} aria-label="What the platform holds on this ambulance">
        {CHECKS.map((check) => (
          <li key={check.label} data-flag={check.flag ? "" : undefined}>
            <span className={s.mark} aria-hidden="true">
              <Icon name={check.flag ? "alert" : "check"} size={16} />
            </span>
            <p className={s.label}>{check.label}</p>
            <p className={`num ${s.value}`}>
              {check.value}
              {check.flag ? (
                <span className="tag" data-kind="warn">
                  {check.flag}
                </span>
              ) : null}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
