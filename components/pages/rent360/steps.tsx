import type { ComponentType, ReactNode } from "react";
import CalendarScreen from "./screens/Calendar";
import HandoverScreen from "./screens/Handover";
import InspectionScreen from "./screens/Inspection";
import OnRentScreen from "./screens/OnRent";
import QuotationScreen from "./screens/Quotation";
import ReturnScreen from "./screens/Return";
import SettledScreen from "./screens/Settled";
import { R } from "./screens/data";

export interface Step {
  id: string;
  /** When it happens in the example week. */
  when: string;
  title: string;
  /** What the staff member does. */
  desk: ReactNode;
  /** What the system keeps afterwards. */
  kept: ReactNode;
  /** What to look at on the screen. It starts with the outlined part. */
  notice: ReactNode;
  /** The product page the screen is drawn from. */
  page: string;
  Screen: ComponentType;
}

/**
 * One rental, seven moments. Every figure comes from data.ts, and every rule
 * named here was read in the product: see the page builder's report.
 */
export const STEPS: Step[] = [
  {
    id: "quotation",
    when: "Mon 09:10",
    title: "Enquiry and quotation",
    desk: "A corporate customer asks for a hatchback from Tuesday morning to Friday evening. The desk picks a free car and the driver, then saves a quotation.",
    kept: (
      <>
        Booking {R.booking}, priced line by line. The price is frozen on the booking, so a later change to the rate card does
        not alter it.
      </>
    ),
    notice: "Outlined: a quotation does not hold the vehicle. Reserving it does.",
    page: "New booking",
    Screen: QuotationScreen,
  },
  {
    id: "reservation",
    when: "Mon 11:40",
    title: "Reservation",
    desk: "The customer agrees. The desk confirms the booking and records two payments made by bank transfer: the advance and the security deposit.",
    kept: (
      <>
        The car is held from Tuesday 08:00 to Friday 18:00. A second reservation that overlaps is refused. Each payment has a
        numbered receipt, {R.receiptAdvance} and {R.receiptDeposit}.
      </>
    ),
    notice: (
      <>
        Outlined: the new Reserved bar on the row for {R.plate}, Tuesday morning to Friday evening.
      </>
    ),
    page: "Rental Calendar",
    Screen: CalendarScreen,
  },
  {
    id: "inspection",
    when: "Tue 08:00",
    title: "Check-out inspection",
    desk: "Before the keys change hands, staff photograph the car from each required position and mark an old scratch on its left side. The driver signs on the screen.",
    kept: "Nine numbered photos, one damage mark recorded as pre-existing, and the driver\u2019s acknowledgement. The original photos are kept unchanged.",
    notice: "Outlined: damage 1, a minor scratch on the left side, recorded as pre-existing before the car leaves.",
    page: "Inspection evidence",
    Screen: InspectionScreen,
  },
  {
    id: "handover",
    when: "Tue 08:15",
    title: "Handover and agreement",
    desk: "The desk opens the check-out form. The odometer is filled in from the tracker. Staff set the fuel level, tick the checklist, and the customer accepts the terms.",
    kept: (
      <>
        Agreement {R.agreement}, printed as a PDF with the agreed charges and the car&rsquo;s condition at handover. The
        booking moves to On rent.
      </>
    ),
    notice: "Outlined: check-out is refused until the required deposit has been collected.",
    page: "Booking details",
    Screen: HandoverScreen,
  },
  {
    id: "onrent",
    when: "Tue to Fri",
    title: "On rent",
    desk: "Nothing, unless something changes. If the customer wants the car for longer, the desk extends the booking: the new dates are checked against other reservations and billed at the rates already agreed.",
    kept: "The tracker\u2019s latest reading on the booking itself: ignition, speed, odometer and fuel. A traffic fine that arrives later is matched to this rental by the time printed on the notice.",
    notice: "Outlined: the Vehicle card with the live reading. Track live opens the same vehicle on the map.",
    page: "Booking details",
    Screen: OnRentScreen,
  },
  {
    id: "return",
    when: "Fri 18:05",
    title: "Return",
    desk: "The car comes back five minutes late, inside the grace period. Staff photograph it again, find a new scuff on the rear bumper, and enter the odometer, the fuel level and a damage charge.",
    kept: "The return inspection beside the handover one. Extra distance and missing fuel are worked out from the two sets of readings, at the rates on the booking.",
    notice: "The last part of the return form. Outlined: the settlement preview, shown before anything is posted.",
    page: "Booking details",
    Screen: ReturnScreen,
  },
  {
    id: "invoice",
    when: "Fri 18:20",
    title: "Invoice and payment",
    desk: "Completing the return issues the final invoice. The customer pays the balance by bank transfer. The desk records the payment and prints the receipt.",
    kept: (
      <>
        Invoice {R.invoice} and receipt {R.receiptBalance}, each a PDF with a code to verify it. The deposit stays on its own
        ledger until the window for late fines has passed.
      </>
    ),
    notice: "Outlined: the final invoice, paid. The balance due is \u20B90.00 and the deposit is still held.",
    page: "Booking details",
    Screen: SettledScreen,
  },
];
