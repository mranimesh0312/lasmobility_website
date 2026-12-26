import Link from "@/components/ui/NavLink";
import { Fragment, type CSSProperties } from "react";
import Vehicle, { VEHICLE_UNITS } from "@/components/art/Vehicle";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import { SITE } from "@/data/site";
import ArrowText from "../ArrowText";
import { INDUSTRY_CONTENT, hubMoments } from "../content";
import RoadPicker from "./RoadPicker";
import s from "./Hub.module.css";

const UNITS = INDUSTRY_CONTENT.map((c) => VEHICLE_UNITS[c.vehicle]);
const LONGEST = Math.max(...UNITS);
const TOTAL = UNITS.reduce((a, b) => a + b, 0);

const NAMES = Object.fromEntries(INDUSTRY_CONTENT.map((c) => [c.slug, c.name]));

const LIST = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Fleet tracking by industry",
  itemListElement: INDUSTRY_CONTENT.map((c, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: c.name,
    url: `${SITE.url}${c.href}`,
  })),
};

/**
 * The page's main visual and its control in one: eight vehicles, drawn to one
 * scale, parked along one road. Each is a radio button. The chosen vehicle's
 * panel opens under the road (under its own row on phones) and lists that
 * fleet's daily problems with the feature that deals with each.
 *
 * Every panel is in the page as sent and the choice is made by the radio
 * buttons themselves, so nothing here depends on scripts.
 */
export default function IndustriesHub() {
  return (
    <section className={s.top} data-tone="night" aria-labelledby="page-title">
      <div className={`wrap ${s.head}`}>
        <h1 id="page-title">Find your fleet on this road.</h1>
        <p className="lead">
          A tipper and a school bus have very different days. Pick the vehicle closest to yours to see what goes wrong in that day, and
          which feature deals with it.
        </p>
      </div>

      <div className={s.band} style={{ "--total": TOTAL, "--longest": LONGEST } as CSSProperties}>
        <span className={s.lane} aria-hidden="true" />
        <RoadPicker className={s.picker} label="Choose an industry" names={NAMES}>
          {INDUSTRY_CONTENT.map((c, i) => {
            const place = {
              "--c2": (i % 2) + 1,
              "--r2": 2 * Math.floor(i / 2) + 1,
              "--c4": (i % 4) + 1,
              "--r4": 2 * Math.floor(i / 4) + 1,
              "--c8": i + 1,
            } as CSSProperties;
            return (
              <div className={s.unit} key={c.slug} style={place}>
                <input className={s.radio} type="radio" name="industry" id={`road-${c.slug}`} value={c.slug} defaultChecked={i === 0} />
                <label className={s.item} htmlFor={`road-${c.slug}`}>
                  <span className={s.parked}>
                    <Vehicle kind={c.vehicle} className={s.vehicle} />
                  </span>
                  <span className={s.kerb} aria-hidden="true" />
                  <span className={s.plate}>
                    <span className={s.mark} aria-hidden="true">
                      <Icon name="check" size={14} />
                    </span>
                    <span>
                      {c.name.split(" ").map((word, k) => (
                        <Fragment key={word}>
                          {k > 0 ? " " : null}
                          <span className={s.word}>{word}</span>
                        </Fragment>
                      ))}
                    </span>
                  </span>
                </label>

                <section className={s.panel} data-tone="mist" aria-labelledby={`panel-${c.slug}`}>
                  <div className={s.panelInner}>
                    <div className={s.about}>
                      <h2 id={`panel-${c.slug}`}>{c.name}</h2>
                      <p className={s.aboutLine}>{c.line}</p>
                      <span className={s.close} aria-hidden="true">
                        <Vehicle kind={c.vehicle} className={s.big} />
                      </span>
                    </div>

                    <div className={s.problems}>
                      <p className={s.cols} aria-hidden="true">
                        <span>What goes wrong</span>
                        <span>The feature that deals with it</span>
                      </p>
                      <ul>
                        {hubMoments(c).map((m) => (
                          <li key={m.time}>
                            <p className={s.problem}>
                              <span className="visually-hidden">Problem: </span>
                              {m.problem}
                            </p>
                            <div className={s.answer}>
                              <Link className={s.feature} href={m.answer.href}>
                                <ArrowText>{m.answer.label}</ArrowText>
                              </Link>
                              <p>{m.shows}</p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Button href={c.href} icon="arrow-right" className={s.follow}>
                      {c.follow}
                    </Button>
                  </div>
                </section>
              </div>
            );
          })}
        </RoadPicker>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(LIST) }} />
    </section>
  );
}
