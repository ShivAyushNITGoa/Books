// robot-arm — 3D camera choreography + stateAt contract.
// HARD RULE (user direction): the camera must never show the whole finished
// arm before REVEAL_T — close-ups / crops only. auditCamera() proves it.

import { SCENE_NAMES, SCENE_STARTS, DURATION, REVEAL_T, sceneAt, chapterAt } from './timing.js';

export const CAM = { fovY: 40, aspect: 1440 / 2560 };

// arm probe points (built rest pose): base … gripper tip. Whole-arm reveal
// = every probe inside the frame.
export const ARM_PROBES = [
  [0, 0.08, 0], [0, 0.9, 0], [0.3, 2.6, 0], [1.5, 2.25, 0], [2.9, 2.1, 0],
];

// camera key at the START of each scene (+ final end key)
// [posX,posY,posZ, tgtX,tgtY,tgtZ, rollDeg]
const KEYS = [
  [1.9, 1.5, 2.9, 0, 1.0, 0, -1],      // 0 hook — empty table, floating bolt
  [2.3, 1.2, 3.1, 0, 0.35, 0, 1],      // 1 base drop
  [1.9, 1.0, 2.5, 0, 0.4, 0, -1.5],    // 2 paperweight
  [1.7, 1.3, 2.3, 0, 0.7, 0, 1],       // 3 rotating joint
  [1.5, 1.5, 2.5, 0, 0.85, 0, -1],     // 4 shoulder label
  [2.0, 1.9, 2.7, 0.1, 1.5, 0, 1.5],   // 5 frame
  [1.8, 2.2, 2.4, 0.15, 1.9, 0, -1],   // 6 motors
  [2.2, 2.7, 2.5, 0.3, 2.4, 0, 1],     // 7 elbow bend
  [2.5, 2.9, 2.7, 0.4, 2.6, 0, -2],    // 8 noodle
  [2.5, 3.0, 2.3, 0.6, 2.8, 0, 1.5],   // 9 forearm
  [1.7, 3.0, 1.6, 0.75, 2.75, 0, -1],  // 10 gears close-up
  [2.1, 3.0, 2.0, 1.2, 2.6, 0, 1],     // 11 wrist
  [2.3, 3.1, 2.1, 1.35, 2.5, 0, -1.5], // 12 wrist demo
  [2.6, 3.2, 2.5, 1.6, 2.4, 0, 1],     // 13 angles
  [2.9, 2.9, 2.3, 2.0, 2.2, 0, -1],    // 14 grab-fail
  [3.0, 3.0, 2.1, 2.1, 2.15, 0, 1.5],  // 15 gripper build
  [3.2, 3.1, 2.0, 2.3, 2.1, 0, -1],    // 16 open/close
  [3.3, 1.6, 3.4, 2.6, 0.5, 0, 1],     // 17 controller
  [3.0, 1.5, 3.2, 2.3, 0.7, 0, -1],    // 18 wires
  [2.8, 1.7, 2.9, 2.5, 0.9, 0, 1.5],   // 19 brain
  [3.4, 1.0, 3.0, 3.0, 0.3, 0, -1],    // 20 power
  [2.6, 2.5, 2.9, 0.4, 2.2, 0, 1],     // 21 covers
  [3.6, 3.3, 4.8, 0.7, 2.3, 0, -0.5],  // 22 grown (base still cropped)
  [3.2, 3.1, 4.4, 0.7, 2.3, 0, 0],     // 23 final test (dark)
  [3.3, 2.6, 2.4, 2.5, 2.1, 0, 0],     // 24 quick cuts (sub-cuts below)
  [3.5, 2.4, 3.6, 2.3, 1.2, 0, 1],     // 25 reach / grab / lift
  [3.5, 2.6, 3.8, 2.3, 1.2, 0, 0.5],   // 26 pull-back start
  [6.3, 4.3, 8.3, 1.35, 1.8, 0, 0],    // 27 reveal hold (whole arm framed)
  [5.9, 4.5, 7.9, 1.35, 1.8, 0, -0.5], // 28 recap
  [6.6, 4.0, 7.5, 1.35, 1.8, 0, 0.5],  // 29 outro fly starts
  [0, 2.5, 3.2, 0, 2.5, 0, 0],         // 30 logo front
  [0, 2.5, 2.6, 0, 2.5, 0, 0],         // 31 end card
];

// scene 24 "cuts": four hard sub-cuts (fingers / wrist / elbow / shoulder)
const CUTS = [
  [3.3, 2.6, 2.4, 2.5, 2.1, 0, 0],
  [2.5, 3.0, 2.2, 1.5, 2.3, 0, -1],
  [2.3, 2.9, 2.6, 0.4, 2.5, 0, 1],
  [1.9, 1.6, 2.5, 0, 0.75, 0, -1],
];

function smooth(u) { return u * u * (3 - 2 * u); }
function lerp(a, b, u) { return a + (b - a) * u; }
function lerpKey(a, b, u) {
  return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u),
          lerp(a[3], b[3], u), lerp(a[4], b[4], u), lerp(a[5], b[5], u),
          lerp(a[6], b[6], u)];
}

const BEAT_KIND = SCENE_NAMES; // scene name doubles as beat kind

export function stateAt(t) {
  const tt = Math.min(Math.max(t, 0), DURATION);
  const scene = sceneAt(tt);
  const t0 = SCENE_STARTS[scene];
  const t1 = scene + 1 < SCENE_STARTS.length ? SCENE_STARTS[scene + 1] : DURATION;
  const u = t1 > t0 ? (tt - t0) / (t1 - t0) : 0;

  let key;
  if (scene === 24) {
    // hard cuts: 4 sub-cams, no easing across
    const sub = Math.min(3, Math.floor(u * 4));
    key = CUTS[sub];
  } else if (scene === 26) {
    // pull-back: ease-out (fast launch, gentle settle)
    key = lerpKey(KEYS[26], KEYS[27], 1 - (1 - u) * (1 - u));
  } else {
    key = lerpKey(KEYS[scene], KEYS[Math.min(scene + 1, KEYS.length - 1)], smooth(u));
  }

  const chapter = chapterAt(tt);
  return {
    t: tt,
    chapter: chapter.name,
    scene,
    sceneName: SCENE_NAMES[scene],
    u,
    cam: { pos: [key[0], key[1], key[2]], target: [key[3], key[4], key[5]], roll: key[6] },
    beat: scene,
    beatKind: BEAT_KIND[scene] || 'idle',
    beatLabel: SCENE_NAMES[scene].toUpperCase(),
    pop: 0, // overlay pops live in shots.js
    reveal: tt >= REVEAL_T,
    settled: scene >= 28,
    flow: u,
  };
}

// ---------- camera audit: whole arm hidden before the pull-back ----------
function project(p, cam) {
  // camera basis from pos/target/roll (matches film.js applyCamera)
  const [ex, ey, ez] = cam.pos;
  const [tx, ty, tz] = cam.target;
  let fx = tx - ex, fy = ty - ey, fz = tz - ez;
  const fl = Math.hypot(fx, fy, fz) || 1;
  fx /= fl; fy /= fl; fz /= fl;
  let rx = fz, ry = 0, rz = -fx; // up=(0,1,0) cross f -> right (approx, f not vertical)
  const rl = Math.hypot(rx, ry, rz) || 1;
  rx /= rl; rz /= rl;
  // true right = f x up? use right = normalize(cross(f, up))
  rx = fy * 0 - fz * 1; ry = fz * 0 - fx * 0; rz = fx * 1 - fy * 0;
  // cross(f, up=(0,1,0)) = (f.z*0? ) — do it properly:
  rx = fy * 0 - fz * 1; // f x up: (fy*0 - fz*1, fz*0 - fx*0, fx*1 - fy*0)
  ry = fz * 0 - fx * 0;
  rz = fx * 1 - fy * 0;
  const rlen = Math.hypot(rx, ry, rz) || 1;
  rx /= rlen; ry /= rlen; rz /= rlen;
  // up' = right x f
  const ux = ry * fz - rz * fy;
  const uy = rz * fx - rx * fz;
  const uz = rx * fy - ry * fx;
  // roll rotate right/up around forward
  const rr = (cam.roll || 0) * Math.PI / 180;
  const c = Math.cos(rr), s = Math.sin(rr);
  const rrx = rx * c + ux * s, rry = ry * c + uy * s, rrz = rz * c + uz * s;
  const uux = ux * c - rx * s, uuy = uy * c - ry * s, uuz = uz * c - rz * s;
  const dx = p[0] - ex, dy = p[1] - ey, dz = p[2] - ez;
  const zc = dx * fx + dy * fy + dz * fz;
  if (zc <= 0.05) return null; // behind camera
  const xc = dx * rrx + dy * rry + dz * rrz;
  const yc = dx * uux + dy * uuy + dz * uuz;
  const tanY = Math.tan(CAM.fovY * Math.PI / 360);
  const tanX = tanY * CAM.aspect;
  return [xc / (zc * tanX), yc / (zc * tanY)];
}

export function auditCamera(t) {
  const s = stateAt(t);
  const pts = ARM_PROBES.map((p) => project(p, s.cam));
  let inside = 0;
  for (const ndc of pts) {
    if (ndc && Math.abs(ndc[0]) <= 0.98 && Math.abs(ndc[1]) <= 0.98) inside++;
  }
  const wholeArm = inside === pts.length;
  const ok = t >= REVEAL_T ? true : !wholeArm;
  return { t, ok, inside, probes: pts.length, scene: s.sceneName, reveal: t >= REVEAL_T };
}
