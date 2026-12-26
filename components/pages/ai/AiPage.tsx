import DemoCall from "@/components/shell/DemoCall";
import Later from "@/components/ui/Later";
import Assistant from "./Assistant";
import Bench from "./Bench";
import DataUsed from "./DataUsed";
import Questions from "./Questions";
import Screens from "./Screens";
import s from "./AiPage.module.css";

/**
 * /ai-intelligence. The order follows the owner's brief: a real reading going
 * in and the suggestion coming out (the bench), what data is used, the five
 * screens, the assistant, questions, then the demo call.
 *
 * Every statement about the product on this page was read in the product
 * source before it was written here. Nothing on the page claims the AI acts.
 */
export default function AiPage() {
  return (
    <>
      <section className={s.top} data-tone="night" aria-labelledby="page-title">
        <div className={`wrap ${s.topInner}`}>
          <h1 id="page-title">What the AI does, and where it stops.</h1>
          <p className="lead">
            Five analysis screens read your own trips, fuel, stops and service records, and point to what looks unusual. What to do about it
            is left to a person.
          </p>
        </div>
      </section>

      <section className={s.bench} data-tone="night" aria-labelledby="bench-title">
        <div className="wrap">
          <div className={s.benchHead}>
            <h2 id="bench-title">Follow one reading to a decision</h2>
            <span className="tag">Demo data</span>
            <p>Pick a reading. The charts are drawn for this page; the suggestions are in the product&apos;s own words.</p>
          </div>
          <Bench />
        </div>
      </section>

      <Later>
        <DataUsed />
      </Later>
      <Later>
        <Screens />
      </Later>
      <Later>
        <Assistant />
      </Later>
      <Later>
        <Questions />
      </Later>
      <Later>
        <DemoCall source="ai" />
      </Later>
    </>
  );
}
