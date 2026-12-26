/**
 * Demo data for the temperature demo: one delivery run of a refrigerated
 * truck, 06:00 to 12:00, as three probes in its box reported it. A reading
 * every two minutes; `null` where a probe sent nothing.
 *
 * The run has a story, so the traces look like a real one: the truck unloads
 * twice (about 07:30 and 10:50). The rear probe warms most each time, the
 * middle one a little. After the first stop the cooling unit works hard and
 * the front probe, next to it, runs too cold for a while. The rear probe
 * also goes silent for half an hour in the middle of the run.
 *
 * Every figure is worked out the same way on the server and in the browser:
 * straight lines between a few fixed points, plus a small steady ripple for
 * the cooling unit switching on and off. Nothing is random.
 */

/** Minutes between two readings. */
export const STEP = 2;
/** Length of the run in minutes. */
export const RUN = 360;
/** The run starts at 06:00, in minutes since midnight. */
export const START = 6 * 60;

export interface Probe {
  /** The platform's own name for it. */
  name: string;
  /** Where in the box it was fitted, for this demo. */
  where: string;
  /** How far along the box drawing it sits, in per cent of the drawing's width. */
  x: number;
  readings: (number | null)[];
}

type Point = [minute: number, degrees: number];

function between(points: Point[], minute: number) {
  for (let i = 1; i < points.length; i++) {
    const [m0, v0] = points[i - 1];
    const [m1, v1] = points[i];
    if (minute <= m1) return v0 + ((v1 - v0) * (minute - m0)) / (m1 - m0);
  }
  return points[points.length - 1][1];
}

function trace(points: Point[], ripple: (minute: number) => number, silent?: [from: number, to: number]) {
  const readings: (number | null)[] = [];
  for (let minute = 0; minute <= RUN; minute += STEP) {
    const quiet = silent !== undefined && minute >= silent[0] && minute <= silent[1];
    readings.push(quiet ? null : Math.round((between(points, minute) + ripple(minute)) * 10) / 10);
  }
  return readings;
}

export const PROBES: Probe[] = [
  {
    name: "Probe 1",
    where: "Rear",
    x: 13.7,
    readings: trace(
      [
        [0, 5.2], [20, 4.6], [60, 4.4], [84, 4.6], [90, 6.4], [98, 10.4], [104, 10.8], [112, 9.1], [120, 6.6],
        [132, 5.0], [150, 4.4], [184, 4.5], [220, 4.9], [262, 4.6], [286, 4.8], [292, 6.9], [298, 8.6], [303, 8.8],
        [308, 7.6], [318, 5.6], [330, 4.8], [360, 4.5],
      ],
      (m) => 0.26 * Math.sin(m / 4.1) + 0.1 * Math.sin(m / 1.7 + 0.8),
      [186, 218]
    ),
  },
  {
    name: "Probe 2",
    where: "Middle",
    x: 34.7,
    readings: trace(
      [
        [0, 4.8], [30, 4.2], [84, 4.1], [96, 5.5], [106, 6.6], [118, 5.9], [140, 4.6], [200, 4.2], [286, 4.3],
        [298, 5.7], [306, 6.2], [320, 5.0], [360, 4.2],
      ],
      (m) => 0.2 * Math.sin(m / 4.6 + 1) + 0.08 * Math.sin(m / 1.9)
    ),
  },
  {
    name: "Probe 3",
    where: "Front",
    x: 56,
    readings: trace(
      [
        [0, 3.6], [40, 3.0], [104, 2.9], [114, 2.4], [124, 1.5], [136, 1.0], [148, 1.4], [160, 2.6], [178, 3.1],
        [300, 3.0], [314, 2.6], [324, 2.6], [338, 3.0], [360, 2.8],
      ],
      (m) => 0.16 * Math.sin(m / 3.7 + 2) + 0.07 * Math.sin(m / 1.5)
    ),
  },
];
