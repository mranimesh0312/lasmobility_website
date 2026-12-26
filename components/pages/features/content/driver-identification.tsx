import Need from "@/components/ui/Need";
import type { FeatureContent } from "../types";

/**
 * Driver identification. That drivers are identified by iButton or RFID
 * through the tracker is on the checked list (V2-PLAN.md, section 5). What a
 * key read does, what happens to a trip that starts with no key, when another
 * driver's key is refused, what an unknown key does and what the live map and
 * the Driver Activity report show were read in the product source.
 *
 * Not claimed, because the product does not do it: blocking the starter when
 * no key is read. There is no driver app, and the page says so.
 */
const content: FeatureContent = {
  slug: "driver-identification",
  title: "Know who drove each trip.",
  lead: "Each driver carries an iButton key or an RFID card. One touch on the reader in the cab, and the trip that follows is recorded against that driver.",
  description:
    "Driver identification by iButton key or RFID card. Each trip is recorded against the driver who touched in. Tap a key and start a trip in the demo.",

  demo: {
    title: "Touch a key, start a trip",
    hint: "Pick a driver's key, then press the ignition. Then start a trip with no key, and read the log.",
  },

  problem: {
    title: "A tracker knows the vehicle, not the driver.",
    body: [
      "A tracker reports where a vehicle went and how it was driven. When several drivers share that vehicle, it cannot say which of them was at the wheel.",
      "So a speeding alert, a late delivery or a dent becomes a question of who had the van that morning, answered from a paper sheet or from memory.",
      "With a key or a card for each driver, the answer is recorded as the trip starts. The driver touches in, and the trip carries the name.",
    ],
    signs: [
      "A paper log sheet in every cab, filled in late or not at all",
      "A speeding alert that nobody can put a name to",
      "Two drivers on one vehicle, and no record of who took which trip",
      "Damage found on a vehicle, and no record of who had it that day",
    ],
  },

  how: {
    title: "From the key to the trip log",
    steps: [
      {
        title: "Each driver gets a key",
        body: "An iButton key or an RFID card, registered against that driver. One key means one driver.",
      },
      {
        title: "The driver touches in",
        body: "A reader in the cab is wired to the tracker. The driver touches the key to it, or holds the card against it.",
      },
      {
        title: "The tracker reports it",
        body: "The key's ID travels to the platform with the tracker's other readings: position, speed and ignition.",
      },
      {
        title: "The platform finds the driver",
        body: "It matches the ID to a driver and makes them the driver of that vehicle. The live map shows the name on the vehicle.",
      },
      {
        title: "The trip carries the name",
        body: "A trip is recorded against the vehicle's driver as it starts. The Driver Activity report lists each key read with the vehicle, the ignition times and the duration.",
      },
    ],
    note: (
      <p>
        Driver identification records who drove. It does not stop the engine from starting: a trip with no key read is
        still recorded, against the driver the vehicle is assigned to, or with no driver if nobody is. Drivers need no
        phone and no app.{" "}
        <Need>whether the readers the business fits read a key before the ignition is on, or only after</Need>{" "}
        <Need>how an RFID card is registered against a driver: the driver form has a field for an iButton ID only</Need>
      </p>
    ),
  },

  hardware: {
    title: "A reader in the cab, a key per driver",
    intro:
      "The reader is wired to the vehicle's tracker, which reads the key and reports it. Nothing else is fitted, and the driver carries only the key or the card.",
    items: [
      {
        name: "GPS tracker",
        detail: "The reader is wired to it. Teltonika devices that use Codec 8 or 8E report iButton keys and RFID cards. Galileosky devices report iButton keys.",
        need: "required",
      },
      {
        name: "SIM card with mobile data",
        detail: "The tracker reports to the platform over the mobile network.",
        need: "required",
      },
      {
        name: "Key reader in the cab",
        detail: "An iButton reader or an RFID card reader, wired to the tracker.",
        need: "required",
      },
      {
        name: "A key or card for each driver",
        detail: "An iButton key or an RFID card. Each one is registered against one driver.",
        need: "required",
      },
    ],
    note: (
      <p>
        If your vehicles already carry a tracker, tell us the model when you book a demo.{" "}
        <Need>which readers, keys and cards the business supplies or has tested</Need>{" "}
        <Need>whether Concox GT06 trackers can read driver keys, and Galileosky trackers RFID cards</Need>
      </p>
    ),
  },

  related: ["driver-safety", "route-analytics", "live-tracking", "smart-alerts"],

  questions: [
    {
      q: "What happens if a driver starts without touching a key?",
      a: "The trip is still tracked and recorded. It goes to the driver the vehicle is assigned to, which is the last driver whose key was read there unless your staff have changed it. If nobody is assigned, the trip has no driver. On the live map, a vehicle that uses keys is marked Unidentified until the next key is read.",
    },
    {
      q: "Does it stop the engine when no key is read?",
      a: "No. Driver identification records who drove. It does not block the starter, so a vehicle can be driven with no key, and that trip is recorded like any other.",
    },
    {
      q: "Can several drivers share one vehicle?",
      a: "Yes. Each driver uses their own key. While one driver is driving on their key, another driver's key is refused, and it is accepted once the ignition is off. A driver can also touch in on a different vehicle: the platform moves them to that one.",
    },
    {
      q: "What if someone uses a key the platform does not know?",
      a: "The read is logged and an alert is raised in the app, with the vehicle and the last four characters of the key's ID. The vehicle's driver does not change.",
    },
    {
      q: "Do drivers need a phone or an app?",
      a: "No. A driver carries a key or a card and touches it to the reader. There is no driver app.",
    },
  ],
};

export default content;
