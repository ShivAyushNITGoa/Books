import {DURATION, FPS, CHAPTERS} from './timing.js';
import {clamp, ramp, sample} from './math.js';
import {heightAt, SECTION, BOTTLE, PIPES, VILLAGE_SW} from '../environment/geography.js';
export {DURATION, FPS, CHAPTERS};

/**
 * One continuous rail journey through ten scenes. Every scene sweeps ONE-WAY
 * around its subject — no turntables, no reversing, no parking. Transitions
 * between scenes are travel legs; within a scene the eye keeps gliding.
 * All eye heights sit above the crater terrain (asserted in production tests).
 */
const VG = VILLAGE_SW.ground;
export const KEYS = [
  // Ch1 — night village on the lake (0–16.7): approach from the north-east
  [0,    -200, 78, -480,   -350, VG + 6, -350],
  [5,    -290, 95, -575,   -348, VG + 5, -352],
  [10,   -330, 95, -610,   -345, VG + 4, -350],
  [15,   -215, 78, -560,   -330, VG + 4, -360],
  // Travel up over the rim
  [17.2, -120, 95, -300,   -60, 20, -100],
  [19.3,   80,130,  -40,   -20,  5, -40],
  [20.6,  240,145,  100,     0, -5, 0],
  // Ch2 — an ordinary lake, day (16.7–27.3): south rim viewpoint, slow drift
  [21.6,  330,150,  240,     0, -6, 0],
  [24,    300,140,  180,     0, -8, 0],
  [26.5,  320,150,  330,     0, -10, 0],
  // Travel south around the rim to the cross-section wall
  [27.5,  335,152,  470,    30, 25, 300],
  [28.4,  330,152,  590,    60, 55, 520],
  // Ch3 — the section wall, east to west (27.3–35.8)
  [29.9,  250, 62,  830,     0, SECTION.base + 35, 618],
  [33,    140, 50,  855,     0, SECTION.base + 33, 618],
  [35.7,   30, 46,  860,     0, SECTION.base + 32, 618],
  // Ch4 — down the layers (35.8–47.3)
  [38,    -60, 44,  845,   -20, SECTION.base + 26, 618],
  [43,    -95, 46,  800,    20, SECTION.base + 16, 618],
  [47,   -130, 44,  780,     0, SECTION.base + 18, 618],
  // Ch5 — the sealed bottle (47.3–55.1): arc past it, east to west
  [49,    255, 42,  845,   BOTTLE.x, BOTTLE.base + 17, BOTTLE.z],
  [52,    200, 44,  860,   BOTTLE.x, BOTTLE.base + 19, BOTTLE.z],
  [55,    140, 42,  845,   BOTTLE.x, BOTTLE.base + 21, BOTTLE.z],
  // Travel back to the lake for the night release
  [56.5,  260,120,  660,    60, 50, 120],
  // Ch6 — the eruption, night (55.1–69.1)
  [58,    280,170,  500,     0, 38, 0],
  [63,    120,180,  570,     5, 42, -10],
  [68,    -40,180,  590,     0, 45, -20],
  // Travel into the south-west valley with the cloud (over the east rim)
  [69.5,  -52,150,  420,  -150, 52, 200],
  [70.4,  -77,122,  275,  -200, 48, 60],
  // Ch7 — the cloud rolls downhill (69.1–80.7)
  [71.5, -105,112,   80,  -250, 45, -200],
  [75,   -230, 80, -250,  -360, 40, -360],
  [79.5, -320, 66, -330,  -450, 35, -450],
  // Ch8 — morning after (80.7–98.8): one-way arc west of the village
  [83,   -470, 62, -230,  -350, VG + 8, -350],
  [89,   -500, 50, -320,  -345, VG + 6, -355],
  [95,   -495, 44, -410,  -340, VG + 5, -360],
  // Travel to the degassing pipes, north-east shore (slow enough that the
  // tracking rotation stays under 3.1° per frame)
  [96.5, -420,112, -432,  -280, 38, -315],
  [98.8, -175,115, -355,   -80, 28, -250],
  // Ch9 — controlled release (98.8–115.1)
  [101,    60,105, -235,    50, 18, -190],
  [104.1, 235, 92,  -75,   110, 10, -155],
  [106,   230, 44,  -95,   120, 7, -140],
  [111,   195, 36, -155,   118, 9, -140],
  [114.5, 170, 34, -175,   118, 11, -140],
  // Ch10 — dusk, the final arc (115.1–127.46): climb out over the lake
  [115.7, 175, 75,   30,    60, 30, 0],
  [116.9, 172,125,  270,    20, 15, 0],
  [118,   163,148,  490,     0, 10, 0],
  [118.6, 135,153,  585,     0, 8, 0],
  [122,    40,115,  610,     0, 8, 0],
  [DURATION, -110, 105, 648,  0, 5, 0],
];

const envAt = t => ({
  night: Math.max(1 - ramp(17, 21, t), ramp(53, 57, t) * (1 - ramp(79, 84, t))),
  dawn: ramp(80, 84, t) * (1 - ramp(93, 99, t)),
  dusk: ramp(114, 118, t),
});

export const FOCUS_WINDOWS = [[7,15.2],[21.4,27.2],[30,35.4],[39,47.2],[50,54.8],[60,67.8],[72,79.4],[84,96.2],[103.5,114.6],[118,127.4]];

export function stateAt(time) {
  if (!Number.isFinite(time)) throw new Error('Finite time required');
  const t = clamp(time, 0, DURATION);
  const chapter = CHAPTERS.find(c => t < c.end)?.index || 10;
  let focus, focusKind, viewLabel, overlay = null;
  if (t < 16.716458) {
    focus = [VILLAGE_SW.x, VG + 5, VILLAGE_SW.z]; focusKind = 'village-night';
    viewLabel = 'Lake Nyos · the night of the story';
  } else if (t < 27.270417) {
    focus = [0, -8, 0]; focusKind = 'lake-wide'; viewLabel = 'An ordinary crater lake';
  } else if (t < 35.790292) {
    focus = [0, SECTION.base + 35, 618]; focusKind = 'section';
    viewLabel = 'Inside an old volcanic crater';
    overlay = t > 28.6 && t < 35.4 ? 'crater' : null;
  } else if (t < 47.319146) {
    focus = [0, SECTION.base + 20, 618]; focusKind = 'layers';
    viewLabel = 'Deep water under pressure';
    overlay = t > 37.5 && t < 46.6 ? 'layers' : null;
  } else if (t < 55.095979) {
    focus = [BOTTLE.x, BOTTLE.base + 17, BOTTLE.z]; focusKind = 'bottle';
    viewLabel = 'The sealed bottle';
    overlay = t > 49.3 && t < 54.6 ? 'bottle' : null;
  } else if (t < 69.132937) {
    focus = [0, 40, 0]; focusKind = 'eruption'; viewLabel = 'August 21 · the release';
    overlay = t > 57.5 && t < 68.4 ? 'release' : null;
  } else if (t < 80.671396) {
    focus = [-360, 46, -360]; focusKind = 'valley-cloud'; viewLabel = 'A heavier-than-air cloud';
    overlay = t > 70.6 && t < 79.9 ? 'heavier' : null;
  } else if (t < 98.790417) {
    focus = [-345, VG + 6, -355]; focusKind = 'morning'; viewLabel = 'Morning after · no destruction';
    overlay = t > 83.5 && t < 96.5 ? 'morning' : null;
  } else if (t < 115.145688) {
    focus = [PIPES.x, 8, PIPES.z]; focusKind = 'pipes';
    viewLabel = 'Degassing pipes · controlled release';
    overlay = t > 100.6 && t < 114 ? 'pipes' : null;
  } else {
    focus = [0, 6, 0]; focusKind = 'final'; viewLabel = 'The invisible killer';
  }
  const focusWeight = Math.max(...FOCUS_WINDOWS.map(([a, b]) => ramp(a, a + 0.8, t) * (1 - ramp(b - 0.8, b, t))));
  return {
    t, chapter, eye: sample(KEYS, t, 1), aim: sample(KEYS, t, 4),
    focus, focusKind, viewLabel, focusWeight, overlay, env: envAt(t),
    settled: focusWeight > 0.999,
  };
}
