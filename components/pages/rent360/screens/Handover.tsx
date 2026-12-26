import type { CSSProperties } from "react";
import Shot, { BookingTop, Btn, Field, RentalCard } from "./Shot";
import { ChargesCard, KPIS_OPEN, QUOTE_LINES } from "./Parts";
import { R } from "./data";
import c from "./screens.module.css";

const CHECKLIST = [
  "Spare tyre",
  "Jack & tools",
  "Vehicle documents",
  "First-aid kit",
  "Fire extinguisher",
  "All key sets",
  "Floor mats",
  "Warning triangle",
];

/**
 * The check-out form, open over the booking page of a reserved booking.
 * Labels as in the product (rental-booking-detail.component, its checkout
 * drawer and RENTAL_BOOKING_DETAIL strings).
 */
export default function HandoverScreen() {
  return (
    <Shot
      page="Booking details"
      w={64}
      label={`Product screen: the form Check out, hand over the vehicle, open over booking ${R.booking}, which is Reserved. A note reads: checkout is refused until the required deposit or advance is collected; deposit held ${R.deposit} of ${R.deposit}. Readings: odometer 18240 km, with the line Device reads 18240 km, just now; fuel 100 percent. Checklist, all ticked: ${CHECKLIST.join(", ")}. Damage map: Left side, Minor, old scratch on the front door. Cleanliness: Clean. Acknowledged by ${R.driver}. A ticked box reads: the customer has read and accepts the rental terms and the recorded condition. Buttons: Cancel, Hand over and start agreement.`}
      drawer={
        <div className={c.drawer}>
          <p className={c.drawerHead}>
            Check out &mdash; hand over the vehicle
            <i />
          </p>
          <div className={c.drawerBody}>
            <p className={c.note}>
              Record photos and the customer&rsquo;s acknowledgement for this handover. <b>Capture inspection evidence</b>
            </p>
            <p className={`${c.note} ${c.mark}`}>
              Checkout is refused until the required deposit/advance is collected. Deposit held: <b>{R.deposit}</b> of {R.deposit}.
            </p>

            <p className={c.secTitle}>Readings</p>
            <div className={c.form}>
              <Field label="Odometer (km)" value="18240" hint="Device reads 18240 km (just now)" />
              <p className={c.field}>
                <span>Fuel / charge: 100%</span>
                <i className={c.slider} style={{ "--v": 100 } as CSSProperties} />
              </p>
            </div>

            <p className={c.secTitle}>Checklist</p>
            <p className={c.checks}>
              {CHECKLIST.map((item) => (
                <span className={c.check} data-on="" key={item}>
                  {item}
                </span>
              ))}
            </p>

            <p className={c.secTitle}>Damage map</p>
            <p className={c.dmgRow}>
              <b className={c.input} data-select="">
                Left side
              </b>
              <b className={c.input} data-select="">
                Minor
              </b>
              <b className={c.input}>Old scratch, front door</b>
            </p>
            <span className={c.btn} data-kind="dashed">
              Add damage
            </span>

            <div className={c.form}>
              <Field label="Cleanliness" value="Clean" select />
              <Field label="Acknowledged by" value={R.driver} />
            </div>
            <p className={`${c.terms} ${c.check}`} data-on="">
              The customer has read and accepts the rental terms and the recorded condition.
            </p>
          </div>
          <p className={c.drawerFoot}>
            <Btn>Cancel</Btn>
            <Btn>*Hand over &amp; start agreement</Btn>
          </p>
        </div>
      }
    >
      {/* The drawer covers the right half of the page, so only the left half is drawn. */}
      <BookingTop status={["reserved", "Reserved"]} money={["plain", "Open"]} kpis={KPIS_OPEN.slice(0, 2)} />
      <div className={c.cols} data-cols="2-1">
        <div className={c.stack}>
          <RentalCard from={["Pickup (booked)", R.pickup]} to={["Return (due)", R.due]} rows={[["Mileage allowance", "1000 km"]]} />
          <ChargesCard lines={QUOTE_LINES} />
        </div>
      </div>
    </Shot>
  );
}
