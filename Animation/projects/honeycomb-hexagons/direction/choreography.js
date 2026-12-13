// stateAt(t) -> {t, eye, aim, focus, focusKind, settled, shot, chapter, env}
// One continuous take: every key of every shot is sampled by a shape-preserving
// C1 cubic, so the camera never cuts, never teleports and settles on each key.
import {SHOTS} from '../story/shots.js';
import {CHAPTERS, DURATION, FPS} from '../story/words.js';
import {sample, ramp, clamp} from './math.js';

export {DURATION, FPS, CHAPTERS, SHOTS};
const KEYS = SHOTS.flatMap(s => s.keys.map(k => [k[0], ...k[1], ...k[2]]));
for (let i = 1; i < KEYS.length; i++) if (!(KEYS[i][0] > KEYS[i - 1][0])) throw new Error(`camera keys out of order at ${KEYS[i][0]}`);
// settle windows: from a shot's first key to its last (single-key shots hold 0.35 s)
// keys tagged 'via' are transfer waypoints (thread past the branch), never settles
export const WINDOWS = SHOTS.map(s => { const k = s.keys.filter(k => k[3] !== 'via');
  return {id: s.id, label: s.label, kind: s.kind, focus: s.focus, a: k[0][0] - .05, b: k.length > 1 ? k.at(-1)[0] + .05 : k[0][0] + .35}; });

export function shotAt(t) {
  let i = 0; while (i < SHOTS.length - 1 && t >= WINDOWS[i + 1].a - .45) i++;
  return i;
}
export function stateAt(t) {
  if (!Number.isFinite(t)) throw new Error(`stateAt: non-finite time ${t}`);
  t = clamp(t, 0, DURATION);
  const eye = sample(KEYS, t, 1, 3), aim = sample(KEYS, t, 4, 3);
  const i = shotAt(t), shot = SHOTS[i], w = WINDOWS[i];
  const chapter = CHAPTERS.findIndex((c, k) => t < c.end || k === CHAPTERS.length - 1);
  return {
    t, eye, aim, focus: shot.focus === 'aim' ? aim : shot.focus, focusKind: shot.kind, shot: shot.id, shotLabel: shot.label,
    settled: t >= w.a && t <= w.b, chapter: chapter + 1, chapterName: CHAPTERS[chapter].name,
    env: {golden: ramp(74.4, 77.2, t)},
  };
}
