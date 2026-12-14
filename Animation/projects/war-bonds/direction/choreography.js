import {DURATION, FPS, FRAMES, CHAPTERS, T} from './timing.js';
import {BEATS, POPS} from '../story/shots.js';
export {DURATION, FPS, FRAMES, CHAPTERS, T};

/**
 * One continuous fast-cut take in 2.5D: scene index, scene-local progress,
 * and an orthographic camera rig (pan / zoom / playful roll). Pure in t.
 */
export const KEYS = [
  [0,       0.0,  0.0,  1.00,  0.000],
  [4.6,     0.2,  0.1,  1.05,  0.010],
  [8.6,    -0.1,  0.15, 1.12, -0.020],
  [11.2,    0.0,  0.0,  1.00,  0.000],
  [13.1,    0.0,  0.2,  1.06,  0.000],
  [16.2,   -0.2,  0.0,  1.04,  0.010],
  [19.4,   -0.4,  0.0,  1.10,  0.015],
  [23.5,    0.0,  0.0,  1.02,  0.000],
  [27.4,    0.3,  0.1,  1.08, -0.010],
  [31.0,    0.0, -0.1,  1.04,  0.000],
  [36.4,   -0.2, -0.15, 1.10,  0.020],
  [41.0,    0.0,  0.0,  1.00,  0.000],
  [44.0,    0.1,  0.05, 1.05, -0.010],
  [47.0,    0.25, 0.1,  1.07, -0.015],
  [52.5,    0.0,  0.0,  1.03,  0.000],
  [57.4,   -0.15, 0.1,  1.10,  0.020],
  [60.0,    0.0,  0.0,  1.00,  0.000],
  [61.4,    0.0,  0.1,  1.04,  0.000],
  [66.0,    0.1,  0.0,  1.06,  0.010],
  [68.7,    0.0,  0.05, 1.14, -0.025],
  [69.7,    0.0,  0.0,  1.00,  0.000],
  [73.0,   -0.3,  0.0,  1.06,  0.010],
  [76.0,   -0.5,  0.0,  1.08,  0.010],
  [79.4,    0.3,  0.0,  1.06, -0.010],
  [82.1,    0.0,  0.1,  1.04,  0.000],
  [86.5,    0.1,  0.05, 1.08,  0.010],
  [90.6,    0.1,  0.0,  1.10,  0.015],
  [95.4,    0.0,  0.0,  1.02,  0.000],
  [99.8,    0.0,  0.1,  1.16,  0.000],
  [101.3,   0.0,  0.0,  1.05,  0.000],
  [104.5,   0.0,  0.0,  1.00,  0.000],
  [110.45,  0.0,  0.0,  1.00,  0.000],
  [DURATION,0.0,  0.0,  1.06,  0.000],
];

function sampleCam(t) {
  if (t <= KEYS[0][0]) return KEYS[0].slice(1);
  for (let i = 1; i < KEYS.length; i++) {
    if (t < KEYS[i][0]) {
      const a = KEYS[i - 1], b = KEYS[i];
      const u0 = (t - a[0]) / (b[0] - a[0]);
      const u = u0 * u0 * (3 - 2 * u0);
      return [1, 2, 3, 4].map(k => a[k] + (b[k] - a[k]) * u);
    }
  }
  return KEYS[KEYS.length - 1].slice(1);
}

export function beatAt(t) {
  let b = BEATS[0];
  for (const candidate of BEATS) if (t >= candidate.t) b = candidate;
  return b;
}

export function stateAt(time) {
  if (!Number.isFinite(time)) throw new Error('Finite time required');
  const t = Math.max(0, Math.min(DURATION, time));
  const chapter = CHAPTERS.find(c => t < c.end) || CHAPTERS[CHAPTERS.length - 1];
  const sceneStart = chapter.index === 0 ? 0 : CHAPTERS[chapter.index - 1].end;
  const u = (t - sceneStart) / (chapter.end - sceneStart);
  const beat = beatAt(t);
  const [cx, cy, zoom, roll] = sampleCam(t);
  const pop = POPS.find(p => t >= p[0] && t < p[1]) || null;
  return {
    t, chapter: chapter.index, scene: chapter.index, sceneName: chapter.name,
    u, eye: [cx, cy, 0], zoom, roll,
    beat: `${beat.kind}-${beat.t}`, beatKind: beat.kind, beatLabel: beat.label,
    pop, settled: true, flow: t < 110.4,
  };
}
