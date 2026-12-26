import { INDUSTRIES, OPERATIONS, PROBLEMS, featureBySlug } from "@/data/site";
import type { AnswerLink, IndustryContent } from "./types";

/**
 * The eight industries: one object each, read by the hub and by the pages.
 *
 * Every product statement here is from V2-PLAN.md section 5. Details that go
 * past its wording were read in the product source and are named in the
 * builder's report: service schedules due by engine hours, checkpoints marked
 * reached / missed / unverified, the night driving and geofence reports,
 * document types, the SOS alerts list and its acknowledge action, what an
 * alert and a fuel event carry, and the vehicle type list.
 *
 * Not claimed anywhere: route optimisation, live ETA, a driver or parent app,
 * student attendance, SMS or WhatsApp alerts, dispatch integration, response
 * times, compliance or certification.
 */

/** A feature page, optionally naming the part of it that answers the problem. */
function feature(slug: string, detail?: string): AnswerLink {
  const f = featureBySlug(slug);
  if (!f) throw new Error(`No feature "${slug}" in data/site.ts`);
  return { href: f.href, label: detail ? `${f.name}: ${detail}` : f.name };
}

/** Parts of the platform with no feature page are explained under a problem on /solutions. */
function underProblem(id: string, label: string): AnswerLink {
  const p = PROBLEMS.find((x) => x.id === id);
  if (!p) throw new Error(`No problem "${id}" in data/site.ts`);
  return { href: p.href, label };
}

function operation(slug: string, label?: string): AnswerLink {
  const o = OPERATIONS.find((x) => x.slug === slug);
  if (!o) throw new Error(`No operation "${slug}" in data/site.ts`);
  return { href: o.href, label: label ?? o.name };
}

/** The operations page that covers the same fleet from the platform's side. */
function twin(slug: string): AnswerLink & { text: string } {
  const o = OPERATIONS.find((x) => x.slug === slug);
  if (!o) throw new Error(`No operation "${slug}" in data/site.ts`);
  return { href: o.href, label: o.name, text: o.line };
}

function base(slug: string) {
  const i = INDUSTRIES.find((x) => x.slug === slug);
  if (!i) throw new Error(`No industry "${slug}" in data/site.ts`);
  return { slug: i.slug, href: i.href, name: i.name, line: i.line, vehicle: i.vehicle };
}

const IDLE_SHOWS = "An idle alert fires when the ignition is on, the speed is zero and the wait passes the minutes you set.";

export const INDUSTRY_CONTENT: IndustryContent[] = [
  {
    ...base("logistics-transport"),
    vehicleWord: "truck",
    fleetWord: "trucks",
    layout: "wide",
    title: "Every truck accounted for, from depot to customer yard.",
    lead: "Long-haul and regional fleets lose money between the gates: fuel that leaves the tank on a halt, detours nobody approved, arrivals nobody logged. This is one truck's day, and what the platform records at each point.",
    metaTitle: "Fleet tracking for logistics and transport",
    description:
      "Track long-haul and regional trucks live: fuel drops on halts, detours from the saved route and arrivals at the customer's gate, each tied to a driver.",
    follow: "Follow a truck through its day",
    day: {
      title: "One truck's day, and what gets recorded.",
      intro: "Five problems a transport manager knows well, in the order a day brings them.",
      moments: [
        {
          time: "05:40",
          place: "Depot",
          problem: "Two drivers share one truck, and each blames the other for the missing diesel and the late start.",
          answer: feature("driver-identification"),
          shows: "The driver taps an iButton or RFID key before moving off. Every trip, fill and alert after that is filed under that driver's name.",
        },
        {
          time: "09:15",
          place: "Highway",
          problem: "We hear about speeding weeks later, when the fine arrives.",
          answer: feature("driver-safety"),
          shows: "An overspeed alert fires at the limit you set. The event also counts in the driver's score, worked out per 100 km.",
          alert: { kind: "warn", label: "Overspeed" },
          pageOnly: true,
        },
        {
          time: "13:10",
          place: "Lay-by",
          problem: "Diesel leaves the tank on a halt, and the driver says it was the load and the hills.",
          answer: feature("fuel-monitoring"),
          shows: "The tank probe shows the level falling while the truck stands still. The drop is logged with its time and place, and raises a fuel theft alert.",
          alert: { kind: "crit", label: "Fuel theft" },
        },
        {
          time: "15:30",
          place: "Ring road",
          problem: "A truck takes its own way round the city and we find out when it turns up late.",
          answer: feature("route-optimization", "off-route flag"),
          shows: "More than 300 m from the saved route, the trip is flagged off route. The trip map shows where it left the route and where it rejoined.",
          alert: { kind: "warn", label: "Off route" },
        },
        {
          time: "16:25",
          place: "Customer yard",
          problem: "The customer says the truck came at six. The driver says four. Nobody can settle it.",
          answer: feature("smart-alerts", "geofence entry"),
          shows: "The truck crosses the geofence drawn around the yard and the arrival is logged to the minute, with no phone call.",
        },
      ],
    },
    screen: {
      text: "The fuel screen draws the tank level through the day. A fill is a step up. A drop while the truck is standing is a step down, marked as an alert.",
      points: [
        "Each fill is logged with its time and place, ready to check against the bill.",
        "A sudden drop at low speed raises a fuel theft alert.",
        "Tank calibration turns the probe's reading into litres.",
      ],
    },
    questions: [
      {
        q: "Do we need a fuel probe in every truck?",
        a: "Only in the trucks where you want tank readings. Position, trips and speed work from the tracker alone. Fuel level needs a probe in the tank, and driver identification needs a key reader. Both are read through the tracker.",
      },
      {
        q: "Can it plan the best route for a truck?",
        a: "No. You save the route and its checkpoints, and the stops are driven in the order you entered. The platform shows planned against driven and flags a truck that leaves the route by more than 300 m, the default distance.",
      },
      {
        q: "Which trackers do the trucks need?",
        a: "Teltonika devices that use Codec 8 or 8E, Concox GT06 and Galileosky. Fuel probes, temperature probes and driver keys are read through the tracker.",
      },
      {
        q: "Some of our loads are chilled. Is that covered?",
        a: "Yes. A vehicle can carry up to four temperature probes, each with its own minimum and maximum. A reading outside the range, or a probe that stops reporting, raises an alert.",
      },
    ],
    twin: twin("logistics-delivery"),
    tones: { head: "night", day: "mist", screen: "ink", questions: "white", next: "mist" },
  },

  {
    ...base("last-mile-delivery"),
    vehicleWord: "van",
    fleetWord: "delivery vans",
    layout: "wide",
    title: "Every drop on the round, in the order you planned it.",
    lead: "City vans make dozens of stops a day. The platform records which stops were reached, which were passed and how long the van stood at each. It does not re-order the round: stops are driven in the order you enter them.",
    metaTitle: "Fleet tracking for last-mile delivery",
    description:
      "Follow delivery vans stop by stop: checkpoints reached or missed, every halt with its duration, idling, and trips outside the delivery zone.",
    follow: "Follow a van on its round",
    day: {
      title: "One van's round, problem by problem.",
      intro: "A city round from the sorting hub and back, with the five things that go wrong on it.",
      moments: [
        {
          time: "08:30",
          place: "Sorting hub",
          problem: "Every driver picks their own order, so we cannot tell a skipped drop from a slow one.",
          answer: feature("route-optimization"),
          shows: "Save the round as a route with its drops as checkpoints, in order. Each one is marked reached, with the time, or missed.",
        },
        {
          time: "10:31",
          place: "Stop 4",
          problem: "A customer says nobody came. The driver says they waited ten minutes.",
          answer: feature("route-analytics"),
          shows: "Replay the trip. The line on the map shows whether the van came to the lane, and the stoppage report shows how long it stood there.",
          alert: { kind: "warn", label: "Stop missed" },
        },
        {
          time: "13:20",
          place: "Market road",
          problem: "Vans stand with the engine running while the driver has lunch.",
          answer: feature("smart-alerts", "idle"),
          shows: IDLE_SHOWS,
          alert: { kind: "warn", label: "Idle" },
        },
        {
          time: "17:50",
          place: "Outside the zone",
          problem: "After the last drop, the van goes somewhere of its own.",
          answer: feature("smart-alerts", "geofence exit"),
          shows: "Draw the delivery zone as a geofence. A van that leaves it raises an exit alert with the zone's name and the time. The geofence report adds where it crossed and how long it stayed out.",
          alert: { kind: "warn", label: "Geofence exit" },
        },
        {
          time: "19:10",
          place: "Sorting hub",
          problem: "The day's kilometres and halts are written up from memory.",
          answer: feature("route-analytics", "stoppage report"),
          shows: "Trips are detected automatically. The stoppage report lists each halt with its start, its end and its place.",
          pageOnly: true,
        },
      ],
    },
    screen: {
      text: "The live list gives each van's state as its tracker reports it: running, idle with the engine on, stopped, or offline.",
      points: [
        "Running, idle, stopped and offline are separate states, counted at the top.",
        "A tracker that goes quiet raises a device offline alert after the minutes you set.",
        "The list shows where each van is. It does not predict when it will arrive.",
      ],
    },
    questions: [
      {
        q: "Does it work out the best order for the drops?",
        a: "No. Stops are driven in the order you enter them. The platform records the round as it was driven and shows planned against driven. It does not optimise the order or predict arrival times.",
      },
      {
        q: "How does a drop count as reached?",
        a: "Each checkpoint has a radius. When the tracker reports the van inside it, the checkpoint is marked reached with the time. A van that goes past without entering is marked missed. If the tracker was silent at that point, the stop is marked unverified instead.",
      },
      {
        q: "Do drivers need a phone app?",
        a: "No. The tracker in the van does the reporting, and there is no driver app. If you want each round under a driver's name, fit an iButton or RFID reader and give each driver a key.",
      },
    ],
    twin: twin("delivery-operations"),
    tones: { head: "mist", day: "white", screen: "night", questions: "mist", next: "white" },
  },

  {
    ...base("education-transport"),
    vehicleWord: "school bus",
    fleetWord: "school buses",
    layout: "side",
    title: "The school run, stop by stop, every day.",
    lead: "A school bus drives the same run each morning and afternoon. The transport office sees where it is, which stops it has reached, how it is being driven and who is driving. It is a tool for the office: there is no parent app, and it does not track students.",
    metaTitle: "School bus tracking for the transport office",
    description:
      "See each school bus live: stops reached with their times, arrival at the school gate, speeding and harsh braking, and which driver is at the wheel.",
    follow: "Follow a bus on the school run",
    day: {
      title: "One bus, one school day.",
      intro: "The morning run, the gate, and the afternoon run home, with the questions the office is asked about each.",
      moments: [
        {
          time: "06:35",
          place: "Depot",
          problem: "A relief driver takes the bus, and the office finds out from a parent.",
          answer: feature("driver-identification"),
          shows: "The driver taps an iButton or RFID key before moving off. The run, its alerts and the score are filed under that name.",
        },
        {
          time: "07:05",
          place: "Third stop",
          problem: "Parents phone the office to ask whether the bus has passed their stop.",
          answer: feature("route-optimization"),
          shows: "The morning run is a saved route with its stops as checkpoints. The office sees each stop marked reached, with the time, and answers in one look.",
        },
        {
          time: "07:22",
          place: "Main road",
          problem: "A driver who is running late makes up the time with children on board.",
          answer: feature("driver-safety"),
          shows: "Overspeed fires at the limit you set for the bus. Harsh braking and harsh acceleration are logged with it, and all three count in the driver's score.",
          alert: { kind: "warn", label: "Overspeed" },
        },
        {
          time: "07:38",
          place: "School gate",
          problem: "Nobody can say for certain when each bus reached the school.",
          answer: feature("smart-alerts", "geofence entry"),
          shows: "A geofence around the school logs the arrival of every bus to the minute, every day.",
        },
        {
          time: "15:20",
          place: "Afternoon run",
          problem: "After the last child is dropped, the bus becomes somebody's private transport.",
          answer: feature("route-analytics"),
          shows: "Every trip is recorded and can be replayed. A bus more than 300 m from its saved route is flagged off route.",
          alert: { kind: "warn", label: "Off route" },
          pageOnly: true,
        },
      ],
    },
    screen: {
      text: "Open the run and its stops are listed in order, each with the time the bus reached it. This is the list the office reads when a parent calls.",
      points: [
        "A stop is marked reached when the bus comes inside the radius set around it.",
        "A stop the bus passes without entering is marked missed.",
        "The afternoon run is a second saved route, checked the same way.",
      ],
    },
    questions: [
      {
        q: "Is there an app for parents?",
        a: "No. LAS Mobility is used by the school's transport office or the bus operator. There is no parent app, and it does not send SMS or WhatsApp messages to parents. The office can see where each bus is and answer a parent's call.",
      },
      {
        q: "Does it record which students are on the bus?",
        a: "No. It tracks the bus, its route and its driver. It does not take student attendance, and the key reader is for drivers, not for students.",
      },
      {
        q: "Can we be told when a bus is driven too fast?",
        a: "Yes. Set an overspeed limit for the buses and an alert is raised each time it is crossed. Harsh braking, harsh acceleration and harsh cornering are alert types too. Alerts appear in the app, and an automation rule can also send an email.",
      },
      {
        q: "What has to be fitted to the bus?",
        a: "A supported GPS tracker: Teltonika, Concox GT06 or Galileosky. Add an iButton or RFID reader if you want each run tied to a named driver.",
      },
    ],
    twin: twin("school-transport"),
    tones: { head: "white", day: "mist", screen: "ink", questions: "white", next: "mist" },
  },

  {
    ...base("corporate-mobility"),
    vehicleWord: "staff bus",
    fleetWord: "staff buses",
    layout: "side",
    title: "Staff transport you can answer for, shift after shift.",
    lead: "Shift buses run early, late and overnight, often under a vendor's contract. The platform records every run, every gate entry and how each driver drove, so the transport desk has the facts the next morning.",
    metaTitle: "Employee transport tracking for shift buses",
    description:
      "Track staff buses and shuttles across every shift: live position, office gate entries and exits, night trips with replay, and a score for each driver.",
    follow: "Follow a staff bus across three shifts",
    day: {
      title: "Three shifts, one bus.",
      intro: "A staff bus works round the clock. These are the five moments the transport desk gets asked about.",
      moments: [
        {
          time: "05:50",
          place: "First pick-up",
          problem: "The morning bus is late, and the shift supervisor learns it at the gate.",
          answer: feature("live-tracking"),
          shows: "The transport desk sees every bus on the map with its speed and its last update, before the shift starts.",
        },
        {
          time: "06:24",
          place: "Office gate",
          problem: "The vendor bills twelve trips. We have no count of our own.",
          answer: feature("smart-alerts", "geofence entry and exit"),
          shows: "A geofence around the office logs each bus in and out. The geofence reports count trips, entries and exits for any period.",
        },
        {
          time: "14:10",
          place: "Between shifts",
          problem: "Buses wait outside with the engine and the air conditioning running.",
          answer: feature("smart-alerts", "idle"),
          shows: IDLE_SHOWS,
          alert: { kind: "warn", label: "Idle" },
          pageOnly: true,
        },
        {
          time: "22:40",
          place: "Night drop",
          problem: "After a late drop, we are asked to show the route the bus took and who drove it.",
          answer: feature("route-analytics"),
          shows: "Every trip is kept with its start, its end, its route and its stops. Replay the night drop the next morning, under the driver's name.",
        },
        {
          time: "09:30",
          place: "Transport desk, next day",
          problem: "Complaints about rash driving reach us as rumours, with no record behind them.",
          answer: feature("driver-safety"),
          shows: "Each driver has a score from overspeed, harsh acceleration and harsh braking per 100 km, shown green, amber or red.",
        },
      ],
    },
    screen: {
      text: "The driver scorecard ranks the drivers on your staff routes. The score counts overspeed and harsh events against the distance driven, so a lower number is better.",
      points: [
        "Each driver is shown green, amber or red.",
        "Beside the score, the report gives the distance driven and a count of each kind of event.",
        "The scorecard is one of 46 standard reports and can be emailed on a schedule.",
      ],
    },
    questions: [
      {
        q: "Can employees see where their bus is?",
        a: "Not through this product. It is used by the transport desk and the fleet operator. There is no app for passengers, and alerts are not sent by SMS or WhatsApp.",
      },
      {
        q: "Our buses belong to a vendor. Does that work?",
        a: "Yes, if the vendor's buses carry supported trackers: Teltonika, Concox GT06 or Galileosky. Each role is given the modules it may see and change, so the vendor's users and yours can have different access.",
      },
      {
        q: "How do we review night trips?",
        a: "Every trip is stored with its times, route and stops, and can be replayed. The night driving report lists movement inside the night hours you set, with distance and duration.",
      },
    ],
    twin: twin("employee-transport"),
    tones: { head: "ink", day: "white", screen: "night", questions: "mist", next: "white" },
  },

  {
    ...base("construction-assets"),
    vehicleWord: "tipper",
    fleetWord: "site machines",
    layout: "wide",
    title: "Know which machines are on site, and which have left.",
    lead: "Tippers, mixers and excavators are expensive, hard to count and easy to move at night. Draw the site as a geofence and the platform tells you what is inside it, what has left, and when an engine starts that should not.",
    metaTitle: "Tracking for construction fleets and site machines",
    description:
      "Draw the site as a geofence and see which tippers and machines are inside. Get alerts when one starts or leaves, and plan service by engine hours.",
    follow: "See a site from morning to night",
    day: {
      title: "One site, from the morning count to a night alert.",
      intro: "A working day on a site, and the night after it.",
      moments: [
        {
          time: "07:30",
          place: "Site gate",
          problem: "Nobody can say how many tippers actually turned up this morning.",
          answer: feature("smart-alerts", "geofence entry"),
          shows: "Each machine that crosses the site geofence is logged in, with the time. The geofence reports give entries, exits and time spent outside for any period.",
        },
        {
          time: "11:15",
          place: "Fuel point",
          problem: "Diesel is issued by the drum, and nobody knows which machine burned it.",
          answer: feature("fuel-monitoring"),
          shows: "With a probe in the tank, every fill and every drop is logged against that machine, with the time and the place.",
          pageOnly: true,
        },
        {
          time: "16:40",
          place: "Workshop",
          problem: "Service is planned by the calendar, but machines wear by the hour.",
          answer: underProblem("paperwork", "Maintenance schedules"),
          shows: "A service can fall due by date, by kilometres or by engine hours. Engine hours are counted from the time the ignition is on.",
        },
        {
          time: "22:38",
          place: "Site, after hours",
          problem: "An engine starts at night, and we learn about it in the morning.",
          answer: feature("smart-alerts", "ignition on, geofence exit"),
          shows: "An ignition on alert names the machine and the minute. When it crosses the site geofence, an exit alert follows, and the live map shows where the machine is.",
          alert: { kind: "warn", label: "Geofence exit" },
        },
        {
          time: "22:52",
          place: "Access road",
          problem: "By the time someone drives out to look, the tipper is gone.",
          answer: underProblem("theft", "Immobilizer"),
          shows: "The platform refuses the command while the tipper is moving with the ignition on. Once it has stopped, an authorised user can send it. The command is recorded when the device confirms it, and every use is logged.",
        },
      ],
    },
    screen: {
      text: "The maintenance screen lists each machine against its next service. For machines that work standing still, the schedule can run on engine hours, not kilometres.",
      points: [
        "Engine hours add up from the time the ignition is on.",
        "A reminder is raised a set number of hours before the service falls due.",
        "Completed services stay on record with their date, cost and vendor.",
      ],
    },
    questions: [
      {
        q: "Does it work for machines that never leave the site?",
        a: "Yes. A machine with a tracker reports its position and ignition whether it travels or not, and engine hours are counted while the ignition is on. The product has 27 vehicle types, including tippers, concrete mixers, cranes, backhoe loaders, excavators and road rollers.",
      },
      {
        q: "Can we stop a tipper that is being driven away?",
        a: "Not while it is moving. If an immobilizer is fitted, an authorised user sends the command, and the platform refuses it while the vehicle is moving with the ignition on. Once the vehicle has stopped, the command can be sent again. It needs its own permission and every use is logged.",
      },
      {
        q: "What shape can the site geofence be?",
        a: "Circle, rectangle, polygon, hexagon or drawn freehand. Most sites are drawn as a polygon along the boundary.",
      },
      {
        q: "How do alerts reach the site manager at night?",
        a: "Alerts appear in the app. An automation rule can also send an email or call a webhook. SMS and WhatsApp alerts are not available today.",
      },
    ],
    related: {
      ...underProblem("theft", "Theft and misuse"),
      text: "Vehicles moving when they should not: how the alerts, the replay and the immobilizer work together.",
    },
    tones: { head: "night", day: "mist", screen: "ink", questions: "white", next: "mist" },
  },

  {
    ...base("field-service"),
    vehicleWord: "pickup",
    fleetWord: "service vehicles",
    layout: "wide",
    title: "A record of every job visit, without a logbook.",
    lead: "Technicians drive short trips all day and nobody writes them down. The tracker does: each trip, each stop and how long it lasted. The running costs of every vehicle sit in the same place.",
    metaTitle: "Vehicle tracking for field service teams",
    description:
      "Trips and stops are recorded automatically for every service vehicle: how long each visit took, use after hours, and what each vehicle costs to run.",
    follow: "Follow a technician's day",
    day: {
      title: "One technician's day on the road.",
      intro: "Three jobs, a fuel stop and the drive home, with the four arguments they usually cause.",
      moments: [
        {
          time: "08:10",
          place: "Yard",
          problem: "The logbook is filled in on Friday, from memory.",
          answer: feature("route-analytics"),
          shows: "Each trip is detected from ignition and movement: start, end, distance and duration, with nothing for the technician to enter.",
        },
        {
          time: "10:40",
          place: "Second job",
          problem: "A customer disputes how long the technician was on site.",
          answer: feature("route-analytics", "stoppage report"),
          shows: "The stoppage report lists every halt with its start, its end and its place. A ninety-minute visit shows as ninety minutes.",
        },
        {
          time: "13:30",
          place: "Fuel station",
          problem: "Fuel, tolls and repairs arrive as loose receipts at the end of the month.",
          answer: underProblem("paperwork", "Expenses"),
          shows: "Each expense is entered against the vehicle with its type, amount, vendor and date: fuel, toll, repair or service.",
        },
        {
          time: "19:45",
          place: "After hours",
          problem: "The pickup goes home with the technician and comes back with extra kilometres.",
          answer: feature("smart-alerts", "ignition on"),
          shows: "An ignition on alert shows the vehicle starting, with the time. The trip that follows is on record like any other.",
          alert: { kind: "warn", label: "Ignition on" },
        },
      ],
    },
    screen: {
      text: "The expenses list for one vehicle: what was spent, on what, with whom. It is typed in by your staff. Nothing is read from a fuel card or a bank.",
      points: [
        "Expense types include fuel, toll, repair and service.",
        "Each entry can name the vendor, so a workshop's bills add up in one place.",
        "The expense report covers any period and exports to PDF, Excel, CSV or Word.",
      ],
    },
    questions: [
      {
        q: "Do technicians have to start or stop anything?",
        a: "No. Trips are detected from the tracker's ignition and movement data. There is no driver app to open and nothing to press.",
      },
      {
        q: "Can it plan the day's jobs or pick the nearest technician?",
        a: "No. It is not a job scheduling tool and it does not optimise routes. It records where each vehicle went and shows where each one is now, so a dispatcher can decide.",
      },
      {
        q: "Can we see private use after working hours?",
        a: "Yes. Every trip carries its start and end time, and an ignition on alert tells you when a vehicle starts. The night driving report lists movement inside the night hours you set.",
      },
    ],
    twin: twin("field-operations"),
    tones: { head: "white", day: "mist", screen: "night", questions: "white", next: "mist" },
  },

  {
    ...base("government-fleets"),
    vehicleWord: "SUV",
    fleetWord: "pool vehicles",
    layout: "wide",
    title: "A vehicle pool with a record for every trip and every paper.",
    lead: "Departmental vehicles are shared, audited and questioned. The platform keeps the trips each vehicle made, the papers that are about to expire, the services that are due, and a log of who changed what.",
    metaTitle: "Fleet management for government vehicle pools",
    description:
      "Keep a record for every departmental vehicle: trips, document expiry dates, service schedules, and an audit log, with roles that limit who can change what.",
    follow: "See a day at the vehicle pool",
    day: {
      title: "One day at the vehicle pool.",
      intro: "Six vehicles, several departments, and the five questions that come back at audit time.",
      moments: [
        {
          time: "09:10",
          place: "Pool",
          problem: "A vehicle is out, and nobody can say who has it or where it is.",
          answer: feature("live-tracking"),
          shows: "Every vehicle is on the map with its position and state. With a key reader fitted, the driver's name is beside it.",
          pageOnly: true,
        },
        {
          time: "12:30",
          place: "On duty",
          problem: "Official vehicles make private trips, and the fuel is billed to the department.",
          answer: feature("route-analytics"),
          shows: "Each trip is recorded with its start, end, distance and route. A vehicle's month is a list that anyone with access can read.",
        },
        {
          time: "16:00",
          place: "Records desk",
          problem: "A fitness certificate ran out in March. It was noticed in June.",
          answer: underProblem("paperwork", "Documents with expiry dates"),
          shows: "Registration, insurance, pollution and fitness papers are stored with their expiry dates. The list shows what is valid, expiring soon or expired.",
        },
        {
          time: "16:30",
          place: "Workshop",
          problem: "Services are missed because the reminder lives in one person's diary.",
          answer: underProblem("paperwork", "Maintenance schedules"),
          shows: "Each vehicle has a service schedule that falls due by date or by kilometres, with a reminder before it does.",
        },
        {
          time: "17:45",
          place: "Audit",
          problem: "When a record is questioned, nobody knows who edited it.",
          answer: operation("enterprise-fleet", "Roles and audit log"),
          shows: "Each role sees and changes only the modules it is given, and the audit log records changes with the user and the time.",
        },
      ],
    },
    screen: {
      text: "The audit log lists each change with the user and the time. Open an entry and it shows the fields that changed, before and after.",
      points: [
        "Each entry names the module and the record it belongs to.",
        "The log can be filtered by user.",
        "Roles decide which modules each user may view and change.",
      ],
    },
    questions: [
      {
        q: "Who can see and change records?",
        a: "Access is set by role. Each role is given the modules it may view and change, and the audit log records changes with the user and the time.",
      },
      {
        q: "Is the product certified for government use?",
        a: "This page makes no certification or compliance claims. If your tender lists specific requirements, send them to us and we will tell you plainly which ones the product meets.",
      },
      {
        q: "Can reports be sent without anyone asking?",
        a: "Yes. There are 46 standard reports and a builder for your own. Any of them can be emailed on a schedule, or exported as PDF, Excel, CSV or Word.",
      },
    ],
    related: {
      ...operation("enterprise-fleet"),
      text: "Many offices, one set of rules: how roles, permissions and reports work across a large organisation.",
    },
    tones: { head: "mist", day: "white", screen: "ink", questions: "mist", next: "white" },
  },

  {
    ...base("specialized-fleets"),
    vehicleWord: "ambulance",
    fleetWord: "ambulances",
    layout: "side",
    title: "Know each ambulance is ready before the call comes.",
    lead: "For ambulances and other time-critical vehicles the questions are simple: where is it, who is driving, is it fit to go. The platform answers those three. It does not dispatch calls, and it makes no promise about response times.",
    metaTitle: "Tracking for ambulances and specialised fleets",
    description:
      "See each ambulance's live position and driver, get SOS and panic button alerts in the app, and keep services up to date so every vehicle is ready.",
    follow: "Follow an ambulance through a shift",
    day: {
      title: "One ambulance, one shift.",
      intro: "From handover to the end of the shift, with the four things a control room cannot afford to guess.",
      moments: [
        {
          time: "06:00",
          place: "Shift change",
          problem: "At handover, nobody is sure which crew has which vehicle.",
          answer: feature("driver-identification"),
          shows: "The driver taps an iButton or RFID key. From then on the vehicle shows that driver's name, and its trips are filed under it.",
        },
        {
          time: "11:20",
          place: "On a call",
          problem: "The control room phones the driver to ask where they are, while they are driving.",
          answer: feature("live-tracking"),
          shows: "The vehicle is on the map with its position, its speed and the time of its last update. Nobody has to call.",
        },
        {
          time: "11:34",
          place: "On the road",
          problem: "If the crew is in trouble, the only way to say so is a phone call.",
          answer: feature("smart-alerts", "SOS and panic button"),
          shows: "With a panic button wired to the tracker, one press raises an alert in the app with the vehicle, the driver and the time. It counts as pending until someone acknowledges it.",
          alert: { kind: "crit", label: "Panic button" },
        },
        {
          time: "15:00",
          place: "Station",
          problem: "A vehicle goes out with a weak battery or an overdue service.",
          answer: underProblem("paperwork", "Maintenance schedules"),
          shows: "Each vehicle has a service schedule with a reminder before it falls due. A low vehicle battery alert warns you while the vehicle is still standing.",
        },
      ],
    },
    screen: {
      text: "SOS and panic button alerts have a list of their own, apart from the everyday alerts. Each one counts as pending until someone acknowledges it.",
      points: [
        "Each alert names the vehicle, the driver and the time.",
        "Pending and acknowledged alerts are counted at the top.",
        "The route history map marks where each alert was raised.",
        "Alerts arrive in the app. An automation rule can also send an email or call a webhook.",
      ],
    },
    questions: [
      {
        q: "Does it connect to our dispatch system?",
        a: "No. There is no integration with dispatch or hospital systems, and no public API today. It shows your own vehicles, drivers and alerts on its own screens. An automation rule can call a webhook when an alert is raised.",
      },
      {
        q: "Will it make our response times shorter?",
        a: "We do not claim that. It shows where each vehicle is, who is driving it and whether its service is due. What you do with that is your decision.",
      },
      {
        q: "What is needed for the panic button?",
        a: "A button wired to an input on the tracker. When it is pressed, the tracker reports it and the platform raises an SOS or panic alert in the app. Alerts are not sent by SMS or WhatsApp.",
      },
      {
        q: "Which other vehicles count as specialised?",
        a: "The product has 27 vehicle types, including fire trucks, tow trucks, cranes and tankers. A refrigerated body can carry up to four temperature probes, each with its own limits.",
      },
    ],
    related: {
      ...underProblem("paperwork", "Paperwork and downtime"),
      text: "Expired documents and missed services: how schedules and expiry dates keep a vehicle fit to go.",
    },
    tones: { head: "teal", day: "white", screen: "ink", questions: "mist", next: "white" },
  },
];

export function industryContent(slug: string): IndustryContent {
  const found = INDUSTRY_CONTENT.find((i) => i.slug === slug);
  if (!found) throw new Error(`No industry content for "${slug}"`);
  return found;
}

/** The two industries parked either side of this one on the hub's road. */
export function neighbours(slug: string): [IndustryContent, IndustryContent] {
  const at = INDUSTRY_CONTENT.findIndex((i) => i.slug === slug);
  const n = INDUSTRY_CONTENT.length;
  return [INDUSTRY_CONTENT[(at - 1 + n) % n], INDUSTRY_CONTENT[(at + 1) % n]];
}

/** The problems shown in the hub's panel: three or four per industry. */
export const hubMoments = (c: IndustryContent) => c.day.moments.filter((m) => !m.pageOnly);
