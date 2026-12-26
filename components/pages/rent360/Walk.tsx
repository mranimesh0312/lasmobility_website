import DemoButton from "@/components/shell/DemoButton";
import Button from "@/components/ui/Button";
import Enlarge from "./Enlarge";
import NextStep from "./NextStep";
import { R } from "./screens/data";
import { STEPS } from "./steps";
import s from "./Walk.module.css";

const GROUP = "rent360-step";

/**
 * The page's first screen and its one main visual: a single rental, followed
 * through seven moments, with the product's own page drawn at each.
 *
 * Every step, its text and its screen are in the HTML. On a wide screen a list
 * of radio buttons picks which step shows, and CSS does the picking, so it
 * works before any script runs. On a phone, and in a browser without :has(),
 * the steps are simply stacked in order: the screen, then the two short texts.
 *
 * The line that describes the example rental sits with the list of its steps
 * on a wide screen, and above the first step on a phone.
 */
export default function Walk() {
  return (
    <section className={s.walk} data-tone="night" aria-labelledby="rent360-title">
      <div className={`wrap ${s.grid}`}>
        <header className={s.head}>
          <p className={s.name}>
            Rent360 <span>Rental and leasing desk</span>
          </p>
          <h1 id="rent360-title">Follow one rental from enquiry to invoice.</h1>
          <p className={`lead ${s.lead}`}>
            Rent360 is the rental desk inside LAS Mobility. Each screen below is the product&rsquo;s own page, redrawn with
            example data.
          </p>
          <div className={s.cta}>
            <DemoButton source="rent360" />
            <Button href="#film" variant="quiet" iconBefore="play">
              Watch the film
            </Button>
          </div>
        </header>

        <div className={s.pick}>
          <p className={s.example}>
            <span className="tag">Example rental</span> A corporate customer, hatchback {R.plate}, Tue 08:00 to Fri 18:00.
          </p>
          <fieldset className={s.steps}>
            <legend className="visually-hidden">Show a step of the rental</legend>
            {STEPS.map((step, i) => (
              <div className={s.step} key={step.id}>
                <input
                  className={`visually-hidden ${s.radio}`}
                  type="radio"
                  name={GROUP}
                  id={`${GROUP}-${step.id}`}
                  value={step.id}
                  defaultChecked={i === 0}
                />
                <label className={s.stepLabel} htmlFor={`${GROUP}-${step.id}`}>
                  <span className={s.stepWhen}>{step.when}</span>
                  <span className={s.stepTitle}>{step.title}</span>
                </label>
              </div>
            ))}
          </fieldset>
          <NextStep group={GROUP} steps={STEPS.map(({ id, title }) => ({ id, title }))} />
        </div>

        <div className={s.stage}>
          <div className={s.panels}>
            {STEPS.map((step) => (
              <article className={s.panel} data-step={step.id} key={step.id} aria-labelledby={`rent360-h-${step.id}`}>
                <header className={s.panelHead}>
                  <p className={s.when}>{step.when}</p>
                  <h2 id={`rent360-h-${step.id}`}>{step.title}</h2>
                </header>
                <Enlarge title={`${step.title}: ${step.page}`} caption={step.notice}>
                  <step.Screen />
                </Enlarge>
                <dl className={s.facts}>
                  <div>
                    <dt>At the desk</dt>
                    <dd>{step.desk}</dd>
                  </div>
                  <div>
                    <dt>Kept by the system</dt>
                    <dd>{step.kept}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
