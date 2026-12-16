// stateAt(t) -> {t, eye, aim, focus, focusKind, settled, shot, chapter, env}
// One continuous take: every key of every shot is sampled by a shape-preserving
// C1 cubic, so the camera never cuts, never teleports and settles on each key.
import {SHOTS} from '../story/shots.js';
import {CHAPTERS, DURATION, FPS} from '../story/words.js';
import {sample, ramp, clamp} from './math.js';

export {DURATION, FPS, CHAPTERS, SHOTS};
// Long transfers get an automatic arc waypoint halfway: the eye eases back out of the close-up
// (kept inside the sewing corner), travels, then pushes in. The longer lens
// distance mid-move keeps the picture from strobing at 24 fps (rev 2: "glitches"), while the
// settle keys of every shot are untouched.
export const ARC = {ratio: 1.5, k: .9, minGap: .7};
const sub = (a, b) => a.map((v, j) => v - b[j]), len = v => Math.hypot(...v);
function arcWaypoints() {
  const out = [];
  for (let i = 0; i + 1 < SHOTS.length; i++) {
    const ka = SHOTS[i].keys.at(-1), kb = SHOTS[i + 1].keys[0], gap = kb[0] - ka[0];
    if (ka[3] === 'via' || kb[3] === 'via' || gap < ARC.minGap) continue;
    const backA = sub(ka[1], ka[2]), backB = sub(kb[1], kb[2]), D = len(sub(kb[2], ka[2]));
    if (D / Math.max(len(backA), len(backB)) < ARC.ratio) continue;          // only close -> close moves
    const aim = ka[2].map((v, j) => (v + kb[2][j]) / 2);
    const dir = backA.map((v, j) => v / len(backA) + backB[j] / len(backB)); const dl = len(dir);
    const dist = Math.max((len(backA) + len(backB)) / 2, ARC.k * D / gap);  // keeps image travel ~<= 8 deg/frame
    const eye = aim.map((v, j) => v + dir[j] / dl * dist);
    eye[2] = Math.min(1.8, Math.max(eye[2], -1.35));                       // stay in the sewing corner, clear of the back wall
    eye[1] = Math.min(1.7, Math.max(eye[1], .82));                         // above the table top, under the shelf line
    out.push({after: i, key: [ka[0] + gap / 2, ...eye, ...aim]});
  }
  return out;
}
export const ARCS = arcWaypoints();
// KEYS rows: [t, eye xyz, aim xyz]; ROLE marks each key: shot index for settle keys, -1 for waypoints.
const KEYS = [], ROLE = [];
SHOTS.forEach((s, i) => {
  for (const k of s.keys) { KEYS.push([k[0], ...k[1], ...k[2]]); ROLE.push(k[3] === 'via' ? -1 : i); }
  for (const a of ARCS.filter(a => a.after === i)) { KEYS.push(a.key); ROLE.push(-1); }
});
// Tangents: waypoints and shot-interior keys use the shape-preserving harmonic rule; a shot's
// boundary key takes only the slope toward its own shot's neighbour (its slow settle drift), so
// every transfer decelerates fully into the settle instead of arriving at speed in a close-up.
const slope = (p, n, j) => (KEYS[n][j] - KEYS[p][j]) / (KEYS[n][0] - KEYS[p][0]);
const TAN = KEYS.map((k, i) => Array.from({length: 7}, (_, j) => {
  if (!j || !i || i === KEYS.length - 1) return 0;
  const l = slope(i - 1, i, j), r = slope(i, i + 1, j), harmonic = l * r <= 0 ? 0 : 1.6 * l * r / (l + r);
  const role = ROLE[i]; if (role < 0) return harmonic;
  const inL = ROLE[i - 1] === role, inR = ROLE[i + 1] === role;
  if (inL && inR) return harmonic;
  if (inL) return l * .5; if (inR) return r * .5;
  return 0;
}));
function sampleKeys(time, from) {
  let i = 0; while (i < KEYS.length - 2 && time > KEYS[i + 1][0]) i++;
  const a = KEYS[i], b = KEYS[i + 1], dt = b[0] - a[0], u = clamp((time - a[0]) / dt), u2 = u * u, u3 = u2 * u;
  return [0, 1, 2].map(x => { const j = from + x;
    return (2 * u3 - 3 * u2 + 1) * a[j] + (u3 - 2 * u2 + u) * dt * TAN[i][j] + (-2 * u3 + 3 * u2) * b[j] + (u3 - u2) * dt * TAN[i + 1][j]; });
}
for (let i = 1; i < KEYS.length; i++) if (!(KEYS[i][0] > KEYS[i - 1][0])) throw new Error(`camera keys out of order at ${KEYS[i][0]}`);
// settle windows: from a shot's first key to its last (single-key shots hold 0.35 s)
// keys tagged 'via' are transfer waypoints (thread past the branch), never settles
export const WINDOWS = SHOTS.map(s => { const k = s.keys.filter(k => k[3] !== 'via');
  return {id: s.id, label: s.label, kind: s.kind, focus: s.focus, a: k[0][0] - .05, b: k.length > 1 ? k.at(-1)[0] + .05 : k[0][0] + .35}; });

// Transfer retiming: between one shot's last settle key and the next shot's first, the path is
// kept but time is redistributed so the on-screen motion (eye travel relative to subject distance,
// plus lens turn) follows a single smooth ease. No slow-then-whip humps, no strobing arrival.
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len3 = v => Math.hypot(v[0], v[1], v[2]);
export const TRANSFERS = [];
for (let i = 0; i + 1 < KEYS.length; i++) {
  if (ROLE[i] < 0) continue;
  let j = i + 1; while (j < KEYS.length && ROLE[j] < 0) j++;
  if (j >= KEYS.length || ROLE[j] === ROLE[i]) continue;
  const ta = KEYS[i][0], tb = KEYS[j][0], N = 360, cum = [0];
  let pe = sampleKeys(ta, 1), pa = sampleKeys(ta, 4);
  for (let n = 1; n <= N; n++) {
    const tt = ta + (tb - ta) * n / N, e = sampleKeys(tt, 1), a = sampleKeys(tt, 4);
    const d0 = sub3(pa, pe), d1 = sub3(a, e), L0 = len3(d0), L1 = len3(d1);
    const turn = Math.acos(Math.min(1, (d0[0] * d1[0] + d0[1] * d1[1] + d0[2] * d1[2]) / (L0 * L1)));
    const travel = (len3(sub3(e, pe)) + .5 * len3(sub3(a, pa))) / Math.max(.008, (L0 + L1) / 2);   // real scale: subjects are millimetres to a metre away
    cum.push(cum[n - 1] + Math.hypot(turn, travel) + 1e-5);
    pe = e; pa = a;
  }
  TRANSFERS.push({ta, tb, cum: cum.map(c => c / cum[N]), total: cum[N]});
}
function retime(t) {
  const tr = TRANSFERS.find(x => t > x.ta && t < x.tb); if (!tr) return t;
  const u = (t - tr.ta) / (tr.tb - tr.ta), target = u * u * (3 - 2 * u), c = tr.cum, N = c.length - 1;
  let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] < target) lo = m; else hi = m; }
  const f = (target - c[lo]) / Math.max(1e-9, c[hi] - c[lo]);
  return tr.ta + (tr.tb - tr.ta) * (lo + f) / N;
}

export function shotAt(t) {
  let i = 0; while (i < SHOTS.length - 1 && t >= WINDOWS[i + 1].a - .45) i++;
  return i;
}
export function stateAt(t) {
  if (!Number.isFinite(t)) throw new Error(`stateAt: non-finite time ${t}`);
  t = clamp(t, 0, DURATION);
  const rt = retime(t), eye = sampleKeys(rt, 1), aim = sampleKeys(rt, 4);
  const i = shotAt(t), shot = SHOTS[i], w = WINDOWS[i];
  const chapter = CHAPTERS.findIndex((c, k) => t < c.end || k === CHAPTERS.length - 1);
  return {
    t, eye, aim, focus: shot.focus === 'aim' ? aim : shot.focus, focusKind: shot.kind, shot: shot.id, shotLabel: shot.label,
    settled: t >= w.a && t <= w.b, chapter: chapter + 1, chapterName: CHAPTERS[chapter].name,
  };
}
