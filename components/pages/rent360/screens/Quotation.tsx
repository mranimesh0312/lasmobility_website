import Shot, { Btn, Kv } from "./Shot";
import { R } from "./data";
import c from "./screens.module.css";

/**
 * New booking, the review step. Labels as in the product's booking wizard
 * (rental-book.component and its RENTAL_BOOK strings).
 */
export default function QuotationScreen() {
  return (
    <Shot
      page="New booking"
      w={48}
      label={`Product screen: New booking, review step. Four steps run along the top: Dates and vehicle, Customer and driver, Extras and price, Review. The review card lists the vehicle, ${R.model} ${R.plate}; pickup ${R.pickup}; return ${R.due}; the customer, a corporate customer; the driver; and a note, purchase order number to follow. A note under them reads: a quotation does not hold the vehicle; Reserve allocates it now, and a second overlapping reservation is refused. Buttons: Back, Save quotation, Reserve, Reserve and collect payment. A quotation card prices 4 days: daily rental ${R.daily}, additional driver ${R.extra}, subtotal ${R.subtotal}, tax at 18 percent ${R.tax}, total ${R.total}, security deposit ${R.deposit}, advance due before handover ${R.advance}, mileage allowance 1000 km.`}
    >
      <ol className={c.wizard}>
        <li data-done="">
          <b>Dates &amp; vehicle</b>
          <span>{R.plate}</span>
        </li>
        <li data-done="">
          <b>Customer &amp; driver</b>
          <span>{R.customer}</span>
        </li>
        <li data-done="">
          <b>Extras &amp; price</b>
          <span>Add-ons, discount, handover</span>
        </li>
        <li data-now="">
          <b>Review</b>
          <span>Quote or reserve</span>
        </li>
      </ol>

      <div className={c.cols} data-cols="side">
        <div className={c.stack}>
          <div className={c.card}>
            <p className={c.h}>Review the reservation</p>
            <p className={c.sub}>The price below is frozen onto the booking; later rate changes will not alter it.</p>
            <Kv
              rows={[
                ["Vehicle", `${R.model} \u00B7 ${R.plate}`],
                ["Pickup", `${R.pickup} \u00B7 Branch counter`],
                ["Return", `${R.due} \u00B7 Branch counter`],
                ["Customer", `${R.customer} \u00B7 ${R.customerNo}`],
                ["Driver", `${R.driver} \u00B7 ${R.licence}`],
                ["Notes", "Purchase order number to follow"],
              ]}
            />
            <p className={`${c.note} ${c.mark}`}>
              A <b>quotation</b> does not hold the vehicle. <b>Reserve</b> allocates it now; a second overlapping reservation is
              refused.
            </p>
          </div>
          <p className={c.actions} data-end="">
            <Btn>Back</Btn>
            <Btn>Save quotation</Btn>
            <Btn>Reserve</Btn>
            <Btn>*Reserve &amp; collect payment</Btn>
          </p>
        </div>

        <div className={c.card}>
          <p className={c.h}>Quotation</p>
          <p className={c.sub}>4 days</p>
          <div className={c.sum} data-rule="">
            <p>
              Daily rental (4 days)<b>{R.daily}</b>
            </p>
            <p>
              Additional driver &times; 1 for 4 days<b>{R.extra}</b>
            </p>
          </div>
          <div className={c.sum}>
            <p>
              Subtotal<b>{R.subtotal}</b>
            </p>
            <p>
              Tax (18%)<b>{R.tax}</b>
            </p>
            <p data-total="">
              Total<b>{R.total}</b>
            </p>
            <p>
              Security deposit (refundable)<b>{R.deposit}</b>
            </p>
            <p>
              Advance due before handover<b>{R.advance}</b>
            </p>
            <p>
              Mileage allowance<b>1000 km</b>
            </p>
          </div>
        </div>
      </div>
    </Shot>
  );
}
