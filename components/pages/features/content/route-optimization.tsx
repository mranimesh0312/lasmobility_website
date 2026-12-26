import Need from "@/components/ui/Need";
import type { FeatureContent } from "../types";

/**
 * Routes and checkpoints. The address says "optimization", but the product
 * does not optimise routes and gives no live arrival time. Nothing on this
 * page may say or imply either; one question says so plainly.
 *
 * On the checked list (V2-PLAN.md, section 5): saved routes with ordered
 * checkpoints, planned versus driven, off-route detection at 300 m by
 * default, stops driven in the order entered, geofence alerts.
 *
 * Read from the product source: how a route is saved and a trip planned on
 * it; when a checkpoint is reached, missed or unverified; what a missed
 * checkpoint does to the trip; that leaving the route is drawn on the trip
 * and is not an alert. No off-route distance figure is shown anywhere: the
 * product does not report one.
 */
const content: FeatureContent = {
  slug: "route-optimization",
  title: "Plan the route. Check the drive.",
  lead: "Save a route with its checkpoints in order. After each drive, see which checkpoints were reached, which were missed, and where the vehicle left the planned line.",
  description:
    "Save a route with ordered checkpoints, then compare it with the route actually driven: checkpoints reached or missed, and any stretch over 300 m off route.",

  demo: {
    title: "Did the drive follow the plan?",
    hint: "Pick a drive, or drag the handle to pull the driven path away from the route.",
  },

  problem: {
    title: "The route was agreed. Was it driven?",
    body: [
      "A bus skips a stop. A van takes a side trip between two deliveries. You hear about it days later, from a parent or a customer, if you hear at all.",
      "Save the route once: the start, the destination and the checkpoints in the order they should be visited. Plan trips on it. For each trip the platform marks every checkpoint reached or missed, and draws the route driven over the route planned.",
      "It does not pick the stops or their order for you. You plan the route; the platform shows whether the plan was followed.",
    ],
    signs: [
      "Stops skipped without anyone saying so",
      "Side trips you only learn about from a complaint",
      "No record that a stop was made, or when",
      "The same route, driven a different way each day",
    ],
  },

  how: {
    title: "From a saved route to a checked drive",
    steps: [
      {
        title: "Save a route",
        body: "Give it a name, a start and a destination. Add checkpoints by searching for a place, clicking the map or importing a file, and put them in order.",
      },
      {
        title: "Plan a trip",
        body: "Assign the route to a vehicle and a driver, with a planned start and end. Once, or repeating every day or on the weekdays you choose.",
      },
      {
        title: "It is driven",
        body: "The trip starts when the vehicle sets off. Its tracker reports positions as usual; nobody presses anything.",
      },
      {
        title: "It is checked",
        body: "A checkpoint is reached when the tracker reports from inside its radius. Reaching a later one or the destination without it marks it missed, and raises an alert.",
      },
      {
        title: "See the result",
        body: "The trip shows the route driven over the route planned, each checkpoint as reached or missed, and any stretch more than 300 m off the route marked as a deviation.",
      },
    ],
    note: (
      <p>
        The platform does not optimise routes: the route runs through the checkpoints in the order you enter them. Each
        checkpoint has its own radius, 100 m unless you change it, and is mandatory unless you say otherwise. Missing a
        mandatory checkpoint leaves the trip partially completed. If the tracker falls silent for a long stretch and is
        next heard from at the destination, the checkpoints still open are recorded as unverified, not missed.{" "}
        <Need>whether the 300 m off-route distance can be changed for a customer</Need>
      </p>
    ),
  },

  hardware: {
    title: "The tracker is enough",
    intro:
      "Checkpoints and off-route detection work from the positions the tracker already sends. Nothing is fitted at a checkpoint, and nothing extra goes in the vehicle.",
    items: [
      {
        name: "GPS tracker",
        detail:
          "Its positions are what the platform compares with the route. Teltonika devices that use Codec 8 or 8E, Concox GT06 or Galileosky.",
        need: "required",
      },
      {
        name: "SIM card with mobile data",
        detail: "The tracker reports to the platform over the mobile network.",
        need: "required",
      },
    ],
    note: <p>If your vehicles already carry one of these trackers, tell us the model when you book a demo.</p>,
  },

  related: ["route-analytics", "live-tracking", "smart-alerts"],

  questions: [
    {
      q: "Does it work out the best route for me?",
      a: "No. You choose the stops and their order, and the platform draws the route through them in that order. It does not reorder stops and it does not predict arrival times. What it does is show whether each drive followed the plan.",
    },
    {
      q: "When does a checkpoint count as reached?",
      a: "When the tracker reports a position inside the checkpoint's radius. Each checkpoint has its own radius, 100 m unless you change it. The time it was reached is kept with the trip.",
    },
    {
      q: "What counts as leaving the route?",
      a: "Being more than 300 m from the planned line. Each stretch beyond that is marked as a deviation on the trip, drawn in red over the planned route.",
    },
    {
      q: "Am I told while it is happening?",
      a: "A missed checkpoint raises an alert in the platform once the vehicle reaches a later checkpoint or the destination. Leaving the route is drawn on the trip; it does not raise an alert. To be alerted when a vehicle leaves an area, draw a geofence round it.",
    },
    {
      q: "What if the tracker stops reporting during a trip?",
      a: "A checkpoint is marked reached only from a report sent inside its radius. If the tracker falls silent and then reports from a later checkpoint, the ones it passed in silence count as missed. If it is next heard from at the destination after a long silence, they are recorded as unverified instead, and no alert is raised.",
    },
    {
      q: "Can the same route be used every day?",
      a: "Yes. A saved route can be planned as a single trip, or as one that repeats every day or on the weekdays you choose between two dates. It can be planned for one vehicle, several, or a vehicle group.",
    },
  ],
};

export default content;
