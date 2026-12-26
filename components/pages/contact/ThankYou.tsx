import Link from "@/components/ui/NavLink";
import Icon from "@/components/ui/Icon";
import Later from "@/components/ui/Later";
import Need from "@/components/ui/Need";
import { COMPANY } from "@/data/company";
import { NEXT_STEPS } from "@/data/demoSteps";
import s from "./ThankYou.module.css";

/** Three places worth a look while the request is with us. */
const NEXT_PAGES = [
  { href: "/features", name: "Features", line: "What the product does, one part of the vehicle at a time." },
  { href: "/rent360", name: "Rent360", line: "The rental desk: quotation, booking, agreement, handover and invoice." },
  { href: "/industries", name: "Industries", line: "The problems each kind of fleet meets every day." },
];

/**
 * Shown after a demo request is accepted. It also has to make sense to someone
 * who opens the address directly, so the last line says where the form is.
 */
export default function ThankYou() {
  return (
    <>
      <section className={s.top} data-tone="night" aria-labelledby="thanks-title" tabIndex={-1}>
        <div className={`wrap ${s.grid}`}>
          <div className={s.copy}>
            <h1 id="thanks-title">Request received.</h1>
            <p className="lead">We have your details. Nothing else is needed from you for now.</p>
            <p className={s.urgent}>
              Is it urgent? Call <a href={COMPANY.phoneHref}>{COMPANY.phone}</a> or write to{" "}
              <a href={COMPANY.emailHref}>{COMPANY.email}</a>.
            </p>
          </div>

          {/* The page's one drawing: the road ahead. The stretch already
              covered is a solid line; what is still to come is dashed. */}
          <div className={s.route}>
            <h2 className={s.routeTitle}>What happens next</h2>
            <ol className={s.stops}>
              <li className={s.stop} data-done="">
                <span className={s.pin} aria-hidden="true">
                  <Icon name="check" size={18} />
                </span>
                <strong>Your request reached us.</strong>
                <span>
                  <span className="visually-hidden">Done. </span>Name, phone, email and fleet size.
                </span>
              </li>
              {NEXT_STEPS.map((step, i) => (
                <li key={step.title} className={s.stop}>
                  <span className={s.pin} aria-hidden="true" />
                  <strong>{step.title}</strong>
                  <span>
                    {step.after}
                    {i === 0 ? (
                      <>
                        {" "}
                        <Need>the reply time we can promise here, for example &ldquo;within one business day&rdquo;</Need>
                      </>
                    ) : null}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <Later>
        <section className="section-tight" data-tone="mist" aria-labelledby="more-title">
          <div className={`wrap ${s.moreGrid}`}>
            <h2 id="more-title" className={s.moreTitle}>
              While you wait.
            </h2>
            <div>
              <ul className={s.links}>
                {NEXT_PAGES.map((p) => (
                  <li key={p.href}>
                    <Link href={p.href} className={s.link}>
                      <span className={s.linkName}>{p.name}</span>
                      <span className={s.linkLine}>{p.line}</span>
                      <Icon name="arrow-right" size={22} className={s.linkArrow} />
                    </Link>
                  </li>
                ))}
              </ul>
              <p className={s.direct}>
                Opened this page without sending a request? The form is on the <Link href="/contact">contact page</Link>.
              </p>
            </div>
          </div>
        </section>
      </Later>
    </>
  );
}
