import Need from "@/components/ui/Need";
import type { FeatureContent } from "../types";

/**
 * Temperature monitoring. Minimum and maximum limits per probe and no-data
 * alerts are on the checked list (V2-PLAN.md, section 5), as are Dallas
 * temperature probes, up to four per vehicle. Read in the product source:
 * each probe has its own minimum, maximum and no-data time, set on the
 * vehicle; a reading above the maximum or below the minimum is recorded as a
 * high or low temperature alert; a probe whose reading has been missing for
 * longer than its no-data time, while the tracker still reports, is recorded
 * as a no-data alert with the time of its last reading; every reading and
 * alert keeps its time and place; the temperature screen draws each probe
 * against its limits, gives the share of readings in range and lists the
 * alerts; a standard report covers a vehicle over chosen dates; and which
 * trackers report these probes.
 *
 * These alerts are listed on the temperature screen. The product does not
 * send them to the notification list, by email or to a webhook, so the page
 * does not say it does.
 *
 * Not claimed, because the product does not do it: door sensors, humidity,
 * control of the fridge unit (set point, pre-cooling), compliance
 * certificates. No reporting interval and no accuracy figure is printed: the
 * first is set on the tracker, the second depends on the probe.
 */
const content: FeatureContent = {
  slug: "temperature-monitoring",
  title: "Temperature for the whole trip.",
  lead: "Up to four probes in the cargo space report through the tracker. Each gets its own minimum and maximum, and an alert is recorded when a reading leaves them or a probe goes silent.",
  description:
    "Cargo temperature from up to four probes per vehicle: a minimum and maximum for each, alerts for readings outside them and for probes that send no data. Try the demo.",

  demo: {
    title: "One run, three probes",
    hint: "Pick a probe and move its minimum and maximum. Time outside them is marked and counted.",
  },

  problem: {
    title: "A load can warm up and cool again before anyone looks.",
    body: [
      "Chilled goods can leave their safe range for half an hour while a truck is unloaded, then cool down again. By the time the load arrives, the display on the fridge unit reads normal.",
      "Temperature probes in the cargo space report through the vehicle's tracker, so each reading is kept with its time and its place. Each probe has its own minimum and maximum.",
      "A reading above the maximum or below the minimum is recorded as an alert. A probe that stops sending is recorded too, as no data, so a silent probe is never taken for a steady temperature.",
    ],
    signs: [
      "A load rejected at delivery, with no record of when it got warm",
      "A driver's log sheet as the only proof of temperature",
      "One reading at loading and one at delivery, nothing in between",
      "A probe that failed days ago and nobody noticed",
    ],
  },

  how: {
    title: "From the probe to the alert",
    steps: [
      {
        title: "Probes are fitted",
        body: "Up to four temperature probes go into the cargo space and are wired to the vehicle's GPS tracker.",
      },
      {
        title: "Limits are set",
        body: "Each probe gets its own minimum and maximum, and a time after which silence counts as no data.",
      },
      {
        title: "Readings arrive",
        body: "The tracker sends each probe's temperature along with its position. Every reading is kept with its time and place.",
      },
      {
        title: "Readings are checked",
        body: "A reading above the maximum or below the minimum is recorded as a high or low temperature alert. A probe that stays silent past its time is recorded as a no-data alert.",
      },
      {
        title: "You review it",
        body: "The temperature screen draws each probe against its limits, shows the share of readings in range and lists the alerts. A report covers a vehicle over the dates you choose.",
      },
    ],
    note: (
      <p>
        Temperature monitoring reads probes and keeps the record. It does not control the fridge unit. Readings arrive
        as often as the tracker reports, which is set on the device.{" "}
        <Need>
          how often trackers are set to report with the ignition off, when a parked load still has to be watched
        </Need>
      </p>
    ),
  },

  hardware: {
    title: "Probes in the cargo space, read by the tracker",
    intro: "The tracker is the one that already reports position. The probes add temperature to its readings.",
    items: [
      {
        name: "GPS tracker",
        detail:
          "Wired to the vehicle's power and ignition, with the probes wired to it. Teltonika devices that use Codec 8 or 8E and Galileosky devices report temperature probes.",
        need: "required",
      },
      {
        name: "SIM card with mobile data",
        detail: "The tracker reports to the platform over the mobile network.",
        need: "required",
      },
      {
        name: "Temperature probes",
        detail:
          "Dallas digital temperature probes, fitted in the cargo space. Up to four for each vehicle, each with its own limits.",
        need: "required",
      },
    ],
    note: (
      <p>
        If your vehicles already carry a tracker or probes, tell us the models when you book a demo.{" "}
        <Need>which temperature probes the business supplies or has tested</Need>{" "}
        <Need>
          whether Concox GT06 trackers can report temperature probes: the platform reads none from them today
        </Need>
      </p>
    ),
  },

  related: ["live-tracking", "route-analytics", "fuel-monitoring"],

  questions: [
    {
      q: "How many probes can one vehicle have?",
      a: "Up to four. Each has its own minimum, its own maximum and its own no-data time, so the front and the rear of a box, or two compartments, can be held to different limits.",
    },
    {
      q: "What happens when a probe stops sending?",
      a: "If the tracker is still reporting and a probe's reading has been missing for longer than the time you set, a no-data alert is recorded with the time of its last reading. The gap stays a gap. It is not filled in with a temperature.",
    },
    {
      q: "What does a temperature alert record?",
      a: "The vehicle and its driver, the probe, the reading, the limits in force, the time and the place. High, low and no-data alerts are listed separately on the temperature screen.",
    },
    {
      q: "Can it control the fridge unit, or sense the doors?",
      a: "No. It reads temperature probes and records what they report. It does not change the fridge unit's set point or switch cooling on, and it has no door sensor and no humidity sensor.",
    },
    {
      q: "Does it issue a compliance certificate?",
      a: "No. It gives you the record: the readings, the alerts and a temperature report you can export. Whether that record meets a customer's or a regulator's rule is for you to check.",
    },
  ],
};

export default content;
