import {DURATION, FPS, FRAMES, CHAPTERS, T} from './timing.js';
import {clamp, ramp, sample} from './math.js';
import {beatAt} from '../story/shots.js';
export {DURATION, FPS, FRAMES, CHAPTERS, T};

/**
 * One continuous authored take — establish → enter → reveal, with lens-led
 * transfers. No cuts, no teleports, no orbit controller. The camera visits
 * the station, the walk-through nozzle exhibit, its cutaway interior, the
 * filler neck, the handle mechanism, then returns home. Eye and aim are
 * authored independently: during every transfer the lens swings onto the
 * next subject before the eye arrives.
 *
 * Keys: [t, eyeX,eyeY,eyeZ, aimX,aimY,aimZ]
 */
export const KEYS = [
  [0.0,   10.5, 4.6, 14.5,  -6.5, 2.4, -7.5],
  [2.0,    8.0, 3.8, 11.0,  -4.5, 2.0, -7.0],
  [3.6,    4.0, 3.1, 11.0,  -2.0, 1.5, -6.5],
  [5.6,    3.6, 2.5,  4.4,   0.4, 1.15, -5.9],
  [7.4,    2.4, 2.0,  1.6,  -1.3, 1.0, -5.1],
  [8.0,    4.8, 6.4,  6.5,  12.0, 6.0,  6.0],
  [9.2,    8.0, 6.3, 16.0,  10.0, 5.9,  6.0],
  [10.8,   8.8, 6.6, 13.5,   9.0, 5.85, 6.0],
  [13.4,   8.6, 6.4, 11.5,   9.6, 5.9,  6.0],
  [15.6,   9.0, 6.1,  9.4,   7.6, 5.75, 6.0],
  [17.6,   8.2, 6.35, 8.7,   7.2, 5.55, 6.05],
  [21.0,   8.6, 6.2,  8.8,   7.9, 5.7,  6.0],
  [24.6,   8.9, 6.15, 8.6,   8.6, 5.8,  6.0],
  [26.6,   9.8, 6.5,  8.5,  10.6, 5.95, 6.0],
  [28.5,  11.6, 6.6,  8.3,  12.6, 6.05, 6.0],
  [31.4,  13.2, 6.5,  8.15, 13.75, 6.1, 6.0],
  [33.4,  13.5, 6.35, 7.9,  13.8, 6.08, 6.0],
  [36.4,  12.2, 6.45, 8.1,  11.4, 5.95, 6.0],
  [39.0,  10.6, 6.35, 8.4,   9.2, 5.8,  6.0],
  [41.5,   9.4, 6.3,  8.7,   7.9, 5.7,  6.0],
  [44.6,   8.6, 6.5,  9.4,   7.3, 5.8,  6.0],
  [46.8,   7.5, 6.5,  9.5,   7.0, 5.85, 6.0],
  [50.4,   7.3, 6.3,  9.1,   7.05, 5.7, 6.0],
  [53.8,   8.6, 6.6,  9.0,  11.0, 6.0,  6.0],
  [55.8,  14.5, 6.9,  8.6,  16.8, 6.35, 6.0],
  [57.8,  17.7, 6.95, 8.3,  18.4, 6.5,  6.0],
  [60.0,  18.9, 6.9,  8.25, 19.6, 6.5,  6.0],
  [62.4,  20.2, 6.85, 8.0,  21.0, 6.6,  6.0],
  [64.1,  20.7, 6.8,  7.8,  21.35, 6.62, 6.0],
  [65.4,  20.9, 6.9,  8.2,  21.4, 6.65, 6.0],
  [67.4,  15.5, 8.0, 17.0,  15.3, 6.15, 6.0],
  [70.4,  12.0, 7.2, 15.0,  11.5, 5.9,  6.0],
  [73.4,   8.8, 6.5, 10.8,   7.35, 5.6, 6.05],
  [76.4,   7.0, 6.0, 10.0,   4.0, 4.5,  3.0],
  [78.6,   1.5, 4.2, 10.5,  -3.5, 1.7, -6.4],
  [81.0,  -0.3, 3.3,  7.6,  -3.8, 1.6, -6.3],
  [83.6,  -1.6, 2.7,  4.8,  -1.7, 1.1, -5.2],
  [86.7,  -0.8, 3.1,  6.4,  -3.0, 1.5, -6.0],
];

/**
 * Settled windows: the focus-protection dolly only runs inside these.
 * Each window sits strictly inside one focusKind span (see story/shots.js),
 * so the protected extent never changes while the dolly is engaged.
 */
const WINDOWS = [
  [8.3, 13.3], [16.3, 20.7], [21.6, 25.6], [30.2, 35.0], [38.4, 44.4],
  [45.8, 52.8], [56.8, 61.1], [62.8, 66.2], [67.8, 70.2], [71.9, 75.8],
  [78.8, 80.4], [81.4, 82.9], [84.2, 86.7],
];

export function stateAt(time) {
  if (!Number.isFinite(time)) throw new Error('Finite time required');
  const t = clamp(time, 0, DURATION);
  const chapter = CHAPTERS.find(c => t < c.end)?.index || 5;
  const beat = beatAt(t);
  const eye = sample(KEYS, t, 1);
  const aim = sample(KEYS, t, 4);
  const focusWeight = Math.max(...WINDOWS.map(([a, b]) => ramp(a, a + 0.55, t) * (1 - ramp(b - 0.55, b, t))));
  return {
    t, chapter, eye, aim,
    focus: aim,                       // protected subject sits on the authored aim
    focusKind: beat.kind,
    beat: beat.id,
    viewLabel: beat.label,
    focusWeight,
    settled: focusWeight > 0.999,
    // picture-driven world state (pure functions of t)
    flow: t < T.stop,
    airDraw: t > T.drawAir - 0.6 && t < T.coverWord + 1.2,
    riser: clamp((t - (T.rise - 0.4)) / 3.4),
    covered: t >= T.coverWord,
    pressure: t >= T.press,
    diaphragm: t >= T.diaphragm,
    springRelease: t >= T.spring,
    triggerRelease: t >= T.trigger,
    valveShut: t >= T.snap,
    clicked: t >= T.click,
    stopped: t >= T.stop,
    holeLeader: t >= 15.6 && t <= 20.4,
    venturiLeader: t >= 30.4 && t <= 34.8,
    endLeader: t >= 84.4,
  };
}
