/**
 * The four cases on the AI page's bench: one for each model the product fits.
 *
 * What is real: the comparison each model makes, its thresholds, and the
 * wording of every suggestion. They were read in the product source
 * (backend/internal/services: ai_fuel_model.go, ai_stop_clusters.go,
 * ai_forecast.go, ai_intelligence_service.go) and the sentences below are that
 * code's own sentences with example values filled in.
 *
 * What is example data: the vehicles, the driver, the readings and the charts.
 * The page labels them "Demo data".
 */

export type CaseId = "fuel" | "stop" | "demand" | "service";

export interface BenchChoice {
  id: string;
  /** On the button. */
  label: string;
  /** Completes "You chose to ...". */
  said: string;
}

export interface BenchCase {
  id: CaseId;
  /** Name in the picker. */
  pick: string;
  /** What is compared with what, under the name. */
  pickLine: string;
  /** Whose reading this is. */
  subject: string;
  figure: { value: string; unit?: string; label: string };
  /** What the model compares the reading with, in plain words. */
  compare: string;
  /** The product screen the suggestion appears on. */
  screen: string;
  row: {
    title: string;
    level: { name: "Priority" | "Severity"; value: string; kind: "crit" | "warn" };
    fields: { name: string; value: string }[];
  };
  choices: BenchChoice[];
}

/* ---------- Fuel use: seven days of one truck ---------- */

export const FUEL_DAYS = [
  { day: "Mon", expected: 72.1, measured: 73.0 },
  { day: "Tue", expected: 68.4, measured: 67.9 },
  { day: "Wed", expected: 75.0, measured: 76.2 },
  { day: "Thu", expected: 70.2, measured: 82.6 },
  { day: "Fri", expected: 66.3, measured: 67.0 },
  { day: "Sat", expected: 73.9, measured: 84.1 },
  { day: "Sun", expected: 61.5, measured: 61.2 },
];

/* ---------- A stop somewhere new: one van's day ---------- */

export interface DayStop {
  /** Minutes after midnight. */
  from: number;
  to: number;
  place: string;
  /** How many times the van had stopped there before this day. */
  before: number;
}

export const STOP_DAY = { start: 6 * 60, end: 18 * 60 };

export const STOPS: DayStop[] = [
  { from: 6 * 60 + 5, to: 6 * 60 + 40, place: "Depot", before: 61 },
  { from: 8 * 60 + 55, to: 9 * 60 + 20, place: "Warehouse gate", before: 22 },
  { from: 11 * 60 + 15, to: 11 * 60 + 30, place: "Fuel station, Ring road", before: 9 },
  { from: 13 * 60 + 2, to: 13 * 60 + 49, place: "Not a usual place", before: 0 },
  { from: 16 * 60 + 35, to: 17 * 60 + 20, place: "Depot", before: 61 },
];

/* ---------- Weekday demand: a fleet of 20 ---------- */

export const DEMAND = {
  fleet: 20,
  /** Busiest weekday plus one spare vehicle. */
  needed: 18,
  days: [
    { day: "Mon", inUse: 16 },
    { day: "Tue", inUse: 15 },
    { day: "Wed", inUse: 17 },
    { day: "Thu", inUse: 16 },
    { day: "Fri", inUse: 17 },
    { day: "Sat", inUse: 12 },
    { day: "Sun", inUse: 6 },
  ],
};

/* ---------- Next service date: one truck's distance since its last service ---------- */

export const SERVICE = {
  intervalKm: 10000,
  /** Days from today (negative: past) and kilometres since the last service. */
  measured: [
    { day: -30, km: 6220 },
    { day: -25, km: 6660 },
    { day: -20, km: 7030 },
    { day: -15, km: 7490 },
    { day: -10, km: 7880 },
    { day: -5, km: 8340 },
    { day: 0, km: 8740 },
  ],
  /** 1,260 km left at 84.0 km a day. */
  reachedInDays: 15,
  bookedInDays: 41,
  from: -30,
  to: 45,
  kmFrom: 6000,
  kmTo: 10500,
};

export const CASES: BenchCase[] = [
  {
    id: "fuel",
    pick: "Fuel use",
    pickLine: "A truck against its own model",
    subject: "Truck HR 55 AB 1021, last 7 days",
    figure: { value: "512.0", unit: "L", label: "measured by the fuel probe" },
    compare:
      "This truck's own past. A model fitted to up to 180 days of its measured fuel gives the litres it burns per kilometre and per hour of idling. A finding appears only when measured fuel is above that model by at least three times the model's usual error.",
    screen: "Smart Insights",
    row: {
      title: "Fuel consumption anomaly",
      level: { name: "Priority", value: "Critical", kind: "crit" },
      fields: [
        { name: "Category", value: "Fuel Efficiency" },
        { name: "Vehicle", value: "HR 55 AB 1021" },
        {
          name: "Insight",
          value:
            "HR 55 AB 1021 used 24.6 L more than its own fitted model predicts (4.1 sigma). Possible theft, sensor miscalibration or a developing fault.",
        },
        { name: "Impact", value: "Excess fuel ≈ INR 2583 for the period" },
        { name: "Recommendation", value: "Inspect fuel sensor calibration, review refueling logs, cross-check with the driver." },
      ],
    },
    choices: [
      { id: "sensor", label: "Check the fuel sensor", said: "have the fuel sensor checked" },
      { id: "driver", label: "Ask the driver", said: "ask the driver" },
      { id: "leave", label: "Leave it for now", said: "leave it for now" },
    ],
  },
  {
    id: "stop",
    pick: "A stop somewhere new",
    pickLine: "A van against its usual places",
    subject: "Van HR 26 CK 4417, stops on one day",
    figure: { value: "47", unit: "min", label: "at a place it had not stopped before" },
    compare:
      "The places this van usually stops, learned from its earlier trips. Standing still for 10 minutes is a stop, stops within 150 m of each other are one place, and a place is usual after 3 visits. A stop of 20 minutes or more anywhere else is listed.",
    screen: "Risk & Anomalies",
    row: {
      title: "Suspicious Stop",
      level: { name: "Severity", value: "Medium", kind: "warn" },
      fields: [
        { name: "Vehicle", value: "HR 26 CK 4417" },
        { name: "Driver", value: "S. Yadav" },
        { name: "Time", value: "13:02" },
        { name: "Description", value: "Stopped 47 minutes at a location this vehicle had not used before this period." },
        { name: "Recommendation", value: "Verify stop reason with driver and compare against planned route." },
      ],
    },
    choices: [
      { id: "driver", label: "Ask the driver", said: "ask the driver" },
      { id: "replay", label: "Replay the trip", said: "replay the trip" },
      { id: "leave", label: "Leave it", said: "leave it" },
    ],
  },
  {
    id: "demand",
    pick: "Weekday demand",
    pickLine: "A fleet against its busiest days",
    subject: "A fleet of 20 vehicles, last 120 days",
    figure: { value: "17", unit: "of 20", label: "in use on the busiest weekdays" },
    compare:
      "The size of the fleet. A vehicle is in use on a day it moves for more than 15 minutes. For each weekday the model takes the count that covers 9 days in 10 over the last 120 days, then allows one spare vehicle above the busiest weekday.",
    screen: "Smart Insights",
    row: {
      title: "Fleet larger than realised demand",
      level: { name: "Priority", value: "Medium", kind: "warn" },
      fields: [
        { name: "Category", value: "Fleet Utilization" },
        { name: "Insight", value: "Peak daily demand needed 18 of 20 vehicles. 2 appear surplus at the 90th percentile of demand." },
        { name: "Impact", value: "Capital and fixed cost tied up in surplus vehicles" },
        { name: "Recommendation", value: "Confirm against seasonal peaks before acting, then consider redeployment or disposal." },
      ],
    },
    choices: [
      { id: "peaks", label: "Check the seasonal peaks", said: "check the seasonal peaks first" },
      { id: "move", label: "Move two vehicles", said: "move two vehicles to other work" },
      { id: "keep", label: "Keep the fleet as it is", said: "keep the fleet as it is" },
    ],
  },
  {
    id: "service",
    pick: "Next service date",
    pickLine: "A truck against its booking",
    subject: "Truck HR 55 AB 1021, engine oil and filter every 10,000 km",
    figure: { value: "15", unit: "days", label: "until it reaches 10,000 km, at 84.0 km a day" },
    compare:
      "The date booked in the service schedule. The truck's average distance per day over the last 60 days says when it will reach the schedule's kilometre interval. A finding appears when that day and the booked date are 14 days or more apart.",
    screen: "Smart Insights",
    row: {
      title: "Service due earlier than scheduled",
      level: { name: "Priority", value: "Medium", kind: "warn" },
      fields: [
        { name: "Category", value: "Fleet Utilization" },
        { name: "Vehicle", value: "HR 55 AB 1021" },
        {
          name: "Insight",
          value:
            "HR 55 AB 1021: 'Engine oil and filter' will reach its 10000 km interval in about 15 days at its current 84.0 km/day — roughly 26 days ahead of the scheduled date.",
        },
        { name: "Impact", value: "Servicing late against actual usage risks breakdown and warranty" },
        { name: "Recommendation", value: "Bring the booking forward to match measured usage rather than the calendar." },
      ],
    },
    choices: [
      { id: "forward", label: "Bring the booking forward", said: "bring the booking forward" },
      { id: "workshop", label: "Ask the workshop", said: "ask the workshop" },
      { id: "keep", label: "Keep the booked date", said: "keep the booked date" },
    ],
  },
];
