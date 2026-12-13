import {DURATION, FPS, CHAPTERS} from './timing.js';
import {clamp, ramp, sample} from './math.js';
import {SHOTS} from '../story/shots.js';
import {hookMissile, bomberPos, convoyX, HOOK} from '../story/paths.js';
export {DURATION, FPS, CHAPTERS, SHOTS};

/**
 * One continuous take through one world, driven by the narration shot list
 * (story/shots.js). World-space keys hold the camera on each beat's subject
 * and carry the fast transfers between places. During the hook flight the
 * camera rides in the missile's own frame (relative keys) so a close-up of
 * the pigeon at the controls stays locked at 300 m/s; it blends in and out of
 * the world rail over half a second at each end.
 */

/** Missile frame: forward, up, right (no roll). */
function frame(d) {
  const l = Math.hypot(...d), f = d.map(v => v / l);
  let r = [-f[2], 0, f[0]]; const rl = Math.hypot(...r) || 1; r = r.map(v => v / rl);
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  return {f, u, r};
}
const apply = (p, F, o) => [0, 1, 2].map(k => p[k] + F.f[k] * o[0] + F.u[k] * o[1] + F.r[k] * o[2]);

const RELSHOT = SHOTS.find(s => s.rel);
const REL_EYE = RELSHOT.rel.map(([t, e]) => [t, ...e]);
const REL_AIM = RELSHOT.rel.map(([t, , a]) => [t, ...a]);
export const ANCHOR = {in0: 7.25, in1: 7.65, out0: 11.5, out1: 12.2};

/** Camera eye/aim resolved in the hook missile's frame. */
export function anchoredView(t) {
  const m = hookMissile(Math.min(t, HOOK.impact - 0.001)), F = frame(m.d);
  return {eye: apply(m.p, F, sample(REL_EYE, t, 1)), aim: apply(m.p, F, sample(REL_AIM, t, 1))};
}
export const anchorWeight = t => ramp(ANCHOR.in0, ANCHOR.in1, t) * (1 - ramp(ANCHOR.out0, ANCHOR.out1, t));

/** World rail: every shot's keys plus world-resolved copies of the relative keys. */
export const KEYS = SHOTS.flatMap(s => s.rel
  ? s.rel.map(([t]) => { const v = anchoredView(t); return [t, ...v.eye, ...v.aim]; })
  : s.keys.map(([t, e, a]) => [t, ...e, ...a]));
KEYS.push([DURATION, ...KEYS.at(-1).slice(1)]);
KEYS.sort((a, b) => a[0] - b[0]);
for (let i = KEYS.length - 1; i > 0; i--) if (KEYS[i][0] - KEYS[i - 1][0] < 1e-6) KEYS.splice(i, 1);

/** Settled windows: a shot's first key to its last, inset from the transfers. */
export const FOCUS_WINDOWS = SHOTS.map(s => {
  if (s.settle) return s.settle;
  const ts = (s.rel || s.keys).map(k => k[0]);
  if (ts.length < 2) return [ts[0] - 0.05, ts[0] + 0.05];
  return [ts[0] + 0.15, ts.at(-1) - 0.15];
});

/** Lens: per-shot field of view, eased across each transfer. */
export function fovAt(t) {
  let fov = SHOTS[0].fov || 46;
  for (let i = 1; i < SHOTS.length; i++) {
    const prev = SHOTS[i - 1], cur = SHOTS[i];
    const a = (prev.rel || prev.keys).at(-1)[0], b = (cur.rel || cur.keys)[0][0];
    fov += ((cur.fov || 46) - (prev.fov || 46)) * ramp(a, Math.max(b, a + 0.3), t);
  }
  return fov;
}

/** Golden hour from the electronics sentence through the ending. */
const envAt = t => ({night: 0, dawn: 0, dusk: ramp(94, 97.5, t)});

function focusOf(shot, t) {
  if (shot.focus === 'hook') { const m = hookMissile(Math.min(t, HOOK.impact - 0.001)); return apply(m.p, frame(m.d), [1.8, 0.35, 0]); }
  if (shot.focus === 'bombers') return bomberPos(t, 0);
  if (shot.focus === 'convoy') return [convoyX(t, 0), 2, 2.6];
  if (shot.focus === 'aim') return sample(KEYS, t, 4);
  return shot.focus;
}

/** Rail sample, blended into the missile-locked view during the hook flight. */
function view(t) {
  const eye = sample(KEYS, t, 1), aim = sample(KEYS, t, 4), w = anchorWeight(t);
  if (w <= 0) return {eye, aim};
  const a = anchoredView(t);
  return {eye: eye.map((v, k) => v + (a.eye[k] - v) * w), aim: aim.map((v, k) => v + (a.aim[k] - v) * w)};
}

/** One-way sweep audit windows over the longer settled holds: [t0, t1, cx, cz, budget°]. */
export const BEARING_WINDOWS = SHOTS.map((s, i) => [s, FOCUS_WINDOWS[i]])
  .filter(([s, w]) => Array.isArray(s.focus) && w[1] - w[0] >= 1.5)
  .map(([s, w]) => [w[0], w[1], s.focus[0], s.focus[2], 75]);

export function stateAt(time) {
  if (!Number.isFinite(time)) throw new Error('Finite time required');
  const t = clamp(time, 0, DURATION);
  const chapter = CHAPTERS.find(c => t < c.end)?.index || 9;
  const index = SHOTS.findIndex(s => t < s.end);
  const shot = SHOTS[index === -1 ? SHOTS.length - 1 : index];
  const [a, b] = FOCUS_WINDOWS[SHOTS.indexOf(shot)];
  const focusWeight = ramp(a - 0.3, a, t) * (1 - ramp(b, b + 0.3, t));
  return {
    t, chapter, shot: shot.id, ...view(t),
    focus: focusOf(shot, t), focusKind: shot.kind, viewLabel: shot.label,
    focusWeight, env: envAt(t), settled: t >= a && t <= b, fov: fovAt(t),
  };
}
