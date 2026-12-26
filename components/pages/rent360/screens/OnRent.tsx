import Shot, { BookingTop, RentalCard } from "./Shot";
import { ChargesCard, CustomerCard, KPIS_OPEN, QUOTE_LINES, VehicleCard } from "./Parts";
import { R } from "./data";
import c from "./screens.module.css";

/**
 * The booking page while the vehicle is out. Labels as in the product
 * (rental-booking-detail.component and its RENTAL_BOOKING_DETAIL strings).
 */
export default function OnRentScreen() {
  return (
    <Shot
      page="Booking details"
      w={66}
      label={`Product screen: Booking details for ${R.booking}, status On rent, money status Open, under agreement ${R.agreement}. Buttons: Return vehicle, Extend, Collect, Track live, Vehicle command, Credit note, Damage claim, Charge, Print. Four figures: total charges ${R.total}, paid ${R.advance}, balance due ${R.balanceOnRent}, deposit held ${R.deposit}. The Rental card shows the actual pickup, ${R.pickupActual}, and the return due ${R.due}, with a mileage allowance of 1000 km. The Charges ledger has two lines. The Vehicle card shows ${R.plate} and a live reading: Live just now, ignition on, 46 km/h, 18655 km, fuel 72 percent. History: On rent, checked out under agreement ${R.agreement}; Reserved.`}
    >
      <BookingTop
        status={["rent", "On rent"]}
        money={["plain", "Open"]}
        agreement
        actions={[
          "*Return vehicle",
          "Extend",
          "Collect",
          "Track live",
          "Vehicle command",
          "Credit note",
          "Damage claim",
          "Charge",
          "Print",
        ]}
        kpis={KPIS_OPEN}
      />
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
          <ChargesCard lines={QUOTE_LINES} sub />
        </div>
        <div className={c.stack}>
          <CustomerCard />
          <VehicleCard reading={["Live just now", "Ignition on", "46 km/h", "18655 km", "fuel 72%"]} mark />
          <div className={c.card}>
            <p className={c.h}>History</p>
            <ol className={c.timeline}>
              <li>
                <b>On rent</b>
                <small>05 Jan, 08:15 &middot; checked out under agreement {R.agreement}</small>
              </li>
              <li>
                <b>Reserved</b>
                <small>04 Jan, 11:40</small>
              </li>
            </ol>
          </div>
        </div>
      </div>
    </Shot>
  );
}
