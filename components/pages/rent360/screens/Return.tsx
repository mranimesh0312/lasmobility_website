import Shot, { BookingTop, Btn, Field, RentalCard } from "./Shot";
import { ChargesCard, KPIS_OPEN, QUOTE_LINES, RETURN_LINES } from "./Parts";
import { R } from "./data";
import c from "./screens.module.css";

/**
 * The return form, open over the booking page and scrolled to its last two
 * parts: the charges staff enter and the settlement the system works out.
 * Labels as in the product (rental-booking-detail.component, its return drawer
 * and RENTAL_BOOKING_DETAIL strings).
 */
export default function ReturnScreen() {
  return (
    <Shot
      page="Booking details"
      w={64}
      label={`Product screen: the form Return, inspect and settle, open over booking ${R.booking}, which is On rent. The form is scrolled to its lower part. Post-rental charges: damage charge 1500.00, described as Rear bumper scuff; no cleaning or other charge; the late-return fee is not waived; the vehicle next goes to Cleaning. Settlement preview: excess mileage, 78 km over the 1000 km allowance, ${R.excess}; fuel refill, 15 percent below the checkout level, ${R.fuel}; damage, rear bumper scuff, ${R.damage}. Driven 1078 km of 1000 included. Late by 5 minutes. Total charges ${R.finalTotal}, paid ${R.advance}, balance due ${R.finalBalance}. Deposit held, settled separately, ${R.deposit}. Buttons: Cancel, Complete return and invoice.`}
      drawer={
        <div className={c.drawer} data-wide="">
          <p className={c.drawerHead}>
            Return &mdash; inspect and settle
            <i />
          </p>
          <div className={c.drawerBody} data-scrolled="">
            <p className={c.secTitle}>Post-rental charges</p>
            <div className={c.form}>
              <Field label="Damage charge" value="1500.00" />
              <Field label="Damage description" value="Rear bumper scuff" />
              <Field label="Cleaning charge" />
              <Field label="Other charge" />
              <Field label="Other charge description" span />
              <p className={`${c.terms} ${c.check} ${c.span2}`}>Waive the late-return fee</p>
              <Field label="Vehicle next goes to" value="Cleaning" select span />
            </div>

            <p className={c.secTitle}>Settlement preview</p>
            <div className={`${c.card} ${c.preview} ${c.mark}`}>
              <div className={c.sum} data-rule="">
                {RETURN_LINES.map((l) => (
                  <p key={l.desc}>
                    {l.desc}
                    <b>{l.total}</b>
                  </p>
                ))}
              </div>
              <div className={c.sum}>
                <p>
                  Driven<b>1078 km of 1000 included</b>
                </p>
                <p>
                  Late by<b>5 min</b>
                </p>
                <p>
                  Total charges<b>{R.finalTotal}</b>
                </p>
                <p>
                  Paid<b>{R.advance}</b>
                </p>
                <p data-total="" data-due="">
                  Balance due<b>{R.finalBalance}</b>
                </p>
                <p>
                  Deposit held (settled separately)<b>{R.deposit}</b>
                </p>
              </div>
            </div>
          </div>
          <p className={c.drawerFoot}>
            <Btn>Cancel</Btn>
            <Btn>*Complete return &amp; invoice</Btn>
          </p>
        </div>
      }
    >
      {/* The drawer covers the right half of the page, so only the left half is drawn. */}
      <BookingTop status={["rent", "On rent"]} money={["plain", "Open"]} agreement kpis={KPIS_OPEN.slice(0, 2)} />
      <div className={c.cols} data-cols="2-1">
        <div className={c.stack}>
          <RentalCard
            from={["Pickup (actual)", R.pickupActual]}
            to={["Return (due)", R.due]}
            rows={[
              ["Mileage allowance", "1000 km"],
              ["Odometer out / in", "18240 km \u2192 \u2014"],
              ["Fuel out / in", "100% \u2192 \u2014"],
            ]}
          />
          <ChargesCard lines={QUOTE_LINES} />
        </div>
      </div>
    </Shot>
  );
}
