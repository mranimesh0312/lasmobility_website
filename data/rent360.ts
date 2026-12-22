/**
 * Rent360 by LAS Mobility: rental and leasing management.
 * Every statement here comes from the Rent360 product film (narration and
 * the screens shown in it). Screens are frames of that film and carry its
 * own "Demo data" label.
 */

export const RENT360 = {
  name: "Rent360",
  tagline: "Every rental. One connected journey.",
  descriptor: "AI-Powered Rental & Leasing Management",
  lead:
    "Rent360 by LAS Mobility is an end-to-end rental and leasing management platform. Quotations, bookings, agreements, handovers, live GPS tracking, returns, invoices and analytics run on one dashboard, so every process, every vehicle and every customer stays connected.",
  closing: ["Rent smarter.", "Operate better.", "Grow faster."],
  film: {
    poster: "/rent360/rent360-poster.jpg",
    hd: "/rent360/rent360-film-1080.mp4",
    sd: "/rent360/rent360-film-720.mp4",
    captions: "/rent360/rent360-film.vtt",
    length: "1:30",
  },
} as const;

export interface JourneyStep {
  /** Label on the journey rail, as in the product. */
  label: string;
  title: string;
  body: string;
  points: string[];
  screen: string;
  alt: string;
  /** Focal point of the screen (percent) for the cropped phone view. */
  fx: number;
  fy: number;
}

const screen = (name: string) => `/rent360/screens/${name}.webp`;

export const JOURNEY: JourneyStep[] = [
  {
    label: "Customer enquiry",
    title: "The whole rental business on one dashboard.",
    body: "Before a quote is written, the desk already knows what is available. Fleet, active rentals, overdue returns, revenue and the pickup calendar share one screen.",
    points: ["Total fleet, available and on rent", "Overdue returns flagged", "Revenue and outstanding payments", "Pickup calendar for the week"],
    screen: screen("overview"),
    alt: "Rent360 fleet overview: 240 vehicles, 40 available, 192 active rentals, utilisation chart and pickup calendar",
    fx: 0,
    fy: 0,
  },
  {
    label: "Quotation generation",
    title: "Professional quotations, built as you type.",
    body: "Pick the customer, vehicle class, dates and rate plan. Insurance, discounts and an additional driver are priced into the quote as they are added.",
    points: ["Daily, monthly and custom rate plans", "Insurance and add-ons", "Discounts on the base rate", "VAT calculated on the total"],
    screen: screen("quotation"),
    alt: "Rent360 create quotation screen with rental details and a priced quotation for a compact sedan",
    fx: 0,
    fy: 45,
  },
  {
    label: "Quotation approval",
    title: "Approved quotes convert, nothing is typed twice.",
    body: "Email the quotation, get it approved and convert it to a booking in one move. The quote number follows the rental all the way to the invoice.",
    points: ["Email the quotation", "Approve in the same screen", "Convert straight to a booking"],
    screen: screen("quotation"),
    alt: "Rent360 quotation approved and ready to convert to a booking, quote total shown",
    fx: 100,
    fy: 55,
  },
  {
    label: "Booking confirmation",
    title: "Enquiries become confirmed bookings.",
    body: "Driving licence and ID are verified, pickup and return are set by branch and time, and availability is checked before the booking is confirmed.",
    points: ["Licence and ID verification", "Pickup and return by branch", "Availability check", "Advance payment recorded"],
    screen: screen("booking"),
    alt: "Rent360 new booking screen with customer, reservation and the selected vehicle confirmed",
    fx: 100,
    fy: 50,
  },
  {
    label: "Rental agreement",
    title: "Digital rental agreements in minutes.",
    body: "The agreement is generated from the booking: rental period, base rate, insurance, included mileage, excess distance and return terms, ready to sign.",
    points: ["Terms pulled from the booking", "Electronic customer signature", "PDF generated and ready to download"],
    screen: screen("agreement"),
    alt: "Rent360 rental agreement with rental period, rates, insurance and return terms",
    fx: 0,
    fy: 45,
  },
  {
    label: "Advance & deposit",
    title: "Advance and deposit, on the record.",
    body: "The agreed total, the advance received and the refundable security deposit sit beside the signature, so nobody has to remember what was collected.",
    points: ["Agreed total and advance received", "Refundable deposit held", "Acceptance of rental terms recorded"],
    screen: screen("agreement"),
    alt: "Rent360 payment and acceptance panel showing advance received, refundable deposit and the signed agreement",
    fx: 100,
    fy: 50,
  },
  {
    label: "Checklist & check-out",
    title: "Four sides. One inspection.",
    body: "Handovers run on a digital checklist with four-sided vehicle photography, damage marking and an electronic signature. The signed check-out report is ready to print.",
    points: ["Front, rear, left and right photos", "Damage map with existing marks", "Odometer and fuel level", "Customer signs on screen"],
    screen: screen("checkout"),
    alt: "Rent360 vehicle check-out with four photos, a damage map, condition checklist and customer signature",
    fx: 0,
    fy: 45,
  },
  {
    label: "Live GPS tracking",
    title: "Stay connected to every vehicle.",
    body: "Once the car leaves the branch it stays on the map: real-time GPS tracking, trip insights and intelligent security alerts, on the same telematics LAS Mobility fleets run on.",
    points: ["Live speed and trip distance", "Geofences around your zones", "Overspeed alerts", "Unauthorised movement outside permitted hours"],
    screen: screen("tracking"),
    alt: "Rent360 live vehicle tracking map with a geofence, the trip route and driving alerts",
    fx: 30,
    fy: 50,
  },
  {
    label: "Return & check-in",
    title: "What changed on the road?",
    body: "Returns are transparent. Check-out and check-in photos sit side by side, new damage is flagged for review and additional charges are calculated automatically.",
    points: ["Before-and-after inspection", "New damage flagged, not assumed", "Excess km, fuel and late return calculated", "Digital check-in report"],
    screen: screen("checkin"),
    alt: "Rent360 vehicle check-in comparing check-out and check-in photos of the rear bumper with return readings",
    fx: 22,
    fy: 45,
  },
  {
    label: "Final invoice",
    title: "One invoice, every charge.",
    body: "Rental days, extras and discounts from the quote meet the return readings: excess distance, fuel top-up, late return, damage and traffic fines, with VAT.",
    points: ["Charges carried from quote and return", "Damage and traffic fines", "VAT on the invoice total"],
    screen: screen("invoice"),
    alt: "Rent360 invoice listing rental, extras, excess distance, fuel top-up, late return and VAT",
    fx: 0,
    fy: 50,
  },
  {
    label: "Payment & settlement",
    title: "Collect, settle, close.",
    body: "Advance and part payments are applied, the balance is collected and the security deposit is tracked until release. Outstanding balances never leave the dashboard.",
    points: ["Advance and partial payments applied", "Balance due collected", "Security deposit held and released", "Print, download or share"],
    screen: screen("invoice"),
    alt: "Rent360 payment details with advance, partial payment, balance due and the held security deposit",
    fx: 100,
    fy: 50,
  },
  {
    label: "Business analytics",
    title: "Three branches. One view.",
    body: "Revenue, operating profit, revenue per vehicle and receivables, with bookings by branch and fleet utilisation, so decisions come from the numbers.",
    points: ["Rental revenue and operating profit", "Revenue per vehicle", "Bookings by branch", "Fleet utilisation"],
    screen: screen("analytics"),
    alt: "Rent360 business performance with revenue, operating profit, bookings by branch and fleet utilisation",
    fx: 30,
    fy: 40,
  },
];

export const BEYOND = [
  {
    eyebrow: "Corporate & leasing",
    title: "Fifty vehicles, one contract.",
    body: "Manage daily rentals, monthly subscriptions, corporate bookings and long-term leasing with integrated approval workflows.",
    points: ["Bulk vehicle allocation", "Contract term and rate per vehicle", "Recurring monthly invoices", "Sales, operations and finance approvals"],
    screen: screen("leasing"),
    alt: "Rent360 corporate leasing: a 50-vehicle contract with bulk allocation and a three-stage approval workflow",
    fx: 100,
    fy: 50,
  },
  {
    eyebrow: "Maintenance & renewals",
    title: "Stay ahead of the workshop.",
    body: "Service, insurance and registration dates are tracked for every vehicle, with automatic reminders before anything lapses.",
    points: ["Service due and overdue", "Insurance and registration renewals", "Automatic email and SMS reminders", "Upcoming actions by branch"],
    screen: screen("maintenance"),
    alt: "Rent360 maintenance and renewals with service due, overdue, insurance and registration counts and upcoming actions",
    fx: 20,
    fy: 40,
  },
] as const;

export const RENTAL_MODELS = [
  { name: "Daily rentals", note: "Walk-in and pre-booked, quoted and signed at the counter." },
  { name: "Monthly subscriptions", note: "Recurring plans with recurring invoices." },
  { name: "Corporate bookings", note: "Company accounts with documents and purchase orders on file." },
  { name: "Long-term leasing", note: "Multi-vehicle contracts with approval workflows." },
] as const;

export const CAPABILITIES = [
  { title: "Sales desk", items: ["Quotations", "Approvals", "Bookings", "Availability checks"] },
  { title: "Agreements", items: ["Digital rental agreements", "Electronic signatures", "PDF copies", "Advance and deposit"] },
  { title: "Handover & return", items: ["Digital checklists", "Four-sided photography", "Damage marking", "Check-out and check-in reports"] },
  { title: "Connected vehicles", items: ["Real-time GPS tracking", "Trip insights", "Geofences", "Security alerts"] },
  { title: "Billing", items: ["Invoices", "Payments and deposits", "Outstanding balances", "Traffic fines"] },
  { title: "Fleet & insight", items: ["Maintenance and renewals", "Fleet utilisation", "Branch performance", "Revenue analytics"] },
] as const;
