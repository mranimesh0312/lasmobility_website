import Link from "next/link";
import Vehicle, { VEHICLE_UNITS } from "@/components/art/Vehicle";
import Icon from "@/components/ui/Icon";
import { INDUSTRIES } from "@/data/site";
import s from "./IndustriesRoad.module.css";

/**
 * Eight kinds of fleet, each shown by its vehicle, parked on one road and
 * drawn to one scale. Phones stack the road in rows; nothing scrolls sideways.
 */
export default function IndustriesRoad() {
  const longest = Math.max(...INDUSTRIES.map((i) => VEHICLE_UNITS[i.vehicle]));
  return (
    <section className={`section ${s.industries}`} data-tone="mist" aria-labelledby="industries-title">
      <div className="wrap">
        <div className={`intro ${s.intro}`}>
          <h2 id="industries-title">Whatever you run, it is on this road.</h2>
          <p className="lead">Eight kinds of fleet use the same platform in different ways. Pick yours to see its daily problems and the features that deal with them.</p>
        </div>
      </div>
      <ul className={s.road}>
        {INDUSTRIES.map((ind) => (
          <li key={ind.slug} style={{ ["--len" as string]: VEHICLE_UNITS[ind.vehicle] / longest }}>
            <Link href={ind.href} className={s.item}>
              <span className={s.parked}>
                <Vehicle kind={ind.vehicle} className={s.vehicle} />
              </span>
              <span className={s.name}>
                {ind.name}
                <Icon name="arrow-right" size={18} />
              </span>
              <span className={s.line}>{ind.line}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
