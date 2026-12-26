import Link from "@/components/ui/NavLink";
import Vehicle from "@/components/art/Vehicle";
import DemoButton from "@/components/shell/DemoButton";
import DemoCall from "@/components/shell/DemoCall";
import Button from "@/components/ui/Button";
import Later from "@/components/ui/Later";
import Need from "@/components/ui/Need";
import { FEATURES, featureBySlug, type FeatureLink } from "@/data/site";
import s from "./ComingSoon.module.css";

interface Entry {
  feature: FeatureLink;
  /** What it is, in one sentence. */
  what: string;
}

/** One sentence on each planned item. Without one, the line from the feature data is used. */
const PLANNED_COPY: Record<string, string> = {
  "dash-cam-dvr": "Video from the vehicle, shown beside the trip it was recorded on.",
};

/**
 * What is planned and not in the product today. Read from the site's feature
 * data: a feature marked "planned" there appears here, and one marked "live"
 * does not.
 */
const PLANNED: Entry[] = FEATURES.filter((f) => f.status === "planned").map((feature) => ({
  feature,
  what: PLANNED_COPY[feature.slug] ?? `${feature.line}.`,
}));

/** These were on this page while they were being built. They are in the product now. */
const ARRIVED: Entry[] = ["fuel-monitoring", "temperature-monitoring", "driver-identification"]
  .map((slug) => featureBySlug(slug))
  .filter((f): f is FeatureLink => f !== undefined && f.status === "live")
  .map((feature) => ({ feature, what: `${feature.line}.` }));

interface LedgerProps {
  title: string;
  id: string;
  entries: Entry[];
  status: string;
  kind?: "ok";
}

/** A ruled list read like a ledger: the item, what it is, and where it stands. */
function Ledger({ title, id, entries, status, kind }: LedgerProps) {
  return (
    <div className={s.ledger}>
      <h3 id={id} className={s.ledgerTitle}>
        {title}
      </h3>
      {/* Column names for the eye. Each row says the same in words. */}
      <p className={s.columns} aria-hidden="true">
        <span>Item</span>
        <span>What it is</span>
        <span>Status</span>
      </p>
      <ul className={s.rows} aria-labelledby={id}>
        {entries.map(({ feature, what }) => (
          <li key={feature.slug} className={s.row}>
            <Link href={feature.href} className={s.item}>
              {feature.name}
            </Link>
            <span className={s.what}>{what}</span>
            <span className={s.status}>
              <span className="visually-hidden">Status: </span>
              <span className="tag" data-kind={kind}>
                {status}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function ComingSoon() {
  const names = PLANNED.map((e) => e.feature.name).join(", ");

  return (
    <>
      <section className={s.top} data-tone="night" aria-labelledby="soon-title">
        <div className={`wrap ${s.topGrid}`}>
          <div className={s.copy}>
            <h1 id="soon-title">Coming soon. Not here yet.</h1>
            <p className="lead">
              What is planned and not in the product today.{names ? ` On the list now: ${names}.` : " Nothing is on the list now."} No dates are
              promised.
            </p>
            <div className={s.actions}>
              <DemoButton source="coming soon">Tell us what you need</DemoButton>
              <Button href="/features" variant="secondary" icon={null}>
                What the product does today
              </Button>
            </div>
          </div>

          {/* The page's one drawing: the truck is solid, the part that is only planned is dashed. */}
          <figure className={s.figure}>
            <div
              className={s.drawing}
              role="img"
              aria-label="A truck drawn in solid shapes. A camera on its windscreen and the stretch of road it would see are drawn in dashed lines, because the dash cam is planned."
            >
              <Vehicle kind="truck" scaled />
              <svg className={s.plan} viewBox="0 0 400 114" focusable="false" aria-hidden="true">
                <path className={s.ground} d="M0 110.5H400" />
                <path className={s.view} d="M214 44 395.9 10.3A185 185 0 0 1 390.9 98.1Z" />
                <rect className={s.cam} x="202" y="40.5" width="12" height="7" rx="1.5" />
                <circle className={s.lens} cx="214" cy="44" r="2.2" />
              </svg>
              <span className={`tag ${s.planTag}`} aria-hidden="true">
                Planned
              </span>
            </div>
            <figcaption className={s.caption}>Solid: in the product today. Dashed: planned.</figcaption>
          </figure>
        </div>
      </section>

      <Later>
        <section className="section" data-tone="mist" aria-labelledby="list-title">
          <div className={`wrap ${s.listGrid}`}>
            <div className={s.listCopy}>
              <h2 id="list-title">The list.</h2>
              <p>Planned means we intend to build it. It is not available yet, and we do not promise a date.</p>
              <p>
                Everything on the <Link href="/features">features pages</Link> is in the product today, unless the page says it is planned.
              </p>
            </div>

            <div className={s.ledgers}>
              {PLANNED.length > 0 ? (
                <Ledger title="Planned" id="planned-title" entries={PLANNED} status="Planned" />
              ) : (
                <p>Nothing is on the list now.</p>
              )}
              <p className={s.devNote}>
                <Need>
                  confirm what the dash cam will do, so it can be listed here. The old page said: event-triggered clips; front, cabin and rear
                  cameras; GPS position and speed on every clip; footage next to alerts
                </Need>
              </p>
              <p className={s.devNote}>
                <Need>anything else that is planned and should be listed here, with one line on what it is</Need>
              </p>
              {ARRIVED.length > 0 ? (
                <Ledger title="Was on this list, now in the product" id="arrived-title" entries={ARRIVED} status="In the product" kind="ok" />
              ) : null}
            </div>
          </div>
        </section>
      </Later>

      <Later>
        <DemoCall
          source="coming soon"
          title="Need something that is not on the list?"
          text="Book a demo and tell us on the call. We show you what the product does today, and say plainly what it does not."
        />
      </Later>
    </>
  );
}
