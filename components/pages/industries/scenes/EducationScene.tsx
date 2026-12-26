import RoadLine from "@/components/art/RoadLine";
import Vehicle from "@/components/art/Vehicle";
import s from "./EducationScene.module.css";

interface Arrival {
  time: string;
  plate: string;
  route: string;
  /** The bus this page follows. */
  here?: boolean;
}

const ARRIVALS: Arrival[] = [
  { time: "07:31", plate: "HR 51 BK 2041", route: "Route 2" },
  { time: "07:36", plate: "HR 51 BK 2063", route: "Route 7" },
  { time: "07:38", plate: "HR 51 BK 2087", route: "Route 4", here: true },
];

/** Where the windows of one wing start; the other wing mirrors it. */
const WING = [24, 46, 68, 90];
const WINDOWS = [...WING, ...WING.map((x) => x + 186)];

/** A flat two-storey school front with a flag. Decoration only. */
function School() {
  return (
    <svg className={s.school} viewBox="0 -26 320 176" aria-hidden="true" focusable="false">
      <path className={s.dark} d="M159-24h2v40h-2z" />
      <path className={s.flag} d="M161-22l22 7-22 7z" />

      <rect className={s.wall} x="10" y="52" width="300" height="98" />
      <rect className={s.dark} x="4" y="46" width="312" height="7" />
      <rect className={s.wall} x="118" y="22" width="84" height="128" />
      <rect className={s.dark} x="112" y="16" width="96" height="7" />

      <circle className={s.wall} cx="160" cy="52" r="11" />
      <path className={s.line} d="M160 45v7l5 3" />

      <rect className={s.flag} x="144" y="104" width="32" height="46" />
      <path className={s.line} d="M160 104v46" />

      {[66, 104].map((y) =>
        WINDOWS.map((x) => <rect key={`${x}-${y}`} className={s.pane} x={x} y={y} width="16" height="22" />),
      )}
      <rect className={s.pane} x="126" y="74" width="16" height="22" />
      <rect className={s.pane} x="178" y="74" width="16" height="22" />
    </svg>
  );
}

/**
 * Education: the school gate. One bus has just come inside the school's
 * geofence; the morning's other arrivals are listed under the road.
 */
export default function EducationScene() {
  return (
    <div className={s.scene}>
      <p className={s.caption}>
        <span className="tag">Example morning</span>
        <span className="num">HR 51 BK 2087, driver D. Rawat, Route 4</span>
      </p>

      <div className={s.gate}>
        <p className={s.fence}>
          <span className={s.fenceName}>Geofence: school</span>
        </p>
        <RoadLine className={s.lane}>
          <div className={s.ground}>
            <School />
            <div className={s.arrival}>
              <p className={`num ${s.clock}`}>07:38</p>
              <p className="tag" data-kind="ok">
                Geofence entry
              </p>
              <Vehicle kind="schoolbus" className={s.bus} scaled />
            </div>
          </div>
        </RoadLine>
      </div>

      <div className={s.log}>
        <p className={s.logTitle}>Buses logged in at the school this morning</p>
        <ul>
          {ARRIVALS.map((a) => (
            <li key={a.plate} data-here={a.here ? "" : undefined}>
              <span className="num">{a.time}</span>
              <span className="num">{a.plate}</span>
              <span>{a.route}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
