import Need from "@/components/ui/Need";
import type { FeatureContent } from "../types";

/**
 * Driver safety. That each driver gets a score from overspeed, harsh
 * acceleration and harsh braking per 100 km, shown green, amber or red, is on
 * the checked list (V2-PLAN.md, section 5). How the three parts are counted
 * and added, that a lower score is better, where the bands change (1 and 3),
 * which driver a trip is recorded against and what the scorecard lists were
 * read in the product source.
 *
 * Not claimed, because the product does not do it: coaching in an app, a
 * driver app, video, detecting phone use or tiredness, automatic penalties.
 * Harsh cornering is an alert type but not part of the score, and the page
 * says so. No speed limit and no size of a "harsh" change are printed:
 * neither is confirmed as a figure the business wants to quote.
 */
const content: FeatureContent = {
  slug: "driver-safety",
  title: "A safety score for every driver.",
  lead: "Speeding, harsh braking and harsh acceleration are counted against the distance each driver covers. The result is one score per driver, shown green, amber or red.",
  description:
    "A driver safety score from overspeed, harsh braking and harsh acceleration per 100 km, shown green, amber or red for each driver. Try the demo.",

  demo: {
    title: "One driver, 100 km of road",
    hint: "Add or remove events along the road and watch the score and its band change.",
  },

  problem: {
    title: "You hear about bad driving after the accident.",
    body: [
      "Most fleets learn how a driver drives from a damage report, a fine or a complaint. By then the habit is an old one.",
      "The tracker in each vehicle already reports its speed all through a trip. The platform counts three things in those reports: time over the speed limit, harsh braking and harsh acceleration.",
      "Set against the distance driven, the counts give each driver one score. A driver on long runs is measured the same way as one on short runs, and each score is shown green, amber or red.",
    ],
    signs: [
      "Speeding fines that arrive weeks after the trip",
      "Brakes that wear out sooner on some vehicles than on others",
      "A complaint about a driver, and nothing to check it against",
      "The same names in every incident report, noticed late",
    ],
  },

  how: {
    title: "From speed readings to a score",
    steps: [
      {
        title: "Speed is reported",
        body: "The GPS tracker in the vehicle sends its speed with each position, all through the trip.",
      },
      {
        title: "Events are counted",
        body: "For each trip the platform counts the time spent over the speed limit, and each sharp drop or sharp gain in speed.",
      },
      {
        title: "Driver is matched",
        body: "A trip is recorded against the vehicle's driver: the one it is assigned to, or the one whose key was last read in the cab.",
      },
      {
        title: "Per 100 km",
        body: "Harsh braking and harsh acceleration are counted per 100 km. Time over the limit is divided by the kilometres driven.",
      },
      {
        title: "Score and band",
        body: "The three parts are added up. Lower is better: up to 1 is green, up to 3 is amber, above 3 is red.",
      },
    ],
    note: (
      <p>
        The score reports what the tracker measured: speed, and sudden changes in speed. No camera is involved, and
        nothing detects phone use or tiredness. The platform takes no action against a driver by itself; what follows
        from a score is for you to decide.{" "}
        <Need>which speed limit the score counts against for a customer, and who can change it</Need>{" "}
        <Need>the change in speed that counts as harsh, if the business wants to quote one</Need>{" "}
        <Need>
          a fault found in the product: once a driver has completed trips, the scorecard leaves the speeding part of the
          score at 0 (its trip query does not read the seconds over the limit). Have it fixed before launch, or say so
          and speeding comes off this page
        </Need>
      </p>
    ),
  },

  hardware: {
    title: "A tracker is all the score needs",
    intro:
      "The score is worked out from the speed the tracker already reports. A key reader is worth adding where drivers share vehicles.",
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
        detail: "An iButton or RFID reader in the cab. Where drivers share a vehicle, it puts each trip against the driver who touched in.",
        need: "optional",
      },
    ],
    note: <p>If your vehicles already carry one of these trackers, tell us the model when you book a demo.</p>,
  },

  related: ["driver-identification", "smart-alerts", "route-analytics"],

  questions: [
    {
      q: "How is the score worked out?",
      a: "Harsh braking and harsh acceleration are each counted per 100 km. Time over the speed limit is counted in ten-second steps and divided by the kilometres driven. The three parts are added up. A lower score is better: up to 1 is green, up to 3 is amber, above 3 is red.",
    },
    {
      q: "What counts as harsh braking or harsh acceleration?",
      a: "A sharp drop or a sharp gain in speed between two readings from the tracker. Harsh cornering is one of the alert types, but it is not part of the score.",
    },
    {
      q: "Does it watch the driver?",
      a: "No. The score is built from the speed readings of the GPS tracker. No camera is involved, and nothing detects phone use or tiredness.",
    },
    {
      q: "Is anything sent to the driver, or deducted automatically?",
      a: "No. There is no driver app, and the platform takes no action against a driver. The score is a report for whoever runs the fleet; what to do with it is your decision.",
    },
    {
      q: "Can I look at one driver, or one period?",
      a: "Yes. The scorecard takes a date range and can be narrowed to one driver. For each driver it lists the distance, the harsh events, the time over the limit, the score and its band.",
    },
  ],
};

export default content;
