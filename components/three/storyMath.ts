/**
 * Pure timeline maths for the scroll story. Progress 0..1 maps to a chapter
 * float 0..CHAPTERS-1; every scene layer derives its state from that number,
 * so scrolling backwards replays exactly in reverse.
 */
export const CHAPTERS = 9;

export const smoothstep = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

/** Fade in around `center - 0.5`, hold, fade out around `center + 0.5`. */
export const bump = (x: number, start: number, end: number, ramp = 0.45) =>
  smoothstep(start - ramp, start, x) * (1 - smoothstep(end, end + ramp, x));

export interface CameraKey {
  /** Azimuth around the target, radians from +X towards +Z. */
  az: number;
  /** Elevation, radians above the horizon. */
  el: number;
  r: number;
  target: [number, number, number];
  fov: number;
}

/** One key per chapter. The car sits at the origin facing +X. */
export const CAMERA_KEYS: CameraKey[] = [
  // Hero target sits 2.2 m to the camera's left of the car (right vector is
  // (sin az, 0, -cos az)), which puts the car in the right half beside the copy.
  { az: 0.72, el: 0.13, r: 9.8, target: [-0.96, 0.5, 1.09], fov: 30 }, // 0 hero
  { az: 0.95, el: 0.66, r: 72, target: [-13.2, 2, 9.4], fov: 32 }, // 1 fleet city: high overview, city right of the copy
  { az: 1.57, el: 0.08, r: 10.4, target: [-1.6, 0.7, 0], fov: 28 }, // 2 highway side tracking
  { az: 1.15, el: 0.98, r: 18, target: [4, 0, -1], fov: 34 }, // 3 GPS, high
  { az: 0.95, el: 0.26, r: 9.8, target: [-1.85, 0.8, 1.3], fov: 30 }, // 4 telemetry
  { az: 0.5, el: 0.4, r: 9.2, target: [1.18, 0.62, -2.16], fov: 30 }, // 5 digital twin
  { az: 0.82, el: 0.2, r: 4.8, target: [-0.56, 0.62, 4.81], fov: 32 }, // 6 laptop reveal
  { az: 0.66, el: 0.14, r: 4.1, target: [-0.39, 0.66, 4.83], fov: 32 }, // 7 product screens
  { az: 0.9, el: 0.12, r: 13, target: [-0.2, -0.55, 0], fov: 28 }, // 8 CTA wide, car high above the copy
];

/**
 * The same chapters framed for a stage with nothing laid over it (the pinned
 * strip on phones, the side column on small desktops): the subject is
 * centred and closer. Radii assume ~16:10; CameraRig pulls back when the
 * stage is narrower.
 */
export const CAMERA_KEYS_COMPACT: CameraKey[] = [
  { az: 0.72, el: 0.12, r: 5.5, target: [0.05, 0.52, 0], fov: 30 }, // 0 hero
  { az: 0.95, el: 0.72, r: 44, target: [-3.5, 0, 1.5], fov: 32 }, // 1 fleet city
  { az: 1.5708, el: 0.07, r: 5.8, target: [0.1, 0.6, 0], fov: 30 }, // 2 highway, side on
  { az: 1.15, el: 0.78, r: 10.5, target: [0.9, 0.3, -0.2], fov: 34 }, // 3 GPS, from above
  { az: 0.95, el: 0.26, r: 6.1, target: [0, 0.7, 0], fov: 30 }, // 4 telemetry
  { az: 0.52, el: 0.42, r: 6.7, target: [0.05, 0.48, 0], fov: 30 }, // 5 digital twin
  { az: 0.82, el: 0.22, r: 3.5, target: [0.1, 0.6, 4.2], fov: 32 }, // 6 laptop opens
  { az: 0.74, el: 0.13, r: 2.55, target: [0.1, 0.64, 4.2], fov: 32 }, // 7 product screens
  { az: 0.9, el: 0.14, r: 8, target: [0, 0.5, 0], fov: 30 }, // 8 closing
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Camera for a chapter float; holds on each key, eases between them. */
export function cameraAt(ch: number, keys: CameraKey[] = CAMERA_KEYS): CameraKey {
  const i = Math.min(keys.length - 2, Math.max(0, Math.floor(ch)));
  const frac = Math.min(1, Math.max(0, ch - i));
  const t = smoothstep(0.18, 0.82, frac);
  const a = keys[i];
  const b = keys[i + 1];
  return {
    az: lerp(a.az, b.az, t),
    el: lerp(a.el, b.el, t),
    r: lerp(a.r, b.r, t),
    target: [lerp(a.target[0], b.target[0], t), lerp(a.target[1], b.target[1], t), lerp(a.target[2], b.target[2], t)],
    fov: lerp(a.fov, b.fov, t),
  };
}

export interface SceneMix {
  /** Fleet chapter: other vehicles + IoT links to the cloud hub. */
  fleet: number;
  studio: number;
  road: number;
  gps: number;
  telemetry: number;
  twin: number;
  laptop: number;
  night: number;
  /** 0..1 progress through the product-screens chapter. */
  screens: number;
  /** Hero interaction (drag, hotspots) is only live near the top. */
  hero: number;
}

export function sceneMix(ch: number): SceneMix {
  const road = smoothstep(1.35, 1.95, ch) * (1 - smoothstep(5.3, 5.85, ch));
  return {
    fleet: bump(ch, 0.62, 1.12, 0.42),
    road,
    studio: 1 - road,
    gps: bump(ch, 2.75, 3.55),
    telemetry: bump(ch, 3.75, 4.35, 0.35),
    twin: bump(ch, 4.75, 5.45),
    laptop: smoothstep(5.45, 6.1, ch) * (1 - smoothstep(7.55, 7.95, ch)),
    night: Math.max(road * 0.7, smoothstep(7.5, 8, ch)),
    screens: Math.min(1, Math.max(0, (ch - 6.45) / 1.15)),
    hero: 1 - smoothstep(0.08, 0.4, ch),
  };
}

/** Opacity for chapter `i`'s copy. */
export const copyOpacity = (ch: number, i: number) => {
  if (i === 0) return 1 - smoothstep(0.12, 0.42, ch);
  if (i === CHAPTERS - 1) return smoothstep(7.55, 7.95, ch);
  return bump(ch, i - 0.22, i + 0.22, 0.25);
};
