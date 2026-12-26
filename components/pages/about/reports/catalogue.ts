/**
 * The product's standard report catalogue, by category.
 *
 * Read on 26 December 2026 in the product source
 * (Fleet_Management_Lasmobility, backend/internal/database/standard_report_seed.go):
 * nine categories in this order, and 46 reports in the list `standardReportSeeds`.
 * `count` is the number of reports the product lists in that category.
 * `examples` are a few of their names, set in sentence case without the
 * trailing word "report". Only names that match a feature the website may
 * claim (V2-PLAN.md, section 5) are printed.
 *
 * Every name in the list, for whoever checks this later:
 *   Vehicle (13): Vehicle summary; Vehicle movement; Vehicle movement summary;
 *     Night driving; Vehicle movement by ignition instances; Ignition
 *     instances; Rotation instances; Idling; Idling instances; Stoppage
 *     instances; Minute wise; Distance travelled during time period; Distance
 *     travelled in different speed range.
 *   Trip (11): Idling on trips; Trip time and duration; Trip route deviation;
 *     Trip performance; Trip details; Stoppages on trips; Ongoing trip; New
 *     trip; Failed to start trip; Delayed trip; Completed trip.
 *   Driver (3): Driver activity logs; Custom driver scorecard; Standard driver
 *     scorecard.
 *   Geofence (4): Count of trips by geofence; Duration spent by vehicle outside
 *     geofence; Movement by geofences; Movement between geofences.
 *   Expense and maintenance (3): Expense; Completed maintenance; Overall
 *     maintenance.
 *   Documents and alerts (3): Alert log; Document detail; Immobilization log.
 *   Devices (3): Device connectivity; Tampered device; Device odometer based
 *     daily distance travelled.
 *   Fuel (5): Fuel consumption during idling; Daily fuel incidents; OBD based
 *     fuel; Refuel incidents; Fuel drainage incidents.
 *   Temperature (1): Temperature sensor.
 *
 * Open point (in the builder's report): `report_roadmap_seed.go` in the same
 * folder appends five more standard definitions when the server starts (Daily
 * distance, Events, Activity, RAG, Road safety), which would make 51. The
 * site-wide figure is 46, so the page keeps to the 46 above until the
 * business confirms the number.
 */
export interface ReportCategory {
  key: string;
  name: string;
  /** What the category's reports answer, in one line. */
  line: string;
  count: number;
  examples: string[];
}

export const REPORT_CATEGORIES: ReportCategory[] = [
  {
    key: "vehicle",
    name: "Vehicle",
    line: "Distance, movement, idling and stops, vehicle by vehicle.",
    count: 13,
    examples: ["Vehicle summary", "Vehicle movement", "Night driving", "Stoppage instances"],
  },
  {
    key: "trip",
    name: "Trip",
    line: "Planned trips against what was driven.",
    count: 11,
    examples: ["Completed trip", "Delayed trip", "Trip route deviation", "Trip performance"],
  },
  {
    key: "driver",
    name: "Driver",
    line: "Who drove, and how they drove.",
    count: 3,
    examples: ["Driver activity logs", "Standard driver scorecard", "Custom driver scorecard"],
  },
  {
    key: "geofence",
    name: "Geofence",
    line: "Movement into, out of and between the places you have drawn.",
    count: 4,
    examples: ["Movement between geofences", "Duration spent by vehicle outside geofence", "Count of trips by geofence"],
  },
  {
    key: "expense_maintenance",
    name: "Expense and maintenance",
    line: "What was spent, and which services are due or done.",
    count: 3,
    examples: ["Expense", "Completed maintenance", "Overall maintenance"],
  },
  {
    key: "documents_alerts",
    name: "Documents and alerts",
    line: "Alerts raised, documents by expiry, and every immobilizer command.",
    count: 3,
    examples: ["Alert log", "Document detail", "Immobilization log"],
  },
  {
    key: "devices",
    name: "Devices",
    line: "When each tracker was online, and distance by its own odometer.",
    count: 3,
    examples: ["Device connectivity", "Device odometer based daily distance travelled"],
  },
  {
    key: "fuel",
    name: "Fuel",
    line: "Refuels, drains, and fuel burned while standing.",
    count: 5,
    examples: ["Refuel incidents", "Fuel drainage incidents", "Fuel consumption during idling", "Daily fuel incidents"],
  },
  {
    key: "temperature",
    name: "Temperature",
    line: "Probe readings along the route.",
    count: 1,
    examples: ["Temperature sensor"],
  },
];

/** 46, counted from the list above so the page can never disagree with itself. */
export const REPORT_TOTAL = REPORT_CATEGORIES.reduce((sum, c) => sum + c.count, 0);

/** Read in the product's report screens: the four export types and the three schedules. */
export const EXPORT_FORMATS = ["PDF", "Excel", "CSV", "Word"] as const;
export const SCHEDULES = ["daily", "weekly", "monthly"] as const;
