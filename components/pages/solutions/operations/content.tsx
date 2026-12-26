import Need from "@/components/ui/Need";
import { INDUSTRIES, OPERATIONS } from "@/data/site";
import type { OperationContent } from "./types";

/**
 * The six operation pages. An operation page follows one run on the
 * platform, stage by stage; the matching industry page lists that fleet's
 * problems instead. Every claim is on the checked list (V2-PLAN.md, section
 * 5) and the details were read in the product source. Plates, names, places
 * and times are made up and labelled as demo data on the page.
 *
 * Three things the product does not have are kept out on purpose: a planned
 * time for each checkpoint (a trip has a planned start and end only), alert
 * rules limited to set hours, and any app for drivers, parents or passengers.
 */

function base(slug: string) {
  const o = OPERATIONS.find((item) => item.slug === slug);
  if (!o) throw new Error(`Unknown operation: ${slug}`);
  return { slug: o.slug, href: o.href, name: o.name };
}

function industry(slug: string, text: string) {
  const i = INDUSTRIES.find((item) => item.slug === slug);
  if (!i) throw new Error(`Unknown industry: ${slug}`);
  return { href: i.href, label: "The same fleet, problem by problem", title: i.name, text };
}

const ALERTS_ARRIVE = "In the app as they happen. An automation rule can also send an email or call a webhook.";

export const OPERATION_PAGES: OperationContent[] = [
  {
    ...base("logistics-delivery"),
    title: "One truck run, out and back.",
    lead: "Follow a box truck from the depot to a customer yard and home again, stage by stage, with what the platform had on record by the time it was back.",
    metaTitle: "Logistics and delivery: one truck run on the platform",
    description:
      "How one truck run is recorded, from the depot to the customer yard and back: ignition, trips, geofence entries, fuel level and alerts at every stage.",
    run: {
      title: "Run sheet",
      context: "HR 46 E 7718 · box truck · 05:40 to 17:31",
      vehicle: "truck",
      vehicleName: "Box truck, parked in the lay-by",
      parkedAt: 2,
      stages: [
        { time: "05:40", name: "Depot", note: "Loading, then out of the gate" },
        { time: "06:00", name: "Highway", note: "NH 48, towards the customer" },
        { time: "09:10", name: "Lay-by", note: "A 25-minute stop" },
        { time: "11:20", name: "Customer yard", note: "Unloading" },
        { time: "13:05", name: "Return", note: "A fill on the way, depot at 17:28" },
      ],
      lanes: [
        {
          label: "Ignition and trips",
          cells: [
            { bars: [[0.6, 1]], text: "Driver key read 05:42: S. Yadav. On at 05:52, trip 1 opens." },
            { bars: [[0, 1]], text: "On all the way." },
            { bars: [[0.2, 1]], text: "Off 09:10, trip 1 closes. On 09:35, trip 2." },
            { bars: [[0, 0.05]], text: "Off 11:24, trip 2 closes." },
            { bars: [[0, 0.53], [0.58, 1]], text: "Trip 3 to the fuel station, trip 4 home. Off 17:31." },
          ],
        },
        {
          label: "Geofences",
          cells: [
            { bars: [[0, 0.9]], text: "Depot: exit 05:58." },
            {},
            {},
            { bars: [[0, 1]], text: "Customer yard: entry 11:20." },
            { bars: [[0, 0.02], [0.96, 1]], text: "Yard: exit 13:07. Depot: entry 17:28." },
          ],
        },
        {
          label: "Fuel level",
          cells: [
            { level: 0.71, text: "212 L in the tank." },
            { level: 0.7, text: "210 L at 06:00." },
            { level: 0.55, text: "166 L in, 166 L out. No drop while parked." },
            { level: 0.49, text: "148 L on arrival." },
            { level: 0.86, text: "Refuel 15:30: 109 L to 259 L." },
          ],
        },
        {
          label: "Alerts",
          cells: [
            {},
            { alert: { kind: "warn", label: "Overspeed" }, text: "08:14, 92 km/h against a limit of 80." },
            {},
            { alert: { kind: "info", label: "Geofence enter" }, text: "11:20, customer yard." },
            { alert: { kind: "info", label: "Refuelling" }, text: "15:30, 150 L." },
          ],
        },
      ],
      foot: "Each stretch from ignition on to ignition off is kept as a trip and can be replayed on the map. The stop in the lay-by is in the stoppage report with its start, end, length and place.",
    },
    office: {
      intro: "The dispatcher does not watch the strip above. These are the screens, alerts and reports the same records turn up in.",
      rows: [
        { name: "Live map", kind: "Screen", shows: "Where the truck is now, its speed, and whether the ignition is on." },
        { name: "Trip replay", kind: "Screen", shows: "Any of the day's four trips played back on the map, stop by stop." },
        { name: "Overspeed, geofence enter and exit, refuelling, fuel theft", kind: "Alerts", shows: ALERTS_ARRIVE },
        { name: "Stoppage instances", kind: "Report", shows: "Each stop with the engine off: start, end, length and place." },
        { name: "Refuel incidents", kind: "Report", shows: "Each fill with its driver, date and time, litres and address." },
        { name: "Movement between geofences", kind: "Report", shows: "Runs from one geofence to another, such as the depot to the customer yard." },
      ],
    },
    features: ["live-tracking", "route-analytics", "fuel-monitoring", "smart-alerts", "driver-identification"],
    twin: industry("logistics-transport", "The industry page takes a freight fleet's day and sets each problem against the feature that deals with it."),
    asked: "a truck run",
    questions: [
      {
        q: "Does the platform plan the route or predict when the truck will arrive?",
        a: "No. You can save a route with its checkpoints in the order you want them driven, and the platform records where the truck went and when it reached each one. It does not reorder stops and it does not predict an arrival time.",
      },
      {
        q: "What does the truck need for the fuel figures?",
        a: "A fuel level sensor read through the tracker, and a calibrated tank. Without a sensor the run still shows position, trips, ignition and stops, but no litres.",
      },
      {
        q: "How does the platform know who drove?",
        a: "With an iButton or RFID key reader fitted, the driver taps in and becomes the vehicle's driver. Each trip is recorded against the vehicle's driver at the moment it starts. Nothing blocks the engine when no key is read.",
      },
    ],
    tones: { head: "mist", office: "white", next: "mist", questions: "white" },
  },

  {
    ...base("school-transport"),
    title: "One school day, two bus runs.",
    lead: "The same route every school day, saved once with its stops in order. This is what the platform records on each run, and what it leaves alone.",
    metaTitle: "School transport: a bus run on the platform",
    description:
      "How a school bus run is recorded: a daily trip on a saved route, each stop reached or missed, the school gate geofence, and alerts for the transport office.",
    run: {
      title: "Run sheet",
      context: "HR 26 CT 5521 · school bus · one school day",
      vehicle: "schoolbus",
      vehicleName: "School bus, parked at the school gate",
      parkedAt: 2,
      stages: [
        { time: "06:35", name: "Depot", note: "The driver taps in" },
        { time: "06:50", name: "Morning stops", note: "Six stops, in the saved order" },
        { time: "07:48", name: "School gate", note: "Parked through the school day" },
        { time: "14:10", name: "Afternoon stops", note: "A second saved route, school to homes" },
        { time: "15:22", name: "Depot", note: "Parked for the night" },
      ],
      lanes: [
        {
          label: "Planned trip",
          cells: [
            { bars: [[0.33, 1]], text: "Daily trip, planned 06:45 to 08:30. Started 06:40." },
            { bars: [[0, 1]], text: "In progress." },
            { bars: [[0, 0.04]], text: "Completed 07:48, at the route's end." },
            { bars: [[0.03, 1]], text: "Daily trip, planned 14:15 to 16:00. Started 14:12." },
            { bars: [[0, 0.05]], text: "Closed 15:22: partially completed." },
          ],
        },
        {
          label: "Stops, as checkpoints",
          cells: [
            {},
            { marks: [{ at: 0.1 }, { at: 0.26 }, { at: 0.42 }, { at: 0.58 }, { at: 0.74 }, { at: 0.9 }], text: "6 of 6 reached, 06:58 to 07:41." },
            {},
            {
              marks: [{ at: 0.1 }, { at: 0.26 }, { at: 0.42 }, { at: 0.58, kind: "missed" }, { at: 0.74 }, { at: 0.9 }],
              text: "5 of 6 reached. Sector 9 stop missed.",
            },
            {},
          ],
        },
        {
          label: "Geofence",
          cells: [
            { bars: [[0, 0.4]], text: "Depot: exit 06:41." },
            {},
            { bars: [[0, 1]], text: "School: entry 07:48, exit 14:12." },
            {},
            { bars: [[0.05, 1]], text: "Depot: entry 15:22." },
          ],
        },
        {
          label: "Alerts",
          cells: [
            {},
            {},
            { alert: { kind: "info", label: "Geofence enter" }, text: "07:48, school." },
            { alert: { kind: "warn", label: "Checkpoint missed" }, text: "Sector 9 stop. Raised when the bus reached the next one." },
            {},
          ],
        },
      ],
      foot: "The platform keeps a planned time for the start and the end of a trip, not for each stop. What it stores for a stop is the time the bus reached it, or that it never did.",
    },
    office: {
      intro: "The school's transport office sees the run on these screens, alerts and reports. Parents do not: there is no parent app.",
      rows: [
        { name: "Live map", kind: "Screen", shows: "Where each bus is now. The transport office can answer a parent's call from here." },
        { name: "Trip detail", kind: "Screen", shows: "The planned route, the route the bus drove, and each stop marked reached or missed." },
        {
          name: "Trip not started, checkpoint missed, trip delayed",
          kind: "Alerts",
          shows: "Raised by the planned trip: when the planned start passes and the bus has not moved, when a stop is skipped, and 30 minutes before the planned end if the run is still open.",
        },
        { name: "Overspeed", kind: "Alerts", shows: "Against the limit you set for the buses. 80 km/h unless you change it." },
        { name: "Trip details", kind: "Report", shows: "Each run with its scheduled and actual start and end." },
        { name: "Standard driver scorecard", kind: "Report", shows: "One score per driver, shown green, amber or red." },
      ],
    },
    features: ["route-optimization", "live-tracking", "driver-safety", "driver-identification", "smart-alerts"],
    twin: industry("education-transport", "The industry page takes a school fleet's day and sets each problem against the feature that deals with it."),
    asked: "a school run",
    questions: [
      {
        q: "Can parents follow the bus?",
        a: "Not through an app of their own. The platform has no parent app and sends no messages to parents. The school's transport office sees every bus on the live map and can answer a parent's call from there.",
      },
      {
        q: "Does it record which students boarded?",
        a: "No. The key reader identifies the driver, not the passengers, and the platform keeps no student attendance.",
      },
      {
        q: "What happens when the bus skips a stop?",
        a: "Each stop is a checkpoint with a radius, 100 m unless you change it. If the bus reaches a later stop or the end of the route without coming inside it, the stop is marked missed and an alert is raised. A stop is mandatory unless you say otherwise, and a missed mandatory stop closes the trip as partially completed.",
      },
    ],
    tones: { head: "night", office: "mist", next: "white", questions: "mist" },
  },

  {
    ...base("employee-transport"),
    title: "A staff bus across two shifts.",
    lead: "Morning pick-ups, the office gate, the evening drop and the late run home. One bus, two drivers, and a record of who drove which part.",
    metaTitle: "Employee transport: a staff bus across two shifts",
    description:
      "How a staff bus is recorded across two shifts: which driver tapped in, each trip, the office geofence, and the events behind each driver's score.",
    run: {
      title: "Run sheet",
      context: "DL 1 PC 3340 · staff bus · 07:02 to 23:35",
      vehicle: "bus",
      vehicleName: "Staff bus, parked at the office gate",
      parkedAt: 1,
      stages: [
        { time: "07:02", name: "Morning pick-ups", note: "Five points, then the office" },
        { time: "08:38", name: "Office gate", note: "Parked through the day shift" },
        { time: "18:15", name: "Evening drop", note: "Day shift home" },
        { time: "19:52", name: "Office gate", note: "The drivers change over" },
        { time: "22:08", name: "Night drop", note: "Late shift home, until 23:35" },
      ],
      lanes: [
        {
          label: "Driver, by key",
          cells: [
            { bars: [[0, 1]], text: "Key read 07:02: A. Dahiya." },
            { bars: [[0, 1]], text: "Still A. Dahiya." },
            { bars: [[0, 1]], text: "A. Dahiya." },
            { bars: [[0, 0.9], [0.94, 1]], text: "Key read 21:58: V. Tomar." },
            { bars: [[0, 1]], text: "V. Tomar." },
          ],
        },
        {
          label: "Ignition and trips",
          cells: [
            { bars: [[0.06, 1]], text: "Trip 07:08 to 08:38." },
            { text: "Stopped 9 h 37 min, engine off." },
            { bars: [[0, 1]], text: "Trip 18:15 to 19:52." },
            { text: "Stopped 2 h 16 min." },
            { bars: [[0, 1]], text: "Trip 22:08 to 23:35." },
          ],
        },
        {
          label: "Office geofence",
          cells: [
            { bars: [[0.96, 1]], text: "Entry 08:38." },
            { bars: [[0, 1]], text: "Inside all day." },
            { bars: [[0, 0.03]], text: "Exit 18:15." },
            { bars: [[0, 1]], text: "Entry 19:52." },
            { bars: [[0, 0.03]], text: "Exit 22:08." },
          ],
        },
        {
          label: "Driving events",
          cells: [
            { marks: [{ at: 0.41 }], alert: { kind: "warn", label: "Harsh braking" }, text: "07:41. Counted against A. Dahiya." },
            {},
            {},
            {},
            { marks: [{ at: 0.46 }], alert: { kind: "warn", label: "Overspeed" }, text: "22:48. Counted against V. Tomar." },
          ],
        },
      ],
      foot: "Each driver's events add up to their own score, whichever bus they drove. The late run is also in the night driving report.",
    },
    office: {
      intro: "The transport desk sees the two shifts on these screens, alerts and reports.",
      rows: [
        { name: "Live map", kind: "Screen", shows: "Where each bus is now, and whether it has left the office gate." },
        { name: "Driver activity logs", kind: "Report", shows: "Each key read with its time and place, beside ignition on and off." },
        { name: "Standard driver scorecard", kind: "Report", shows: "One score per driver from overspeed, harsh braking and harsh acceleration, shown green, amber or red." },
        { name: "Night driving", kind: "Report", shows: "The driving done at night, vehicle by vehicle." },
        { name: "Overspeed, harsh braking, harsh acceleration", kind: "Alerts", shows: ALERTS_ARRIVE },
        { name: "Geofence enter and exit", kind: "Alerts", shows: "At the office gate. Switched on at the geofence itself." },
      ],
    },
    features: ["driver-identification", "driver-safety", "live-tracking", "route-analytics", "smart-alerts"],
    twin: industry("corporate-mobility", "The industry page takes a staff transport fleet's day and sets each problem against the feature that deals with it."),
    asked: "staff transport",
    questions: [
      {
        q: "How does the platform know which driver did the night run?",
        a: "From the key. With an iButton or RFID reader fitted, the driver taps in and becomes the bus's driver, and the trips and driving events that follow are recorded against them. Nothing blocks the engine when no key is read; the bus then keeps the driver it already had.",
      },
      {
        q: "Can staff see where their bus is?",
        a: "No. There is no passenger app. The transport desk sees every bus on the live map.",
      },
      {
        q: "Does it plan the roster or book seats?",
        a: "No. The platform tracks vehicles and drivers. Rosters and seat lists stay in the system you already use for them.",
      },
    ],
    tones: { head: "white", office: "ink", next: "white", questions: "mist" },
  },

  {
    ...base("enterprise-fleet"),
    title: "Many branches, one set of rules.",
    lead: "A large fleet is an organisation before it is a map. This is how the platform is set out for one: who gets an account, which vehicles they see, what each role may do, and where the data is kept.",
    metaTitle: "Enterprise fleet: branches, roles and permissions",
    description:
      "How the platform is set out for a large fleet: a vehicle group per branch, sub-users, roles with per-module permissions, audit logs and scheduled reports.",
    office: {
      intro: "For the people who answer for the whole fleet: who can do what, who did what, and the figures sent out without anyone asking.",
      rows: [
        { name: "Role manager", kind: "Screen", shows: "Each role, with what it can read, write, update and delete in each module." },
        { name: "Audit log", kind: "Screen", shows: "What was changed or sent, by whom and when." },
        { name: "Immobilization log", kind: "Report", shows: "Every immobilize command: the date, the vehicle, its status, who asked and why." },
        { name: "Alert log", kind: "Report", shows: "The alerts raised across the fleet in a period." },
        { name: "Report schedules", kind: "Screen", shows: "Any of the 46 standard reports sent by email on a schedule. Reports export to PDF, Excel, CSV and Word." },
        { name: "Report builder", kind: "Screen", shows: "A report of your own, where the standard ones do not fit." },
      ],
    },
    features: ["live-tracking", "smart-alerts", "driver-safety", "fuel-monitoring"],
    twin: {
      href: "/about/technology",
      label: "How it is built",
      title: "Technology",
      text: "From the tracker in the vehicle to the screen in your office.",
    },
    asked: "a large fleet",
    questions: [
      {
        q: "Can each branch see only its own vehicles?",
        a: "Yes. Put the branch's vehicles in a vehicle group and assign that group to the branch's sub-users. They then see those vehicles and no others. The head office account sees all of them.",
      },
      {
        q: "Can the platform carry our own logo and web address?",
        a: "A franchise of the platform has its own logo, colour theme and domain, and keeps its data in a database of its own.",
        more: <Need>whether a large customer is set up as a franchise of its own, and on what terms</Need>,
      },
      {
        q: "How do people sign in?",
        a: "With an authenticator app, or with a one-time code sent by email or WhatsApp.",
      },
    ],
    tones: { head: "ink", office: "white", next: "mist", questions: "white" },
  },

  {
    ...base("delivery-operations"),
    title: "One van, twelve drops.",
    lead: "The drops are entered in the order you want them driven. The platform does not reorder them or predict arrival times. It records which were reached, which were missed, and how long the van stood at each.",
    metaTitle: "Delivery operations: a van's day, drop by drop",
    description:
      "How a delivery run is recorded: drops as ordered checkpoints, each reached or missed, how long the van stood at each, and alerts when the run slips.",
    run: {
      title: "Run sheet",
      context: "HR 55 AK 9034 · delivery van · 12 drops",
      vehicle: "van",
      vehicleName: "Delivery van, on its first round of drops",
      parkedAt: 1,
      stages: [
        { time: "08:05", name: "Hub", note: "Loaded, the day's route assigned" },
        { time: "08:30", name: "Drops 1 to 5", note: "City centre" },
        { time: "10:50", name: "Drops 6 to 9", note: "Industrial area" },
        { time: "13:10", name: "Drops 10 to 12", note: "Ring road" },
        { time: "14:38", name: "Hub", note: "Back, trip closed" },
      ],
      lanes: [
        {
          label: "Planned trip",
          cells: [
            { bars: [[0.65, 1]], text: "Planned start 08:15. Started 08:21." },
            { bars: [[0, 1]], text: "In progress." },
            { bars: [[0, 1]], text: "In progress." },
            { bars: [[0, 1]], text: "Planned end 15:30." },
            { bars: [[0, 0.06]], text: "Closed 14:38: partially completed." },
          ],
        },
        {
          label: "Drops, as checkpoints",
          cells: [
            {},
            { marks: [{ at: 0.11 }, { at: 0.3 }, { at: 0.5 }, { at: 0.69 }, { at: 0.89 }], text: "5 of 5 reached." },
            { marks: [{ at: 0.14 }, { at: 0.48 }, { at: 0.68, kind: "missed" }, { at: 0.87 }], text: "3 of 4 reached. Drop 8 missed." },
            { marks: [{ at: 0.16 }, { at: 0.49 }, { at: 0.82 }], text: "3 of 3 reached." },
            {},
          ],
        },
        {
          label: "Stoppages",
          cells: [
            { bars: [[0, 0.65]], text: "Parked while loading." },
            { bars: [[0.08, 0.14], [0.27, 0.33], [0.46, 0.54], [0.66, 0.72], [0.85, 0.93]], text: "5 stops, 4 to 9 min each." },
            { bars: [[0.1, 0.18], [0.36, 0.6], [0.83, 0.91]], text: "3 stops. 22 min at drop 7." },
            { bars: [[0.12, 0.2], [0.45, 0.53], [0.78, 0.86]], text: "3 stops, 5 to 8 min each." },
            { bars: [[0.06, 1]], text: "Parked at the hub." },
          ],
        },
        {
          label: "Alerts",
          cells: [
            { alert: { kind: "warn", label: "Trip not started" }, text: "08:15, still at the hub." },
            {},
            { alert: { kind: "warn", label: "Checkpoint missed" }, text: "Drop 8. Raised when the van reached drop 9." },
            {},
            {},
          ],
        },
      ],
      foot: "A drop counts as reached when the van comes within its radius, 100 m unless you change it. Nobody in the van confirms anything: there is no driver app.",
    },
    office: {
      intro: "The dispatcher sees the round on these screens, alerts and reports.",
      rows: [
        { name: "Live map", kind: "Screen", shows: "Where each van is now, and whether it is moving, idling or stopped." },
        { name: "Trip detail", kind: "Screen", shows: "The planned route against the route driven, with each drop marked reached or missed." },
        {
          name: "Trip not started, checkpoint missed, trip delayed",
          kind: "Alerts",
          shows: "Raised by the planned trip: when the planned start passes and the van has not moved, when a drop is skipped, and 30 minutes before the planned end if the round is still open.",
        },
        { name: "Idle", kind: "Alerts", shows: "Engine running and the van not moving for longer than the limit you set. Ten minutes unless you change it." },
        { name: "Stoppages on trips", kind: "Report", shows: "Where the van stood during the round, and for how long." },
        { name: "Trip route deviation", kind: "Report", shows: "Where the van left the planned line by more than the set distance, 300 m by default, and for how long." },
      ],
    },
    features: ["route-optimization", "route-analytics", "live-tracking", "smart-alerts"],
    twin: industry("last-mile-delivery", "The industry page takes a delivery fleet's day and sets each problem against the feature that deals with it."),
    asked: "a delivery round",
    questions: [
      {
        q: "Will it work out the best order for the drops?",
        a: "No. The drops are driven in the order you entered them. You can type them in, click them on the map or import them from a file, and move them up and down the list yourself. The platform does not reorder them and does not predict arrival times.",
      },
      {
        q: "Can the driver confirm a delivery?",
        a: "No. There is no driver app and no proof-of-delivery step. A drop counts as reached when the van comes within the checkpoint's radius, 100 m unless you change it.",
      },
      {
        q: "What happens when a drop is skipped?",
        a: "Once the van reaches a later drop or the end of the route, the skipped one is marked missed and an alert is raised. A drop is mandatory unless you say otherwise, and a missed mandatory drop closes the trip as partially completed instead of completed.",
      },
    ],
    tones: { head: "ink", office: "mist", next: "white", questions: "mist" },
  },

  {
    ...base("field-operations"),
    title: "A technician's day, job to job.",
    lead: "No route is planned and nobody presses anything. The pickup's trips are detected on their own, and every stop is kept with its place and its length.",
    metaTitle: "Field operations: a technician's day, job to job",
    description:
      "How a field vehicle's day is recorded: trips detected from the ignition, every stop with its place and length, expenses, documents and the next service.",
    run: {
      title: "Run sheet",
      context: "HR 29 BD 4406 · pickup · 08:20 to 17:25",
      vehicle: "pickup",
      vehicleName: "Pickup, parked at the first job",
      parkedAt: 1,
      stages: [
        { time: "08:20", name: "Yard", note: "Out for the day's jobs" },
        { time: "09:05", name: "Job 1", note: "On site 1 h 50 min" },
        { time: "11:40", name: "Job 2", note: "On site 45 min" },
        { time: "13:10", name: "Fuel station", note: "A fill, then a break" },
        { time: "14:30", name: "Job 3", note: "On site 2 h 10 min, then back" },
      ],
      lanes: [
        {
          label: "Trips, from the ignition",
          cells: [
            { bars: [[0.2, 1]], text: "Trip 1: 08:28 to 09:05." },
            { bars: [[0.72, 1]], text: "Trip 2: 10:55 to 11:40." },
            { bars: [[0.5, 1]], text: "Trip 3: 12:25 to 13:10." },
            { bars: [[0.62, 1]], text: "Trip 4: 14:00 to 14:30." },
            { bars: [[0.72, 1]], text: "Trip 5: 16:40 to 17:25." },
          ],
        },
        {
          label: "Stoppages",
          cells: [
            { bars: [[0, 0.2]], text: "Parked overnight, until 08:28." },
            { bars: [[0, 0.72]], text: "1 h 50 min, engine off." },
            { bars: [[0, 0.5]], text: "45 min." },
            { bars: [[0, 0.62]], text: "50 min." },
            { bars: [[0, 0.72]], text: "2 h 10 min." },
          ],
        },
        {
          label: "Customer geofence",
          cells: [
            {},
            { bars: [[0, 0.72]], text: "Entry 09:05, exit 10:55." },
            { text: "None drawn round this site." },
            {},
            { bars: [[0, 0.72]], text: "Entry 14:30, exit 16:40." },
          ],
        },
        {
          label: "Kept against the vehicle",
          cells: [
            {},
            {},
            {},
            { text: "Expense entered from the bill: fuelling, with its amount and vendor." },
            { text: "Odometer 41,620 km. Next service at 42,000 km: due soon." },
          ],
        },
      ],
      foot: "A trip opens when the ignition goes on and closes when it goes off. The stops between trips are the stoppage report: start, end, length and place.",
    },
    office: {
      intro: "The service desk sees the day on these screens and reports.",
      rows: [
        { name: "Live map", kind: "Screen", shows: "Where every vehicle is, so a person can see which is nearest to the next call." },
        { name: "Trip replay", kind: "Screen", shows: "Any trip of the day played back on the map." },
        { name: "Stoppage instances", kind: "Report", shows: "Each stop with the engine off: start, end, length and place." },
        { name: "Expense report", kind: "Report", shows: "Each expense with its date, invoice number, amount, type and vendor." },
        { name: "Document detail", kind: "Report", shows: "Each document with its type, the days left before it expires and its status." },
        { name: "Overall maintenance", kind: "Report", shows: "Each schedule, and whether it falls due by distance, by engine hours or by date." },
      ],
    },
    features: ["route-analytics", "live-tracking", "fuel-monitoring", "smart-alerts"],
    twin: industry("field-service", "The industry page takes a service fleet's day and sets each problem against the feature that deals with it."),
    asked: "field vehicles",
    questions: [
      {
        q: "Do technicians need an app?",
        a: "No. There is no driver app. The tracker in the vehicle reports on its own, and trips and stops need nothing from the technician.",
      },
      {
        q: "Can it tell a job from a tea stop?",
        a: "Not by itself. It records every stop with its place, start and length. Draw a geofence round a regular customer site and the stops there are easy to pick out, with entry and exit alerts if you switch them on.",
      },
      {
        q: "Who enters the expenses?",
        a: "Office staff, from the bill: the date, the amount, the type and the vendor. They are kept against the vehicle, beside its documents and its maintenance schedules.",
      },
    ],
    tones: { head: "night", office: "white", next: "mist", questions: "white" },
  },
];

export function operationBySlug(slug: string): OperationContent {
  const page = OPERATION_PAGES.find((p) => p.slug === slug);
  if (!page) throw new Error(`Unknown operation page: ${slug}`);
  return page;
}
