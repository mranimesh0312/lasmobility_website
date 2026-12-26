import Need from "@/components/ui/Need";
import type { FeatureContent } from "../types";

/**
 * Fuel monitoring. Refuel and theft detection, tank calibration and
 * consumption figures are on the checked list (V2-PLAN.md, section 5), as are
 * the low fuel, refuelling, fuel theft and fuel sensor unavailable alerts.
 * Read in the product source: how a refuel and a theft are told apart (a
 * sudden rise or fall that holds while the vehicle stands), what a fuel event
 * keeps, how a calibration table turns a probe's reading into litres, that an
 * OBD fuel level can stand in for a probe, that a vehicle can have more than
 * one tank, and which trackers report a level probe.
 *
 * Not claimed, because the product does not do it: fuel card integration,
 * fuel prices, matching refuels against pump bills, savings. No detection
 * threshold and no accuracy figure is printed: the product's thresholds are
 * settings, and accuracy depends on the probe fitted.
 */
const content: FeatureContent = {
  slug: "fuel-monitoring",
  title: "Every fill and drop, recorded.",
  lead: "A probe in the tank reports through the tracker. Each refuel is recorded, an alert is raised when fuel leaves a parked vehicle, and you see what each vehicle burns.",
  description:
    "Fuel monitoring from a level probe in the tank: refuels recorded, a fuel theft alert when the level drops while parked, and fuel used per vehicle. Try the demo.",

  demo: {
    title: "One tank and its record",
    hint: "Drive a stretch, refuel, or take fuel out while the truck is parked. Watch the level, and what gets recorded.",
  },

  problem: {
    title: "A fuel bill shows what was paid, not what was burned.",
    body: [
      "A pump receipt shows the litres that were paid for. It does not show whether all of them reached the tank, or how many were still there the next morning.",
      "A level probe in the tank reports through the vehicle's tracker, so the platform sees the level move. A sudden rise while the vehicle stands is recorded as a refuel. A sudden fall while it stands raises a fuel theft alert.",
      "Each event keeps its litres, its time and its place. Fuel used on the road is counted as well, so you can see what each vehicle burns over the distance it covers.",
    ],
    signs: [
      "A receipt for more litres than the tank holds",
      "A tank filled in the evening and half empty by morning",
      "Two trucks on the same run with very different fuel bills",
      "Fuel use worked out by hand from receipts and odometer notes",
    ],
  },

  how: {
    title: "From the probe to the record",
    steps: [
      {
        title: "Probe is fitted",
        body: "A fuel level probe goes into the tank and is wired to the vehicle's GPS tracker. A vehicle with two tanks can have a probe in each.",
      },
      {
        title: "Tank is calibrated",
        body: "A calibration table is loaded for the tank: the probe's reading at known amounts of fuel. For any reading in between, the litres are worked out from the two nearest rows.",
      },
      {
        title: "Readings arrive",
        body: "The tracker sends the probe's reading along with position and speed. The platform turns each one into litres.",
      },
      {
        title: "Changes are judged",
        body: "A slow fall while the vehicle moves is normal use. A sudden rise or fall while it stands is a refuel or a suspected theft, once the new level has held.",
      },
      {
        title: "Events are kept",
        body: "A refuel and a theft alert each keep the litres, the level before and after, the time and the place. Alerts arrive in the app.",
      },
    ],
    note: (
      <p>
        Fuel monitoring measures the level in the tank. It does not read fuel cards or pump bills and it does not know
        fuel prices: checking a recorded refuel against a receipt is done by you. How small a change it can see depends
        on the probe and on how the tank was calibrated.{" "}
        <Need>the smallest refuel or drop the business is willing to say will be detected</Need>{" "}
        <Need>who makes the calibration table when a probe is fitted: the business, a partner or the customer</Need>
      </p>
    ),
  },

  hardware: {
    title: "A probe in the tank, read by the tracker",
    intro:
      "The tracker is the one that already reports position. The probe adds the tank level to its readings.",
    items: [
      {
        name: "GPS tracker",
        detail: "Wired to the vehicle's power and ignition, with the probe wired to it. Teltonika devices that use Codec 8 or 8E and Galileosky devices report a fuel level probe.",
        need: "required",
      },
      {
        name: "SIM card with mobile data",
        detail: "The tracker reports to the platform over the mobile network.",
        need: "required",
      },
      {
        name: "Fuel level probe",
        detail: "Fitted in the tank and calibrated for it, on the tracker's analog input or its serial line. One probe for each tank.",
        need: "required",
      },
      {
        name: "OBD fuel level",
        detail: "Where a vehicle reports its fuel level over OBD, the platform can use that reading with the tank's capacity in place of a probe. It needs no calibration table.",
        need: "optional",
      },
    ],
    note: (
      <p>
        If your vehicles already carry a tracker or a probe, tell us the models when you book a demo.{" "}
        <Need>which fuel level probes the business supplies or has tested</Need>{" "}
        <Need>whether Concox GT06 trackers can report a fuel level probe: the platform reads none from them today</Need>
      </p>
    ),
  },

  related: ["smart-alerts", "route-analytics", "temperature-monitoring"],

  questions: [
    {
      q: "How does it tell a refuel from a theft?",
      a: "By the direction of the change and by what the vehicle was doing. A sudden rise while the vehicle stands is a refuel. A sudden fall while it stands is a suspected theft and raises an alert. A slow fall while it moves is normal use and raises nothing.",
    },
    {
      q: "What is tank calibration?",
      a: "A table for one tank: the probe's reading at known amounts of fuel. Tanks differ in shape, so the same reading means different litres in different tanks. The platform works out the litres for any reading from the two nearest rows of the table.",
    },
    {
      q: "What does a fuel theft alert tell me?",
      a: "The vehicle, the litres that left the tank, the level before and after, the time and the place. The alert arrives in the app, and the fuel reports list every refuel and every drop.",
    },
    {
      q: "Can it check refuels against fuel cards or pump bills?",
      a: "No. It records what reached the tank: the litres, the time and the place. Comparing that with a receipt or a card statement is done by you.",
    },
    {
      q: "Does it work without a probe in the tank?",
      a: "Where a vehicle reports its fuel level over OBD, the platform can use that reading together with the tank's capacity. Otherwise a level probe has to be fitted in the tank and calibrated for it.",
    },
  ],
};

export default content;
