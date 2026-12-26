import DemoForm from "@/components/shell/DemoForm";
import Icon from "@/components/ui/Icon";
import Need from "@/components/ui/Need";
import { COMPANY } from "@/data/company";
import { NEXT_STEPS } from "@/data/demoSteps";
import s from "./Contact.module.css";

/**
 * The first screen of the contact page: the heading, the four-field form, the
 * direct lines and what follows a request. On a phone the form comes straight
 * after the heading; on a wide screen it stands beside everything else.
 */
export default function ContactTop() {
  return (
    <section className={s.top} data-tone="night" aria-labelledby="contact-title">
      <div className={`wrap ${s.grid}`}>
        <div className={s.head}>
          <h1 id="contact-title">Book a demo, or just call.</h1>
          <p className="lead">Four fields. We call or email you back.</p>
        </div>

        {/* "Book a demo" links without scripts point here: /contact#demo. */}
        <div className={s.card} data-tone="white" id="demo">
          <h2 className={s.cardTitle}>Your details</h2>
          <DemoForm source="contact page" idPrefix="contact" />
        </div>

        <div className={s.side}>
          <address className={s.direct}>
            <a href={COMPANY.phoneHref}>
              <span className={s.directLabel}>Call</span>
              <span className={`${s.directValue} num`}>{COMPANY.phone}</span>
              <Icon name="phone" size={22} />
            </a>
            <a href={COMPANY.emailHref}>
              <span className={s.directLabel}>Email</span>
              <span className={s.directValue}>{COMPANY.email}</span>
              <Icon name="mail" size={22} />
            </a>
          </address>

          <div>
            <h2 className={s.nextTitle}>What happens next</h2>
            <ol className={s.next}>
              {NEXT_STEPS.map((step, i) => (
                <li key={step.title}>
                  <strong>{step.title}</strong> {step.before}
                  {i === 0 ? (
                    <>
                      {" "}
                      <Need>the reply time we can promise here, for example &ldquo;within one business day&rdquo;</Need>
                    </>
                  ) : null}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
