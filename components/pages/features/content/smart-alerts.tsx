import Need from "@/components/ui/Need";
import AlertRuleTypes from "../demos/AlertRuleTypes";
import type { FeatureContent } from "../types";

/**
 * Alerts. The 23 type names and how an alert reaches people are on the
 * checked list (V2-PLAN.md, section 5). How a rule is written, the cooldown,
 * marking read and acknowledging, where geofence alerts are switched on and
 * what the SOS and tow alerts read were checked in the product source. No
 * SMS, WhatsApp or push alerts exist, and the page says so.
 *
 * It says "23 alert types", never "23 rule types": the product's rule form
 * does not offer the geofence or fuel types, so nothing here may suggest
 * that all 23 are written in one form. High engine temperature is left out:
 * the product marks it "future-ready" and no screen switches it on. The
 * examples of a rule (a speed, an idling time, a battery voltage) are types
 * that form offers, and they are the three in the demo.
 *
 * It says the platform checks a vehicle's "readings", not "every reading":
 * the product checks speed on each record as it arrives, and idling and
 * battery voltage on each vehicle's latest reading about once a minute.
 */
const content: FeatureContent = {
  slug: "smart-alerts",
  title: "Know when a rule is broken.",
  lead: "Write a rule once: a speed limit, an idling time, a battery voltage. The platform checks every vehicle's readings against it and lists each alert in the app, with the vehicle, the time and what happened.",
  description:
    "Fleet alerts with 23 alert types, from overspeed and idling to geofence exits and fuel theft. Set a rule in the demo and watch it fire.",

  demo: {
    title: "Set a rule and watch it fire",
    hint: "Pick what the rule watches and move the limit. Each reading from the truck is checked against it.",
  },

  problem: {
    title: "Nobody can watch every vehicle all day.",
    body: [
      "A live map answers a question when someone asks it. The trouble is what happens while nobody is asking: a truck over the limit on the ring road, an engine left running in the yard, a van out of the depot after the gate should be shut.",
      "Alerts do the watching. You say once what matters, and the platform checks the readings from every vehicle against it.",
      "What comes back is a short list of the moments that need a person, each with the vehicle, the time and what happened.",
    ],
    signs: [
      "Speeding you hear about from a complaint, not from your own system",
      "Engines idling in the yard with nobody in the cab",
      "A vehicle out of the depot when it should be parked",
      "A tracker unplugged, and nobody notices for days",
      "Fuel that drops while the vehicle stands still",
    ],
  },

  how: {
    title: "From the rule to the alerts list",
    steps: [
      {
        title: "You write the rule",
        body: "Pick an alert type, the vehicles or the vehicle group it covers, a limit where the type has one, and how serious it is.",
      },
      {
        title: "The trackers report",
        body: "Each tracker sends its readings to the platform: position, speed, ignition, and the sensors wired to it.",
      },
      {
        title: "The readings are checked",
        body: "The platform compares each vehicle's readings with the rule: a speed over the limit, an engine idling too long, a battery below its voltage.",
      },
      {
        title: "The alert is raised",
        body: "It joins the alerts list in the app with the vehicle, the time and what happened. A cooldown stops one long breach from filling the list.",
      },
      {
        title: "Someone deals with it",
        body: "Mark it read or acknowledge it. The list keeps count of what is still unread and what is still waiting.",
      },
    ],
    after: <AlertRuleTypes />,
    note: (
      <p>
        Alerts are raised in the app, and that is where they are read. Automation playbooks can send an email or call a
        webhook. There are no SMS, WhatsApp or push alerts.{" "}
        <Need>which alert types the business wants to say can start an automation playbook</Need>
      </p>
    ),
  },

  hardware: {
    title: "Most alerts need only the tracker",
    intro:
      "Speed, idling, ignition, power, geofence and tow alerts all come from the tracker's own readings. A few types need a sensor or a button wired to it.",
    items: [
      {
        name: "GPS tracker",
        detail: "Every alert starts from a tracker's readings. Teltonika devices that use Codec 8 or 8E, Concox GT06 or Galileosky.",
        need: "required",
      },
      {
        name: "SIM card with mobile data",
        detail: "The tracker reports to the platform over the mobile network.",
        need: "required",
      },
      {
        name: "Fuel level probe",
        detail: "For the four fuel alerts: low fuel, refuelling, fuel theft and fuel sensor unavailable.",
        need: "optional",
      },
      {
        name: "SOS or panic button",
        detail: "For the SOS and panic button alerts: a button wired to the tracker, which reports the press.",
        need: "optional",
      },
    ],
    note: (
      <p>
        If your vehicles already carry one of these trackers, tell us the model when you book a demo.{" "}
        <Need>which SOS or panic buttons the business supplies or has tested</Need>
      </p>
    ),
  },

  related: ["live-tracking", "driver-safety", "fuel-monitoring", "temperature-monitoring"],

  questions: [
    {
      q: "How does an alert reach me?",
      a: "In the app. Every alert is added to the alerts list, where it can be marked read or acknowledged. The mobile app shows the same list when you open it. An automation playbook can also send an email or call a webhook. There are no SMS, WhatsApp or push alerts.",
    },
    {
      q: "Will one long breach fill the list with alerts?",
      a: "No. Each rule has a cooldown: after it raises an alert for a vehicle, it waits that long before it can raise another for the same vehicle. If the vehicle is still over the limit when the cooldown ends, a new alert is raised.",
    },
    {
      q: "Can a rule cover only some vehicles?",
      a: "Yes. A rule applies to the vehicles you choose or to a vehicle group. Leave the choice empty and it covers every vehicle.",
    },
    {
      q: "How do geofence alerts work?",
      a: "They are set on the geofence, not in an alert rule. Draw a geofence around a place, assign vehicles to it, and switch on its entry alert, its exit alert or both. The alert is raised on the reading that puts a vehicle inside or outside. A geofence can be a circle, a rectangle, a polygon, a hexagon or a shape you draw freehand.",
    },
  ],
};

export default content;
