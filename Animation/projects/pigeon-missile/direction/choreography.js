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
  [0,    -725, 95,  25,   -650, 85,  60],
  [3.5,  -449, 96,  89,   -374, 86, 124],
  [7,    -154, 94, 156,    -79, 84, 191],
  [10.5,  140, 90, 209,    215, 80, 244],
  [13.3,  385, 87, 219,    460, 77, 254],
  // Ch2 — bombs scatter around the range (13.3–28.5)
  [15,   140, 72, 175,    445, 8, -20],
  [18,   250, 64, 150,    450, 5, -30],
  [21,   395, 66, 150,    450, 4, -50],
  // Travel west to the lab
  [22.6, 300, 74,  30,    140, 18, -180],
  [24.8,   0, 54, -235,   -90, 14, -320],
  // Ch2b — Skinner's ridiculous idea (24.8–28.5)
  [26.4, -40, 42, -262,  -150, 9, -348],
  [28.4, -88, 26, -302,  -150, 7.5, -346],
  // Ch3 — training porch, one sweep west along the cages (28.5–45.7)
  [30.6, -112, 18, -318,  -146, 7.5, -344],
  [34,   -124, 16, -328,  -145, 7.5, -344],
  [36,   -134, 15, -336,  -144, 7.5, -344],
  [38.6, -128, 14, -340,  -144, 7, -343],
  [42,   -118, 13, -340,  -143, 7, -343],
  [45,   -110, 13, -340,  -142, 7, -343],
  // Travel east to the exhibition hangar — the re-aim is spread across the
  // whole transit so the swing never becomes a whip-pan
  [45.77, -75, 31, -324,  -77, 11, -282],
  [46.53, -25, 48, -296,  -11, 14, -231],
  [47.5,  70, 42, -215,   130, 11, -110],
  // Ch4 — nose-cone cutaway, screen and pigeon (45.7–64.75)
  [49,   105, 16, -150,   148, 8, -72],
  [52,   118, 14, -135,   150, 8, -71],
  [54.6, 130, 13, -125,   152, 8, -70],
  // signals run from the birds to the fins
  [56.6, 142, 13, -118,   154, 8, -71],
  [60,   165, 14, -112,   157, 8, -72],
  [64.1, 186, 15, -108,   159, 8, -73],
  // Ch5 — the three compartments (64.75–74.95)
  [66.2, 176, 13, -98,    155, 8, -72],
  [70,   166, 12, -92,    153, 8, -71],
  [74.3, 156, 12, -88,    151, 8, -70],
  // Ch6 — the engineer and his feathers (74.95–80.6)
  [76.1, 190, 15, -84,    178, 7, -61],
  [80.1, 198, 14, -76,    180, 7, -59],
  // Travel south to the launch pad
  [81.2, 190, 52, 40,     140, 22, 240],
  [81.9, 150, 54, 220,     95, 21, 414],
  // Ch7 — the demonstration flight (80.6–94.5): the eye holds the NORTH
  // flank so it never crosses the missile's sight-line (no bearing whirl)
  [82.4,  90, 52, 330,    127, 24, 410],
  [82.8,  56, 50, 368,    136, 26, 408],
  [83.6,  70, 52, 358,    149, 28, 405],
  [86,   117, 56, 345,    197, 37, 394],
  [90,   274, 66, 275,    354, 52, 330],
  [93.6, 417, 74, 216,    497, 60, 271],
  // Travel back north to cancellation corner (dusk)
  [94.2, 326, 73, 176,    401, 43, 169],
  [94.6, 265, 72, 150,    316, 42, 105],
  [94.9, 244, 60, 96,    268, 30, 29],
  [95.5, 195, 32, -30,    165, 10, -95],
  // Ch8 — cancelled in 1944 (94.5–101)
  [95.6, 178, 17, -76,    158, 7, -104],
  [98,   172, 15, -68,    157, 7, -107],
  [100.4,168, 14, -62,    156, 7, -109],
  // Travel south-east to the modern parking lot — re-aim spread across the
  // whole transit (no whip-pan into the ending)
  [101.1,220, 40, 10,     236, 15, -54],
  [101.8,285, 55, 95,     331, 30, 79],
  [102.5,360, 52, 215,    414, 27, 254],
  [103.1,430, 46, 330,    508, 10, 470],
  // Ch9a — the parking lot itself (101–107.2)
  [103.2,452, 26, 396,    512, 7, 505],
  [107,  470, 18, 442,    514, 6.5, 512],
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
  [83.4, 93.6], [95.6, 100.4], [103.2, 107.2], [108, 113.9],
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
  [83.4, 93.6, 0, 0, 70],
  [95.6, 100.4, 157, -108, 60],
  [103.2, 113.9, 515, 515, 80],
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
