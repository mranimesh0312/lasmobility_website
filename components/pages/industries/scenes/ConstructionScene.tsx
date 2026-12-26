import type { CSSProperties } from "react";
import RoadLine from "@/components/art/RoadLine";
import Vehicle from "@/components/art/Vehicle";
import Icon from "@/components/ui/Icon";
import s from "./ConstructionScene.module.css";

/** One road per row: the site and the access road stack on phones, and share a row from 64em. */
const ROWS = [0, 1];

/**
 * Construction: the site drawn as a polygon geofence, at night. Three machines
 * stand inside it with the ignition off. A fourth has started and left.
 */
export default function ConstructionScene() {
  return (
    <div className={s.scene}>
      <p className={`wrap ${s.caption}`}>
        <span className="tag">Example night</span>
        <span className="num">Site geofence, 22:40</span>
      </p>

      <div className={s.plan}>
        <div className={s.site}>
          <svg className={s.fence} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <polygon className={s.area} points="0.5,100 0.5,40 10,3 80,3 99.5,32 99.5,100" />
            <polyline className={s.edge} points="0.5,100 0.5,40 10,3 80,3 99.5,32 99.5,100" />
          </svg>
          <div className={s.board}>
            <p className={s.fenceName}>Geofence: site boundary</p>
            <p className={s.count}>
              <span className="num">3</span> inside
            </p>
            <p className={s.state}>Tipper, tanker and pickup. Ignition off.</p>
          </div>
          <div className={s.parked} aria-hidden="true">
            <Vehicle kind="tipper" scaled />
            <Vehicle kind="tanker" scaled />
            <Vehicle kind="pickup" scaled />
          </div>
        </div>

        <div className={s.outside}>
          <div className={s.board}>
            <p className={s.fenceName}>Access road</p>
            <p className={s.count}>
              <span className="num">1</span> outside
            </p>
            <p className={`num ${s.state}`}>Tipper HR 55 T 2207</p>
            <ul className={s.alerts}>
              <li>
                <span className="tag" data-kind="warn">
                  <Icon name="alert" size={14} />
                  Ignition on
                </span>
                <span className="num">22:38</span>
              </li>
              <li>
                <span className="tag" data-kind="warn">
                  <Icon name="alert" size={14} />
                  Geofence exit
                </span>
                <span className="num">22:40</span>
              </li>
            </ul>
          </div>
          <Vehicle kind="tipper" className={s.gone} scaled />
        </div>

        {ROWS.map((row) => (
          <div key={row} className={s.road} style={{ "--row": row } as CSSProperties} aria-hidden="true">
            <RoadLine className={s.lane} />
          </div>
        ))}
      </div>
    </div>
  );
}
