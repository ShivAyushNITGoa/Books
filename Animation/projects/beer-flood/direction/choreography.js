// beer-flood — 3D camera choreography + stateAt contract (pass-2: 45 shots).
// One camera move per cut: two keys (scene start → scene end), smoothstep
// eased. auditCamera() projects every probe active at t and demands all of
// them stay inside the portrait safe frame (|ndc| <= 0.96).

import * as THREE from '../../../engine/vendor/three.module.js';
import { T, DURATION, SCENE_STARTS, SCENE_NAMES, sceneAt, chapterAt } from './timing.js';

export const CAM = { fovY: 44, aspect: 1440 / 2560 };

// [posFrom, posTo, tgtFrom, tgtTo, rollFrom?, rollTo?] — 45 rows, one per scene
const KEYS = [
  [[2.6, 3.0, 8.4], [2.9, 2.9, 7.6], [3.1, 2.0, -4], [3.2, 2.0, -5]],               // street
  [[3.4, 2.2, 5.6], [3.6, 2.1, 5.0], [4.2, 1.8, 2.2], [4.2, 1.7, 2.2]],             // doorman
  [[0.4, 1.6, 4.0], [0.3, 1.5, 3.2], [0, 1.6, -16], [0, 1.5, -15]],                // waveFar
  [[0.2, 1.2, 2.0], [0.1, 1.1, 1.0], [0, 1.8, -10], [0, 1.7, -8]],                 // waveRush
  [[100.8, 2.3, 5.2], [100.4, 2.1, 4.4], [100, 1.7, 0], [100, 1.6, 0]],            // dream
  [[100.6, 2.6, 3.4], [100.3, 2.8, 2.6], [100, 2.6, -1.4], [100, 2.4, -1.4]],      // volcano
  [[1.6, 2.4, 8.5], [2.2, 2.6, 7.4], [4.2, 3.4, -1], [4.4, 3.8, -1.5]],            // nightmare
  [[3.0, 2.0, -4.6], [3.1, 2.0, -5.2], [5.3, 2.6, -8], [5.3, 2.6, -8]],            // year1814
  [[0, 3.2, -12], [0, 3.4, -18], [0, 4.5, -30], [0, 4.8, -30]],                    // brewery ext
  [[1.2, 4.0, -22], [1.4, 4.1, -23.5], [0, 5.4, -29.5], [0, 5.4, -29.5]],          // brewSign
  [[200, 2.2, 11], [200, 3.2, 5.5], [200, 3.6, -4], [200, 3.8, -4]],               // vatHall
  [[202.0, 3.2, 0.8], [201.8, 3.1, 0.3], [201.35, 3.55, -2.3], [201.35, 3.5, -2.3]], // vatGauge
  [[197.8, 1.9, 2.6], [197.6, 1.7, 2.0], [197.4, 1.25, -1.2], [197.4, 1.2, -1.2]], // business
  [[197.7, 2.3, 1.6], [197.6, 2.1, 1.1], [197.5, 0.9, -0.4], [197.5, 0.85, -0.4]], // ledger
  [[200.4, 2.6, 4.6], [200.2, 2.7, 4.2], [200, 3.2, -3], [200, 3.2, -3]],          // struck
  [[203.4, 3.3, 2.2], [202.8, 3.2, 1.4], [200.7, 3.0, -2.7], [200.6, 3.0, -2.7]],  // hoopClose
  [[203.0, 3.2, 2.8], [202.3, 3.1, 1.9], [200.7, 3.0, -2.7], [200.5, 2.9, -2.6]],  // snap
  [[201.6, 2.0, 1.8], [201.4, 1.9, 1.4], [200.7, 1.4, -2.7], [200.7, 1.3, -2.7]],  // leak
  [[200, 3.6, 10.5], [200, 3.8, 9.0], [200, 3.0, -3], [200, 3.2, -3]],             // burst
  [[203.6, 2.4, 3.6], [203.2, 2.6, 2.8], [204.7, 1.4, -6.6], [204.5, 1.5, -6.8]],  // smash
  [[200, 4.6, 9.5], [200, 4.3, 8.5], [200, 3.0, -4], [200, 3.1, -4]],              // chain
  [[201.5, 4.0, 10.5], [202.0, 4.2, 9.6], [201.4, 2.8, -4.2], [201.6, 2.8, -4.2]], // cascade
  [[0, 2.6, 5.5], [0, 2.4, 4.4], [0, 2.6, -18], [0, 2.4, -16]],                    // flood
  [[-1.6, 1.35, 3.0], [-1.2, 1.3, 1.6], [0.6, 1.15, -6], [0.4, 1.1, -7]],          // floodRush
  [[2.4, 2.1, 7.2], [2.8, 2.0, 6.4], [4.3, 1.8, 2.0], [4.3, 1.7, 2.0]],            // door
  [[1.6, 2.3, 6.6], [2.0, 2.2, 5.6], [3.6, 2.2, 0.4], [3.8, 2.2, 0.6]],            // tsunami
  [[-1.5, 5.4, 8.5], [-1.0, 5.0, 7.6], [2.4, 1.6, -5], [2.2, 1.5, -5], -3, -2.5],  // hood
  [[2.8, 2.6, 4.6], [2.6, 2.5, 3.6], [5.0, 2.6, -2.4], [5.0, 2.5, -3.0]],          // damage
  [[-0.6, 2.0, 3.6], [-0.4, 1.9, 2.8], [-3.9, 1.6, -9.5], [-3.9, 1.6, -9.5]],      // surprise
  [[0, 2.5, 5.6], [0, 2.4, 4.8], [0, 2.7, -7], [0, 2.6, -7]],                      // party
  [[1.8, 1.9, 1.4], [1.6, 1.85, 0.8], [0.4, 1.55, -3.4], [0.4, 1.5, -3.6]],        // notParty
  [[-1.6, 2.3, 7.6], [-1.0, 2.2, 6.6], [3.4, 2.2, -3], [3.0, 2.1, -3.5]],          // serious
  [[-1.0, 1.7, 1.6], [-0.8, 1.6, 1.0], [-3.9, 0.9, -6.6], [-3.9, 0.85, -6.8]],     // toll
  [[1.4, 2.0, 2.4], [1.6, 1.9, 1.6], [4.6, 1.4, -7.0], [4.6, 1.3, -7.3]],          // destruction
  [[0.6, 2.4, 6.8], [0.4, 2.3, 5.8], [-1.0, 1.3, -4.6], [-1.0, 1.2, -4.6]],        // crews
  [[0.8, 1.9, 0.8], [0.6, 1.85, 0.2], [-1.9, 1.25, -3.6], [-1.9, 1.2, -3.8]],      // mud
  [[302.2, 2.2, 4.4], [301.9, 2.1, 3.6], [303.1, 1.7, 0.6], [303.0, 1.7, 0.5]],    // press
  [[300, 2.6, 6.5], [300, 2.5, 5.6], [300, 2.5, 0], [300, 2.5, 0]],                // headline
  [[400.4, 1.9, 4.8], [400.2, 1.8, 4.2], [400, 1.15, 0], [400, 1.1, 0]],           // strange
  [[400.9, 2.5, 1.8], [400.85, 2.45, 1.1], [400.8, 2.5, -4.3], [400.8, 2.45, -4.3]], // mapGB
  [[0, 3.4, 10.0], [0, 3.2, 9.2], [0, 2.0, -8], [0, 2.0, -8.5]],                   // callback
  [[2.4, 4.4, 3.0], [2.6, 4.5, 2.2], [5.1, 5.4, -0.4], [5.1, 5.4, -0.6]],          // pubSign
  [[-1.6, 2.2, -3.4], [-1.4, 2.1, -4.0], [-5.3, 2.2, -6.2], [-5.3, 2.15, -6.2]],   // plaque
  [[3.5, 2.1, 5.4], [3.7, 2.0, 4.8], [4.25, 1.75, 2.2], [4.25, 1.7, 2.2]],         // teacup2
  [[0.5, 2.3, 6.8], [0.2, 2.1, 5.0], [0, 2.0, -12], [0, 1.9, -10]],                // seconds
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
  // street + doorman (hook: cobbles, door-man with teacup)
  { p: [1.6, 1.4, -5], from: T.street, to: T.doorman },
  { p: [4.1, 1.6, 2.3], from: T.street, to: T.doorman },
  { p: [4.15, 1.5, 2.3], from: T.doorman, to: T.waveFar },
  // waveFar / waveRush
  { p: [0, 1.6, -20], from: T.waveFar, to: T.waveRush },
  { p: [0, 1.7, -9], from: T.waveRush, to: T.dream },
  // dream / volcano
  { p: [100, 1.9, 0.2], from: T.dream, to: T.volcano },
  { p: [100, 3.0, -1.2], from: T.dream, to: T.volcano },
  { p: [100, 3.6, -1.6], from: T.volcano, to: T.nightmare },
  { p: [100, 1.9, 0.2], from: T.volcano, to: T.nightmare },
  // nightmare / 1814
  { p: [4.2, 3.4, -1], from: T.nightmare, to: T.year1814 },
  { p: [3.5, 3.0, -4], from: T.nightmare, to: T.year1814 },
  { p: [5.3, 2.6, -8], from: T.year1814, to: T.brewery },
  // brewery exterior + sign
  { p: [0, 5.5, -29.5], from: T.brewery, to: T.brewSign },
  { p: [0, 3.2, -29.8], from: T.brewery, to: T.brewSign },
  { p: [0, 5.5, -29.5], from: T.brewSign, to: T.vatHall },
  // vat hall / gauge / business / ledger
  { p: [200, 5.4, -4], from: T.vatHall, to: T.vatGauge },
  { p: [198.6, 1.2, -1.5], from: T.vatHall, to: T.vatGauge },
  { p: [201.35, 3.55, -2.3], from: T.vatGauge, to: T.business },
  { p: [197.4, 1.3, -1.2], from: T.business, to: T.ledger },
  { p: [197.9, 0.9, -0.6], from: T.business, to: T.ledger },
  { p: [197.5, 0.9, -0.4], from: T.ledger, to: T.struck },
  // struck → failure chain
  { p: [200, 3.2, -3], from: T.struck, to: T.hoopClose },
  { p: [200.6, 3.0, -2.6], from: T.hoopClose, to: T.snap },
  { p: [200.6, 3.0, -2.6], from: T.snap, to: T.leak },
  { p: [201.3, 3.35, -2.1], from: T.snap, to: T.leak },
  { p: [200.7, 0.6, -2.6], from: T.leak, to: T.burst },
  { p: [200, 3.0, -3], from: T.burst, to: T.smash },
  { p: [200, 2.2, 0], from: T.burst, to: T.smash },
  { p: [204.7, 1.3, -6.6], from: T.smash, to: T.chain },
  { p: [204.0, 1.6, -5.6], from: T.smash, to: T.chain },
  { p: [200, 3.4, -4], from: T.chain, to: T.cascade },
  { p: [197.8, 2.6, -4], from: T.chain, to: T.cascade },
  { p: [202.2, 2.6, -4], from: T.chain, to: T.cascade },
  { p: [203.4, 2.4, -4], from: T.cascade, to: T.flood },
  { p: [200, 3.0, -4], from: T.cascade, to: T.flood },
  // street flood + rush + door + tsunami
  { p: [0, 3.0, -29.5], from: T.flood, to: T.floodRush },
  { p: [0, 2.0, -8], from: T.flood, to: T.floodRush },
  { p: [0, 1.15, -4], from: T.floodRush, to: T.door },
  { p: [0.2, 1.3, -2], from: T.floodRush, to: T.door },
  { p: [4.3, 1.7, 2.0], from: T.door, to: T.tsunami },
  { p: [4.1, 1.3, 2.3], from: T.door, to: T.tsunami },
  { p: [3.0, 2.4, 2.5], from: T.tsunami, to: T.hood },
  { p: [3.2, 1.9, 0.6], from: T.tsunami, to: T.hood },
  // neighbourhood beats
  { p: [4.3, 4.5, -4.2], from: T.hood, to: T.damage },
  { p: [0, 1.0, -6], from: T.hood, to: T.damage },
  { p: [4.6, 3.4, -2], from: T.damage, to: T.surprise },
  { p: [4.9, 0.6, -3.4], from: T.damage, to: T.surprise },
  { p: [-4.1, 1.8, -9.5], from: T.surprise, to: T.party },
  { p: [0, 4.4, -5], from: T.party, to: T.notParty },
  { p: [0, 2.6, -3], from: T.party, to: T.notParty },
  { p: [0.4, 1.6, -3.6], from: T.notParty, to: T.serious },
  // sombre block
  { p: [4.4, 3.4, -2], from: T.serious, to: T.toll },
  { p: [4.38, 1.35, -6], from: T.serious, to: T.toll },
  { p: [-4.5, 0.6, -6.3], from: T.toll, to: T.destruction },
  { p: [-5.3, 2.2, -6.2], from: T.toll, to: T.destruction },
  { p: [4.6, 0.9, -7.1], from: T.destruction, to: T.crews },
  { p: [-1.0, 1.1, -5.0], from: T.crews, to: T.mud },
  { p: [-1.9, 1.3, -4.4], from: T.crews, to: T.mud },
  { p: [-1.9, 1.2, -3.6], from: T.mud, to: T.press },
  { p: [-1.3, 1.3, -3.4], from: T.mud, to: T.press },
  // legacy: press → paper → barrels → map
  { p: [303.1, 1.7, 0.6], from: T.press, to: T.headline },
  { p: [300, 2.5, 0], from: T.headline, to: T.strange },
  { p: [400, 1.2, 0], from: T.strange, to: T.mapGB },
  { p: [400.8, 1.9, -0.5], from: T.strange, to: T.mapGB },
  { p: [400.8, 2.5, -4.3], from: T.mapGB, to: T.callback },
  { p: [400.92, 2.17, -4.2], from: T.mapGB, to: T.callback },
  // outro: callback → sign → plaque → teacup → seconds
  { p: [0, 1.5, -24], from: T.callback, to: T.pubSign },
  { p: [0, 4.0, -14], from: T.callback, to: T.pubSign },
  { p: [5.1, 5.4, -0.4], from: T.pubSign, to: T.plaque },
  { p: [-5.3, 2.2, -6.2], from: T.plaque, to: T.teacup2 },
  { p: [4.2, 1.75, 2.3], from: T.teacup2, to: T.seconds },
  { p: [4.1, 1.45, 2.35], from: T.teacup2, to: T.seconds },
  { p: [0, 2.0, -10], from: T.seconds, to: DURATION },
  { p: [0, 3.6, -16], from: T.seconds, to: DURATION },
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
