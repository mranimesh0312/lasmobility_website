import Link from "@/components/ui/NavLink";
import RoadLine from "@/components/art/RoadLine";
import Vehicle from "@/components/art/Vehicle";
import Icon from "@/components/ui/Icon";
import { COMPANY } from "@/data/company";
import s from "./NotFound.module.css";

/** The main sections of the site, as plain links. */
const PLACES = [
  { href: "/", name: "Home" },
  { href: "/features", name: "Features" },
  { href: "/rent360", name: "Rent360" },
  { href: "/solutions", name: "Solutions" },
  { href: "/industries", name: "Industries" },
  { href: "/contact", name: "Contact" },
];

/**
 * Shown for any address no page claims. The drawing is a road that stops: a
 * van has pulled up at the barrier, and past it the road is only an outline.
 */
export default function NotFound() {
  return (
    <section className={s.page} data-tone="night" aria-labelledby="missing-title">
      <div className={s.scene} aria-hidden="true">
        <RoadLine className={s.built}>
          <div className={s.atEnd}>
            <Vehicle kind="van" scaled />
            <span className={s.marker}>
              <span className={s.plate}>404</span>
              <span className={s.post} />
            </span>
            <svg className={s.barrier} viewBox="0 0 70 46" focusable="false">
              <path className={s.leg} d="M9 4h4v38H9ZM57 4h4v38h-4ZM3 42h16v4H3ZM51 42h16v4H51Z" />
              <path className={s.board} d="M0 7h70v11H0ZM0 24h70v11H0Z" />
              <path
                className={s.stripe}
                d="M6 18l8-11h8l-8 11ZM22 18l8-11h8l-8 11ZM38 18l8-11h8l-8 11ZM54 18l8-11h8l-8 11ZM6 35l8-11h8l-8 11ZM22 35l8-11h8l-8 11ZM38 35l8-11h8l-8 11ZM54 35l8-11h8l-8 11Z"
              />
            </svg>
            <span className={s.unbuilt} />
          </div>
        </RoadLine>
      </div>

      <div className={`wrap ${s.grid}`}>
        <div className={s.copy}>
          <h1 id="missing-title">This page is not on the map.</h1>
          <p className="lead">There is no page at this address (error 404). The link may be old, or the address may be mistyped.</p>
          <p className={s.call}>
            Looking for something in particular? Call <a href={COMPANY.phoneHref}>{COMPANY.phone}</a>.
          </p>
        </div>

        <div>
          <h2 className={s.placesTitle} id="places-title">
            Try one of these
          </h2>
          <ul className={s.places} aria-labelledby="places-title">
            {PLACES.map((p) => (
              <li key={p.href}>
                <Link href={p.href} className={s.place}>
                  {p.name}
                  <Icon name="arrow-right" size={20} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
