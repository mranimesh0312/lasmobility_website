import Link from "@/components/ui/NavLink";
import { COMPANY_LINKS, FEATURES } from "@/data/site";
import ArrowText from "../ArrowText";
import { INDUSTRY_CONTENT } from "../content";
import s from "./ByFeature.module.css";

/** Pages that cover a feature in their questions, not in their day. */
const ALSO: Record<string, string[]> = {
  "temperature-monitoring": ["logistics-transport", "specialized-fleets"],
};

/** Each live feature with the industries whose pages lean on it, read from the same content the pages use. */
const ROWS = FEATURES.filter((f) => f.status === "live").map((f) => ({
  feature: f,
  fleets: INDUSTRY_CONTENT.filter((c) => c.day.moments.some((m) => m.answer.href === f.href) || ALSO[f.slug]?.includes(c.slug)),
}));

const CONTACT = COMPANY_LINKS.find((l) => l.name === "Contact")?.href ?? "/contact";

/**
 * The second way in: a visitor who knows the feature they want sees which
 * fleets use it. It also puts all eight industry links on the page in plain
 * sight, whatever is chosen on the road above.
 */
export default function ByFeature() {
  return (
    <section className="section" data-tone="white" aria-labelledby="by-feature-title">
      <div className={`wrap ${s.split}`}>
        <div className={s.copy}>
          <h2 id="by-feature-title">Or start from the feature.</h2>
          <p className="lead">
            Every fleet runs on the same platform. What differs is the part that matters most. Each feature here lists the fleets whose day
            leans on it.
          </p>
          <div className={s.other}>
            <p>Your fleet is not on the road above? The product has 27 vehicle types, from cars and buses to excavators and ambulances.</p>
            <Link className={s.tell} href={CONTACT}>
              <ArrowText>Tell us what you run</ArrowText>
            </Link>
          </div>
        </div>

        <ul className={s.features}>
          {ROWS.map(({ feature, fleets }) => (
            <li key={feature.slug}>
              <div className={s.what}>
                <Link className={s.name} href={feature.href}>
                  <ArrowText size={20}>{feature.name}</ArrowText>
                </Link>
                <p className={s.line}>{feature.line}</p>
              </div>
              <p className={s.usedBy}>
                <span className="visually-hidden">Used in the day of: </span>
                {fleets.map((c) => (
                  <Link key={c.slug} href={c.href}>
                    {c.name}
                  </Link>
                ))}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
