import { COMPANY } from "@/data/company";
import DemoForm from "./DemoForm";
import s from "./DemoCall.module.css";

interface DemoCallProps {
  title?: string;
  text?: string;
  /** Page name for the request email. */
  source?: string;
}

/**
 * The demo call section that closes a page: what happens after you ask, the
 * direct line, and the four-field form itself.
 */
export default function DemoCall({
  title = "See it with your own fleet in mind.",
  text = "Tell us how many vehicles you run. We will show you the product on a call, on the parts that matter to you.",
  source = "page end",
}: DemoCallProps) {
  return (
    <section className={`section ${s.call}`} data-tone="teal" aria-labelledby="demo-call-title">
      <div className={`wrap ${s.grid}`}>
        <div className={s.copy}>
          <h2 id="demo-call-title">{title}</h2>
          <p className={s.text}>{text}</p>

          <h3 className={s.nextTitle}>What happens next</h3>
          <ol className={s.next}>
            <li>
              <strong>We reply within one business day.</strong> By phone or email, whichever you prefer.
            </li>
            <li>
              <strong>We ask about your fleet.</strong> Vehicle types, where they run, and what you want to fix first.
            </li>
            <li>
              <strong>We show you the product live.</strong> A call with a screen share, not a slide deck.
            </li>
          </ol>

          <p className={s.direct}>
            Rather talk now? Call <a href={COMPANY.phoneHref}>{COMPANY.phone}</a> or write to{" "}
            <a href={COMPANY.emailHref}>{COMPANY.email}</a>.
          </p>
        </div>

        <div className={s.card} data-tone="white">
          <h3>Book a demo</h3>
          <DemoForm source={source} idPrefix="call" />
        </div>
      </div>
    </section>
  );
}
