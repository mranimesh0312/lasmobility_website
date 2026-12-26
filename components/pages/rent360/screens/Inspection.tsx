import Shot, { Kv } from "./Shot";
import { R } from "./data";
import c from "./screens.module.css";

/**
 * Inspection evidence, the Damage tab at the checkout stage. Labels as in the
 * product (rental-inspection.component and its RENTAL_INSPECTION strings).
 * The product turns a rendered vehicle; the drawing here is this site's own.
 */
export default function InspectionScreen() {
  return (
    <Shot
      page="Inspection evidence"
      actions={["Booking", "Checkout form", "Return form", "Damage report", "*Evidence pack"]}
      label={`Product screen: Inspection evidence for ${R.model} ${R.plate}, booking ${R.booking}. Two stages: Checkout (handover), ready; Return (check-in), 8 missing. Four tabs: Photos 9, Damage 1, Acknowledgement yes, Compare. The Damage tab is open. Mark damage shows the left side of the vehicle with mark number 1 on the front door. The damage list reads: 1. Scratch, Left, Minor; responsibility: Pre-existing.`}
    >
      <div className={`${c.card} ${c.insHead}`}>
        <p className={c.h}>
          {R.plate}
          <small>{R.model}</small>
        </p>
        <p className={c.sub}>
          {R.booking} &middot; {R.customer}
        </p>
        <span className={c.chip} data-s="reserved">
          Reserved
        </span>
      </div>

      <p className={c.filters}>
        <span className={c.filter} data-on="">
          Checkout (handover)<i>ready</i>
        </span>
        <span className={c.filter}>
          Return (check-in)<i>8 missing</i>
        </span>
      </p>

      <p className={c.filters}>
        <span className={c.filter}>
          Photos<i>9</i>
        </span>
        <span className={c.filter} data-on="">
          Damage<i>1</i>
        </span>
        <span className={c.filter}>
          Acknowledgement<i>yes</i>
        </span>
        <span className={c.filter}>Compare</span>
      </p>

      <div className={c.cols} data-cols="2-1">
        <div className={c.card}>
          <p className={c.h}>Mark damage</p>
          <p className={c.sub}>Click the vehicle where the damage is.</p>
          <div className={c.turn}>
            <div className={c.carBox}>
              <svg className={c.car} viewBox="0 0 200 76" aria-hidden="true" focusable="false">
                <path className={c.carGround} d="M4 69.5H196" />
                <path
                  className={c.carBody}
                  d="M14 58 13 47Q13 42 20 40L62 34 86 19Q89 17 94 17H140Q150 17 158 22L174 32Q184 35 185 42L186 52Q186 58 182 58H163A13 13 0 0 0 137 58H61A13 13 0 0 0 35 58Z"
                />
                <path className={c.carGlass} d="M67 34 88 21Q90 20 93 20H138Q147 20 154 24L166 32Q168 34 165 34Z" />
                <path className={c.carLine} d="M112 20V57M66 35Q63 46 65 57M118 40H125M14 46 22 44M185 43 179 44" />
                <path className={c.carScratch} d="M80 50 98 46M85 53.5 97 50.5" />
                <circle className={c.carTyre} cx="48" cy="58" r="11" />
                <circle className={c.carRim} cx="48" cy="58" r="5" />
                <circle className={c.carTyre} cx="150" cy="58" r="11" />
                <circle className={c.carRim} cx="150" cy="58" r="5" />
              </svg>
              <b className={c.pin}>1</b>
            </div>
            <span className={c.facing}>Left</span>
          </div>
          <p className={`${c.filters} ${c.views}`}>
            <span className={c.filter}>Front</span>
            <span className={c.filter} data-on="">
              Left<i>1</i>
            </span>
            <span className={c.filter}>Rear</span>
            <span className={c.filter}>Right</span>
            <span className={c.filter}>Roof</span>
          </p>
        </div>

        <div className={c.card}>
          <p className={c.h}>Damage list</p>
          <div className={`${c.stack} ${c.mark} ${c.markPad}`}>
            <p className={c.dmg}>
              <b>1. Scratch &middot; Left</b>
              <span className={c.chip}>Minor</span>
            </p>
            <Kv rows={[["Responsibility", "Pre-existing"]]} />
          </div>
          <p className={c.actions}>
            <span className={c.btn}>Close-up</span>
            <span className={c.btn}>Edit</span>
            <span className={c.btn}>Remove</span>
          </p>
        </div>
      </div>
    </Shot>
  );
}
