// robot-arm — 3D camera choreography + stateAt contract.
// RULE (user, pass 3): every shot must frame ALL content — nothing cut off at
// the frame edge. Cameras are auto-fitted: content probes with lifetimes ->
// per-scene bounding box -> camera placed at the distance that fits the box
// (portrait fov 40, 6% margin), with per-scene angle/air variation.

import { SCENE_NAMES, SCENE_STARTS, DURATION, sceneAt, chapterAt } from './timing.js';

export const CAM = { fovY: 40, aspect: 1440 / 2560 };
const TAN_Y = Math.tan(CAM.fovY * Math.PI / 360);
const TAN_X = TAN_Y * CAM.aspect;
const MARGIN = 0.93;   // probes must stay inside this fraction of the half-frame
const AIR = 1.06;      // global safety dolly-out

// ---------- content probes (birth = scene start; optional death) ----------
export const PROBES = [
  { p: [0, 0.5, 0], from: 0 },            // drop zone (empty stage)
  { p: [0, 0.05, 0], from: 0 },           // table contact spot
  { p: [0, 0.73, 0.4], from: 9.6 },       // pitch joint housing (axle front)
  { p: [-1.3, 0.05, -1.0], from: 0 },     // blueprint sheet corner
  { p: [-1.05, 0.22, -1.25], from: 0 },   // coffee mug
  { p: [0.9, 0.12, 1.1], from: 0 },       // wrench zone (front-right)
  { p: [-1.0, 0.12, 0.95], from: 0 },     // screwdriver zone (front-left)
  { p: [2.35, 0.12, 0.95], from: 0 },     // bolt pile
  { p: [-0.35, 0.1, -0.95], from: 0 },    // spare gear (behind)
  { p: [-1.18, 0.3, 0], from: 3.08 },     // base left
  { p: [1.18, 0.3, 0], from: 3.08 },      // base right
  { p: [1.75, 0.12, 0.1], from: 4.46, to: 9.9 }, // papers under the base
  { p: [0, 1.0, 0], from: 9.24 },         // shoulder disc top
  { p: [-1.95, 0.95, 0.35], from: 13.17 }, // SHOULDER card L (left column)
  { p: [-1.05, 0.95, 0.35], from: 13.17 }, // SHOULDER card R
  { p: [0, 2.63, 0], from: 14.86 },       // beam top
  { p: [-0.5, 1.6, 0], from: 14.86 },     // beam side
  { p: [-0.45, 2.7, 0], from: 19.69 },    // elbow L
  { p: [0.45, 2.7, 0], from: 19.69 },     // elbow R
  { p: [-1.95, 3.05, 0.35], from: 19.69 }, // ELBOW card L
  { p: [-1.05, 3.05, 0.35], from: 19.69 }, // ELBOW card R
  { p: [2.0, 2.5, 0], from: 24.28 },      // noodle wobble reach
  { p: [1.75, 2.15, 0], from: 27.91 },    // forearm end
  { p: [2.55, 1.4, 0], from: 37.6 },      // gripper swing low
  { p: [2.55, 2.3, 0], from: 37.6 },      // gripper swing high
  { p: [-1.95, 2.25, 0.35], from: 37.6 }, // WRIST card L
  { p: [-1.05, 2.25, 0.35], from: 37.6 }, // WRIST card R
  { p: [3.1, 3.35, 0.15], from: 47.02, to: 50.6 }, // ball drifting away
  { p: [-1.95, 1.6, 0.35], from: 50.05 }, // GRIPPER card L
  { p: [-1.05, 1.6, 0.35], from: 50.05 }, // GRIPPER card R
  { p: [2.6, 1.45, 0], from: 50.05 },     // gripper low
  { p: [2.6, 2.3, 0], from: 50.05 },      // gripper high
  { p: [2.62, 1.95, 0], from: 54.97 },    // cube in the air
  { p: [2.62, 0.35, 0], from: 54.97 },    // cube on the table
  { p: [2.15, 0.75, 0.5], from: 58.53 },  // controller front
  { p: [3.05, 0.75, -0.2], from: 58.53 }, // controller back-right
  { p: [2.5, 1.2, 1.0], from: 61.05 },    // wire sag
  { p: [2.6, 1.3, 0.15], from: 67.5 },    // brain top
  { p: [2.99, 0.65, -0.1], from: 71.37 }, // battery left
  { p: [3.71, 0.65, -0.1], from: 71.37 }, // battery right
  { p: [3.14, 0.65, 0], from: 79.64 },    // reach bolt
  { p: [3.05, 0.7, 0], from: 91.16 },     // reach tip
  { p: [2.9, 1.75, 0], from: 94.86 },     // lifted gripper + bolt
];

// outro logo plane (2.6 x 2.6 at y 2.5)
export const LOGO_PROBES = [
  [-1.3, 1.2, 0.2], [1.3, 1.2, 0.2], [-1.3, 3.8, 0.2], [1.3, 3.8, 0.2],
];

export function activeProbes(t) {
  return PROBES.filter((q) => t >= q.from && (q.to === undefined || t < q.to)).map((q) => q.p);
}

function bboxCenter(probes) {
  const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  for (const p of probes) {
    for (let i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], p[i]); mx[i] = Math.max(mx[i], p[i]); }
  }
  return [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2];
}

// place camera at target + dir*d so every probe fits (perspective, no roll)
function fitCamera(target, dirIn, probes, air = 1) {
  const dl = Math.hypot(...dirIn) || 1;
  const dir = dirIn.map((v) => v / dl);          // target -> camera
  const f = dir.map((v) => -v);                  // forward
  // right = normalize(cross(f, up)) with up=(0,1,0)
  let r = [f[2] * 1 - 0, 0, -f[0]];              // (fz, 0, -fx)? -> cross(f,up) = (-fz? ) do explicit:
  r = [f[1] * 0 - f[2] * 1, f[2] * 0 - f[0] * 0, f[0] * 1 - f[1] * 0]; // = (-fz, 0, fx)
  const rl = Math.hypot(...r) || 1;
  r = r.map((v) => v / rl);
  // up' = cross(r, f)
  const u = [
    r[1] * f[2] - r[2] * f[1],
    r[2] * f[0] - r[0] * f[2],
    r[0] * f[1] - r[1] * f[0],
  ];
  let dmin = 3.2; // never closer than this
  for (const p of probes) {
    const v = [p[0] - target[0], p[1] - target[1], p[2] - target[2]];
    const vdir = v[0] * dir[0] + v[1] * dir[1] + v[2] * dir[2];
    const x = v[0] * r[0] + v[1] * r[1] + v[2] * r[2];
    const y = v[0] * u[0] + v[1] * u[1] + v[2] * u[2];
    dmin = Math.max(dmin,
      vdir + Math.abs(x) / (TAN_X * MARGIN),
      vdir + Math.abs(y) / (TAN_Y * MARGIN));
  }
  const d = dmin * AIR * air;
  return [
    target[0] + dir[0] * d,
    target[1] + dir[1] * d,
    target[2] + dir[2] * d,
  ];
}

function dirVec(azDeg, elDeg) {
  const az = azDeg * Math.PI / 180, el = elDeg * Math.PI / 180;
  return [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)];
}

// per-scene camera angle (azimuth from +z toward +x, elevation) — variety
const DIRS = [
  [18, 10], [25, 12], [15, 8], [30, 14], [20, 10], [28, 16], [12, 12],
  [32, 18], [22, 14], [8, 10], [35, 12], [18, 16], [26, 8], [14, 18],
  [30, 12], [20, 14], [34, 10], [16, 12], [28, 16], [10, 10], [32, 14],
  [22, 18], [18, 12], [26, 14], [20, 10], [16, 14], [24, 16], [20, 13],
  [26, 15], [6, 3], [0, 1],
];
// extra air (dolly-out multiplier) for the big moments
const AIRS = [
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
  1.04, 1.02, 1, 1, 1, 1.14, 1.06, 1, 1,
];
const ROLLS = [
  -1, 1, -1.4, 1, -1, 1.3, -1.2, 1, -1.4, 1.2, -1, 1.4, -1.2, 1,
  -1.3, 1, -1.4, 1.2, -1, 1.3, -1.2, 1, -0.8, -0.6, 0.8, -1, 1, 0, -0.5, 0, 0,
];

function keyFor(scene) {
  const t0 = SCENE_STARTS[scene];
  // outro scenes frame the logo AND the arm together (nothing ever cropped)
  const probes = scene >= 29
    ? [...activeProbes(t0), ...LOGO_PROBES]
    : activeProbes(t0);
  const target = bboxCenter(probes);
  const [az, el] = DIRS[scene];
  const pos = fitCamera(target, dirVec(az, el), probes, AIRS[scene]);
  return { pos, target, roll: ROLLS[scene] };
}

// start key per scene + final end key
const KEYS = [];
for (let i = 0; i < SCENE_STARTS.length; i++) KEYS.push(keyFor(i));
KEYS.push(keyFor(SCENE_STARTS.length - 1)); // end key (static tail)

// scene 24 "cuts": four fitted hard sub-cuts (fingers / wrist / elbow / shoulder)
const CUT_DIRS = [[10, 8], [30, 16], [18, 12], [24, 10]];
const CUTS = CUT_DIRS.map(([az, el]) => {
  const probes = activeProbes(SCENE_STARTS[24]);
  const target = bboxCenter(probes);
  const pos = fitCamera(target, dirVec(az, el), probes, 0.97); // snugger for punch
  return { pos, target, roll: az % 2 ? 1 : -1 };
});

function lerpKey(a, b, u) {
  const ease = u * u * (3 - 2 * u);
  return {
    pos: a.pos.map((v, i) => v + (b.pos[i] - v) * ease),
    target: a.target.map((v, i) => v + (b.target[i] - v) * ease),
    roll: a.roll + (b.roll - a.roll) * ease,
  };
}

export function stateAt(t) {
  const tt = Math.min(Math.max(t, 0), DURATION);
  const scene = sceneAt(tt);
  const t0 = SCENE_STARTS[scene];
  const t1 = scene + 1 < SCENE_STARTS.length ? SCENE_STARTS[scene + 1] : DURATION;
  const u = t1 > t0 ? (tt - t0) / (t1 - t0) : 0;

  let cam;
  if (scene === 24) {
    cam = CUTS[Math.min(3, Math.floor(u * 4))];
  } else if (scene === 26) {
    // pull-back: ease-out dolly from the fitted shot to an airier one
    const e = 1 - (1 - u) * (1 - u);
    const a = KEYS[26], b = KEYS[27];
    cam = {
      pos: a.pos.map((v, i) => v + (b.pos[i] - v) * e),
      target: a.target.map((v, i) => v + (b.target[i] - v) * e),
      roll: a.roll + (b.roll - a.roll) * e,
    };
  } else {
    cam = lerpKey(KEYS[scene], KEYS[Math.min(scene + 1, KEYS.length - 1)], u);
  }

  const chapter = chapterAt(tt);
  return {
    t: tt,
    chapter: chapter.name,
    scene,
    sceneName: SCENE_NAMES[scene],
    u,
    cam: { pos: [...cam.pos], target: [...cam.target], roll: cam.roll },
    beat: scene,
    beatKind: SCENE_NAMES[scene] || 'idle',
    beatLabel: SCENE_NAMES[scene].toUpperCase(),
    pop: 0,
    reveal: tt >= 94.86,
    settled: scene >= 28,
    flow: u,
  };
}

// ---------- camera audit: nothing cropped, ever ----------
function project(p, cam) {
  const [ex, ey, ez] = cam.pos;
  const [tx, ty, tz] = cam.target;
  let fx = tx - ex, fy = ty - ey, fz = tz - ez;
  const fl = Math.hypot(fx, fy, fz) || 1;
  fx /= fl; fy /= fl; fz /= fl;
  let rx = -fz, ry = 0, rz = fx; // cross(f, up)
  const rl = Math.hypot(rx, ry, rz) || 1;
  rx /= rl; rz /= rl;
  const ux = ry * fz - rz * fy;
  const uy = rz * fx - rx * fz;
  const uz = rx * fy - ry * fx;
  const rr = ((cam.roll || 0) * Math.PI) / 180;
  const c = Math.cos(rr), s = Math.sin(rr);
  const R = [rx * c + ux * s, ry * c + uy * s, rz * c + uz * s];
  const U = [ux * c - rx * s, uy * c - ry * s, uz * c - rz * s];
  const dx = p[0] - ex, dy = p[1] - ey, dz = p[2] - ez;
  const zc = dx * fx + dy * fy + dz * fz;
  if (zc <= 0.05) return null;
  const xc = dx * R[0] + dy * R[1] + dz * R[2];
  const yc = dx * U[0] + dy * U[1] + dz * U[2];
  return [xc / (zc * TAN_X), yc / (zc * TAN_Y)];
}

export function auditCamera(t) {
  const s = stateAt(t);
  const list = t >= 109.7 ? [...activeProbes(t), ...LOGO_PROBES] : activeProbes(t);
  const pts = list.map((p) => project(p, s.cam));
  let inside = 0, missing = 0;
  for (const ndc of pts) {
    if (!ndc) { missing++; continue; }
    if (Math.abs(ndc[0]) <= 0.96 && Math.abs(ndc[1]) <= 0.96) inside++;
  }
  const ok = missing === 0 && inside === pts.length;
  return { t, ok, inside, probes: pts.length, missing, scene: s.sceneName };
}
