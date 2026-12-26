import { FEATURES, PROBLEMS } from "@/data/site";

/** A page to go to next: a feature page, or the nearest page for a part of the platform that has none of its own. */
export interface OnwardLink {
  href: string;
  name: string;
  line: string;
}

export interface Problem {
  /** The anchor on /solutions. Fixed in data/site.ts; the site menu links to it. */
  id: string;
  name: string;
  /** The problem as the person running the fleet says it. The picker prints this. */
  said: string;
  /** The section's heading. */
  title: string;
  text: string;
  /** How the problem shows up in the office. */
  shows: string;
  /** What the platform keeps on record about it. */
  records: string;
  /** What that record lets you do. */
  then: string;
  links: OnwardLink[];
}

function feature(slug: string): OnwardLink {
  const f = FEATURES.find((item) => item.slug === slug);
  if (!f) throw new Error(`Unknown feature: ${slug}`);
  return { href: f.href, name: f.name, line: f.line };
}

function named(id: string): string {
  const p = PROBLEMS.find((item) => item.id === id);
  if (!p) throw new Error(`Unknown problem: ${id}`);
  return p.name;
}

/**
 * The five problems, in the order of the site menu. Every claim is on the
 * checked list (V2-PLAN.md, section 5); the details were read in the product
 * source. Nothing here promises a saving, an arrival time or a reordered route.
 */
export const HUB_PROBLEMS: Problem[] = [
  {
    id: "fuel-cost",
    name: named("fuel-cost"),
    said: "We pay for more diesel than the trucks burn.",
    title: "Every litre that goes in, and every litre that leaves.",
    text: "A fuel slip says what was paid for. It does not say how much reached the tank, or what left it while the truck stood parked. With a level sensor in the tank, the platform keeps that account.",
    shows:
      "Bills that do not match the kilometres driven. Fills that are larger on paper than in the tank. A tank that is lower in the morning than it was at night.",
    records:
      "The tank level, read through the tracker. Each refuel with its time, its place and the litres before and after. Each drop while the vehicle is parked, stored the same way and flagged as fuel theft.",
    then: "Check a fill against its slip. Read each day's litres filled, burned and lost, with the kilometres per litre. Have the refuel and fuel drainage reports sent to you by email on a schedule.",
    links: [
      feature("fuel-monitoring"),
      feature("smart-alerts"),
      { href: "/features", name: "Reports", line: "46 standard reports, sent by email on a schedule" },
    ],
  },
  {
    id: "safety",
    name: named("safety"),
    said: "We learn about the speeding from the fines.",
    title: "One score per driver, and the events behind it.",
    text: "Speeding and harsh driving happen a long way from the office. Without a record, the first sign is a fine, a worn set of brakes or an accident.",
    shows:
      "Fines that arrive weeks later. Brakes that wear out early on the same few vehicles. Complaints about a driver that nobody can check.",
    records:
      "For every trip, the time spent over the speed limit and each harsh braking and harsh acceleration. With a key reader fitted, the driver taps in and the trip goes against them, not only against the vehicle. With an alert rule set, each event also arrives as an alert with its time and place.",
    then: "Read one score per driver: harsh events per 100 km plus time over the speed limit, shown green, amber or red. Narrow the scorecard to one driver and one period before you talk to them. Set an overspeed alert, so the office knows as it happens.",
    links: [feature("driver-safety"), feature("driver-identification"), feature("smart-alerts")],
  },
  {
    id: "delays",
    name: named("delays"),
    said: "The bus is late and nobody can say why.",
    title: "Where the time went, stop by stop.",
    text: "A late vehicle is usually explained by a phone call to the driver. The platform keeps its own account of the trip: when it started, which checkpoints it reached and when, where it stood still, and where it left the planned road.",
    shows:
      "Customers and schools calling to ask where the vehicle is. The same route taking a different time every day. Stops nobody planned.",
    records:
      "A saved route has its checkpoints in the order you entered them. On a trip each one is marked reached, with the time, or missed. Every stop with the engine off is kept with its start, end, length and place. Driving more than 300 m off the planned line, the default, is drawn on the trip.",
    then: "Watch the vehicle on the live map while it is still on the road, and replay the trip afterwards. Get an alert when a planned trip has not started, when a checkpoint is missed, and when a trip is still running 30 minutes before its planned end. The platform does not predict arrival times or reorder stops.",
    links: [feature("route-optimization"), feature("route-analytics"), feature("live-tracking")],
  },
  {
    id: "theft",
    name: named("theft"),
    said: "Our vehicles move when they should be parked.",
    title: "Know when it moves. Stop it once it is parked.",
    text: "A vehicle that leaves the yard at night is being stolen, or being used for somebody else's work. From the office both look the same: nothing at all, until the morning.",
    shows:
      "Kilometres on the odometer that no trip explains. Fuel gone overnight. A vehicle that is not where it was parked.",
    records:
      "Ignition on and off. Entry to and exit from any geofence you draw, such as the depot. Power cut from the tracker, and towing. Alerts fire at any hour; the time on each one shows whether it was after hours.",
    then: "Switch on exit alerts at the depot geofence. Follow the vehicle on the live map. Once it is parked, authorised staff can send an immobilize command. The platform refuses that command while the vehicle is moving with the ignition on.",
    links: [
      feature("smart-alerts"),
      feature("live-tracking"),
      { href: "/", name: "The immobilizer demo", line: "On the home page: pick a vehicle and try to immobilize it" },
    ],
  },
  {
    id: "paperwork",
    name: named("paperwork"),
    said: "A permit lapsed and a service was skipped.",
    title: "Expiry dates and services, flagged before they are due.",
    text: "Documents and services fail quietly. A permit runs out over a weekend, or a service falls due while the logbook sits in the cab. Then the vehicle stands still, or runs when it should not.",
    shows:
      "A vehicle held at a checkpost over an expired permit. A breakdown that a service would have caught. Workshop bills with nothing to compare them to.",
    records:
      "Each document with its issue date, expiry date and how many days ahead to warn. Each maintenance schedule by date, distance or engine hours, with the point it next falls due. Each expense with its date, amount, type and vendor.",
    then: "See which documents are expired or expiring soon, and which services are overdue or due soon. Close a service with its cost and invoice number. These are parts of the platform: maintenance schedules, expenses, documents, vendors and support tickets all sit behind the same sign-in.",
    links: [
      { href: "/features", name: "The whole platform", line: "Every feature, and what sits under all of them" },
      { href: "/ai-intelligence", name: "AI analysis", line: "Includes the model that estimates the next service date" },
    ],
  },
];
