import s from "./Screens.module.css";

/* The five analysis screens, by the names they carry in the product's menu.
   What each shows was read from the screens themselves
   (frontend-angular/src/app/features/ai/intelligence) and from the service
   behind them (backend/internal/services/ai_intelligence_service.go). */

const SCREENS = [
  {
    name: "Driver Intelligence",
    shows: "A score from 0 to 100 and a grade for each driver, with their trips, distance and whether the score is rising or falling.",
    how: "Counts of overspeed and harsh events sit above the list. A driver with under 50 km in the period is not graded.",
    columns: ["Driver", "Vehicle", "Trips", "Distance", "Score", "Trend", "Grade"],
  },
  {
    name: "Risk & Anomalies",
    shows: "What looks out of pattern: a tracker gone silent, a long stop somewhere new, far more idling than usual, fuel leaving a parked vehicle.",
    how: "Each vehicle is compared with its own history, and the period's alerts are added. Repeats are folded into one line per vehicle and type.",
    columns: ["Severity", "Vehicle", "Driver", "Type", "Time"],
  },
  {
    name: "Fuel Efficiency",
    shows: "Distance, idle time, fuel used and an efficiency score for each vehicle, and the fuel spent idling across the fleet.",
    how: "Each fuel figure is marked measured or estimated. With a fuel probe, a vehicle's use is checked against its own model.",
    columns: ["Vehicle", "Distance", "Idle time", "Fuel used", "Source", "Score"],
  },
  {
    name: "Fleet Utilization",
    shows: "The share of its expected working hours each vehicle spent moving, and which vehicles are underused, overused or inactive.",
    how: "Expected hours default to 12 a day, 6 days a week. Under 30% counts as underused, over 80% as overused.",
    columns: ["Vehicle", "Group", "Trips", "Distance", "Utilization", "Category"],
  },
  {
    name: "Smart Insights",
    shows: "One ranked list of recommendations drawn from the other four screens, plus overdue services and services that usage will reach early.",
    how: "Ranked by priority, then by the money at stake.",
    columns: ["Title", "Priority", "Category", "Vehicle", "Insight", "Impact", "Recommendation"],
  },
];

export default function Screens() {
  return (
    <section className="section" data-tone="ink" aria-labelledby="screens-title">
      <div className="wrap">
        <h2 id="screens-title" className={s.title}>
          The five screens
        </h2>

        <ul className={s.index}>
          {SCREENS.map((sc) => (
            <li key={sc.name}>
              <h3>{sc.name}</h3>
              <p className={s.shows}>{sc.shows}</p>
              <p className={s.how}>{sc.how}</p>
              <p className={s.columns}>
                <span>In its list</span> {sc.columns.join(", ")}
              </p>
            </li>
          ))}
          <li className={s.common}>
            <h3>What all five share</h3>
            <p className={s.shows}>A date range, a vehicle filter, a few totals, two charts and a searchable list.</p>
            <p className={s.shows}>They are statistics and rules written in code. No language model takes part in them.</p>
          </li>
        </ul>
      </div>
    </section>
  );
}
