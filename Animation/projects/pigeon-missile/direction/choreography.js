import {DURATION, FPS, CHAPTERS} from './timing.js';
import {clamp, ramp, sample} from './math.js';
import {heightAt, SETS} from '../environment/geography.js';
export {DURATION, FPS, CHAPTERS};

/**
 * One continuous one-way journey across the airfield world: hook flight over
 * the runway → bombing range → Skinner's lab and training porch → exhibition
 * hangar nose-cone cutaway → three bays → engineer desk → launch-pad demo →
 * cancellation corner → modern parking-lot punchline. No rolling, no pendulum
 * swings: every settled beat is a single smooth sweep around its subject.
 */
export const KEYS = [
  // Ch1 — fly along with the pigeon missile (0.35–13.3)
  [0, -702, 91, 30, -650, 85, 60],
  [3.5, -416.3382, 92.2513, 99.9893, -364.3382, 86.2513, 129.9893],
  [7, -130.6765, 90.8171, 161.458, -78.6765, 84.8171, 191.458],
  [10.5, 154.9853, 85.674, 209.3277, 206.9853, 79.674, 239.3277],
  [13.3, 383.5147, 79.6802, 237.9187, 435.5147, 73.6802, 267.9187],
  // Ch2 — bombs scatter around the range (13.3–28.5)
  [15, 235, 44, 80, 445, 8, -20],
  [18, 320, 38, 60, 450, 6, -35],
  [21, 402, 32, 16, 450, 5, -50],
  // Travel west to the lab
  [22.6, 300, 74,  30,    140, 18, -180],
  [24.8, -40, 40, -280, -150, 12, -349],
  // Ch2b — Skinner's ridiculous idea (24.8–28.5)
  [26.4, -67, 28, -295, -150, 10, -349],
  [28.4, -96, 17, -320, -148, 8, -343],
  // Ch3 — training porch, one sweep west along the cages (28.5–45.7)
  [30.6, -127, 11, -323, -148, 7.5, -343],
  [34, -132, 10.7, -324, -148, 7.5, -343],
  [36, -137, 10.4, -325, -148, 7.5, -343],
  [38.6, -141, 10.2, -326, -148, 7.5, -343],
  [42, -145, 10, -327, -148, 7.5, -343],
  [45, -149, 9.8, -328, -148, 7.5, -343],
  // Travel east to the exhibition hangar — the re-aim is spread across the
  // whole transit so the swing never becomes a whip-pan
  [45.77, -75, 31, -324, -30, 11, -340],
  [46.53, -25, 48, -296, 35, 14, -280],
  [47.5,  70, 42, -215,   130, 11, -110],
  // Ch4 — nose-cone cutaway, screen and pigeon (45.7–64.75)
  [49, 114, 15, -129, 148, 9, -74],
  [52, 123, 14, -124, 150, 9, -74],
  [54.6, 133, 14, -120, 152, 9, -74],
  // signals run from the birds to the fins
  [56.6, 142, 14, -119, 154, 9, -74],
  [60, 159, 14, -118, 156, 9, -74],
  [64.1, 177, 14, -117, 157, 9, -74],
  // Ch5 — the three compartments (64.75–74.95)
  [66.2, 170, 12, -107, 155, 8.5, -74],
  [70, 160, 12, -105, 153, 8.5, -74],
  [74.3, 150, 12, -103, 151, 8.5, -74],
  // Ch6 — the engineer and his feathers (74.95–80.6)
  [76.1, 190, 12, -80, 179, 6, -62],
  [80.1, 195, 11, -75, 180, 6, -62],
  // Travel south to the launch pad
  [81.2, 190, 52, 40,     140, 22, 240],
  [81.9, 150, 54, 220,     95, 21, 414],
  // Ch7 — the demonstration flight (80.6–94.5): the eye holds the NORTH
  // flank so it never crosses the missile's sight-line (no bearing whirl)
  [82.4, 59.7419, 30.3201, 381.7227, 107.7419, 22.3201, 415.7227],
  [82.8, 73.6129, 32.4594, 379.3201, 121.6129, 24.4594, 413.3201],
  [83.6, 101.3548, 36.6566, 373.8361, 149.3548, 28.6566, 407.8361],
  [86, 184.5806, 48.0857, 350.4898, 232.5806, 40.0857, 384.4898],
  [90, 323.2903, 61.2408, 287.6548, 371.2903, 53.2408, 321.6548],
  // Begin the return before the new sentence, while still above the base.
  // Approach the NORTH face of the office, never look through the hangar.
  [91.8, 380, 76, 110, 290, 35, -15],
  [92.6, 295, 66, -12, 195, 16, -90],
  [93.2, 234, 46, -102, 163, 8, -108],
  [93.6, 200, 29, -134, 160, 7, -108],
  // Ch8 — electronics first, then reveal the cancelled pigeon crate.
  [94.4, 180, 15, -139, 160, 7, -108],
  [95.6, 176, 13.8, -138, 160, 7, -108],
  [98, 170, 12, -137, 158, 7, -108],
  [100.4, 159, 12, -134, 157, 7, -108],
  // Hold the office through the last spoken word. The old outgoing key
  // pulled the smoothed eye past the desk before "cancelled in 1944" ended.
  [101.6, 155, 40, -132, 157, 7, -108],
  [102.4, 220, 40, 10, 240, 15, 80],
  [103.4, 330, 50, 190, 410, 20, 280],
  [104.4, 450, 26, 410, 512, 8, 510],
  [105.4, 480, 18, 461, 514, 6.5, 514],
  [107, 490, 14, 478, 514, 6, 514],
  // Ch9b — close on the pigeon and its seeds (108–113.9)
  [108,  502, 10, 502,    514.5, 6.2, 514],
  [111,  506, 9.5, 507,   515, 6, 515],
  [113.9,508, 9, 509,     515, 6, 515.5],
  [DURATION, 507, 10, 510, 515.5, 6, 516],
];

/** Golden-hour light for the cancellation beat through the ending. */
const envAt = t => ({night: 0, dawn: 0, dusk: ramp(94, 97.5, t)});

export const FOCUS_WINDOWS = [
  [2, 12.6], [15.2, 20.6], [24.8, 27.8], [30.6, 44.9],
  [47.6, 54.6], [56.6, 64.1], [66.2, 74.3], [76.1, 80.1],
  [83.4, 89.6], [95.6, 100.4], [105.4, 107.2], [108, 113.9],
];

/** One-way bearing windows (settled sweeps only): [start, end, refX, refZ, budget°]. */
export const BEARING_WINDOWS = [
  [2, 12.6, -650, 60, 40],
  [15.2, 20.6, 450, -50, 70],
  [24.8, 27.8, -150, -355, 60],
  [30.6, 44.9, -146, -344, 80],
  [47.6, 54.6, 152, -74, 60],
  [56.6, 64.1, 156, -300, 60],
  [66.2, 74.3, 150, -250, 60],
  [76.1, 80.1, 178, -20, 60],
  [83.4, 89.6, 0, 0, 70],
  [95.6, 100.4, 157, -108, 65],
  [105.4, 113.9, 515, 515, 80],
];

/** Ch1 pigeon missile: west→east over the runway, one smooth arc. */
export function missilePath1(t) {
  const u = clamp(t / 13.6);
  return [
    -650 + 1110 * u,
    85 - 12 * u + 6 * Math.sin(Math.PI * u),
    60 + 190 * u + 35 * Math.sin(Math.PI * u * 0.8),
  ];
}

/** Ch7 demonstration: lifts off the pad and corrects onto the range heading. */
export function demoPath(t) {
  const u = clamp((t - 81.6) / 12.4);
  return [
    SETS.pad.x + 430 * u,
    18 + 42 * u + 8 * Math.sin(Math.PI * u),
    SETS.pad.z - 175 * u + 36 * Math.sin(Math.PI * u) * (1 - u * 0.5),
  ];
}

export function stateAt(time) {
  if (!Number.isFinite(time)) throw new Error('Finite time required');
  const t = clamp(time, 0, DURATION);
  const chapter = CHAPTERS.find(c => t < c.end)?.index || 9;
  let focus, focusKind, viewLabel;
  if (t < 13.3165) {
    focus = missilePath1(t); focusKind = 'missile';
    viewLabel = 'Pigeons inside missiles';
  } else if (t < 20.6) {
    focus = [SETS.range.x, 4, SETS.range.z]; focusKind = 'range';
    viewLabel = 'The bombs missed';
  } else if (t < 27.8) {
    focus = [SETS.lab.x, 8, SETS.lab.z + 6]; focusKind = 'lab';
    viewLabel = 'A psychologist’s idea';
  } else if (t < 45.7) {
    focus = [SETS.porch.x, 7.5, SETS.porch.z]; focusKind = 'training';
    viewLabel = 'Peck, snack, repeat';
  } else if (t < 54.6) {
    focus = [SETS.cone.x, 8, SETS.cone.z]; focusKind = 'nosecone';
    viewLabel = 'A screen inside the nose';
  } else if (t < 64.75) {
    focus = [156, 8, SETS.cone.z]; focusKind = 'signals';
    viewLabel = 'Pecks became steering';
  } else if (t < 74.95) {
    focus = [153, 8, SETS.cone.z]; focusKind = 'bays';
    viewLabel = 'Three pigeons, three bays';
  } else if (t < 80.62) {
    focus = [SETS.engineerDesk.x, 7, SETS.engineerDesk.z]; focusKind = 'engineer';
    viewLabel = 'Guidance with feathers';
  } else if (t < 94.48) {
    focus = t < 81.6 ? [SETS.pad.x, 20, SETS.pad.z] : demoPath(t);
    focusKind = 'demo'; viewLabel = 'Project Pigeon flies';
  } else if (t < 100.96) {
    focus = [SETS.cancelDesk.x, 6, SETS.cancelDesk.z]; focusKind = 'cancel';
    viewLabel = 'Cancelled · 1944';
  } else if (t < 107.6) {
    focus = [SETS.lot.x, 6, SETS.lot.z]; focusKind = 'lot';
    viewLabel = 'A parking lot pigeon';
  } else {
    focus = [SETS.pigeon.x, 6, SETS.pigeon.z]; focusKind = 'pigeon';
    viewLabel = 'Paid in seeds';
  }
  const focusWeight = Math.max(...FOCUS_WINDOWS.map(([a, b]) => ramp(a, a + 0.8, t) * (1 - ramp(b - 0.8, b, t))));
  return {
    t, chapter, eye: sample(KEYS, t, 1), aim: sample(KEYS, t, 4),
    focus, focusKind, viewLabel, focusWeight, env: envAt(t),
    settled: focusWeight > 0.999,
  };
}
