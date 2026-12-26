import { COMPANY } from "@/data/company";
import { NEXT_STEPS } from "@/data/demoSteps";
import DemoForm from "./DemoForm";
import s from "./DemoCall.module.css";

interface DemoCallProps {
  title?: string;
  text?: string;
  /** Page name for the request email. */
  source?: string;
  /** Heading on the form card. */
  cardTitle?: string;
  /** Text on the send button. */
  submitLabel?: string;
}

/**
 * The demo call section that closes a page: what happens after you ask, the
 * direct line, and the four-field form itself.
 */
export default function DemoCall({
  title = "See it with your own fleet in mind.",
  text = "Tell us how many vehicles you run. We will show you the product on a call, on the parts that matter to you.",
  source = "page end",
  cardTitle = "Book a demo",
  submitLabel,
}: DemoCallProps) {
  return (
    <section className={`section ${s.call}`} data-tone="teal" aria-labelledby="demo-call-title">
      <div className={`wrap ${s.grid}`}>
        <div className={s.copy}>
          <h2 id="demo-call-title">{title}</h2>
          <p className={s.text}>{text}</p>

          <h3 className={s.nextTitle}>What happens next</h3>
          <ol className={s.next}>
            {NEXT_STEPS.map((step) => (
              <li key={step.title}>
                <strong>{step.title}</strong> {step.before}
              </li>
            ))}
          </ol>

          <p className={s.direct}>
            Rather talk now? Call <a href={COMPANY.phoneHref}>{COMPANY.phone}</a> or write to{" "}
            <a href={COMPANY.emailHref}>{COMPANY.email}</a>.
          </p>
        </div>

        <div className={s.card} data-tone="white">
          <h3>{cardTitle}</h3>
          <DemoForm source={source} idPrefix="call" submitLabel={submitLabel} />
        </div>
      </div>
    </section>
  );
}
