import Need from "@/components/ui/Need";
import s from "./DataUsed.module.css";

/* What the analysis reads and what it never does. Each line was checked
   against the product source (backend/internal/services/ai_*.go). */

const READS = [
  {
    name: "Tracker readings",
    text: "Time, position, speed, ignition and fuel level, as each tracker reports them. They are added up into one line per vehicle per day: time moving, idling and stopped, distance, harsh acceleration and braking, and fuel at the start and end of the day.",
  },
  { name: "Measured fuel", text: "Litres used each day, on vehicles fitted with a fuel probe." },
  { name: "Trips and stops", text: "Where each vehicle stopped, when, and for how long." },
  { name: "Alerts", text: "The alerts raised in the period you are looking at." },
  { name: "Driver assignments", text: "Who was assigned to a vehicle at the time, so driving is counted against the right person." },
  { name: "Service schedules", text: "The kilometre interval, the last service and the date booked for the next one." },
];

const NEVER = [
  { name: "Act on a vehicle.", text: "No finding sends a command, and none can immobilize a vehicle." },
  { name: "Contact a driver.", text: "Findings are shown to your staff on a screen. Nothing is sent to drivers." },
  { name: "Change your records.", text: "A finding does not edit an alert rule, a service schedule or a booking." },
  { name: "Predict a breakdown.", text: "The service date is arithmetic on distance driven. There is no model of parts failing." },
  {
    name: "Judge on too little.",
    text: "A driver with under 50 km in the period is not graded. A vehicle with no usual places yet is never listed for a new one.",
  },
];

export default function DataUsed() {
  return (
    <section className="section" data-tone="mist" aria-labelledby="data-title">
      <div className={`wrap ${s.grid}`}>
        <div className={s.reads}>
          <h2 id="data-title">What it reads</h2>
          <p className={`lead ${s.lead}`}>Records your fleet has already made. Nothing extra is collected for the analysis.</p>
          <dl className={s.list}>
            {READS.map((r) => (
              <div key={r.name}>
                <dt>{r.name}</dt>
                <dd>{r.text}</dd>
              </div>
            ))}
          </dl>
          <p className={s.own}>
            <strong>Only your own fleet.</strong> The models are fitted to your vehicles and nobody else&apos;s, and each person sees findings only
            for the vehicles their account can see.{" "}
            <Need>where the analysis runs and where fleet data is kept (country and hosting provider), in words we can publish</Need>
          </p>
        </div>

        <div className={s.never}>
          <h2 id="never-title">What it does not do</h2>
          <ul className={s.nots} aria-labelledby="never-title">
            {NEVER.map((n) => (
              <li key={n.name}>
                <strong>{n.name}</strong> {n.text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
