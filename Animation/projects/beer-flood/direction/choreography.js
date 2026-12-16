// beer-flood — 3D camera choreography + stateAt contract.
// One camera move per cut: two keys (scene start → scene end), smoothstep
// eased. auditCamera() projects every probe active at t and demands all of
// them stay inside the portrait safe frame (|ndc| <= 0.96).

import * as THREE from '../../../engine/vendor/three.module.js';
import { T, DURATION, SCENE_STARTS, SCENE_NAMES, sceneAt, chapterAt } from './timing.js';

export const CAM = { fovY: 44, aspect: 1440 / 2560 };

// [posFrom, posTo, tgtFrom, tgtTo, rollFrom?, rollTo?]
const KEYS = [
  [[2.6, 3.0, 8.4], [2.9, 2.9, 7.6], [3.1, 2.0, -4], [3.2, 2.0, -5]],            // street
  [[0.6, 2.2, 6.5], [0.4, 2.0, 5.2], [0, 1.8, -14], [0, 1.6, -12]],              // wave
  [[100.8, 2.3, 5.2], [100.4, 2.1, 4.4], [100, 1.7, 0], [100, 1.6, 0]],          // dream
  [[1.6, 2.4, 8.5], [2.2, 2.6, 7.4], [4.2, 3.4, -1], [4.4, 3.8, -1.5]],          // nightmare
  [[0, 3.2, -12], [0, 3.4, -18], [0, 4.5, -30], [0, 4.8, -30]],                  // brewery ext
  [[200, 2.2, 11], [200, 3.2, 5.5], [200, 3.6, -4], [200, 3.8, -4]],             // vats
  [[197.8, 1.9, 2.6], [197.6, 1.7, 2.0], [197.4, 1.25, -1.2], [197.4, 1.2, -1.2]], // business
  [[200.4, 2.6, 4.6], [200.2, 2.7, 4.2], [200, 3.2, -3], [200, 3.2, -3]],        // struck
  [[203.4, 3.3, 2.2], [202.8, 3.2, 1.4], [200.7, 3.0, -2.7], [200.6, 3.0, -2.7]], // hoop
  [[201.6, 2.0, 1.8], [201.4, 1.9, 1.4], [200.7, 1.4, -2.7], [200.7, 1.3, -2.7]], // leak
  [[200, 3.6, 10.5], [200, 3.8, 9.0], [200, 3.0, -3], [200, 3.2, -3]],           // burst
  [[200, 4.6, 9.5], [200, 4.3, 8.5], [200, 3.0, -4], [200, 3.1, -4]],           // chain
  [[0, 2.6, 5.5], [0, 2.4, 4.4], [0, 2.6, -18], [0, 2.4, -16]],                  // flood
  [[2.4, 2.1, 7.2], [2.8, 2.0, 6.4], [4.3, 1.8, 2.0], [4.3, 1.7, 2.0]],          // door
  [[-1.5, 5.4, 8.5], [-1.0, 5.0, 7.6], [2.4, 1.6, -5], [2.2, 1.5, -5], -3, -2.5], // hood
  [[0, 2.5, 5.6], [0, 2.4, 4.8], [0, 2.7, -7], [0, 2.6, -7]],                    // party
  [[-1.6, 2.3, 7.6], [-1.0, 2.2, 6.6], [3.4, 2.2, -3], [3.0, 2.1, -3.5]],        // serious
  [[2.2, 3.6, 9.5], [1.8, 3.3, 8.6], [-0.4, 1.3, -6], [-0.4, 1.2, -6]],          // aftermath
  [[300, 2.6, 6.5], [300, 2.5, 5.6], [300, 2.5, 0], [300, 2.5, 0]],              // headline
  [[400.4, 1.9, 4.8], [400.2, 1.8, 4.2], [400, 1.15, 0], [400, 1.1, 0]],         // strange
  [[0, 3.4, 10.0], [0, 3.2, 9.2], [0, 2.0, -8], [0, 2.0, -8.5]],                 // callback
  [[0.5, 2.3, 6.8], [0.2, 2.1, 5.0], [0, 2.0, -12], [0, 1.9, -10]],              // seconds
];

const smooth = (u) => u * u * (3 - 2 * u);
const lerp = (a, b, u) => a + (b - a) * u;
const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

export function stateAt(t) {
  const tt = Math.min(Math.max(0, t), DURATION);
  const scene = sceneAt(tt);
  const start = SCENE_STARTS[scene];
  const end = SCENE_STARTS[scene + 1] ?? DURATION;
  const raw = end > start ? (tt - start) / (end - start) : 0;
  const u = Math.min(Math.max(0, raw), 1);
  const e = smooth(u);
  const k = KEYS[Math.min(scene, KEYS.length - 1)];
  const roll = k[4] !== undefined ? lerp(k[4], k[5], e) : 0;
  return {
    t: tt,
    cam: {
      pos: lerp3(k[0], k[1], e),
      target: lerp3(k[2], k[3], e),
      roll,
    },
    scene,
    sceneName: SCENE_NAMES[scene] || '',
    u,
    chapter: chapterAt(tt).name,
  };
}

// ---------- content probes (each active inside its scene window) ----------
export const PROBES = [
  // street (0-3)
  { p: [1.6, 1.4, -5], from: 0, to: 3 },
  { p: [4.1, 1.6, 2.3], from: 0, to: 3 },   // door-man with teacup (hook)
  { p: [0, 4.5, -18], from: 0, to: 3 },
  { p: [0, 5.5, -29.5], from: 0, to: 5.9 },        // MEUX sign (street + wave)
  // wave (3-5.9)
  { p: [0, 1.6, -12], from: 3, to: 5.9 },
  { p: [0, 4.2, -16], from: 3, to: 5.9 },
  // dream (5.9-8.5)
  { p: [100, 1.9, 0.2], from: 5.9, to: 8.5 },
  { p: [100, 3.0, -1.2], from: 5.9, to: 8.5 },
  // nightmare (8.5-12.75)
  { p: [4.2, 3.4, -1], from: 8.5, to: 12.75 },
  { p: [3.5, 3.0, -4], from: 8.5, to: 12.75 },
  // brewery exterior (12.75-16.76)
  { p: [0, 5.5, -29.5], from: 12.75, to: 16.76 },
  { p: [0, 3.2, -29.8], from: 12.75, to: 16.76 },
  // vat hall
  { p: [200, 5.4, -4], from: 16.76, to: 21.13 },
  { p: [198.6, 1.2, -1.5], from: 16.76, to: 21.13 },
  // business barrel
  { p: [197.4, 1.3, -1.2], from: 21.13, to: 24.48 },
  { p: [197.9, 0.9, -0.6], from: 21.13, to: 24.48 },
  // struck
  { p: [200, 3.2, -3], from: 24.48, to: 26.98 },
  // hoop close-up, leak, burst
  { p: [200.6, 3.0, -2.6], from: 26.98, to: 29.68 },
  { p: [200.7, 0.6, -2.6], from: 29.68, to: 31.64 },
  { p: [200, 3.0, -3], from: 31.64, to: 36.05 },
  { p: [200, 2.2, 0], from: 31.64, to: 36.05 },
  // chain reaction
  { p: [200, 3.4, -4], from: 36.05, to: 39.5 },
  { p: [197.8, 2.6, -4], from: 36.05, to: 39.5 },
  { p: [202.2, 2.6, -4], from: 36.05, to: 39.5 },
  // street flood
  { p: [0, 3.0, -29.5], from: 39.5, to: 44.3 },
  { p: [0, 2.0, -8], from: 39.5, to: 44.3 },
  // door gag
  { p: [4.3, 1.7, 2.0], from: 44.3, to: 49.13 },
  { p: [4.1, 1.3, 2.3], from: 44.3, to: 49.13 },
  // hood (residents + flood)
  { p: [4.3, 4.5, -4.2], from: 49.13, to: 56.05 },
  { p: [0, 1.0, -6], from: 49.13, to: 56.05 },
  // party
  { p: [0, 4.4, -5], from: 56.05, to: 59.62 },
  { p: [0, 2.6, -3], from: 56.05, to: 59.62 },
  // serious (boarded pub wall)
  { p: [4.4, 3.4, -2], from: 59.62, to: 65.37 },
  { p: [4.38, 1.35, -6], from: 59.62, to: 65.37 },
  // aftermath
  { p: [-1, 1.0, -5], from: 65.37, to: 70.62 },
  { p: [1.5, 1.2, -4], from: 65.37, to: 70.62 },
  // headline
  { p: [300, 2.5, 0], from: 70.62, to: 74.29 },
  // suspicious barrel
  { p: [400, 1.2, 0], from: 74.29, to: 78.14 },
  { p: [400.8, 1.9, -0.5], from: 74.29, to: 78.14 },
  // callback + seconds
  { p: [0, 1.5, -24], from: 78.14, to: 84 },
  { p: [0, 4.0, -14], from: 78.14, to: 84 },
  { p: [0, 2.0, -10], from: 84, to: DURATION },
  { p: [0, 3.6, -16], from: 84, to: DURATION },
];

export function activeProbes(t) {
  return PROBES.filter((p) => t >= p.from && t < (p.to ?? DURATION));
}

const _cam = new THREE.PerspectiveCamera(CAM.fovY, CAM.aspect, 0.05, 200);
const _v = new THREE.Vector3();

function project(p, cam) {
  _cam.position.set(cam.pos[0], cam.pos[1], cam.pos[2]);
  _cam.up.set(0, 1, 0);
  _cam.lookAt(cam.target[0], cam.target[1], cam.target[2]);
  if (cam.roll) _cam.rotateZ((cam.roll * Math.PI) / 180);
  _cam.updateMatrixWorld(true);
  _v.set(p[0], p[1], p[2]).project(_cam);
  if (!Number.isFinite(_v.x) || !Number.isFinite(_v.y)) return null;
  return [_v.x, _v.y];
}

export function auditCamera(t) {
  const s = stateAt(t);
  const list = activeProbes(t);
  if (!list.length) return { t, ok: false, inside: 0, probes: 0, missing: 1, scene: s.sceneName };
  const pts = list.map((pr) => project(pr.p, s.cam));
  let inside = 0, missing = 0;
  for (const ndc of pts) {
    if (!ndc) { missing++; continue; }
    if (Math.abs(ndc[0]) <= 0.96 && Math.abs(ndc[1]) <= 0.96) inside++;
  }
  const ok = missing === 0 && inside === pts.length;
  return { t, ok, inside, probes: pts.length, missing, scene: s.sceneName };
}
