import Need from "@/components/ui/Need";
import type { FeatureContent } from "../types";

/**
 * Live tracking. Every claim is on the checked list (V2-PLAN.md, section 5);
 * what the four statuses mean was read from the product source. No refresh
 * interval and no accuracy figure: neither is confirmed.
 */
const content: FeatureContent = {
  slug: "live-tracking",
  title: "Where every vehicle is, right now.",
  lead: "Position, speed, ignition and the time of the last update for each vehicle, on one map. Each one is marked moving, idle, stopped or offline.",
  description:
    "Live vehicle tracking: position, speed, ignition and last update for every vehicle on one map, marked moving, idle, stopped or offline. Try the demo.",

  demo: {
    title: "Five vehicles in one small town",
    hint: "Pick a vehicle in the list or on the map to read its speed, ignition, driver and last update.",
  },

  problem: {
    title: "Finding a truck should not take a phone call.",
    body: [
      "Without live positions, the day runs on calls. Dispatch rings the driver, the driver answers while driving, and the answer is out of date before the call ends.",
      "Live tracking puts every vehicle on one map with its speed, its ignition state and the time it last reported. Whoever is asked where a vehicle is can look, instead of asking.",
      "A vehicle that stops reporting is marked offline and keeps the time of its last update. A device going offline is also one of the alert types.",
    ],
    signs: [
      "Calls to drivers to ask where they are",
      "A customer asks where the delivery is and nobody can say",
      "An engine left running in a yard, unnoticed",
      "A tracker that went quiet days ago, found only when the vehicle was needed",
    ],
  },

  how: {
    title: "From the vehicle to the map",
    steps: [
      {
        title: "A tracker is fitted",
        body: "A supported GPS tracker is installed in the vehicle. It reads position, speed and ignition.",
      },
      {
        title: "It reports",
        body: "The tracker sends each reading to the platform, which decodes it and stores it against the vehicle.",
      },
      {
        title: "The status is worked out",
        body: "Ignition on and moving is moving. Ignition on and standing is idle. Ignition off is stopped. No report for a set time is offline.",
      },
      {
        title: "You see it",
        body: "The vehicle sits at its position on the live map. Pick it to read its speed, ignition, driver and last update.",
      },
    ],
    note: (
      <p>
        How often a position arrives depends on how the tracker is set up and on mobile coverage where the vehicle is. Each
        vehicle shows the time of its last update, so you can always tell how fresh its position is.{" "}
        <Need>typical time between position updates, if the business wants to quote one</Need>
      </p>
    ),
  },

  hardware: {
    title: "One tracker per vehicle",
    intro:
      "That is all live tracking needs, whatever the vehicle: the platform has 27 vehicle types, from cars and buses to excavators and ambulances.",
    items: [
      {
        name: "GPS tracker",
        detail: "Wired to the vehicle's power and ignition. Teltonika devices that use Codec 8 or 8E, Concox GT06 or Galileosky.",
        need: "required",
      },
      {
        name: "SIM card with mobile data",
        detail: "The tracker reports to the platform over the mobile network.",
        need: "required",
      },
      {
        name: "Driver key reader",
        detail: "An iButton or RFID reader, so the map can show who is driving.",
        need: "optional",
      },
      {
        name: "Fuel or temperature probes",
        detail: "Read through the tracker. They add the tank level or the cargo temperature to a vehicle's readings.",
        need: "optional",
      },
    ],
    note: <p>If your vehicles already carry one of these trackers, tell us the model when you book a demo.</p>,
  },

  related: ["route-analytics", "smart-alerts", "driver-identification"],

  questions: [
    {
      q: "Which GPS trackers does it work with?",
      a: "Teltonika devices that use Codec 8 or 8E, Concox GT06 and Galileosky. Fuel probes, temperature probes and driver keys are read through the tracker.",
    },
    {
      q: "How often does a position update?",
      a: "As often as the tracker reports, which depends on how it is set up. Each vehicle shows the time of its last update, so you can see how fresh its position is.",
    },
    {
      q: "What do moving, idle, stopped and offline mean?",
      a: "Moving: the ignition is on and the vehicle is moving. Idle: the ignition is on and it is standing still. Stopped: the ignition is off. Offline: the tracker has not reported for a set time.",
    },
    {
      q: "Can I be told when a vehicle reaches or leaves a place?",
      a: "Yes. Draw a geofence around the place and the platform raises an alert when a vehicle enters or leaves it. A geofence can be a circle, a rectangle, a polygon, a hexagon or a shape you draw freehand.",
    },
    {
      q: "Can I see the fleet on a phone?",
      a: "LAS Mobility has one mobile app, for Android and iOS. Ask to see it in the demo.",
    },
  ],
};

export default content;
