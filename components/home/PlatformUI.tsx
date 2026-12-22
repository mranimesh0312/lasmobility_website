import type { PlatformId } from "@/data/home";
import s from "./Home.module.scss";

/**
 * Small working views of the platform, drawn in HTML, CSS and SVG so they
 * stay sharp at any size. All figures are demo data.
 */

const FLEET = [
  { plate: "DEMO-101", state: "Moving", tone: "good", value: "62 km/h" },
  { plate: "DEMO-204", state: "Idling", tone: "warn", value: "4 min" },
  { plate: "DEMO-317", state: "Parked", tone: "off", value: "Depot" },
] as const;

export function FleetRows() {
  return (
    <ul className={s.uiRows}>
      {FLEET.map((v) => (
        <li key={v.plate}>
          <i data-tone={v.tone} />
          <b>{v.plate}</b>
          <span>{v.state}</span>
          <em>{v.value}</em>
        </li>
      ))}
    </ul>
  );
}

function Tracking() {
  return (
    <div className={s.ui}>
      <div className={s.uiMap}>
        <svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <g className={s.mapRoads}>
            <path d="M-10 46 H410 M-10 118 H410 M-10 172 H410 M62 -10 V210 M158 -10 V210 M262 -10 V210 M342 -10 V210" />
            <path d="M-10 190 L130 96 L260 70 L410 10" className={s.mapMain} />
          </g>
          <circle cx="262" cy="70" r="44" className={s.mapZone} />
          <path d="M62 172 V118 H158 L262 70" className={s.mapTrail} />
          <circle cx="262" cy="70" r="13" className={s.mapPulse} />
          <circle cx="262" cy="70" r="5.5" className={s.mapDot} />
          <circle cx="158" cy="172" r="4" className={s.mapIdle} />
          <circle cx="342" cy="46" r="4" className={s.mapOff} />
        </svg>
        <span className={s.mapTag}>Depot geofence</span>
      </div>
      <FleetRows />
    </div>
  );
}

function Fuel() {
  return (
    <div className={s.ui}>
      <div className={s.uiHead}>
        <span>Tank level · DEMO-204</span>
        <b>64%</b>
      </div>
      <div className={s.chart}>
        <svg viewBox="0 0 400 130" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 22 L70 34 L140 47 L176 54 L182 92 L250 102 L256 30 L330 44 L400 58 V130 H0 Z" className={s.chartArea} />
          <path d="M0 22 L70 34 L140 47 L176 54 L182 92 L250 102 L256 30 L330 44 L400 58" className={s.chartLine} />
          <path d="M176 54 L182 92" className={s.chartBad} />
        </svg>
        <span className={s.flag} data-tone="bad" style={{ left: "45%", top: "68%" }}>
          −18 L in 2 min
        </span>
        <span className={s.flag} style={{ left: "64%", top: "6%" }}>
          Refill +46 L
        </span>
      </div>
      <div className={s.uiFoot}>
        <span>06:00</span>
        <span>12:00</span>
        <span>18:00</span>
      </div>
    </div>
  );
}

function Temperature() {
  return (
    <div className={s.ui}>
      <div className={s.uiHead}>
        <span>Reefer · DEMO-317</span>
        <b>
          4.6 °C <small>in range</small>
        </b>
      </div>
      <div className={s.chart}>
        <svg viewBox="0 0 400 130" preserveAspectRatio="none" aria-hidden="true">
          <rect x="0" y="38" width="400" height="56" className={s.chartBand} />
          <path d="M0 70 C40 62 60 76 100 70 S150 60 190 66 S225 30 244 28 S270 62 300 68 S360 74 400 66" className={s.chartLine} />
        </svg>
        <span className={s.bandLabel} style={{ top: "22%" }}>
          8 °C
        </span>
        <span className={s.bandLabel} style={{ top: "74%" }}>
          2 °C
        </span>
        <span className={s.flag} data-tone="warn" style={{ left: "52%", top: "2%" }}>
          Door open 3 min
        </span>
      </div>
      <div className={s.uiFoot}>
        <span>Loaded 05:40</span>
        <span>Delivered 11:15</span>
      </div>
    </div>
  );
}

function Safety() {
  return (
    <div className={`${s.ui} ${s.uiSplit}`}>
      <div className={s.score} role="img" aria-label="Driver score 86 out of 100">
        <b>86</b>
        <small>Driver score</small>
      </div>
      <ul className={s.uiRows}>
        <li>
          <i data-tone="warn" />
          <b>Harsh braking</b>
          <em>2</em>
        </li>
        <li>
          <i data-tone="bad" />
          <b>Overspeed</b>
          <em>1</em>
        </li>
        <li>
          <i data-tone="off" />
          <b>Idling</b>
          <em>14 min</em>
        </li>
        <li>
          <i data-tone="good" />
          <b>Seat belt</b>
          <em>Always</em>
        </li>
      </ul>
    </div>
  );
}

const ALERTS = [
  { tone: "bad", title: "Overspeed · 96 km/h in a 60 zone", meta: "DEMO-101 · Safety team", time: "14:02" },
  { tone: "warn", title: "Left geofence · Depot", meta: "DEMO-204 · Operations", time: "13:47" },
  { tone: "good", title: "Service due in 500 km", meta: "DEMO-317 · Workshop", time: "09:10" },
] as const;

function Alerts() {
  return (
    <ul className={`${s.ui} ${s.alerts}`}>
      {ALERTS.map((a) => (
        <li key={a.title} data-tone={a.tone}>
          <i />
          <span>
            <b>{a.title}</b>
            <small>{a.meta}</small>
          </span>
          <time>{a.time}</time>
        </li>
      ))}
    </ul>
  );
}

function Routes() {
  return (
    <div className={s.ui}>
      <ol className={s.stops}>
        {["Depot", "Sector 29", "Cyber City", "Udyog Vihar", "Depot"].map((stop, i) => (
          <li key={i}>
            <i>{i + 1}</i>
            {stop}
          </li>
        ))}
      </ol>
      <div className={s.saving}>
        <span>
          Planned <b>48 km</b>
        </span>
        <span data-tone="good">
          Optimized <b>39 km</b>
        </span>
      </div>
    </div>
  );
}

const VIEWS: Record<PlatformId, () => React.ReactElement> = {
  tracking: Tracking,
  fuel: Fuel,
  temperature: Temperature,
  safety: Safety,
  alerts: Alerts,
  routes: Routes,
};

export default function PlatformUI({ id }: { id: PlatformId }) {
  const View = VIEWS[id];
  return <View />;
}
