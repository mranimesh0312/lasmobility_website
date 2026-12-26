import Button from "@/components/ui/Button";
import s from "./AiSection.module.css";

/** What the AI screens do, and no more (V2-PLAN.md, section 5). */
const ROWS = [
  {
    reading: "A truck uses more fuel than its own past trips predict.",
    suggestion: "Smart Insights lists it, with the gap in litres.",
    decision: "You decide whether to check the vehicle or talk to the driver.",
  },
  {
    reading: "A vehicle stops somewhere it does not usually stop.",
    suggestion: "The stop is listed under Risk and Anomalies.",
    decision: "You decide whether it needs a question.",
  },
  {
    reading: "A truck covers more distance each day than its service booking allowed for.",
    suggestion: "Smart Insights says the service will fall due before the booked date.",
    decision: "You decide whether to move the booking.",
  },
  {
    reading: "A question typed to the assistant.",
    suggestion: "An answer looked up in your fleet data, or a drafted support ticket.",
    decision: "You confirm the ticket before it is raised.",
  },
];

export default function AiSection() {
  return (
    <section className={`section ${s.ai}`} data-tone="ink" aria-labelledby="ai-title">
      <div className={`wrap ${s.grid}`}>
        <div className={s.copy}>
          <h2 id="ai-title">
            It suggests.
            <br />A person decides.
          </h2>
          <p className="lead">Five analysis screens read the same trips, fuel and alerts you see, and point to what looks unusual. Nothing in the product acts on its own.</p>
          <Button href="/ai-intelligence" variant="secondary" icon="arrow-right">
            How the AI works
          </Button>
        </div>

        <div className={s.flow}>
          <p className={s.flowTitle}>
            <span>What goes in, what comes out</span>
            <span className="tag">Examples</span>
          </p>
          {/* Column headings for wide screens. Each cell carries its own label, so this row is for the eye only. */}
          <div className={s.heads} aria-hidden="true">
            <span>Reading in</span>
            <span>Suggestion out</span>
            <span>Who decides</span>
          </div>
          <ul className={s.rows}>
            {ROWS.map((r) => (
              <li key={r.reading}>
                <p>
                  <span className={s.key}>Reading in: </span>
                  {r.reading}
                </p>
                <p className={s.out}>
                  <span className={s.key}>Suggestion out: </span>
                  {r.suggestion}
                </p>
                <p>
                  <span className={s.key}>Who decides: </span>
                  {r.decision}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
