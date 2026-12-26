import { FEATURES, type FeatureLink } from "@/data/site";

/**
 * The five parts of the vehicle a visitor can pick on the features page, and
 * what each one reads. Every line here is on the checked list in V2-PLAN.md,
 * section 5; nothing else may be added.
 */
export type PartId = "tracker" | "tank" | "cargo" | "camera" | "driver";

export interface Part {
  id: PartId;
  /** Printed on the drawing and in the list. */
  name: string;
  /** Where it sits in the vehicle. */
  where: string;
  /** What it reads: two or three plain sentences. */
  reads: string[];
  /** Not in the product today. */
  planned?: boolean;
}

export const PARTS: Part[] = [
  {
    id: "tracker",
    name: "Tracker",
    where: "Behind the dashboard",
    reads: [
      "Position, speed and ignition, sent over the mobile network.",
      "What the sensors wired to it read: fuel level, temperature and the driver's key. OBD and CAN data too.",
      "Supported today: Teltonika (Codec 8 and 8E), Concox GT06 and Galileosky.",
    ],
  },
  {
    id: "tank",
    name: "Fuel tank",
    where: "A level probe in the tank",
    reads: [
      "The fuel level, from a probe in the tank that is read through the tracker.",
      "Refuelling and fuel theft are detected. Low fuel raises an alert.",
      "Tank calibration and consumption analytics come with it.",
    ],
  },
  {
    id: "cargo",
    name: "Cargo",
    where: "A temperature probe in the load space",
    reads: [
      "Cargo temperature, from Dallas probes read through the tracker. Up to four probes per vehicle.",
      "A minimum and a maximum limit for each probe.",
      "An alert when a probe stops sending data.",
    ],
  },
  {
    id: "camera",
    name: "Camera",
    where: "At the windscreen",
    planned: true,
    reads: [
      "Not in the product today. There is no camera or video feature yet.",
      "Being considered: video from a camera at the windscreen, shown beside the trip it belongs to.",
    ],
  },
  {
    id: "driver",
    name: "Driver",
    where: "In the cab, with a key reader",
    reads: [
      "Who is driving, from an iButton key or an RFID card.",
      "A score for each driver from overspeed, harsh acceleration and harsh braking per 100 km, shown green, amber or red.",
      "Harsh braking, acceleration and cornering can each raise an alert.",
    ],
  },
];

/** The features that hang on one part of the vehicle (or on the platform). */
export const featuresOf = (part: FeatureLink["part"]): FeatureLink[] => FEATURES.filter((f) => f.part === part);

/** What the two platform features do, in one checked sentence each, keyed by slug. */
export const PLATFORM_FACTS: Record<string, string> = {
  "smart-alerts": "An alert arrives in the app. An automation playbook can also send an email or call a webhook.",
  "route-optimization":
    "Saved routes with ordered checkpoints, the plan set against what was driven, and off-route detection (300 m by default).",
};
