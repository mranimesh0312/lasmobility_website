import Need from "@/components/ui/Need";
import type { FeatureContent } from "../types";

/**
 * Trips and replay. On the checked list (V2-PLAN.md, section 5): trips are
 * detected automatically, any trip can be replayed, stoppage reports exist,
 * reports export and can be scheduled, dash cam video is planned only.
 *
 * Read from the product source: a trip runs from ignition on to ignition off;
 * what a closed trip keeps; what the trip replay screen shows (path, start and
 * end, a slider, each point's time and speed, alert markers: no stops); that
 * stops with their place and duration are listed in a vehicle's route history
 * and in two reports, stoppage (engine off) and idling (engine on). No figure
 * for how long history is kept and none for how often a position arrives:
 * neither is confirmed.
 */
const content: FeatureContent = {
  slug: "route-analytics",
  title: "Replay any trip. See every stop.",
  lead: "Trips are recorded without anyone starting them. Replay one to see the path and the speed at each point. Every stop is listed with its place and duration.",
  description:
    "Trips are detected automatically from the ignition. Replay any trip to see its path and speed, and find every stop with its place and duration. Try the demo.",

  demo: {
    title: "One truck's trip, replayed",
    hint: "Drag the truck along the timeline, or pick a stop to jump to it. The trace shows where it was fast, slow and standing still.",
  },

  problem: {
    title: "After the trip, all you have is the driver's word.",
    body: [
      "A delivery ran late. A customer says the truck never came. The fuel bill is higher than the distance explains. Without a record of the trip, each of these ends in an argument.",
      "The platform records every trip as it happens: when it started and ended, the path and the speed along the way. Replay it, and the answer is on the screen.",
      "You do not have to replay everything to find a problem. Every stop is listed with its place, start, end and duration: engine off in the stoppage report, engine running in the idling report. The long ones stand out.",
    ],
    signs: [
      "A late delivery, and two versions of why",
      "Long halts that nobody mentioned",
      "A customer disputes that the vehicle ever arrived",
      "A speeding complaint you have no way to check",
    ],
  },

  how: {
    title: "From ignition on to a trip you can replay",
    steps: [
      {
        title: "Ignition on",
        body: "When the tracker reports the ignition on, the platform opens a trip for that vehicle. Nobody presses anything.",
      },
      {
        title: "It is recorded",
        body: "Each position is stored with its speed and time as the tracker sends it. Together they make the path.",
      },
      {
        title: "Ignition off",
        body: "Ignition off closes the trip. It keeps its distance, duration, top speed, average speed, idle time and driver.",
      },
      {
        title: "You replay it",
        body: "Choose the vehicle, the date and the trip. Press play or drag the slider: each point shows its time and speed, and alerts are marked where they were raised.",
      },
      {
        title: "Stops are listed",
        body: "The stoppage report lists each stop with the engine off: start, end, duration and location. The idling report does the same for standing with the engine on.",
      },
    ],
    note: (
      <p>
        A trip runs from ignition on to ignition off. A halt with the engine running stays inside the trip as idle time;
        switching off ends the trip, and the next start opens a new one. For a whole day or week in one piece, a
        vehicle&apos;s route history lists every stretch driven, every stop and every idle with its place and duration,
        and plays back the same way. How detailed the path is depends on how often the tracker is set to report.{" "}
        <Need>how long trip history is kept, if the business wants to state it</Need>
      </p>
    ),
  },

  hardware: {
    title: "Nothing beyond the tracker",
    intro: "Trips come from the same tracker that gives live positions. Nothing is fitted for replay alone.",
    items: [
      {
        name: "GPS tracker",
        detail:
          "Wired to the vehicle's power and ignition: the ignition signal is what starts and ends a trip. Teltonika devices that use Codec 8 or 8E, Concox GT06 or Galileosky.",
        need: "required",
      },
      {
        name: "SIM card with mobile data",
        detail: "The tracker reports to the platform over the mobile network.",
        need: "required",
      },
      {
        name: "Driver key reader",
        detail: "An iButton or RFID reader identifies who is driving. A trip records the driver assigned to the vehicle.",
        need: "optional",
      },
    ],
    note: <p>If your vehicles already carry one of these trackers, tell us the model when you book a demo.</p>,
  },

  related: ["live-tracking", "route-optimization", "smart-alerts"],

  questions: [
    {
      q: "How does the platform know a trip has started?",
      a: "From the ignition. A trip starts when the tracker reports the ignition on and ends when it reports it off. Nobody has to start or stop anything.",
    },
    {
      q: "What do I see when I replay a trip?",
      a: "The path driven, on a map, with its start and end. Press play or drag the slider to move along it: each point shows its time and speed. Alerts raised during the trip are marked where they happened.",
    },
    {
      q: "Can I find long stops without replaying every trip?",
      a: "Yes. The stoppage report lists each stop made with the engine off: vehicle, start, end, duration and location. The idling report does the same for time spent standing with the engine running. A vehicle's route history shows both in time order.",
    },
    {
      q: "Can I take trips out as a report?",
      a: "Yes. Reports export to PDF, Excel, CSV and Word, and a report can be scheduled to arrive by email.",
    },
    {
      q: "Does replay include video?",
      a: "No. Replay is drawn from the tracker's positions and speeds. Dash cam video is planned and is not available today.",
    },
  ],
};

export default content;
