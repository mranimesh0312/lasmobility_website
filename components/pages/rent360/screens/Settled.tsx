import Shot, { BookingTop, RentalCard } from "./Shot";
import { ChargesCard, CustomerCard, QUOTE_LINES, RETURN_LINES, VehicleCard } from "./Parts";
import { R } from "./data";
import c from "./screens.module.css";

/**
 * The booking page once the vehicle is back and the balance is paid. Labels as
 * in the product (rental-booking-detail.component and its strings).
 */
export default function SettledScreen() {
  return (
    <Shot
      page="Booking details"
      w={64}
      label={`Product screen: Booking details for ${R.booking}, status Returned, money status Settled, agreement ${R.agreement}. Buttons: Release deposit, Credit note, Damage claim, Charge, Print. Four figures: total charges ${R.finalTotal} in 5 line items, paid ${R.finalTotal}, balance due \u20B90.00, deposit held ${R.deposit}. The Rental card shows the actual pickup, ${R.pickupActual}, and the actual return, ${R.returned}; odometer 18240 km to 19318 km, 1078 km driven; fuel 100 percent to 85 percent; after return: Cleaning. The Charges ledger lists five lines: daily rental, additional driver, excess mileage, fuel refill and damage. The Invoices card shows ${R.invoice}, Final, 08 Jan, ${R.finalTotal}, Paid.`}
    >
      <BookingTop
        status={["returned", "Returned"]}
        money={["ok", "Settled"]}
        agreement
        actions={["Release deposit", "Credit note", "Damage claim", "Charge", "Print"]}
        kpis={[
          { label: "Total charges", value: R.finalTotal, sub: "5 line items" },
          { label: "Paid", value: R.finalTotal },
          { label: "Balance due", value: "\u20B90.00", tone: "clear" },
          { label: "Deposit held", value: R.deposit, sub: `Required ${R.deposit}` },
        ]}
      />
      <div className={c.cols} data-cols="2-1">
        <div className={c.stack}>
          <RentalCard
            from={["Pickup (actual)", R.pickupActual]}
            to={["Return (actual)", R.returned]}
            rows={[
              ["Mileage allowance", "1000 km"],
              ["Odometer out / in", "18240 km \u2192 19318 km (1078 km driven)"],
              ["Fuel out / in", "100% \u2192 85%"],
              ["After return", <span className={c.chip} key="d">Cleaning</span>],
            ]}
          />
          <ChargesCard lines={[...QUOTE_LINES, ...RETURN_LINES]} />
        </div>
        <div className={c.stack}>
          <CustomerCard />
          <VehicleCard reading={["Live just now", "Ignition off", "19318 km", "fuel 85%"]} />
          <div className={`${c.card} ${c.mark}`}>
            <p className={c.h}>Invoices</p>
            <div className={c.rowItem}>
              <p>
                <b className={c.mono}>{R.invoice}</b>
                <small>Final &middot; 08 Jan</small>
              </p>
              <p>
                <b>{R.finalTotal}</b>
                <small>Paid</small>
              </p>
            </div>
          </div>
        </div>
      </div>
    </Shot>
  );
}
