import type { CameraKey } from "./storyMath";

/** Steps of the Rent360 journey (data/rent360.ts JOURNEY), enquiry to analytics. */
export const RENTAL_STEPS = 12;

/** Rent360's two logo hues; used for rings, trails and markers only. */
export const RENT = { teal: "#17A99D", blue: "#1A66C2", ink: "#62D2C7", amber: "#F2A63B", orange: "#F27A3B" } as const;

export interface RentalPose {
  cam: CameraKey;
  /** Slow azimuth sway around the pose, radians. */
  sway: number;
  /** Slow dolly along the car, metres either way. */
  dolly: number;
  /** The other available vehicles behind the hero car. */
  lineup: number;
  /** Pool of light on the chosen car. */
  spot: number;
  /** Confirmation rings on the floor. */
  pulse: number;
  /** Check-out: the camera steps round the four inspection photos. */
  inspect: number;
  /** Existing damage noted at check-out (left side, behind the door). */
  scratch: number;
  road: number;
  gps: number;
  /** Check-in: a light band scans the body. */
  scan: number;
  /** New damage found at check-in (rear bumper). */
  scuff: number;
  /** Analytics: the whole fleet in a grid. */
  fleet: number;
}

const base = { sway: 0, dolly: 0, lineup: 0, spot: 0, pulse: 0, inspect: 0, scratch: 0, road: 0, gps: 0, scan: 0, scuff: 0, fleet: 0 };

/** One pose per journey step. The car sits at the origin facing +X; azimuth runs from +X towards +Z (its right side). */
export const RENTAL_POSES: RentalPose[] = [
  // 0 enquiry: the showroom line-up, hero car in front
  { ...base, cam: { az: 0.5, el: 0.17, r: 12.8, target: [-1.9, 0.75, -1.4], fov: 30 }, sway: 0.2, lineup: 1 },
  // 1 quotation: front three-quarter beauty shot
  { ...base, cam: { az: 0.66, el: 0.1, r: 7.9, target: [0.05, 0.56, 0], fov: 30 }, sway: 0.1, lineup: 0.85 },
  // 2 approval: a touch higher, rings confirm it
  { ...base, cam: { az: 0.86, el: 0.2, r: 8.8, target: [0, 0.5, 0], fov: 30 }, sway: 0.08, lineup: 0.7, pulse: 1 },
  // 3 booking: the chosen car alone under the light
  { ...base, cam: { az: 0.36, el: 0.26, r: 8.6, target: [0, 0.52, 0], fov: 30 }, sway: 0.1, spot: 1 },
  // 4 agreement: calm side profile
  { ...base, cam: { az: 1.5708, el: 0.055, r: 8.9, target: [0.15, 0.58, 0], fov: 28 }, dolly: 0.35 },
  // 5 deposit: rear three-quarter, still calm
  { ...base, cam: { az: 2.3, el: 0.1, r: 8.4, target: [-0.1, 0.56, 0], fov: 28 }, dolly: 0.25 },
  // 6 check-out: inspection photos (the camera path is driven by the sequence)
  { ...base, cam: { az: 0, el: 0.1, r: 7.6, target: [0.1, 0.58, 0], fov: 30 }, inspect: 1, scratch: 1 },
  // 7 live GPS: on the road
  { ...base, cam: { az: 1.05, el: 0.3, r: 11.4, target: [1.2, 0.6, 0], fov: 30 }, sway: 0.12, road: 1, gps: 1 },
  // 8 check-in: back in the bay, scanned
  { ...base, cam: { az: 2.5, el: 0.2, r: 8.5, target: [-0.3, 0.55, 0], fov: 30 }, sway: 0.06, scan: 1, scuff: 1 },
  // 9 invoice: clean hero angle
  { ...base, cam: { az: 0.74, el: 0.13, r: 9.2, target: [0.05, 0.54, 0], fov: 30 }, sway: 0.1 },
  // 10 payment: settled
  { ...base, cam: { az: 0.98, el: 0.2, r: 9.4, target: [0, 0.5, 0], fov: 30 }, sway: 0.08, pulse: 1 },
  // 11 analytics: up and back over the fleet
  { ...base, cam: { az: 0.62, el: 0.56, r: 30, target: [-9.5, 0, -1.5], fov: 32 }, sway: 0.1, fleet: 1 },
];

/** Check-out photo order: front, left, rear, right (a steady quarter-turn each). */
export const INSPECT_VIEWS: { az: number; r: number }[] = [
  { az: 0, r: 7.4 },
  { az: -Math.PI / 2, r: 8.9 },
  { az: -Math.PI, r: 7.4 },
  { az: -Math.PI * 1.5, r: 8.9 },
];
/** Seconds each inspection view is held. */
export const INSPECT_HOLD = 2.2;

export const clampStep = (step: number) => Math.min(RENTAL_STEPS - 1, Math.max(0, Math.round(Number.isFinite(step) ? step : 0)));
