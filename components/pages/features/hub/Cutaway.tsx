import type { CSSProperties } from "react";
import Icon from "@/components/ui/Icon";
import FeatureRow from "./FeatureRow";
import PartPicker from "./PartPicker";
import TruckCutaway from "./TruckCutaway";
import { PARTS, featuresOf, type PartId } from "./parts";
import s from "./Cutaway.module.css";

/**
 * The features page's main visual: the truck drawing with five parts to pick.
 *
 * One set of real radio buttons does all the work, with no script: choosing a
 * part restyles it in the drawing and shows its panel (all in the stylesheet).
 * On a phone the five names are a plain list under the drawing and the panel
 * opens under the chosen row. From tablets up the names sit on the drawing, at
 * the ends of lines that run to each part, and the panel has its own place.
 */

const W = 1230;
const H = 680;

/** Where each name sits on the drawing (drawing units), above or below the truck. */
const NAME_AT: Record<PartId, { x: number; y: number; side: "top" | "bottom" }> = {
  cargo: { x: 690, y: 124, side: "top" },
  driver: { x: 926, y: 124, side: "top" },
  camera: { x: 1120, y: 138, side: "top" },
  tank: { x: 612, y: 586, side: "bottom" },
  tracker: { x: 1150, y: 586, side: "bottom" },
};

/**
 * The area of the drawing that picks each part when clicked: x, y, width,
 * height. Later ones lie on top. Each is at least 44px both ways at every
 * width where the drawing can be clicked.
 */
const SPOTS: [PartId, number, number, number, number][] = [
  ["cargo", 300, 164, 488, 270],
  ["tank", 510, 440, 200, 96],
  ["driver", 872, 244, 150, 204],
  ["camera", 946, 150, 110, 92],
  ["tracker", 1020, 316, 104, 96],
];

const pct = (value: number, of: number) => `${((value / of) * 100).toFixed(3)}%`;

export default function Cutaway() {
  return (
    <PartPicker className={s.cut}>
      <div className={s.art}>
        <TruckCutaway />
        {SPOTS.map(([id, x, y, w, h]) => (
          <label
            key={id}
            htmlFor={`part-${id}`}
            className={s.spot}
            aria-hidden="true"
            style={{ left: pct(x, W), top: pct(y, H), width: pct(w, W), height: pct(h, H) }}
          />
        ))}
      </div>

      <div className={s.parts} role="radiogroup" aria-label="Parts of the vehicle">
        {PARTS.map((part) => {
          const at = NAME_AT[part.id];
          const features = featuresOf(part.id);
          return (
            <div key={part.id} className={s.part} data-part={part.id}>
              <input className={`visually-hidden ${s.radio}`} type="radio" name="vehicle-part" id={`part-${part.id}`} value={part.id} />
              <label
                htmlFor={`part-${part.id}`}
                className={s.pick}
                data-side={at.side}
                style={{ "--x": ((at.x / W) * 100).toFixed(3), "--y": ((at.y / W) * 100).toFixed(3) } as CSSProperties}
              >
                <span className={s.pickDot} aria-hidden="true" />
                {/* The spaces keep the words apart when the label is read out as one name. */}
                <span className={s.pickText}>
                  <span className={s.pickName}>{part.name}</span>{" "}
                  <span className={s.pickWhere}>{part.where}</span>
                </span>{" "}
                {part.planned ? <span className={`tag ${s.pickTag}`}>Planned</span> : null}
                <Icon name="chevron-down" size={22} className={s.pickMark} />
              </label>

              <div className={s.panel}>
                <p className={s.panelWhere}>{part.where}</p>
                <h2 className={s.panelName}>
                  {part.name} {part.planned ? <span className="tag">Planned</span> : null}
                </h2>
                <ul className={s.reads}>
                  {part.reads.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
                <ul className={s.links}>
                  {features.map((f) => (
                    <li key={f.slug}>
                      <FeatureRow feature={f} />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>
    </PartPicker>
  );
}
