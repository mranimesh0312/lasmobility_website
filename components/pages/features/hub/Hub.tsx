import DemoCall from "@/components/shell/DemoCall";
import Later from "@/components/ui/Later";
import { FEATURES } from "@/data/site";
import Cutaway from "./Cutaway";
import FeatureRow from "./FeatureRow";
import { PLATFORM_FACTS, featuresOf } from "./parts";
import s from "./Hub.module.css";

/** What every feature shares. Each line is on the checked list in V2-PLAN.md, section 5. */
const SHARED = [
  { term: "One sign-in", text: "Every feature is part of the same product. You sign in once and they are all there." },
  { term: "Roles and permissions", text: "Each role has its own permissions, module by module." },
  { term: "12 languages", text: "Including Arabic, set right to left." },
  {
    term: "46 standard reports",
    text: "In nine categories, with a builder for your own, scheduled email delivery and export to PDF, Excel, CSV and Word.",
  },
];

/**
 * The features page. Its main visual is the truck with its near wall taken
 * off: pick a part to see what it reads and the feature built on it. The two
 * features that are not fitted in the vehicle sit under the drawing, and every
 * feature is listed again as a plain link further down.
 */
export default function Hub() {
  const platform = featuresOf("platform");
  const live = FEATURES.filter((f) => f.status === "live").length;
  const planned = FEATURES.length - live;

  return (
    <>
      <section className={s.top} data-tone="night" aria-labelledby="page-title">
        <div className="wrap">
          <div className={s.masthead}>
            <h1 id="page-title">Features, part by part.</h1>
            <p className="lead">
              Most features start with something fitted in the vehicle: a tracker, a fuel probe, a temperature probe, a driver key. Pick a
              part to see what it reads.
            </p>
          </div>

          <Cutaway />

          <div className={s.platform}>
            <div className={s.platformHead}>
              <h2>On the platform</h2>
              <p>Two features are not fitted in the vehicle. You set them up on the platform.</p>
            </div>
            <ul className={s.platformList}>
              {platform.map((f) => (
                <li key={f.slug}>
                  <FeatureRow feature={f} />
                  <p className={s.platformFact}>{PLATFORM_FACTS[f.slug]}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Every feature as an ordinary link. Kept out of `Later` on purpose: the
          list has to be in its place in the page's own markup, scripts or not. */}
      <section className="section" data-tone="white" aria-labelledby="all-title">
        <div className="wrap">
          <div className={s.allHead}>
            <h2 id="all-title">All features</h2>
            <p className="num">
              {live} in the product today{planned ? `, ${planned} planned` : ""}.
            </p>
          </div>
          <ul className={s.allList}>
            {FEATURES.map((f) => (
              <li key={f.slug}>
                <FeatureRow feature={f} wide />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Later>
        <section className="section" data-tone="mist" aria-labelledby="shared-title">
          <div className={`wrap ${s.shared}`}>
            <div className={s.sharedHead}>
              <h2 id="shared-title">One platform under every feature.</h2>
              <p className="lead">Whichever part you start from, the rest is the same for all of them.</p>
            </div>
            <dl className={s.sharedList}>
              {SHARED.map((item) => (
                <div key={item.term} className={s.sharedRow}>
                  <dt className="num">{item.term}</dt>
                  <dd>{item.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <DemoCall source="features hub" />
      </Later>
    </>
  );
}
