// buildWorld(scene) -> {update(state, camera), stats, ui}
// One continuous lobby: four elevators (D vintage, A hero, B light curtain,
// C door operator), the cast and the gag props. Everything is a pure function
// of the delivered clock t, so any seek reproduces the identical frame.
// world.update also writes state.ui (speech bubbles, callouts, stamps) with
// screen-projected anchors for the 2D overlay.
import {T, mat, mesh, box, ball, rod} from './world/kit.js';
import {ELEV, DOOR, HEADER} from './world/layout.js';
import {buildLobby} from './world/lobby.js';
import {buildElevator} from './world/elevator.js';
import {buildDressing} from './world/dressing.js';
import {blinkAt} from './story/blinks.js';
import {CALLOUTS} from './story/callouts.js';
import {person, handWorld, PEOPLE} from './world/people.js';
import * as TX from './world/textures.js';
import {TIMES as B} from './story/beats.js';
import {doorOpen} from './story/doors.js';
import {clamp, smooth, ramp, hash} from './direction/math.js';

const PI = Math.PI;
const win = (t, a, b, fi = .25, fo = .25) => Math.min(ramp(a - fi, a, t), 1 - ramp(b, b + fo, t));   // 0..1 window with fades
const pop = (t, a, d = .35) => { const u = clamp((t - a) / d); return u <= 0 ? 0 : smooth(u) * (1 + .3 * Math.sin(u * PI)); };
const inR = (t, a, b) => t >= a && t < b;
const lerpAng = (a, b, u) => { let d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * u; };

/** Path track: keys [t, x, z, yaw?]. Moving legs are cubic Hermite curves: a person eases out of / into
 *  every stop and keeps a continuous velocity through consecutive moving keys (no corner kinks or instant
 *  reversals), and faces the instantaneous heading unless the arrival key sets yaw. */
const TURN_S = .55;
const isMove = (keys, i) => i >= 0 && i + 1 < keys.length && Math.hypot(keys[i + 1][1] - keys[i][1], keys[i + 1][2] - keys[i][2]) > .01;
// a walked leg (not an off-screen teleport while hidden): only these carry velocity into a neighbouring key
const isWalk = (keys, i) => isMove(keys, i) && Math.hypot(keys[i + 1][1] - keys[i][1], keys[i + 1][2] - keys[i][2]) / (keys[i + 1][0] - keys[i][0]) < 5;
function keyVel(keys, i) {   // velocity (m/s) at key i: Catmull-Rom style through moving keys, 0 at stops
  if (!isWalk(keys, i - 1) || !isWalk(keys, i)) return [0, 0];
  const a = keys[i - 1], k = keys[i], b = keys[i + 1];
  return [((k[1] - a[1]) / (k[0] - a[0]) + (b[1] - k[1]) / (b[0] - k[0])) / 2, ((k[2] - a[2]) / (k[0] - a[0]) + (b[2] - k[2]) / (b[0] - k[0])) / 2];
}
function legPos(keys, i, u) {
  const a = keys[i], b = keys[i + 1], D = b[0] - a[0], va = keyVel(keys, i), vb = keyVel(keys, i + 1);
  const u2 = u * u, u3 = u2 * u, h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  return [h00 * a[1] + h10 * D * va[0] + h01 * b[1] + h11 * D * vb[0], h00 * a[2] + h10 * D * va[1] + h01 * b[2] + h11 * D * vb[1]];
}
function headingAt(keys, i, u) {   // facing along leg i at parameter u (arrival yaw wins when the key sets one)
  if (keys[i + 1][3] != null) return keys[i + 1][3];
  const D = keys[i + 1][0] - keys[i][0], e = Math.min(.02, .2 / D);
  const p0 = legPos(keys, i, Math.max(0, u - e)), p1 = legPos(keys, i, Math.min(1, u + e));
  return Math.atan2(p1[0] - p0[0], p1[1] - p0[1]);
}
export function walkPath(keys, t) {
  if (t <= keys[0][0]) return {x: keys[0][1], z: keys[0][2], yaw: keys[0][3] ?? (isMove(keys, 0) ? headingAt(keys, 0, 0) : 0), moving: false};
  for (let i = 0; i + 1 < keys.length; i++) {
    const a = keys[i], b = keys[i + 1];
    if (t > b[0]) continue;
    const D = b[0] - a[0], u = (t - a[0]) / D;
    if (isMove(keys, i)) {
      const [x, z] = legPos(keys, i, u);
      let yaw = headingAt(keys, i, u);
      // ease out of the previous facing instead of snapping on the first frame of a new leg
      const since = t - a[0];
      if (i > 0 && since < TURN_S) yaw = lerpAng(walkPath(keys, a[0] - 1e-4).yaw, yaw, smooth(since / TURN_S));
      return {x, z, yaw, moving: true};
    }
    const ya = a[3] ?? (i > 0 && isMove(keys, i - 1) ? headingAt(keys, i - 1, 1) : 0), yb = b[3] ?? ya;
    return {x: a[1], z: a[2], yaw: lerpAng(ya, yb, smooth(clamp(u * D / Math.min(.7, D)))), moving: false};
  }
  const k = keys.at(-1), n = keys.length - 2; return {x: k[1], z: k[2], yaw: k[3] ?? (n >= 0 ? walkPath(keys, k[0] - 1e-6).yaw : 0), moving: false};
}

// ───────────────────────── cast paths (world metres; elevator wall at z = 0)
export const HERO = [
  [0, -2.7, 2.7], [3.2, .28, .17, PI], [9.7, .28, .17, PI],
  [10.6, .3, 1.25, PI], [25.9, .3, 1.25, PI], [26.8, 0, -.08, 0], [28.6, 0, -.08, 0],        // steps into the doorway for the "hug"
  [29.7, 1.3, 1.05, -.5], [45.2, 1.3, 1.05, -.5], [45.65, 1.22, .42, PI], [46.4, 1.22, .42, PI],  // presses the call button
  [47.15, .95, 1.45], [47.8, .3, 1.35], [48.96, 0, -.08, PI],   // smooth U-turn loop back into the doorway
  [51.7, 0, -.08, PI], [52.3, 0, -.08, 0], [64, 0, -.08, 0],
  [124.0, 8.8, 2.1, .35], [129.2, 8.8, 2.1, .35],
  [129.36, -9.6, 2.75], [130.4, -8.1, 1.35, PI], [141.0, -8.1, 1.35, PI],
  [142.0, -6.75, 1.85, -2.3], [150.5, -6.75, 1.85, -2.3], [151.3, -8.0, 1.05, 0], [155.1, -8.0, 1.05, 0],
  [155.9, -7.78, -.6], [156.3, -7.47, -.55, PI / 2], [161.6, -7.47, -.55, PI / 2],   // in first, so the camera can follow without his head filling the lens
  [190.3, -2.6, 2.9], [192.1, .2, 2.3, 1.15], [197, .2, 2.3, 1.15],
];
export const HERO_HIDDEN = [[64.2, 124.0], [129.22, 129.34], [161.7, 190.3], [196.95, 999]];
/** Rolling suitcase: towed a fixed 0.62 m behind the traveler ALONG her own path (stateless search back in
 *  time), so the telescopic handle keeps one length — the old independent SUITCASE track let it stretch to 1.7 m. */
const TOW = .62;
export function suitcaseAt(t) {
  const p = walkPath(TRAVELER, t);
  let a = walkPath(TRAVELER, t), tau = t;
  for (let k = 1; k < 4000; k++) {   // 25 ms steps back along the path until TOW metres away
    tau = t - k * .025; const q = tau < TRAVELER[0][0] ? null : walkPath(TRAVELER, tau);
    if (!q) {   // before her first key: extend straight back along the opening heading
      const y = walkPath(TRAVELER, TRAVELER[0][0]).yaw, d = TOW - Math.hypot(a.x - p.x, a.z - p.z);
      return {x: a.x - Math.sin(y) * d, z: a.z - Math.cos(y) * d, yaw: y};
    }
    if (Math.hypot(q.x - p.x, q.z - p.z) >= TOW) {
      const y = Math.atan2(p.x - q.x, p.z - q.z);
      return {x: p.x - Math.sin(y) * TOW, z: p.z - Math.cos(y) * TOW, yaw: y};
    }
    a = q;
  }
  return {x: a.x, z: a.z, yaw: a.yaw};
}
export function heroScript(t) {
  const p = walkPath(HERO, t), s = {dx: p.x, dz: p.z, yaw: p.yaw, walk: p.moving};
  if (HERO_HIDDEN.some(([a, b]) => t >= a && t < b)) return {...s, hidden: true};
  if (inR(t, 3.4, 5.95)) s.pose = 'reach';
  else if (inR(t, 5.95, 9.7)) { s.pose = 'present'; s.nod = -.25; s.mouth = t > 6.2 && t < 7.4; }
  else if (inR(t, 10.6, 19)) { s.nod = -.5; if (inR(t, 15.6, 18.6)) { s.lean = -.12; s.mouth = true; } }
  else if (inR(t, 19, 25.9)) s.pose = 'fold';
  else if (inR(t, 26.8, 28.6)) { s.pose = 'present'; s.mouth = t > 27.4; s.squeeze = ramp(27.4, 27.9, t) * (1 - ramp(28.1, 28.5, t)); }
  else if (inR(t, 29.7, 45.2)) { s.look = -.35; }
  else if (inR(t, 45.65, 46.35)) s.pose = 'reach';
  else if (inR(t, 52.3, 56.6)) { s.nod = -.55; s.mouth = inR(t, 52.6, 53.4); }
  else if (inR(t, 57.1, 61.4)) { s.pose = 'up'; s.laugh = .6; }
  else if (inR(t, 61.5, 64.2)) { s.pose = 'flex'; s.mouth = inR(t, 61.6, 62.9); }
  else if (inR(t, 124, 129.2)) { s.pose = t < B.keysEnd - .1 ? 'pat' : 'present'; s.keys = true; s.mouth = t > B.keysEnd - .3; s.nod = t > B.keysEnd - .1 ? -.2 : .15; }
  else if (inR(t, B.waved, 136.1)) s.pose = 'wave';
  else if (inR(t, 136.1, 141)) { s.pose = 'fold'; s.lean = -.08; }
  else if (inR(t, 151.3, 155.4)) { s.pose = 'hero'; s.cape = 1; }
  else if (inR(t, B.buttonPress - .9, B.buttonPress + .9)) s.pose = 'reach';
  else if (inR(t, 192.1, 197)) { s.pose = 'wave'; s.mouth = Math.sin(t * 5) > 0; }
  return s;
}
export const TRAVELER = [[74.1, 5.35, 2.9], [76.24, 5.0, -.08], [77.9, 4.92, -.55], [78.9, 4.55, -1.55, .3], [94, 4.55, -1.55, .3]];   // slows inside so the towed case crosses the beams on "suitcase? Detected!"
export const SHOPPER = [[79.0, 6.95, 3.5], [82.85, 5.0, -.02, PI], [85.3, 5.0, -.02, PI], [86.6, 5.15, -1.25, PI], [94, 5.15, -1.25, .2]];
export const BALL = {t0: 72.5, t1: 74.4, a: [5.45, 2.2], b: [5.05, -1.2]};

// ───────────────────────── props
function bagGroup(parent, color, size, k) {
  const g = new T.Group(); parent.add(g);
  const m = new T.MeshStandardMaterial({color, roughness: .75, metalness: 0, emissive: 0x30e0ff, emissiveIntensity: 0});
  box(g, m, [0, 0, 0], size);
  box(g, m, [0, size[1] / 2 + .005, 0], [size[0] * 1.01, .012, size[2] * 1.01]);
  const handle = mesh(g, new T.TorusGeometry(size[0] * .26, .008, 5, 14, PI), mat(0x2a2f36, .6, 0), [0, size[1] / 2, 0]);
  const logo = box(g, mat(hash(k, 3) > .5 ? 0xfaf6ea : 0x2a2f36, .6, 0), [0, .02, size[2] / 2 + .002], [size[0] * .45, size[1] * .3, .004]);
  return {g, m};
}
// 12 bags around the shopper (rig-local metres, character faces +z)
const BAGS = [
  [-.36, .62, .05, 0xd84a6a], [-.42, .42, .0, 0x3c8ad8], [-.33, .3, .12, 0xf2c230], [.36, .62, .05, 0x3c9a5a], [.42, .42, 0, 0xe0773a], [.33, .3, .12, 0x7a4a9a],
  [-.24, 1.0, .2, 0xf2f2ee], [.24, 1.0, .2, 0x2b6cb0], [0, 1.72, -.02, 0xd8322a], [0, 1.05, -.36, 0x8a6a3e], [-.18, .78, -.32, 0x3c8a7a], [.18, .78, -.32, 0xe9b65c],
];
function umbrellaProp(parent) {   // furled umbrella along -z (tip at z = -1.15), crook handle at the origin
  const g = new T.Group(); parent.add(g);
  rod(g, mat(0x2a2f36, .4, .5), [0, 0, 0], [0, 0, -1.16], .012);
  const crook = mesh(g, new T.TorusGeometry(.055, .014, 6, 14, PI), mat(0x6e4a2c, .5, 0), [0, -.055, .0]); crook.rotation.y = PI / 2;
  const can = mesh(g, new T.CylinderGeometry(.022, .05, .62, 10), mat(0x2e5d8a, .7, 0), [0, 0, -.62]); can.rotation.x = -PI / 2;
  box(g, mat(0x2e5d8a, .7, 0), [0, .0, -.4], [.035, .012, .03]);
  ball(g, mat(0xc9ccd0, .3, .7), [0, 0, -1.17], [.016, .016, .02]);
  return g;
}
function coneProp(parent) {
  const g = new T.Group(); parent.add(g);
  box(g, mat(0x2a2f36, .7, 0), [0, .02, 0], [.36, .04, .36]);
  mesh(g, new T.CylinderGeometry(.035, .15, .62, 20), mat(0xf26a1b, .55, 0), [0, .35, 0]);
  for (const [y, r] of [[.42, .075], [.26, .11]]) mesh(g, new T.CylinderGeometry(r - .006, r + .012, .07, 20), mat(0xf4f4f0, .4, .1), [0, y, 0]);
  return g;
}

export function buildWorld(scene) {
  const lobby = buildLobby(scene);
  const dressing = buildDressing(scene);
  const E = Object.fromEntries(Object.values(ELEV).map(e => [e.id, buildElevator(scene, e)]));
  const props = new T.Group(); props.name = 'props'; scene.add(props);
  PEOPLE.length = 0;

  // ── cast
  const hero = person(scene, 'hero', 'hero', 0, 0, 0, heroScript, {walks: true});
  const guard = person(scene, 'guard', 'guard', 0, 0, 0, t => ({dx: .47, dy: HEADER.y0 + .035, dz: .075, hidden: !inR(t, 13.0, 19.2),
    arms: inR(t, B.excuse - .25, 18.6) ? [undefined, -1.3] : undefined, mouth: inR(t, B.excuse, 18.4) && Math.sin(t * 16) > -.4, look: Math.sin(t * 1.3) * .3}));
  const ghost = person(scene, 'ghost', 'ghost', 5.0, .5, 0, t => ({pose: 'fold', hidden: !inR(t, B.ghostGuard - .6, 93.9), nod: -.05}));
  const ghostM = new T.MeshBasicMaterial({color: 0xff4436, transparent: true, opacity: .5, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false});
  ghost.standRig.root.traverse(o => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(() => ghostM) : ghostM; });
  const traveler = person(scene, 'traveler', 'traveler', 0, 0, 0, t => { const p = walkPath(TRAVELER, t);
    return {dx: p.x, dz: p.z, yaw: p.yaw, walk: p.moving, hidden: !inR(t, 74.0, 89.5), arms: p.moving ? [.55, undefined] : [.25, undefined], mouth: inR(t, 76.2, 76.8)}; }, {walks: true});
  const shopper = person(scene, 'shopper', 'shopper2', 0, 0, 0, t => { const p = walkPath(SHOPPER, t);
    return {dx: p.x, dz: p.z, yaw: p.yaw, walk: p.moving, hidden: !inR(t, 78.9, 89.5), arms: [-.25, -.25, .55, -.55], squeeze: ramp(82.4, 82.9, t) * (1 - ramp(85.0, 85.6, t)), mouth: inR(t, 82.1, 83.2)}; }, {walks: true});
  const grandpa = person(scene, 'grandpa', 'grandpa', 10.42, .92, PI, t => ({hidden: !inR(t, 93.8, 128.7), arms: [undefined, -1.05 + (t > 114.6 ? ramp(114.6, 115.6, t) * .8 : 0)],
    nod: inR(t, 107.9, 112) ? .15 : 0, mouth: inR(t, 108, 109)}), {spec: {accessory: 'none'}});
  const dummy = person(scene, 'dummy', 'dummy', 0, -.08, 0, t => ({hidden: !inR(t, 180.7, 188.2), pose: 'reach2'}));
  const friend1 = person(scene, 'friend1', 'friend1', 1.6, 1.25, -.9, t => ({hidden: !inR(t, 189.5, 197), nod: .55, look: .1}));
  const friend2 = person(scene, 'friend2', 'friend2', 2.2, 1.0, -1.3, t => ({hidden: !inR(t, 189.5, 197), nod: .5, look: -.1}));
  const janitor = person(scene, 'janitor', 'janitor', -2.15, 3.75, .6, t => ({pose: 'hold', hidden: t > 130}));
  const receptionist = person(scene, 'receptionist', 'receptionist', 14.7, 3.62, 0, t => ({look: Math.sin(t * .4) * .4}));
  const walker = person(scene, 'walker', 'walker', 0, 0, 0, t => {
    const a = inR(t, 0, 28.5) ? (t - 0) / 28.5 : inR(t, 163, 181) ? (t - 163) / 18 : -1;
    return {dx: -6.5 + a * 13, dz: 5.4, yaw: PI / 2, walk: true, hidden: a < 0};
  }, {walks: true});
  const rider = person(scene, 'rider', 'rider', 10.35, -1.6, 0, t => ({hidden: !inR(t, 93.8, 128.7), nod: .1}));

  // tiny guard's hatch + ledge in A's header (right of the display)
  const hatch = new T.Group(); E.A.group.add(hatch); hatch.position.set(.47, HEADER.y0 + .02, .004);
  box(hatch, mat(0x23282d, .6, .2), [0, .13, 0], [.2, .24, .008]);                         // dark opening
  const hatchDoor = new T.Group(); hatch.add(hatchDoor); hatchDoor.position.set(-.1, .13, .006);
  box(hatchDoor, mat(0xb9c0c5, .35, .7), [.1, 0, 0], [.2, .24, .01]); ball(hatchDoor, mat(0xd9b664, .3, .8), [.17, 0, .01], [.012, .012, .01]);
  const ledge = box(hatch, mat(0x8d959b, .4, .6), [0, .015, .06], [.24, .02, .12]);

  // umbrella (grandpa), cone (D), ball (B), suitcase + bags, confetti, signs, logo
  const umbrella = umbrellaProp(props);
  const cone = coneProp(props); cone.position.set(ELEV.D.x, 0, DOOR.leafZ);
  const toy = ball(props, new T.MeshStandardMaterial({map: TX.canvasTex('beachball', 256, 128, (g, w, h) => {
    ['#e8442f', '#f6f2e8', '#2b6cb0', '#f6f2e8', '#f2c230', '#f6f2e8'].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * w / 6, 0, w / 6 + 1, h); });
  }), roughness: .5}), [0, .11, 0], [.11, .11, .11]);
  const suitcase = new T.Group(); props.add(suitcase);
  box(suitcase, mat(0x2b8a8a, .45, .1), [0, .36, 0], [.42, .6, .24]);
  for (const dx of [-.12, .12]) box(suitcase, mat(0x24706f, .45, .1), [dx, .36, .125], [.03, .56, .01]);
  for (const dx of [-.15, .15]) ball(suitcase, mat(0x1d2124, .6, 0), [dx, .04, -.08], [.04, .04, .04]);
  const suitHandle = rod(props, mat(0x9aa2a8, .3, .8), [0, 0, 0], [0, 1, 0], .01);
  const bagHolder = new T.Group(); props.add(bagHolder);
  const bags = BAGS.map(([x, y, z, c], k) => { const b = bagGroup(bagHolder, c, [.2 + hash(k, 1) * .1, .24 + hash(k, 2) * .1, .11], k); b.g.position.set(x, y, z); b.home = [x, y, z]; return b; });
  const dropped = bags[11];

  const confettiN = 220;
  const confetti = new T.InstancedMesh(new T.PlaneGeometry(.05, .03), new T.MeshStandardMaterial({roughness: .6, side: T.DoubleSide}), confettiN);
  const cc = [0xff4a5a, 0xffc93a, 0x3ad0ff, 0x6ae36a, 0xb06aff, 0xffffff], col = new T.Color();
  for (let i = 0; i < confettiN; i++) confetti.setColorAt(i, col.setHex(cc[i % cc.length]));
  confetti.frustumCulled = false; props.add(confetti);
  const dummyObj = new T.Object3D();

  const lunch = new T.Group(); props.add(lunch); lunch.position.set(5.85, 0, 1.35); lunch.rotation.y = -.2;
  for (const s of [-1, 1]) rod(lunch, mat(0x6e4a2c, .6, 0), [s * .25, 0, -.08], [s * .25, 1.05, .0], .02);
  mesh(lunch, new T.BoxGeometry(.72, .24, .02), [mat(0xb8322a), mat(0xb8322a), mat(0xb8322a), mat(0xb8322a), new T.MeshStandardMaterial({map: TX.lunchSign(), roughness: .6}), mat(0xb8322a)], [0, 1.08, .01]);
  const board = new T.Group(); props.add(board); board.position.set(11.6, 0, 1.25); board.rotation.y = -.3;
  for (const s of [-1, 1]) rod(board, mat(0x6e4a2c, .6, 0), [s * .3, 0, .15], [s * .2, 1.75, 0], .022);
  rod(board, mat(0x6e4a2c, .6, 0), [0, 0, -.35], [0, 1.6, -.02], .02);
  mesh(board, new T.BoxGeometry(.6, .8, .03), [mat(0x8a6a3e), mat(0x8a6a3e), mat(0x8a6a3e), mat(0x8a6a3e), new T.MeshStandardMaterial({map: TX.plansBoard(), roughness: .7}), mat(0x8a6a3e)], [0, 1.25, .03]);
  box(board, mat(0x9aa2a8, .3, .8), [0, 1.66, .05], [.2, .05, .03]);
  const checks = [0, 1, 2, 3].map(i => box(board, new T.MeshBasicMaterial({color: 0x3c9a5a}), [-.23, 1.25 + .8 * (.5 - (130 + i * 92) / 512), .05], [.05, .05, .006]));
  const logoMat = new T.MeshBasicMaterial({map: TX.channelLogo(), transparent: true, opacity: 0, toneMapped: false});
  const logo = mesh(E.A.group, new T.PlaneGeometry(1.25, 1.25), logoMat, [0, 1.42, -.36 - DOOR.carDepth + .095]);
  const logoGlow = mesh(E.A.group, new T.PlaneGeometry(1.7, 1.7), new T.MeshBasicMaterial({color: 0xfff1c8, transparent: true, opacity: 0, toneMapped: false}), [0, 1.42, -.36 - DOOR.carDepth + .065]);

  // ── helpers
  const v3 = new T.Vector3();
  const local = (e, x0, x1, y0, y1, z0, z1) => ({x0: x0 - e.x, x1: x1 - e.x, y0, y1, z0, z1});
  const bodyBox = (e, entry, h = 1.62, w = .22) => entry.standRig.root.visible || entry.walkRig?.root.visible
    ? local(e, entry.cx - w, entry.cx + w, 0, h, entry.cz - .16, entry.cz + .16) : null;

  const ui = {bubbles: [], callouts: [], stamps: [], fx: {}};
  return {
    lobby, elevators: E, people: PEOPLE, ui,
    stats: {elevators: 4, people: PEOPLE.length, props: props.children.length, bags: bags.length, beams: Object.values(E).reduce((s, x) => s + x.beams.length, 0), continuousWorld: true, worldSets: 1},
    update(state, camera) {
      const t = state.t;
      lobby.update(t); dressing.update(t);
      const px = !camera ? 0 : 2 * Math.tan(camera.fov * PI / 360) / (globalThis.document?.querySelector('#film')?.height || 1280), cam = camera?.position;
      for (const p of PEOPLE) p.update(t, camera);
      // guard: pops out of the hatch; megaphone held forward to the mouth
      const gp = pop(t, B.guardPop, .4) * (1 - ramp(B.well + .05, B.well + .4, t));
      guard.standRig.root.scale.setScalar(Math.max(.001, gp));
      hatchDoor.rotation.y = -ramp(B.guardPop - .3, B.guardPop, t) * (1 - ramp(B.well + .3, B.well + .6, t)) * 1.9;
      ledge.scale.z = Math.max(.01, ramp(B.guardPop - .25, B.guardPop, t) * (1 - ramp(B.well + .35, B.well + .6, t)));
      const mg = guard.standRig.extras.megaphone; if (mg) mg.rotation.x = inR(t, B.excuse - .25, 18.6) ? 1.3 : 0;
      // test dummy pops into A's doorway and shrinks away again (never blinks out on screen)
      dummy.standRig.root.scale.setScalar(Math.max(.001, pop(t, 180.7, .35) * (1 - ramp(187.75, 188.15, t))));
      ghostM.opacity = .55 * win(t, B.ghostGuard, 93.4, .6, .4) * (.85 + .15 * Math.sin(t * 9));

      // umbrella in grandpa's raised hand (shaft between C's 0.70 m and 1.35 m beams)
      umbrella.visible = grandpa.standRig.root.visible;
      if (umbrella.visible) { const h = handWorld(grandpa, 1, .08); umbrella.position.copy(h); umbrella.rotation.set(-.03 - (t > 114.6 ? ramp(114.6, 115.6, t) * .9 : 0), 0, 0);   // lowers tip-DOWN (tip-up speared the operator's face)
        if (inR(t, B.closeC + 1.3, B.reopenC + .3)) umbrella.rotation.y = Math.sin(t * 30) * .006; }
      // cone in D's doorway (mechanical safety edge demo)
      const cs = pop(t, B.edges - 1.4, .35) * (1 - ramp(150.3, 150.75, t));   // leaves during the fast transfer, not on the held close-up
      cone.visible = cs > .01; cone.scale.set(cs * (1 - .12 * ramp(B.edges + .1, B.edges + .25, t) * (1 - ramp(B.edges + .7, B.edges + 1.0, t))), cs, cs);
      // toy ball rolls low through B's doorway
      const bu = clamp((t - BALL.t0) / (BALL.t1 - BALL.t0)); toy.visible = inR(t, BALL.t0, 89.5);
      toy.position.set(BALL.a[0] + (BALL.b[0] - BALL.a[0]) * bu, .11, BALL.a[1] + (BALL.b[1] - BALL.a[1]) * bu); toy.rotation.x = -bu * 3.4 / .11;
      // suitcase trails the traveler on a telescopic handle
      const sp = suitcaseAt(t); suitcase.visible = suitHandle.visible = traveler.walkRig.root.visible || traveler.standRig.root.visible;
      if (suitcase.visible) {
        suitcase.position.set(sp.x, 0, sp.z); suitcase.rotation.y = sp.yaw;
        const top = new T.Vector3(sp.x, .66, sp.z), hand = handWorld(traveler, 0, .02), d = hand.clone().sub(top);
        // once she parks it, the handle settles upright (blended, no snap)
        if (traveler.standRig.root.visible) hand.lerp(top.clone().add(new T.Vector3(0, .35, 0)), smooth(clamp((t - 78.95) / .45)));
        const dv = hand.clone().sub(top); suitHandle.position.copy(top).addScaledVector(dv, .5); suitHandle.scale.set(.01, dv.length(), .01);
        suitHandle.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dv.normalize());
      }
      // bags ride with the shopper; the twelfth is dropped on B's sill; airport-scanner glow
      const shop = shopper.walkRig.root.visible ? shopper.walkRig : shopper.standRig;
      bagHolder.visible = shopper.walkRig.root.visible || shopper.standRig.root.visible;
      if (bagHolder.visible) {
        bagHolder.position.copy(shop.root.position); bagHolder.rotation.y = shop.root.rotation.y;
        bags.forEach((b, k) => {
          const swing = shop === shopper.walkRig ? Math.sin(t * 7.2 + k) * .03 : 0;
          b.g.position.set(b.home[0], b.home[1] + swing, b.home[2]); b.g.rotation.z = swing * 2;
          b.m.emissiveIntensity = inR(t, 82.3, 86) ? (t > 82.3 + k * .14 ? .9 * (1 - ramp(85.2, 86, t)) : 0) : 0;
        });
        if (t > 85.4) {   // dropped bag sits on the sill, in the doorway
          const u = ramp(85.4, 85.75, t) * (1 - ramp(86.75, 87.15, t)), wx = ELEV.B.x + .16, wz = DOOR.leafZ;
          const inv = bagHolder.worldToLocal(new T.Vector3(wx, .16, wz));
          dropped.g.position.lerpVectors(new T.Vector3(...dropped.home), inv, u); dropped.g.rotation.set(0, 0, u * .15);
        }
      }
      // confetti burst over A
      confetti.visible = inR(t, B.congrats - .05, B.congrats + 5);
      if (confetti.visible) for (let i = 0; i < confettiN; i++) {
        const age = t - B.congrats - hash(i, 7) * .5, fall = Math.max(0, age);
        const x = (hash(i, 1) - .5) * 2.8 + Math.sin(fall * 2 + i) * .12, z = .1 + hash(i, 2) * 2.0, y = 3.6 + hash(i, 3) * .6 - fall * (.55 + hash(i, 4) * .35);
        dummyObj.position.set(x, Math.max(.01, y), z); dummyObj.rotation.set(fall * 6 + i, fall * 4 + i * .3, y < .02 ? PI / 2 : fall * 5);
        dummyObj.scale.setScalar(age < 0 ? .001 : 1); dummyObj.updateMatrix(); confetti.setMatrixAt(i, dummyObj.matrix);
      }
      confetti.instanceMatrix.needsUpdate = true;
      lunch.visible = t > B.lunch - .5 && t < 94.2; lunch.scale.setScalar(Math.max(.001, pop(t, B.lunch - .6, .55)));   // 0.35 s was ~7 frames at 1.17x and read as a jump
      board.visible = inR(t, B.layer - .4, 128.7); board.scale.setScalar(Math.max(.001, pop(t, B.layer - .4, .4)));
      checks.forEach((c, i) => { c.visible = t > B.layer + .4 + i * .45; });
      logoMat.opacity = ramp(B.stay - .4, B.stay + .5, t); logo.visible = logoMat.opacity > .01;
      logoGlow.material.opacity = .35 * ramp(B.stay, B.syn, t) * (.8 + .2 * Math.sin(t * 3)); logoGlow.visible = logo.visible;

      // ── elevator contexts
      const obsA = [], obsB = [], obsC = [];
      if (inR(t, 3.3, 6.0)) { const h = handWorld(hero, 1, .06); obsA.push(local(ELEV.A, h.x - .06, h.x + .06, h.y - .07, h.y + .07, h.z - .35, h.z + .06)); }
      for (const [e, list, who] of [[ELEV.A, obsA, [hero]], [ELEV.B, obsB, [traveler, shopper]], [ELEV.A, obsA, [dummy]]]) for (const p of who) { const b = bodyBox(e, p); if (b) list.push(b); }
      if (shopper.cx != null && bagHolder.visible) { bagHolder.updateMatrixWorld(true); for (const b of bags) { b.g.getWorldPosition(v3); obsB.push(local(ELEV.B, v3.x - .14, v3.x + .14, v3.y - .17, v3.y + .17, v3.z - .08, v3.z + .08)); } }
      if (suitcase.visible) obsB.push(local(ELEV.B, suitcase.position.x - .22, suitcase.position.x + .22, 0, .68, suitcase.position.z - .14, suitcase.position.z + .14));
      if (toy.visible) obsB.push(local(ELEV.B, toy.position.x - .11, toy.position.x + .11, 0, .22, toy.position.z - .11, toy.position.z + .11));

      const eyesA = inR(t, B.eyes - .1, 12.95) ? {show: pop(t, B.eyes - .1, .35) * (1 - ramp(12.6, 12.95, t)), mode: inR(t, B.walls - .1, 12.4) ? 'squint' : 'normal', lx: Math.sin((t - B.eyes) * 2.4), ly: -.2}
        : inR(t, B.hug - .3, 28.5) ? {show: pop(t, B.hug - .3) * (1 - ramp(28.2, 28.5, t)), mode: 'heart'}
        : inR(t, B.wait - .2, 56.4) ? {show: pop(t, B.wait - .2) * (1 - ramp(56.0, 56.4, t)), mode: 'wide', ly: -.9}
        : inR(t, B.friends - .1, 196.7) ? {show: pop(t, B.friends - .1) * (1 - ramp(196.3, 196.7, t)), mode: 'heart', lx: .3}
        : inR(t, 181.6, 185.6) ? {show: pop(t, 181.6) * (1 - ramp(185.2, 185.6, t)), mode: 'wide', ly: -.9} : {show: 0};
      const blinkInto = (id, ey) => (ey && ey.show ? {...ey, blink: blinkAt(id, t)} : ey);
      const rA = E.A.update(t, { cam, px,
        beams: Math.max(win(t, B.infrared, 63.6, .4, .3), win(t, 167.4, 171.4, .4, .3), win(t, 181.2, 187.8, .3, .3)),
        sweep: inR(t, B.infrared - .4, B.infrared + 1.6) ? (t - B.infrared + .4) / 1.6 : null,
        edgeGlow: Math.max(win(t, B.clever, 26.6, .3, .4), win(t, B.doorSensor, 35.4, .2, .3) * (.6 + .4 * Math.sin(t * 8))),
        obstacles: obsA, cover: Math.max(win(t, B.controllerA - .2, 175.6, .5, .4), win(t, B.walls, 12.6, .3, .3) * .8),
        eyes: blinkInto('A', eyesA), controller: inR(t, B.interrupt, B.stopReopen) ? 'SENSE' : inR(t, B.stopReopen, B.reopen) ? 'STOP' : inR(t, B.reopen, B.reopen + .9) ? 'REOPEN' : inR(t, 171.6, 175.6) ? (Math.floor(t * 1.2) % 2 ? 'SENSE' : 'OK') : 'OK',
        display: inR(t, B.wait - .2, 56.2) ? '!' : 'L', displayColor: inR(t, B.wait - .2, 56.2) ? '#ff5a4a' : '#ffb347',
      });
      const rB = E.B.update(t, { cam, px,
        beams: Math.max(win(t, B.multiple, 93.6, .5, .3) * (1 - .55 * win(t, B.ghostGuard, 93.6, .5, .3)), win(t, 176.0, 180.6, .3, .3)), sheet: Math.max(win(t, B.curtain, 93.6, .5, .3), win(t, 176.0, 180.6, .3, .3)),
        sweep: inR(t, B.multiple - .5, B.multiple + 2.0) ? (t - B.multiple + .5) / 2.5 : null,
        edgeGlow: win(t, B.curtain, 72.8, .3, .3), obstacles: obsB,
        eyes: blinkInto('B', inR(t, B.bagsDet - .7, 85.6) ? {show: pop(t, B.bagsDet - .7) * (1 - ramp(85.2, 85.6, t)), mode: 'wide', ly: -.8, lx: Math.sin(t * 3) * .5} : {show: 0}),
        display: inR(t, 75, 86) ? '!' : 'L', displayColor: inR(t, 75, 86) ? '#ffd24a' : '#ffb347',
      });
      const rC = E.C.update(t, { cam, px,
        beams: win(t, 94.4, 103.0, .4, .4), obstacles: obsC,
        cover: Math.max(win(t, B.monitors - .2, 118.8, .7, .5)), ctrlPulse: inR(t, B.controller, B.reopenC) ? .5 + .5 * Math.sin(t * 12) : 0,
        controller: inR(t, B.closeC, B.resistance) ? 'SENSE' : inR(t, B.resistance, B.controller) ? 'STOP' : inR(t, B.controller, B.reopenC + .8) ? 'REOPEN' : 'OK',
      });
      const needle = t < B.closeD + 1.6 ? PI / 2 : t < 139.4 ? PI / 2 - ramp(B.closeD + 1.6, 139.0, t) * PI / 2 : PI / 2 * ramp(139.4, B.older - 1.25, t);
      const rD = E.D.update(t, { cam, px,
        squeeze: ramp(B.edges + .05, B.edges + .25, t) * (1 - ramp(B.edges + .7, B.edges + 1.0, t)),
        eyes: blinkInto('D', inR(t, B.careLess - .2, 140.1) ? {show: pop(t, B.careLess - .2) * (1 - ramp(139.7, 140.1, t)), mode: 'bored', lx: -.4, ly: -.3} : {show: 0}),
        needle, panelPress: inR(t, B.buttonPress - .1, B.buttonPress + 1.3),
      });

      // ── overlay data (2D bubbles + callouts with projected anchors)
      const proj = (x, y, z) => { v3.set(x, y, z); const inFront = v3.clone().applyMatrix4(camera.matrixWorldInverse).z < 0; v3.project(camera); return {x: (v3.x + 1) * 360, y: (1 - v3.y) * 640, inFront}; };
      ui.bubbles.length = 0; ui.callouts.length = 0; ui.stamps.length = 0;
      const bubble = (text, a, b, at, opts = {}) => { const k = win(t, a, b, .15, .2); if (k > .01) ui.bubbles.push({text, k, at: proj(...at), ...opts}); };
      bubble('EXCUSE ME! ONE PASSENGER IS STILL OUTSIDE!', B.excuse, 18.55, [.47, HEADER.y0 + .32, .1], {shout: true});
      bubble('WAIT! SOMETHING\'S THERE!', B.wait, 55.6, [0, 2.92, .1], {shout: true});
      bubble('NOT TODAY, HUMAN!', B.careLess, 139.6, [ELEV.D.x, 3.0, .15], {shout: true});
      bubble('TAKE THAT, ROBOTS!', B.takeThat - .1, 63.5, [0, 1.75, 0]);
      bubble('...my keys?', B.keysEnd - .6, 128.5, [8.8, 1.8, 2.1]);
      bubble('Hey guys!', 192.3, 194.4, [.2, 1.8, 2.3]);
      const callout = (text, a, b, at, side = 1) => { const k = win(t, a, b, .2, .25); if (k > .01) ui.callouts.push({text, k, at: proj(...at), side}); };
      for (const [text, a, b, at, side] of CALLOUTS) callout(text, a, b, at, side);
      ui.fx = {freeze: win(t, B.freeze, B.boom - .02, .06, .05), boom: t >= B.boom && t < B.boom + .9 ? (t - B.boom) / .9 : -1,
        bagCount: inR(t, 82.3, 86.2) ? Math.min(12, Math.floor((t - 82.3) / .14) + 1) : 0, scan: inR(t, 82.3, 84.3) ? (t - 82.3) / 2 : -1,
        detected: [[B.personDet, 'DETECTED!'], [B.suitcaseDet, 'DETECTED!'], [B.bagsDet, 'PLEASE... DETECTED!']].map(([a, s]) => ({s, k: win(t, a - .05, a + 1.0, .08, .25), u: (t - a)})).filter(d => d.k > .01),
        never: inR(t, B.never - .1, 156.4) ? [[B.hand2, 'HAND'], [B.foot, 'FOOT'], [B.superhero, 'SUPERHERO REFLEXES']].map(([a, s]) => ({s, k: ramp(a - .1, a + .15, t)})).reduce((l, o) => [...l, o], [{s: 'NEVER', k: ramp(B.never - .1, B.never + .2, t), head: true}]).map(o => ({...o, out: ramp(155.9, 156.4, t)})) : null,
        certified: win(t, B.certified - .1, 162.9, .1, .3), plans: inR(t, B.plans, B.keys) ? 1 : 0};
      state.ui = ui;
      state.doors = {A: rA, B: rB, C: rC, D: rD};
    },
  };
}
