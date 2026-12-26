import Need from "@/components/ui/Need";
import DraftTicket from "./DraftTicket";
import s from "./Assistant.module.css";

/* The chat assistant: what it can look up, and the one thing it can draft.
   The panel's name, its note, the first question, both answers' sentence
   forms and the draft card's wording are the product's own (assistant strings
   in frontend-angular/src/assets/i18n/en.json; replies in
   backend/internal/api/handlers/ai_fast_path.go and ai_ticket_draft.go).
   The numbers and the vehicle are demo data. */

const CAN = [
  "Look up vehicles and where they are now, trips and distance, alerts, driver activity, fuel events, service history, geofence events and support tickets.",
  "Name the lookups behind each answer, on a line that starts “Based on”.",
  "Draft a support ticket for you to read, then create or cancel.",
];

const CANNOT = [
  "Change anything. Every lookup is read-only.",
  "Create a ticket. Only your press on “Create ticket” does that.",
  "Send a command to a vehicle, or immobilize one.",
  "See more than you can. It works with the permissions of the person asking.",
];

const SUBJECT = "Fuel level on HR 55 AB 1021 reads zero after refuelling";

export default function Assistant() {
  return (
    <section className="section" data-tone="white" aria-labelledby="assistant-title">
      <div className={`wrap ${s.grid}`}>
        <div className={s.copy}>
          <h2 id="assistant-title">The assistant looks things up</h2>
          <p className="lead">
            Ask about your fleet in plain words. It answers from read-only lookups of your own data and names the ones it used.
          </p>

          <div className={s.lists}>
            <div>
              <h3>It can</h3>
              <ul>
                {CAN.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3>It cannot</h3>
              <ul>
                {CANNOT.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </div>

          <p className={s.how}>
            Common questions, such as how many vehicles are moving, are answered by a direct lookup. Other questions go to a language model.
            It is given the question and the results of the lookups it asks for, never the database itself.{" "}
            <Need>which language model service the assistant uses, where it runs and what it keeps, in words we can publish</Need>
          </p>
        </div>

        <div className={s.panel}>
          <div className={s.panelHead}>
            <div>
              <p className={s.panelName}>Fleet Assistant</p>
              <p className={s.panelNote}>Answers come from your own fleet data only.</p>
            </div>
            <span className="tag">Demo data</span>
          </div>

          <ol className={s.talk} aria-label="An example conversation with the assistant">
            <li className={s.asked}>
              <span className="visually-hidden">You: </span>
              How many vehicles are moving right now?
            </li>
            <li className={s.answer}>
              <span className="visually-hidden">Assistant: </span>
              <p className="num">Of 20 vehicles: 12 moving, 3 idling with the ignition on, 4 stopped and 1 not reporting recently.</p>
              <p className={s.based}>
                Based on: Live fleet status <span className="tag">direct lookup</span>
              </p>
            </li>
            <li className={s.asked}>
              <span className="visually-hidden">You: </span>
              Raise a ticket: {SUBJECT}
            </li>
            <li className={s.answer}>
              <span className="visually-hidden">Assistant: </span>
              <p>
                I&apos;ve prepared a draft ticket: &quot;{SUBJECT}&quot; (fuel, medium priority). Review it below and confirm to create it.
              </p>
            </li>
          </ol>

          <DraftTicket subject={SUBJECT} />
        </div>
      </div>
    </section>
  );
}
