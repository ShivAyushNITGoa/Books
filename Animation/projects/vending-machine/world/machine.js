// The snack machine, inside and out. Everything animated is a pure function of narration time t.
//  • cabinet shell (x-rays to a ghost + cyan outline from "open this vending machine" until "together")
//  • 5 trays × 4 lanes of real helical spirals; snacks sit between the turns and advance when a coil turns
//  • per-lane vend motor + gearbox (hero motor B3 has a see-through housing, rotor and gears)
//  • pay column: coin validator (rail, sensor coils, accept gate, reject path), bill validator + stacker,
//    contactless reader, LCD, keypad; controller PCB with a little office-manager face; wiring harness
//  • drop path: infrared emitter/receiver bars, sloped delivery chute, pickup bin + flap
//  • refrigeration (compressor, condenser, evaporator + fan, refrigerant loop, cold-air flow)
import {T, mat, mesh, box, ball, rod, batch, ring} from './kit.js';
import * as TX from './textures.js';
import {M, GLASS, TRAY, ROWS, LANES, SPIRAL, MOTOR_Z, PAY, GAP_Z, CHUTE, BEAM, BIN, HERO, STUCK, COL} from './layout.js';
import {TIMES as B, SPIN} from '../story/beats.js';
import {clamp, smooth, ramp} from '../direction/math.js';

const PI = Math.PI, TAU = PI * 2;
export const win = (t, a, b, fi = .2, fo = .2) => Math.min(ramp(a - fi, a, t), 1 - ramp(b, b + fo, t));
export const pop = (t, a, d = .3) => { const u = clamp((t - a) / d); return u <= 0 ? 0 : smooth(u) * (1 + .25 * Math.sin(u * PI)); };
const ROWKEYS = ['A', 'B', 'C', 'D', 'E'];
// lane contents + coil pitch per row (bigger snacks need wider coil spacing)
export const STOCK = {
  A: {pitch: .105, kinds: ['chips2', 'chips', 'chips2', 'candy']},
  B: {pitch: .105, kinds: ['candy', 'chips2', 'chips', 'candy']},
  C: {pitch: .066, kinds: ['choco', 'choco', 'choco', 'choco']},     // tight pitch: only thin bars fit
  D: {pitch: .088, kinds: ['cookie', 'cookie', 'choco', 'cookie']},
  E: {pitch: .125, kinds: ['water', 'soda', 'water', 'soda']},
};
const DIMS = {   // w, h, d  (bottles: radius, height)
  chips: [.122, .175, .044], chips2: [.122, .175, .044], candy: [.1, .14, .036],
  choco: [.13, .085, .024], cookie: [.118, .118, .05], water: [.031, .2], soda: [.031, .2],
};
export const productHeight = kind => DIMS[kind][1];
// Coil start angle per row/product so the wire threads the gaps between products (clear of every pack;
// residual grazes on soft bags are pressed in as dents — see dentToCoil). Found by sweeping the angle
// against each product's shape (tools: coil clearance test in tests/production.test.mjs).
const COIL_PHASE_DEG = {chips: 140, chips2: 140, candy: 330, water: 100, soda: 100, C: {choco: 295}, D: {choco: 20, cookie: 20}};
export const coilPhase = (row, kind) => (COIL_PHASE_DEG[row]?.[kind] ?? COIL_PHASE_DEG[kind] ?? 0) * Math.PI / 180;
/** World-space wire centreline samples of a lane's coil at revolution `rev`. */
export function coilWire(row, lane, rev, n = 1200) {
  const P = STOCK[row].pitch, Lz = SPIRAL.z1 - SPIRAL.z0, turns = Lz / P, zc = (SPIRAL.z0 + SPIRAL.z1) / 2, rot = coilPhase(row, STOCK[row].kinds[lane]) - TAU * rev, out = [];
  for (let i = 0; i <= n; i++) { const a = i / n * turns * TAU + rot; out.push([LANES[lane] + SPIRAL.r * Math.cos(a), ROWS[row] + SPIRAL.lift + SPIRAL.r * Math.sin(a), zc - Lz / 2 + i / n * Lz]); }
  return out;
}
export const TEAM_EYES = {
  validators: [[.325, 1.0, -.07], [.43, 1.075, -.05]],
  motors: LANES.map(x => [x, ROWS.B + SPIRAL.lift + .068, -.79]),
  spirals: [[LANES[HERO.lane], ROWS.B + SPIRAL.lift + SPIRAL.r + .006, -.16]],
};

// ── shared timing helpers (also used by tools/sfx-cues.mjs through world exports) ────────────────────
/** DC vend motor run: 0 → 1 revolution of the output (coil) between t0 and t1, with a short spin-up and
 *  spin-down ramp and a constant cruise speed in between (a geared DC motor runs at a steady speed). */
export function motorRun(t, t0, t1, ramp = .3) {
  const T = t1 - t0, u = t - t0, w = 1 / (T - ramp);
  if (u <= 0) return 0; if (u >= T) return 1;
  if (u < ramp) return w * u * u / (2 * ramp);
  if (u < T - ramp) return w * (ramp / 2 + u - ramp);
  return 1 - w * (T - u) ** 2 / (2 * ramp);
}
// The explained vend keeps turning a little after the bag drops, then the cam switch on the output
// gear clicks into its notch and the controller cuts the power: one full revolution per vend.
export const MAIN_END = B.drop + .6;
export const STUCK_TURN = [B.product - 1.3, B.product - .2];        // first try: bag left hanging
export const RETRY_TURN = [B.again - .55, B.again + .2];            // retry: drops it
/** Revolutions of a lane's coil at time t. */
export function laneRev(row, lane, t) {
  if (row === HERO.row && lane === HERO.lane) return smooth((t - SPIN.hook[0]) / (SPIN.hook[1] - SPIN.hook[0])) + motorRun(t, SPIN.main[0], MAIN_END);
  if (row === STUCK.row && lane === STUCK.lane)   // a turn that stalls with the bag hanging, then the retry finishes it
    return .7 * motorRun(t, ...STUCK_TURN, .2) + .3 * motorRun(t, ...RETRY_TURN, .15);   // together: one full turn
  return 0;
}
// Products sit between the coil turns. QUEUE is the resting phase of the front product: tuned so the
// hero bag's centre of mass crosses the tray lip exactly on "loses its support".
const QUEUE = -.0157;
export const slotZ = (row, k, rev) => TRAY.z1 - STOCK[row].pitch * (k + .5) + QUEUE + STOCK[row].pitch * rev;
const g = 9.81;
const HOOK_FREEZE = [4.86, 6.05];                 // the dramatic freeze holds the falling bag mid-air
const hookClock = t => t < HOOK_FREEZE[0] ? t : t < HOOK_FREEZE[1] ? HOOK_FREEZE[0] : t - (HOOK_FREEZE[1] - HOOK_FREEZE[0]);
export const hookLand = HOOK_FREEZE[1] + .5;
const HV = {   // hero vends: k = queue slot, drop = when the coil end lets go, slow = slow-motion factor
  hook: {k: 0, drop: B.drops, slow: 1, slide: .35},
  main: {k: 1, drop: B.drop, slow: .42, slide: 1.2},
};
// Tipping: a product stays level while its front overhangs the lip; once its centre of mass passes the
// lip it pivots on the lip edge (top toward the glass) — at most TIP so it never touches the glass.
const TIP = .26, TIP_RUN = .03;
const chuteY = z => CHUTE.yTop + (CHUTE.yBot - CHUTE.yTop) * (z - CHUTE.zTop) / (CHUTE.zBot - CHUTE.zTop);
const ALPHA = Math.atan2(CHUTE.yTop - CHUTE.yBot, CHUTE.zBot - CHUTE.zTop);   // ramp angle, falling toward the flap
const PAD = .003, FLAP_IN = -.014;                 // rubber pad on the ramp; inner face of the pickup flap
/** Pose of a product riding its coil at queue slot k (level, or pivoting on the lip once past it). */
function shelfPose(row, lane, kind, k, rev, tipCap = TIP, run = TIP_RUN) {
  const [, h, d] = DIMS[kind], zc = slotZ(row, k, rev), over = zc - TRAY.z1;
  if (over <= 0) return {x: LANES[lane], y: ROWS[row] + h / 2, z: zc, rx: 0, phase: 'shelf'};
  const a = tipCap * smooth(clamp(over / run));
  return {x: LANES[lane], y: ROWS[row] + h / 2 * Math.cos(a) - over * Math.sin(a), z: TRAY.z1 + h / 2 * Math.sin(a) + over * Math.cos(a), rx: a, phase: 'tip', over};
}
/** Fall + landing + topple + slide of a vended product. u = seconds since the drop (product clock). */
function dropPath(u, start, h, d, slideDur) {
  const pivZ = GAP_Z - d / 2, pivY = chuteY(pivZ) + PAD;          // the bag lands on its bottom end, back edge first
  const H = start.y - (pivY + h / 2), tf = Math.sqrt(2 * Math.max(H, .001) / g);
  if (u < tf) {   // free fall down the front gap (rights itself as it falls; flutters a little)
    const k = u / tf;
    return {x: start.x, y: start.y - .5 * g * u * u, z: start.z + (GAP_Z - start.z) * smooth(k), rx: start.rx * (1 - smooth(k)) + .09 * Math.sin(k * PI * 3) * (1 - k), phase: 'fall', k};
  }
  const s = clamp((u - tf) / slideDur), q = clamp(s / .4);
  const th = -(PI / 2 - ALPHA) * q * q;                             // topples back onto the ramp, face up
  let y = pivY + h / 2 * Math.cos(th) - d / 2 * Math.sin(th), z = pivZ + h / 2 * Math.sin(th) + d / 2 * Math.cos(th);
  const Ls = Math.max(0, (FLAP_IN - d * Math.sin(ALPHA) - pivZ) / Math.cos(ALPHA));   // slide until it meets the flap
  const r = clamp((s - .4) / .6), e = r < .85 ? smooth(r / .85) : 1 - .05 * Math.sin((r - .85) / .15 * PI);
  y -= Ls * e * Math.sin(ALPHA); z += Ls * e * Math.cos(ALPHA);
  return {x: start.x, y, z, rx: th, phase: s < 1 ? 'slide' : 'rest', k: s};
}
function heroDropStart(which) { const v = HV[which]; return shelfPose('B', HERO.lane, 'chips', v.k, laneRev('B', HERO.lane, v.drop)); }
export function heroBag(which, t) {
  const v = HV[which], [, h, d] = DIMS.chips;
  const ct = which === 'hook' ? hookClock(t) : t;
  if (ct < v.drop) return shelfPose('B', HERO.lane, 'chips', v.k, laneRev('B', HERO.lane, ct));
  return dropPath((ct - v.drop) * v.slow, heroDropStart(which), h, d, v.slide);
}
/** Seconds (narration) when the explained bag crosses the beam plane / lands on the chute / rests. */
export function heroEvents() {
  const ev = {};
  for (let t = B.drop; t < B.drop + 6; t += .005) {
    const p = heroBag('main', t);
    if (!ev.beam && p.y < BEAM.y) ev.beam = t;
    if (!ev.chute && p.phase === 'slide') ev.chute = t;
    if (!ev.rest && p.phase === 'rest') { ev.rest = t; break; }
  }
  return ev;
}
// sensor-chapter replay: the same fall re-run through the beams in slow motion that ramps to a crawl
// while the pack is IN the beam plane: it reaches the beams on "interrupts" and is still blocking them
// through "…that beam," (the receivers stay dark the whole time), then it drops on to the chute.
export const REPLAY = {t0: B.falling - .45};
const REPLAY_U = (() => {
  const [, h, d] = DIMS.chips, st = heroDropStart('main'), u = q => dropPath(q, st, h, d, HV.main.slide);
  let uA = 0, uB = 0, uEnd = 0;
  for (let q = 0; q < 3; q += .0005) { const p = u(q); if (!uA && p.y - h / 2 * .92 < BEAM.y) uA = q; if (!uB && p.y + h / 2 * .92 < BEAM.y) uB = q; if (p.phase === 'rest') { uEnd = q; break; } }
  const tA = B.interrupts, tB = B.interrupts + 1.04, slow = (uB - uA) / (tB - tA);   // "interrupts that beam,"
  const K = [[B.falling - .1, 0, .2], [tA, uA, slow], [tB, uB, slow], [tB + 1.4, uEnd, .3]];  // [t, u, du/dt] — monotone Hermite
  return {uA, uB, uEnd, K};
})();
function replayClock(t) {
  const K = REPLAY_U.K; if (t <= K[0][0]) return 0; if (t >= K.at(-1)[0]) return K.at(-1)[1];
  let i = 0; while (t > K[i + 1][0]) i++;
  const [t0, u0, m0] = K[i], [t1, u1, m1] = K[i + 1], L = t1 - t0, x = (t - t0) / L, x2 = x * x, x3 = x2 * x;
  return (2 * x3 - 3 * x2 + 1) * u0 + (x3 - 2 * x2 + x) * L * m0 + (-2 * x3 + 3 * x2) * u1 + (x3 - x2) * L * m1;
}
export function replayBag(t) {
  const u = replayClock(t), [, h, d] = DIMS.chips;
  if (t < REPLAY.t0) return null;                           // after landing it rests where the live vend rested
  return dropPath(u, heroDropStart('main'), h, d, HV.main.slide);
}
// stuck bag B4: the first turn leaves it just past the lip, snagged on the coil end and clinging;
// the retry turn pushes it off — it falls through the beams, lands, topples and slides to the flap
const STUCK_DROP = B.again + .28;
export function stuckBag(t) {
  const [, h, d] = DIMS.candy;
  if (t < STUCK_DROP) {
    const p = shelfPose('B', STUCK.lane, 'candy', 0, laneRev('B', STUCK.lane, t), .3, .008);
    if (p.phase === 'tip') { p.rx += Math.sin(t * 13) * .05 * win(t, B.product, B.again - .5, .2, .2); p.phase = 'cling'; }
    return p;
  }
  const start = shelfPose('B', STUCK.lane, 'candy', 0, laneRev('B', STUCK.lane, STUCK_DROP), .3, .008);
  return dropPath(t - STUCK_DROP, start, h, d, .9);
}

// ── build helpers ─────────────────────────────────────────────────────────────────────────────────
function ghostMat(color, rough = .45, metal = .35) {   // fresh (animated opacity) — never cached
  return new T.MeshStandardMaterial({color, roughness: rough, metalness: metal, transparent: true, opacity: 1});
}
function puffyBag(w, h, d) {
  const geo = new T.BoxGeometry(1, 1, 1, 18, 22, 3), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const crimp = Math.abs(y) > .42 ? .12 : 1 - .55 * (2 * Math.abs(x)) ** 3;
    const puff = Math.sqrt(Math.max(0, 1 - (2 * y) ** 6)) * crimp;
    p.setXYZ(i, x * w * (1 - .05 * Math.abs(y)), y * h, z * d * Math.max(.12, puff));
  }
  geo.computeVertexNormals(); return geo;
}
// Bottle silhouette (radius, y) with a rounded petaloid base — the coil wire runs under the base rim.
export const BOTTLE_PROFILE = [[0, -.1], [.014, -.1], [.024, -.097], [.029, -.09], [.031, -.08], [.031, .03], [.026, .05], [.018, .068], [.0125, .078], [.0125, .081]];
export function bottleRadius(y) { const P = BOTTLE_PROFILE; if (y < P[0][1] || y > P.at(-1)[1]) return 0; for (let i = 1; i < P.length; i++) if (y <= P[i][1]) { const f = (y - P[i - 1][1]) / ((P[i][1] - P[i - 1][1]) || 1); return P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f; } return 0; }
/** Press a soft pack in where its coil loop grazes it: vertices closer than the wire radius (+1.5 mm)
 *  to the wire centreline are pushed out to that distance. The pack keeps the same phase relative to the
 *  coil while it rides (both advance one pitch per turn), so a static dent stays exactly on the wire. */
function dentToCoil(geo, row, lane, h) {
  const c = [LANES[lane], ROWS[row] + h / 2, slotZ(row, 0, 0)], R0 = SPIRAL.tube + .0015;
  const W = coilWire(row, lane, 0, 6000).map(q => [q[0] - c[0], q[1] - c[1], q[2] - c[2]]).filter(q => Math.abs(q[2]) < .07);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const v = [p.getX(i), p.getY(i), p.getZ(i)]; let best = null, bd = R0;
    for (const q of W) { const d = Math.hypot(v[0] - q[0], v[1] - q[1], v[2] - q[2]); if (d < bd) { bd = d; best = q; } }
    if (best) { const k = R0 / Math.max(bd, 1e-5); p.setXYZ(i, best[0] + (v[0] - best[0]) * k, best[1] + (v[1] - best[1]) * k, best[2] + (v[2] - best[2]) * k); }
  }
  geo.computeVertexNormals(); return geo;
}
function helix(r, pitch, length, tube) {
  const turns = length / pitch, pts = [];
  const N = Math.ceil(turns * 28);
  for (let i = 0; i <= N; i++) { const a = i / N * turns * TAU; pts.push(new T.Vector3(r * Math.cos(a), r * Math.sin(a), -length / 2 + i / N * length)); }
  // straight tail back to the coupling on the motor shaft
  const end = pts[0]; pts.unshift(new T.Vector3(end.x * .2, end.y * .2, end.z - .012));
  return new T.TubeGeometry(new T.CatmullRomCurve3(pts), N + 6, tube, 6, false);
}
// Spur gear with proper proportions: module m, N teeth → pitch radius m·N/2, tip +m, root −1.25m.
// Tooth i is centred on angle i·2π/N, so two gears mesh when one points a tooth and the other a gap
// along the line of centres (see meshPhase). Cached per (N, m, depth).
const gearCache = {};
function gearGeo(N, m, depth, bore = .0018) {
  const key = [N, m, depth, bore].join('|'); if (gearCache[key]) return gearCache[key];
  const rp = m * N / 2, ra = rp + m, rf = rp - 1.25 * m, s = new T.Shape(), step = TAU / N;
  for (let i = 0; i < N; i++) {
    const c = i * step, pts = [[rf, c - step * .5], [rf, c - step * .27], [ra, c - step * .14], [ra, c + step * .14], [rf, c + step * .27]];
    pts.forEach(([r, a], j) => { const x = Math.cos(a) * r, y = Math.sin(a) * r; i || j ? s.lineTo(x, y) : s.moveTo(x, y); });
  }
  s.closePath();
  const hole = new T.Path(); hole.absarc(0, 0, bore, 0, TAU, true); s.holes.push(hole);
  const geo = new T.ExtrudeGeometry(s, {depth, bevelEnabled: false, curveSegments: 6}); geo.translate(0, 0, -depth / 2);
  return gearCache[key] = geo;
}
const pitchR = (N, m) => m * N / 2;
/** Initial rotations so gear A (tooth on the line of centres) meshes with gear B (gap on that line). */
function meshPhase(pa, pb, Nb) { const ang = Math.atan2(pb[1] - pa[1], pb[0] - pa[0]); return [ang, ang + PI + PI / Nb]; }
// Annular sector extruded along z (magnet arcs, commutator segments, armature pole shoes).
function arcSlab(rIn, rOut, a0, a1, depth) {
  const s = new T.Shape(); s.absarc(0, 0, rOut, a0, a1, false); s.absarc(0, 0, rIn, a1, a0, true); s.closePath();
  const geo = new T.ExtrudeGeometry(s, {depth, bevelEnabled: false, curveSegments: 8}); geo.translate(0, 0, -depth / 2); return geo;
}
// Thin strip from a to b (world metres, parent at the origin): coin tracks, belts, ribbon cables.
function strip(parent, m, a, b, w, th, up = [0, 1, 0]) {
  const A = new T.Vector3(...a), Bv = new T.Vector3(...b), o = mesh(parent, new T.BoxGeometry(w, th, A.distanceTo(Bv)), m);
  o.position.copy(A).add(Bv).multiplyScalar(.5); o.up.set(...up); o.lookAt(Bv); return o;
}
// Cam disc with one notch (the vend motor's "home" switch rides on it).
function camGeo(r, notchR, notchHalf, depth) {
  const s = new T.Shape(), n = 48;
  for (let i = 0; i <= n; i++) { const a = PI / 2 + i / n * TAU, d = Math.abs(Math.atan2(Math.sin(a - PI / 2), Math.cos(a - PI / 2))), rr = d < notchHalf ? notchR : r; i ? s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  const hole = new T.Path(); hole.absarc(0, 0, .0022, 0, TAU, true); s.holes.push(hole);
  const geo = new T.ExtrudeGeometry(s, {depth, bevelEnabled: false}); geo.translate(0, 0, -depth / 2); return geo;
}
const zAxis = geo => geo.rotateX(PI / 2);     // CylinderGeometry along y → along z
function glowMat(color, opacity = 1) { return new T.MeshBasicMaterial({color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1, toneMapped: false}); }
function googly(parent, pos, size = .014, dir = [0, 0, 1]) {   // pop-on cartoon eyes for the "little team"
  const g = new T.Group(); parent.add(g); g.position.fromArray(pos);
  g.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(...dir).normalize());
  const pupils = [];
  for (const s of [-1, 1]) { ball(g, mat(0xffffff, .3, 0), [s * size * 1.15, 0, 0], [size, size * 1.15, size * .6]); pupils.push(ball(g, mat(0x111111, .3, 0), [s * size * 1.15, 0, size * .5], [size * .5, size * .55, size * .3])); }
  g.userData.pupils = pupils; g.scale.setScalar(.001); return g;
}
function polyline(parent, m, pts, r) { const segs = []; for (let i = 0; i + 1 < pts.length; i++) segs.push(rod(parent, m, pts[i], pts[i + 1], r)); return segs; }
function along(pts, u) {   // point at fraction u of a polyline's length
  const L = []; let tot = 0; for (let i = 0; i + 1 < pts.length; i++) { const l = Math.hypot(...pts[i + 1].map((v, j) => v - pts[i][j])); L.push(l); tot += l; }
  let d = clamp(u) * tot; for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const f = L[i] ? d / L[i] : 0; return pts[i].map((v, j) => v + (pts[i + 1][j] - v) * clamp(f)); } d -= L[i]; }
  return pts.at(-1);
}

// signal paths (world metres) — exported for the overlay / sfx tools
const BOARD = [.385, 1.6, -.33];
export const PATHS = {
  coin: [[.3, .9, -.24], [.33, .9, -.36], [.33, 1.45, -.36], [.36, 1.52, -.345]],
  bill: [[.43, .998, -.2], [.505, .998, -.2], [.505, 1.46, -.36], [.42, 1.52, -.345]],
  card: [[.38, 1.47, -.056], [.38, 1.47, -.2], [.4, 1.5, -.345]],
  beam: [[.205, .585, -.07], [.29, .585, -.12], [.29, .6, -.4], [.29, 1.45, -.4], [.33, 1.52, -.345]],
  motor: (row, lane) => [[.31, 1.7, -.345], [.31, 1.81, -.4], [.21, 1.81, -.81], [LANES[lane] + .05, 1.81, -.815], [LANES[lane] + .05, ROWS[row] + SPIRAL.lift + .073, -.815], [LANES[lane] + .007, ROWS[row] + SPIRAL.lift + .073, -.809]],   // ends on the motor's terminal tab
};
export const ANCHORS = {   // callout / HUD anchors
  board: BOARD, coinCoils: [.3, .955, -.16], coinSlot: [PAY.coin[0], PAY.coin[1], .005], billSlot: [PAY.bill[0], PAY.bill[1], .005],
  billScan: [.43, 1.03, -.12], card: [PAY.card[0], PAY.card[1], .01], keypad: [PAY.keypad[0], PAY.keypad[1], .01], display: [PAY.display[0], PAY.display[1], .01],
  ret: [PAY.ret[0], PAY.ret[1], .01], cashbox: [.37, .3, -.28],
  motorB3: [LANES[HERO.lane], ROWS.B + SPIRAL.lift + .042, MOTOR_Z], gearB3: [LANES[HERO.lane], ROWS.B + SPIRAL.lift + .023, -.748],
  spiralB3: [LANES[HERO.lane] + .066, ROWS.B + SPIRAL.lift + .03, -.3], spiralC: [LANES[1] + .066, ROWS.C + SPIRAL.lift + .03, -.25],
  emitter: [BEAM.x0 + .005, BEAM.y, BEAM.z], receiver: [BEAM.x1 + .02, BEAM.y, BEAM.z], chute: [-.2, .29, -.3], bin: [-.1, .24, -.06],
  compressor: [-.3, .23, -.68], condenser: [-.15, .38, -.87], evaporator: [.02, .36, -.66], fan: [.02, .47, -.66],
  heroShelf: [LANES[HERO.lane], ROWS.B + .09, -.14], stuck: [LANES[STUCK.lane], ROWS.B + .07, -.11], psu: [.38, .5, -.62],
};

export function buildMachine(scene) {
  const root = new T.Group(); root.name = 'machine'; scene.add(root);
  const stat = new T.Group(); root.add(stat);          // static interior (batched)
  // ── shell parts (ghostable + exploded view) ──
  const shellBody = 0x1d2f5c, shellM = ghostMat(shellBody, .38, .55), innerM = ghostMat(0xc9ced6, .55, .3), frameM = ghostMat(0x14203f, .35, .6);
  const ghostMats = [shellM, innerM, frameM];
  const parts = {};
  const part = (name, offset) => { const g = new T.Group(); root.add(g); g.userData.offset = offset; parts[name] = g; return g; };
  const left = part('left', [-.45, 0, 0]), right = part('right', [.45, 0, 0]), top = part('top', [0, .38, 0]), back = part('back', [0, 0, -.42]), door = part('door', [0, 0, .5]);
  box(left, shellM, [M.x0 + .015, M.h / 2, (M.z0 + M.z1) / 2], [.03, M.h, -M.z0]);
  box(right, shellM, [M.x1 - .015, M.h / 2, (M.z0 + M.z1) / 2], [.03, M.h, -M.z0]);
  box(top, shellM, [0, M.h - .015, (M.z0 + M.z1) / 2], [M.x1 - M.x0, .03, -M.z0]);
  box(back, shellM, [0, M.h / 2, M.z0 + .012], [M.x1 - M.x0, M.h, .024]);
  box(left, innerM, [M.x0 + .033, 1.17, -.44], [.006, 1.24, .8]);
  box(right, innerM, [COL.x0 - .02, 1.17, -.44], [.006, 1.24, .8]);   // partition between the glass cabinet and the pay column
  box(back, innerM, [-.15, 1.17, M.z0 + .03], [.7, 1.24, .006]);
  // door frame around the glass + pay column face + header + kick plate
  box(door, frameM, [(M.x0 + GLASS.x0) / 2 - .0, M.h / 2, -.02], [GLASS.x0 - M.x0, M.h, .04]);
  box(door, frameM, [(GLASS.x1 + COL.x0) / 2, M.h / 2, -.02], [COL.x0 - GLASS.x1 + .002, M.h, .04]);
  box(door, frameM, [(GLASS.x0 + GLASS.x1) / 2, (GLASS.y1 + M.h) / 2, -.02], [GLASS.x1 - GLASS.x0, M.h - GLASS.y1, .04]);
  box(door, frameM, [(GLASS.x0 + GLASS.x1) / 2, (BIN.y1 + GLASS.y0) / 2, -.02], [GLASS.x1 - GLASS.x0, GLASS.y0 - BIN.y1, .04]);
  box(door, frameM, [(GLASS.x0 + GLASS.x1) / 2, (M.base + BIN.y0) / 2, -.02], [GLASS.x1 - GLASS.x0, BIN.y0 - M.base, .04]);
  const colFace = box(door, shellM, [(COL.x0 + M.x1) / 2, M.h / 2, -.012], [M.x1 - COL.x0, M.h, .024]);
  const headerM = new T.MeshStandardMaterial({map: TX.header(), roughness: .4, metalness: .1, transparent: true});
  ghostMats.push(headerM);
  mesh(door, new T.PlaneGeometry(M.x1 - M.x0 - .04, .1), headerM, [0, M.h - .07, .002]);
  const logoSticker = mesh(door, new T.CircleGeometry(.042, 40), new T.MeshStandardMaterial({map: TX.channelLogo(), roughness: .4, transparent: true, alphaTest: .5}), [M.x0 + .1, M.h - .07, .004]);
  ghostMats.push(logoSticker.material);
  box(root, mat(0x111a2e, .5, .4), [0, M.base / 2, (M.z0 + M.z1) / 2 + .02], [M.x1 - M.x0 - .04, M.base, -M.z0 - .04]);   // plinth (stays)
  // glass
  const glassM = new T.MeshStandardMaterial({color: 0xcfe8ff, roughness: .04, metalness: 0, transparent: true, opacity: .14, depthWrite: false, envMapIntensity: 1.6});
  const glass = mesh(door, new T.PlaneGeometry(GLASS.x1 - GLASS.x0, GLASS.y1 - GLASS.y0), glassM, [(GLASS.x0 + GLASS.x1) / 2, (GLASS.y0 + GLASS.y1) / 2, GLASS.z]);
  glass.renderOrder = 2;
  // x-ray outline (cyan)
  const edgeM = new T.LineBasicMaterial({color: 0x66e6ff, transparent: true, opacity: 0, depthWrite: false, toneMapped: false});
  const outline = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(M.x1 - M.x0, M.h, -M.z0)), edgeM);
  outline.position.set(0, M.h / 2, M.z0 / 2); root.add(outline);
  const outline2 = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(GLASS.x1 - GLASS.x0, GLASS.y1 - GLASS.y0, .001)), edgeM);
  outline2.position.set((GLASS.x0 + GLASS.x1) / 2, (GLASS.y0 + GLASS.y1) / 2, .001); door.add(outline2);
  // interior light: LED strip behind the header + a warm cabinet light
  mesh(root, new T.BoxGeometry(GLASS.x1 - GLASS.x0 - .04, .01, .02), glowMat(0xfff4dc), [(GLASS.x0 + GLASS.x1) / 2, GLASS.y1 - .01, -.05]);
  const cabLight = new T.PointLight(0xfff1dc, 1.1, 2.2, 1.6); cabLight.position.set(-.15, 1.7, -.15); root.add(cabLight);

  // ── trays, coils, snacks, motors ──
  const trayM = mat(0xb9c0c8, .35, .7), lipM = mat(0x2a3446, .5, .3), coilM = mat(0xd9dee6, .22, .95), motorM = mat(0x3a4250, .45, .5);
  const coils = {}, products = [], motors = {}, priceCodes = [];
  const prodMats = {};
  const prodMat = kind => prodMats[kind] ||= new T.MeshStandardMaterial({map: TX.wrapper(kind), roughness: kind.startsWith('chips') || kind === 'candy' ? .38 : .5, metalness: kind.startsWith('chips') ? .25 : .05});
  const bagGeo = {}; const geoFor = (kind, row, lane) => bagGeo[kind + row] ||= (() => {
    const d = DIMS[kind];
    if (kind === 'choco' || kind === 'cookie') return new T.BoxGeometry(...d);
    return dentToCoil(puffyBag(...d), row, lane, d[1]);   // soft packs take the coil's dent
  })();
  let bottleGeo = null, frostGeo = null;
  function bottle(parent, kind) {
    const gr = new T.Group(); parent.add(gr);
    const clear = new T.MeshStandardMaterial({color: kind === 'soda' ? 0x5a1a12 : 0xd6f1ff, roughness: .08, metalness: 0, transparent: true, opacity: kind === 'soda' ? .92 : .55});
    const prof = BOTTLE_PROFILE.map(([r, y]) => new T.Vector2(r, y));
    mesh(gr, bottleGeo ||= new T.LatheGeometry(prof, 22), clear);
    mesh(gr, new T.CylinderGeometry(.0135, .0135, .018, 14), mat(kind === 'soda' ? 0xc4202c : 0x2a7fd0, .4, .1), [0, .089, 0]);
    const label = mesh(gr, new T.CylinderGeometry(.0318, .0318, .06, 24, 1, true), new T.MeshStandardMaterial({map: TX.wrapper(kind), roughness: .5}), [0, -.03, 0]);
    const frost = mesh(gr, frostGeo ||= new T.LatheGeometry(BOTTLE_PROFILE.slice(2, 7).map(([r, y]) => new T.Vector2(r + .0012, y)), 22), new T.MeshStandardMaterial({color: 0xeaf6ff, roughness: .9, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide}));
    gr.userData.frost = frost.material; return gr;
  }
  // ── vend motor: geared DC motor + cam "home" switch. Two-stage spur train, module 2.5 mm:
  //    motor pinion 8T → idler 18T | idler pinion 8T → output 20T  (5.625 : 1). All gear angles are
  //    derived from the coil angle, so every tooth stays in mesh. Hero B3 is the cut-away showpiece.
  const GM = .0025, NP = 8, NI = 18, NO = 20, RATIO_I = NO / NP, RATIO_M = RATIO_I * NI / NP;
  const GP = {O: [0, 0], M: [0, .042]};
  { const dOI = pitchR(NP, GM) + pitchR(NO, GM), dMI = pitchR(NP, GM) + pitchR(NI, GM), dOM = GP.M[1];
    const yI = (dOI * dOI - dMI * dMI + dOM * dOM) / (2 * dOM); GP.I = [Math.sqrt(dOI * dOI - yI * yI), yI]; }
  const [phM, phIb] = meshPhase(GP.M, GP.I, NI), [phIs, phO] = meshPhase(GP.I, GP.O, NO);
  const Z1 = .014, Z2 = .022;                                   // gear planes (motor stage, output stage)
  const brassM = mat(0xd8b25a, .35, .8), nylonM = mat(0xeee6d2, .5, .05), pinM = mat(0xe0e4ea, .3, .85), shaftM = mat(0xd0d4da, .3, .9);
  const copperM = mat(0xb87333, .35, .8), steelDark = mat(0x6f7782, .4, .7);
  function buildMotor(row, lane, y) {
    const hero = row === HERO.row && lane === HERO.lane, at = [LANES[lane], y + SPIRAL.lift, MOTOR_Z];
    const mg = new T.Group(); root.add(mg); mg.position.fromArray(at);          // moving parts
    const ms = new T.Group(); stat.add(ms); ms.position.fromArray(at);          // static parts (batched)
    const housingM = hero ? new T.MeshStandardMaterial({color: 0x3a4250, roughness: .45, metalness: .5, transparent: true}) : motorM;
    // motor can (axis z, centred on the pinion shaft), rear end bell, terminal tabs on top
    mesh(ms, zAxis(new T.CylinderGeometry(.022, .022, .05, 24)), housingM, [0, GP.M[1], -.012]);
    mesh(ms, zAxis(new T.CylinderGeometry(.0205, .0205, .005, 24)), hero ? housingM : mat(0x2a2f38, .5, .4), [0, GP.M[1], -.0395]);
    mesh(ms, zAxis(new T.CylinderGeometry(.0045, .0045, .004, 12)), steelDark, [0, GP.M[1], -.043]);   // rear bearing boss
    for (const s of [-1, 1]) box(ms, brassM, [s * .007, GP.M[1] + .026, -.034], [.003, .009, .003]);
    // gearbox case (bounds the whole train) + 4 screws + output boss
    const cx = .012, cy = .013;
    box(ms, housingM, [cx, cy, .02], [.09, .094, .024]);
    for (const [sx, sy] of [[-.04, -.04], [.04, -.04], [-.04, .04], [.04, .04]]) mesh(ms, zAxis(new T.CylinderGeometry(.0028, .0028, .002, 10)), steelDark, [cx + sx, cy + sy, .033]);
    mesh(ms, zAxis(new T.CylinderGeometry(.0065, .0065, .004, 16)), steelDark, [0, 0, .034]);
    // gears (rotate in update): output gear + cam on the output shaft, compound idler, motor pinion
    const outG = new T.Group(); mg.add(outG);
    mesh(outG, gearGeo(NO, GM, .005, .002), nylonM, [0, 0, Z2]);
    mesh(outG, camGeo(.016, .011, .3, .003), mat(0x2b2f36, .45, .3), [0, 0, .038]);
    rod(mg, shaftM, [0, 0, .008], [0, 0, .048], .0022);                         // output shaft → coupling
    const idlerG = new T.Group(); mg.add(idlerG); idlerG.position.set(...GP.I, 0);
    const idBig = mesh(idlerG, gearGeo(NI, GM, .004), brassM, [0, 0, Z1]), idPin = mesh(idlerG, gearGeo(NP, GM, .005), pinM, [0, 0, Z2]);
    idBig.rotation.z = phIb; idPin.rotation.z = phIs;
    rod(ms, shaftM, [...GP.I, .008], [...GP.I, .031], .0016);                    // idler arbor
    const pinion = mesh(mg, gearGeo(NP, GM, .005), pinM, [...GP.M, Z1]);
    rod(ms, shaftM, [...GP.M, -.044], [...GP.M, .029], .0016);                   // motor shaft
    // cam switch: microswitch body + lever; the lever drops into the notch at "home"
    box(ms, mat(0x1d2430, .5, .3), [.027, .019, .038], [.014, .009, .006]);
    box(ms, mat(0xd0d4da, .3, .8), [.021, .0145, .038], [.003, .002, .004]);     // plunger
    const lever = new T.Group(); mg.add(lever); lever.position.set(.02, .0205, .038);
    box(lever, mat(0xd0d4da, .3, .85), [-.009, 0, 0], [.018, .0016, .004]);
    const LEVER0 = Math.atan2(.0158 - .0205, .0028 - .02) - PI;                 // lever tip resting on the cam rim
    // status LED on the case face
    const glow = mesh(mg, new T.SphereGeometry(.004, 10, 8), glowMat(0x333333), [.05, .05, .033]);
    let rotor = null;
    if (hero) {   // cut-away: 3-pole armature with windings, 3-segment commutator, carbon brushes, ferrite magnets
      rotor = new T.Group(); mg.add(rotor); rotor.position.set(...GP.M, -.012);
      mesh(rotor, zAxis(new T.CylinderGeometry(.004, .004, .026, 12)), steelDark, [0, 0, .004]);
      for (let i = 0; i < 3; i++) {
        const a = i * TAU / 3, arm = new T.Group(); rotor.add(arm); arm.rotation.z = a;
        box(arm, steelDark, [.0078, 0, .004], [.008, .0042, .024]);
        box(arm, copperM, [.0076, 0, .004], [.0058, .0085, .02]);                     // winding
        mesh(arm, arcSlab(.0118, .0148, -.62, .62, .026), mat(0x9aa2ac, .35, .8), [0, 0, .004]);   // pole shoe
        mesh(rotor, arcSlab(.0021, .0047, a + .14, a + TAU / 3 - .14, .008), copperM, [0, 0, -.016]); // commutator segment
      }
      mesh(rotor, zAxis(new T.CylinderGeometry(.0021, .0021, .009, 10)), mat(0x3a2a1a, .6, 0), [0, 0, -.016]);   // insulating core
      mesh(ms, arcSlab(.0168, .0205, -1.05, 1.05, .03), mat(0xc0392b, .5, .3), [...GP.M, -.008]);        // N magnet
      mesh(ms, arcSlab(.0168, .0205, PI - 1.05, PI + 1.05, .03), mat(0x2d6cdf, .5, .3), [...GP.M, -.008]);  // S magnet
      for (const s of [-1, 1]) {   // brushes press on the commutator, springs behind, leads to the tabs
        box(ms, mat(0x2a2a2a, .8, .1), [s * .0068, GP.M[1], -.028], [.004, .0035, .005]);
        box(ms, brassM, [s * .0118, GP.M[1], -.028], [.006, .0062, .0065]);
        for (let c = 0; c < 4; c++) mesh(ms, new T.TorusGeometry(.0017, .0004, 4, 10), shaftM, [s * (.0094 + c * .0014), GP.M[1], -.028]).rotation.y = PI / 2;
        rod(ms, copperM, [s * .0145, GP.M[1], -.028], [s * .007, GP.M[1] + .02, -.034], .0007);
      }
    }
    return {group: mg, gearBig: outG, gearSmall: pinion, idler: idlerG, lever, LEVER0, rotor, glow: glow.material, housingM: hero ? housingM : null, row, lane};
  }
  for (const row of ROWKEYS) {
    const y = ROWS[row], st = STOCK[row];
    box(stat, trayM, [(TRAY.x0 + TRAY.x1) / 2, y - TRAY.t / 2, (TRAY.z0 + TRAY.z1) / 2], [TRAY.x1 - TRAY.x0, TRAY.t, TRAY.z1 - TRAY.z0]);
    box(stat, lipM, [(TRAY.x0 + TRAY.x1) / 2, y - .022, TRAY.z1 + .006], [TRAY.x1 - TRAY.x0, .034, .012]);
    for (let i = 0; i <= 4; i++) { const x = TRAY.x0 + i * (TRAY.x1 - TRAY.x0) / 4; box(stat, trayM, [x, y + .045, (TRAY.z0 + TRAY.z1) / 2 - .01], [.004, .09, TRAY.z1 - TRAY.z0 - .02]); }
    for (const dy of [.035, .175]) box(stat, mat(0x6d7684, .5, .5), [(TRAY.x0 + TRAY.x1) / 2, y + dy, MOTOR_Z - .03], [TRAY.x1 - TRAY.x0, .018, .01]);   // open motor rails (the motors stay visible from behind)
    st.kinds.forEach((kind, lane) => {
      const code = row + (lane + 1), price = {chips: '$1.50', chips2: '$1.50', candy: '$1.25', choco: '$1.75', cookie: '$2.00', water: '$1.00', soda: '$1.50'}[kind];
      const tag = mesh(root, new T.PlaneGeometry(.06, .0225), new T.MeshStandardMaterial({map: TX.priceTag(code, price), roughness: .6}), [LANES[lane], y - .022, TRAY.z1 + .0125]);
      priceCodes.push(tag);
      // coil
      const cg = new T.Group(); root.add(cg); cg.position.set(LANES[lane], y + SPIRAL.lift, (SPIRAL.z0 + SPIRAL.z1) / 2);
      const coilMesh = mesh(cg, helix(SPIRAL.r, st.pitch, SPIRAL.z1 - SPIRAL.z0, SPIRAL.tube), coilM);
      coils[row + lane] = {group: cg, mesh: coilMesh, row, lane, phase: coilPhase(row, kind)};
      // coupling hub where the coil's straight tail meets the gearbox output shaft (turns with the coil)
      const hub = mesh(cg, zAxis(new T.CylinderGeometry(.011, .011, .006, 18)), mat(0x59616d, .4, .7), [0, 0, -(SPIRAL.z1 - SPIRAL.z0) / 2 - .013]);
      box(cg, mat(0x59616d, .4, .7), [0, 0, -(SPIRAL.z1 - SPIRAL.z0) / 2 - .009], [.018, .003, .004]);
      motors[row + lane] = buildMotor(row, lane, y);
      // snacks between the turns
      const n = Math.floor((SPIRAL.z1 - SPIRAL.z0 - .01) / st.pitch);
      for (let k = 0; k < n; k++) {
        let o;
        if (kind === 'water' || kind === 'soda') o = bottle(root, kind);
        else o = mesh(root, geoFor(kind, row, lane), prodMat(kind));
        o.userData = {...o.userData, row, lane, k, kind};
        products.push(o);
      }
    });
  }
  // cartoon faces on the hero bag (B3 k=1) and the clinging bag (B4 k=0)
  function face(o, d) {
    const f = new T.Group(); o.add(f); f.position.set(0, .012, d / 2 + .002);
    const eyes = [], pupils = [];
    for (const s of [-1, 1]) { eyes.push(ball(f, mat(0xffffff, .3, 0), [s * .021, .012, 0], [.014, .017, .006])); pupils.push(ball(f, mat(0x111111, .3, 0), [s * .021, .01, .005], [.0065, .0075, .003])); }
    const brows = [-1, 1].map(s => { const b = box(f, mat(0x222222, .5, 0), [s * .021, .036, .004], [.016, .0035, .002]); return b; });
    const mouth = mesh(f, new T.TorusGeometry(.009, .0022, 6, 16, PI), mat(0x3a1010, .5, 0), [0, -.016, .003]);
    return {f, eyes, pupils, brows, mouth};
  }
  const heroP = products.find(o => o.userData.row === HERO.row && o.userData.lane === HERO.lane && o.userData.k === 1);
  const hookP = products.find(o => o.userData.row === HERO.row && o.userData.lane === HERO.lane && o.userData.k === 0);
  const stuckP = products.find(o => o.userData.row === STUCK.row && o.userData.lane === STUCK.lane && o.userData.k === 0);
  const heroFace = face(heroP, DIMS.chips[2] * .9), stuckFace = face(stuckP, DIMS.candy[2] * .9);
  // the parachute that fails to open
  const chute = new T.Group(); heroP.add(chute); chute.position.set(0, DIMS.chips[1] / 2, 0);
  const canopy = mesh(chute, new T.SphereGeometry(.06, 16, 8, 0, TAU, 0, PI / 2), new T.MeshStandardMaterial({color: 0xff4a3a, roughness: .7, side: T.DoubleSide}), [0, .09, 0]);
  for (const [x, z] of [[-.05, 0], [.05, 0], [0, -.03], [0, .03]]) rod(chute, mat(0xf2f2ee, .6, 0), [x * .4, 0, z * .4], [x, .09, z], .0012);
  chute.scale.setScalar(.001);

  // ── pay column internals ──
  const colM = mat(0x2a3140, .5, .4), steel = mat(0xaab2bc, .3, .75), brass = mat(0xc9a24a, .3, .85);
  const coverM = new T.MeshStandardMaterial({color: 0xbfe6ff, roughness: .1, transparent: true, opacity: .16, depthWrite: false});
  // COIN VALIDATOR. The coin stands on edge in the plane x = CX between a back plate and a clear cover:
  // slot → entry ramp → inclined track → two pairs of inductive coils (metal/alloy) → optical diameter
  // sensor → accept gate. The gate is a solenoid flap: closed (default) it deflects coins onto the reject
  // chute to the return cup; energised it swings up so a genuine coin drops into the cash tube.
  const CX = .309, CR = .012;
  const coinG = new T.Group(); root.add(coinG);
  box(stat, mat(0x1d232c, .5, .3), [.3, .955, -.15], [.006, .2, .26]);                              // back plate
  box(coinG, coverM, [.3215, .955, -.15], [.003, .2, .26]);                                        // clear cover
  const offTrack = (p, q) => {   // track surface under the coin path p→q (offset by coin radius along the upward normal)
    const dy = q[1] - p[1], dz = q[2] - p[2], L = Math.hypot(dy, dz);
    const [ny, nz] = dz < 0 ? [-dz / L, dy / L] : [dz / L, -dy / L], o = CR + .0015;
    const off = v => [v[0], v[1] - o * ny, v[2] - o * nz];
    return [off(p), off(q)];
  };
  const COIN_PATH = [[CX, 1.064, .004], [CX, 1.05, -.03], [CX, 1.03, -.05], [CX, .905, -.245]];
  for (let i = 0; i + 1 < COIN_PATH.length; i++) { const [a1, b1] = offTrack(COIN_PATH[i], COIN_PATH[i + 1]); strip(stat, steel, a1, b1, .007, .003); }
  const coilY = z => 1.03 + (.905 - 1.03) * (z + .05) / (-.195);
  const coils2 = [-.13, -.18].map(z => {   // a pair of windings either side of the coin, ferrite pot cores behind
    const cm = new T.MeshStandardMaterial({color: 0xb87333, roughness: .35, metalness: .7, emissive: 0x000000});
    let first = null;
    for (const s2 of [-1, 1]) {
      const w = mesh(coinG, new T.TorusGeometry(.0085, .0028, 8, 24), cm, [CX + s2 * .0062, coilY(z) + .002, z]); w.rotation.y = PI / 2; first ||= w;
      mesh(stat, new T.CylinderGeometry(.0052, .0052, .004, 14), mat(0x2b2b30, .7, .2), [CX + s2 * .0095, coilY(z) + .002, z]).rotation.z = PI / 2;
    }
    return first;
  });
  for (const s2 of [-1, 1]) box(stat, mat(0x15181d, .5, .2), [CX + s2 * .0065, coilY(-.215) + .004, -.215], [.003, .008, .006]);   // optical sensor pair
  mesh(coinG, new T.SphereGeometry(.0015, 8, 6), glowMat(0xff3a3a), [CX - .0048, coilY(-.215) + .004, -.215]);
  // accept gate: flap over the cash-tube mouth, pivot at its back edge; solenoid + plunger behind
  const TUBE = {x: CX, z: -.265, top: .88, bot: .372, r: .016};
  const gate = new T.Group(); coinG.add(gate); gate.position.set(CX, .887, TUBE.z - .02);
  box(gate, mat(0xe0b040, .4, .5), [0, 0, .019], [.013, .002, .038]);
  box(gate, mat(0xe0b040, .4, .5), [0, -.004, -.002], [.004, .01, .003]);      // lever arm the plunger pulls
  mesh(stat, new T.CylinderGeometry(.0018, .0018, .016, 8), steelDark, [CX, .887, TUBE.z - .02]).rotation.z = PI / 2;   // hinge pin
  const solM = new T.MeshStandardMaterial({color: 0xb87333, roughness: .35, metalness: .7, emissive: 0x000000});
  mesh(coinG, zAxis(new T.CylinderGeometry(.0085, .0085, .02, 16)), solM, [CX, .877, TUBE.z - .046]);
  for (const s2 of [-1, 1]) box(stat, steelDark, [CX + s2 * .0105, .877, TUBE.z - .046], [.002, .022, .024]);   // solenoid frame
  const plunger = mesh(coinG, zAxis(new T.CylinderGeometry(.0028, .0028, .022, 10)), shaftM, [CX, .877, TUBE.z - .027]);
  rod(stat, mat(0x2b4a6a, .6, .1), [CX + .01, .877, TUBE.z - .046], [.33, .9, -.36], .0012);   // solenoid lead to the coin harness
  // cash tube (clear) + funnel → cashbox; reject chute → return cup
  mesh(coinG, new T.CylinderGeometry(TUBE.r, TUBE.r, TUBE.top - TUBE.bot, 18, 1, true), new T.MeshStandardMaterial({color: 0xbfe6ff, roughness: .1, transparent: true, opacity: .22, depthWrite: false, side: T.DoubleSide}), [TUBE.x, (TUBE.top + TUBE.bot) / 2, TUBE.z]);
  mesh(stat, new T.TorusGeometry(TUBE.r + .002, .0022, 6, 20), steel, [TUBE.x, TUBE.top, TUBE.z]).rotation.x = PI / 2;
  mesh(stat, new T.TorusGeometry(TUBE.r + .002, .0022, 6, 20), steel, [TUBE.x, TUBE.bot + .01, TUBE.z]).rotation.x = PI / 2;
  const REJ = [[CX, .9, TUBE.z + .003], [CX, .887, -.232], [.36, .842, -.1], [.38, .814, -.02], [.38, .797, .012]];
  for (let i = 1; i + 1 < REJ.length; i++) { const [a1, b1] = offTrack(REJ[i], REJ[i + 1]); strip(stat, steel, a1, b1, .008, .003); }
  for (let i = 1; i + 1 < REJ.length; i++) { const lip = (v, s2) => [v[0] + s2 * .0055, v[1] - .006, v[2]]; strip(stat, steel, lip(REJ[i], 1), lip(REJ[i + 1], 1), .0015, .012); }
  // return cup: a real little tray behind the facade recess
  box(stat, mat(0x15181d, .6, .2), [PAY.ret[0], .7705, .016], [.07, .003, .03]);
  box(stat, mat(0xc9ced4, .35, .7), [PAY.ret[0], .782, .0315], [.074, .026, .003]);
  for (const s2 of [-1, 1]) box(stat, mat(0xc9ced4, .35, .7), [PAY.ret[0] + s2 * .0355, .79, .016], [.003, .04, .03]);
  // cashbox: coin slot under the tube, handle, lock
  box(root, mat(0x5a6470, .45, .6), [.37, .26, -.28], [.2, .2, .3]);
  mesh(root, new T.PlaneGeometry(.12, .045), new T.MeshBasicMaterial({map: TX.sign('CASHBOX', {w: 256, h: 96, bg: '#2a3140', ink: '#ffd25a', size: 44})}), [.37, .3, -.129]);
  box(stat, mat(0x15181d, .6, .2), [TUBE.x, .3615, TUBE.z], [.03, .003, .012]);
  for (const x of [.33, .41]) rod(stat, steel, [x, .34, -.13], [x, .34, -.115], .003);
  rod(stat, steel, [.33, .34, -.115], [.41, .34, -.115], .003);
  mesh(stat, zAxis(new T.CylinderGeometry(.008, .008, .006, 16)), brass, [.43, .2, -.128]);
  box(stat, mat(0x111111), [.43, .2, -.1245], [.0015, .009, .001]);
  const mkCoin = fake => { const c = mesh(root, new T.CylinderGeometry(CR, CR, .0025, 24), fake ? mat(0x8a8f96, .55, .5) : brass); c.rotation.z = PI / 2; if (fake) mesh(c, new T.CylinderGeometry(.005, .005, .003, 16), mat(0x111111, .8, 0)); return c; };
  const coinsHook = [mkCoin(false), mkCoin(false)], coinMain = mkCoin(false), fakeCoin = mkCoin(true);
  const fakeFace = new T.Group(); fakeCoin.add(fakeFace); fakeFace.rotation.z = -PI / 2;
  for (const s of [-1, 1]) { ball(fakeFace, mat(0xffffff, .3, 0), [.0016, s * .004, .0035], [.0028, .003, .0028]); box(fakeFace, mat(0x111111), [.0018, s * .004, .0068], [.004, .0012, .0012]).rotation.x = s * .5; }
  // BILL VALIDATOR + STACKER. The bill is gripped by rubber transport rollers, pulled flat past an
  // optical scan line (LEDs below, sensor bar above) and a magnetic-ink head, then fed into the cassette
  // where a push plate presses it down onto the stack against a spring-loaded pressure plate.
  const BILL_Y = 1.063, CASS = {z0: -.232, z1: -.39, y0: .93, y1: 1.075, x0: .37, x1: .49};
  const billG = new T.Group(); root.add(billG);
  box(billG, mat(0x232a34, .5, .3), [.43, 1.0275, -.13], [.13, .055, .2]);                           // lower housing
  box(billG, coverM, [.43, 1.0795, -.13], [.125, .003, .19]);                                       // clear top cover
  for (const s2 of [-1, 1]) box(billG, coverM, [.43 + s2 * .0625, 1.067, -.13], [.003, .024, .19]);
  const rollers = [];
  for (const z of [-.05, -.118, -.19]) for (const side of [1, -1]) {
    const rg = new T.Group(); billG.add(rg); rg.position.set(.43, BILL_Y + side * .0056, z); rg.userData.side = side;
    for (const dx of [-.022, .022]) mesh(rg, new T.CylinderGeometry(.005, .005, .026, 16), mat(0x1b1b1b, .85, 0), [dx, 0, 0]).rotation.z = PI / 2;
    mesh(rg, new T.CylinderGeometry(.0015, .0015, .1, 8), shaftM).rotation.z = PI / 2;
    box(rg, mat(0xd0d4da, .4, .6), [-.022, 0, .0052], [.004, .002, .001]);     // a mark so the turning reads
    rollers.push(rg);
  }
  const scanBar = mesh(billG, new T.BoxGeometry(.11, .003, .006), glowMat(0x4dff9a), [.43, BILL_Y + .009, -.1]);
  const scanLeds = mesh(billG, new T.BoxGeometry(.11, .002, .004), glowMat(0x2a8a5a), [.43, BILL_Y - .0045, -.1]);
  box(stat, mat(0xd8dce2, .25, .9), [.43, BILL_Y - .005, -.152], [.03, .004, .008]);                     // magnetic head
  // cassette: dark walls, clear inspection window on the pay-column side, stack, pressure plate + spring, pusher
  const cassM = mat(0x2a3140, .5, .3);
  box(stat, cassM, [(CASS.x0 + CASS.x1) / 2, (CASS.y0 + CASS.y1) / 2, CASS.z1 - .002], [CASS.x1 - CASS.x0, CASS.y1 - CASS.y0, .004]);
  box(stat, cassM, [(CASS.x0 + CASS.x1) / 2, CASS.y0 + .0575, CASS.z0 + .002], [CASS.x1 - CASS.x0, .115, .004]);   // slot left open for the bill
  box(stat, cassM, [CASS.x0 + .002, (CASS.y0 + CASS.y1) / 2, (CASS.z0 + CASS.z1) / 2], [.004, CASS.y1 - CASS.y0, CASS.z0 - CASS.z1]);
  box(billG, coverM, [CASS.x1 - .002, (CASS.y0 + CASS.y1) / 2, (CASS.z0 + CASS.z1) / 2], [.003, CASS.y1 - CASS.y0, CASS.z0 - CASS.z1]);
  box(stat, cassM, [(CASS.x0 + CASS.x1) / 2, CASS.y0 + .002, (CASS.z0 + CASS.z1) / 2], [CASS.x1 - CASS.x0, .004, CASS.z0 - CASS.z1]);
  const CZ = (CASS.z0 + CASS.z1) / 2, PLATE_Y = .962;
  box(stat, mat(0x8a96a4, .4, .6), [.43, PLATE_Y, CZ], [.08, .004, .15]);                             // pressure plate
  mesh(stat, new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length: 80}, (_, i) => new T.Vector3(.43 + .014 * Math.cos(i / 79 * TAU * 6), CASS.y0 + .004 + i / 79 * (PLATE_Y - CASS.y0 - .006), CZ + .014 * Math.sin(i / 79 * TAU * 6)))), 160, .0012, 5), shaftM);   // spring
  const billMat = new T.MeshStandardMaterial({color: 0x8fcf8a, roughness: .7, side: T.DoubleSide, map: TX.sign('$1', {w: 128, h: 256, bg: '#9ad69a', ink: '#2a6a3a', size: 70})});
  const stackM = new T.MeshStandardMaterial({color: 0x8fcf8a, roughness: .7, side: T.DoubleSide});
  for (let i = 0; i < 6; i++) { const sb = mesh(stat, new T.PlaneGeometry(.066, .14), stackM, [.43 + (i % 2 ? .002 : -.002), PLATE_Y + .003 + i * .0025, CZ]); sb.rotation.x = -PI / 2; }
  const STACK_TOP = PLATE_Y + .003 + 6 * .0025;
  const pusher = new T.Group(); billG.add(pusher); pusher.position.set(.43, BILL_Y + .0035, CZ);
  box(pusher, mat(0x9aa3ad, .35, .7), [0, 0, 0], [.07, .004, .12]);
  for (const s2 of [-1, 1]) rod(pusher, steelDark, [s2 * .02, .002, 0], [s2 * .02, .095, 0], .0018);
  box(stat, steelDark, [.43, BILL_Y + .021, CZ], [.07, .005, .03]);                                   // pusher drive bar
  const bill = mesh(root, new T.PlaneGeometry(.066, .14), billMat);
  bill.rotation.x = -PI / 2;
  // CONTACTLESS READER: antenna coil (copper loop traces) on a PCB behind the tap target, reader chip,
  // and the 4 green status lights above the target
  const cardG = new T.Group(); root.add(cardG);
  const readerM = new T.MeshStandardMaterial({color: 0x1b2129, roughness: .5, metalness: .3, transparent: true, opacity: .55, depthWrite: false});
  box(cardG, readerM, [.38, 1.475, -.03], [.14, .12, .05]);
  box(stat, mat(0x0e5a32, .5, .2), [.38, 1.475, -.032], [.124, .104, .0016]);
  for (let i = 0; i < 5; i++) ring(stat, copperM, .108 - i * .009, .088 - i * .009, .012, .103 - i * .009, .083 - i * .009, .01, .0008, [.38, 1.475, -.0308]);
  box(stat, mat(0x15181d, .5, .2), [.38, 1.475, -.0302], [.016, .016, .002]);
  const cardLeds = [0, 1, 2, 3].map(i => mesh(root, new T.BoxGeometry(.012, .004, .003), glowMat(0x1e3a24), [PAY.card[0] - .027 + i * .018, PAY.card[1] + .068, .005]));
  const cardRings = [0, 1, 2].map(i => { const r = mesh(cardG, new T.TorusGeometry(.03 + i * .02, .0018, 6, 40), glowMat(0x7fd6ff, .9), [.38, 1.475, .012]); r.scale.setScalar(.001); return r; });
  const phone = new T.Group(); root.add(phone);
  box(phone, mat(0x1a1c22, .3, .4), [0, 0, 0], [.07, .14, .009]);
  const phoneScreen = mesh(phone, new T.PlaneGeometry(.062, .128), new T.MeshBasicMaterial({map: TX.sign('PAY', {w: 128, h: 256, bg: '#1d6fd8', ink: '#ffffff', size: 40})}), [0, 0, .0047]);
  // keypad, LCD, slots, return cup (opaque even when x-rayed)
  const faceM = (tex) => new T.MeshStandardMaterial({map: tex, roughness: .45});
  const keypadMesh = mesh(root, new T.PlaneGeometry(.17, .21), faceM(TX.keypad('')), [PAY.keypad[0], PAY.keypad[1], .003]);
  const lcdMesh = mesh(root, new T.PlaneGeometry(.2, .075), new T.MeshBasicMaterial({map: TX.lcd('INSERT', 'COINS · CARD')}), [PAY.display[0], PAY.display[1], .003]);
  mesh(root, new T.PlaneGeometry(.14, .12), faceM(TX.contactless()), [PAY.card[0], PAY.card[1], .003]);
  box(root, mat(0xc9ced4, .35, .7), [PAY.coin[0], PAY.coin[1], .003], [.05, .07, .006]); box(root, mat(0x0d0f12), [PAY.coin[0], PAY.coin[1], .007], [.005, .035, .002]);
  box(root, mat(0xc9ced4, .35, .7), [PAY.bill[0], PAY.bill[1], .003], [.11, .045, .006]); box(root, mat(0x0d0f12), [PAY.bill[0], PAY.bill[1], .007], [.08, .005, .002]);
  box(root, mat(0x0d0f12), [PAY.ret[0], PAY.ret[1], .004], [.07, .06, .006]); box(root, mat(0xc9ced4, .35, .7), [PAY.ret[0], PAY.ret[1] + .035, .006], [.08, .012, .01]);
  // controller PCB + the office-manager face
  const boardG = new T.Group(); root.add(boardG); boardG.position.fromArray(BOARD);
  mesh(boardG, new T.BoxGeometry(.21, .26, .004), [mat(0x0e5a32), mat(0x0e5a32), mat(0x0e5a32), mat(0x0e5a32), new T.MeshStandardMaterial({map: TX.pcb(), roughness: .5}), mat(0x0e5a32)]);
  box(boardG, mat(0x1a1a1a, .4, .2), [0, .01, .007], [.085, .085, .01]);                           // CPU (the face)
  for (let i = 0; i < 6; i++) box(boardG, mat(0x222831, .5, .3), [-.08 + i * .032, -.1, .006], [.02, .014, .008]);
  for (let i = 0; i < 5; i++) mesh(boardG, new T.CylinderGeometry(.007, .007, .02, 12), mat(0x2a4aa0, .4, .3), [.075, .08 - i * .022, .012]).rotation.x = PI / 2;
  const leds = [0, 1, 2, 3].map(i => mesh(boardG, new T.SphereGeometry(.0045, 8, 6), glowMat(0x224422), [-.085 + i * .016, .115, .006]));
  const mgr = {eyes: [], pupils: [], brows: [], mouth: null};
  for (const s of [-1, 1]) { mgr.eyes.push(ball(boardG, mat(0xffffff, .3, 0), [s * .02, .022, .014], [.014, .016, .005])); mgr.pupils.push(ball(boardG, mat(0x111111, .3, 0), [s * .02, .02, .019], [.006, .007, .003])); mgr.brows.push(box(boardG, mat(0xeeeeee, .5, 0), [s * .02, .045, .014], [.018, .004, .003])); }
  mgr.mouth = mesh(boardG, new T.TorusGeometry(.012, .0025, 6, 16, PI), mat(0xffffff, .5, 0), [0, -.012, .014]); mgr.mouth.rotation.z = PI;
  const tie = new T.Group(); boardG.add(tie); tie.position.set(0, -.034, .014);
  box(tie, mat(0xd8382a, .5, 0), [0, 0, 0], [.012, .01, .004]); const tieBody = mesh(tie, new T.ConeGeometry(.01, .04, 4), mat(0xd8382a, .5, 0), [0, -.024, 0]); tieBody.rotation.z = PI;
  // board details (static, batched): regulator + heatsink, EEPROM, crystal, header pins, and white
  // connectors on the back where every harness lands (motor matrix, coin, bill, card, IR, power)
  const boardS = new T.Group(); stat.add(boardS); boardS.position.fromArray(BOARD);
  box(boardS, mat(0x1a1a1a, .4, .2), [-.078, .045, .006], [.016, .02, .006]);
  for (let i = 0; i < 6; i++) box(boardS, mat(0x9aa3ad, .35, .8), [-.087 + i * .0036, .045, .016], [.0016, .026, .014]);   // heatsink fins
  box(boardS, mat(0x1a1a1a, .4, .2), [-.075, -.02, .004], [.018, .01, .004]);                      // EEPROM
  mesh(boardS, new T.CapsuleGeometry(.0035, .008, 4, 10), mat(0xd8dce2, .25, .9), [.075, -.045, .006]).rotation.z = PI / 2;   // crystal
  for (let i = 0; i < 10; i++) mesh(boardS, new T.BoxGeometry(.0012, .0012, .008), mat(0xd8b25a, .3, .9), [.012 + i * .0055, .118, .006]);
  box(boardS, mat(0x222222, .6, .1), [.037, .118, .003], [.058, .006, .003]);
  for (let i = 0; i < 8; i++) box(boardS, mat(0x2a2a2a, .5, .2), [-.06 + i * .012, -.07, .0035], [.004, .002, .002]);   // SMD resistors
  for (const [x, y] of [[-.075, .1], [-.055, -.08], [-.025, -.08], [.035, -.08], [.015, -.1], [.055, -.1]]) {
    box(boardS, mat(0xf2efe6, .5, .05), [x, y, -.008], [.02, .011, .01]);
    for (let i = 0; i < 4; i++) box(boardS, mat(0xd8b25a, .3, .9), [x - .006 + i * .004, y, -.0135], [.0012, .0012, .003]);
  }
  // wiring harness: background wires + a hot overlay for the selected path
  const wireM = mat(0x2b2f36, .6, .1), hotM = glowMat(0xffd23a), sigM = glowMat(0x66e6ff);
  for (const row of ROWKEYS) for (let lane = 0; lane < 4; lane++) polyline(stat, wireM, PATHS.motor(row, lane), .0022);
  for (const k of ['coin', 'bill', 'card', 'beam']) polyline(stat, mat(k === 'beam' ? 0x8a2a2a : 0x2b4a6a, .6, .1), PATHS[k], .0024);
  const hotPath = PATHS.motor(HERO.row, HERO.lane), hotSegs = [];
  { const N = 60; let prev = along(hotPath, 0); for (let i = 1; i <= N; i++) { const p = along(hotPath, i / N); const s = rod(root, hotM, prev, p, .0034); s.visible = false; hotSegs.push(s); prev = p; } }
  const pulses = Array.from({length: 6}, () => { const p = mesh(root, new T.SphereGeometry(.008, 10, 8), sigM); p.visible = false; return p; });
  // power supply: vented case, side fan grille, terminal block feeding the controller, mains cord out the back
  const PSU = [.38, .5, -.62];
  box(stat, mat(0x5a6470, .45, .6), PSU, [.2, .16, .22]);
  for (let i = 0; i < 7; i++) box(stat, mat(0x1d232c, .6, .2), [PSU[0] - .06 + i * .02, PSU[1] + .0805, PSU[2]], [.008, .002, .16]);
  mesh(stat, new T.TorusGeometry(.05, .004, 6, 28), mat(0x3a3f48, .5, .4), [PSU[0] - .101, PSU[1], PSU[2]]).rotation.y = PI / 2;
  for (const a of [0, PI / 2]) { const c = box(stat, mat(0x3a3f48, .5, .4), [PSU[0] - .102, PSU[1], PSU[2]], [.002, .1, .004]); c.rotation.x = a + PI / 4; }
  mesh(root, new T.PlaneGeometry(.12, .045), new T.MeshBasicMaterial({map: TX.sign('POWER', {w: 256, h: 96, bg: '#2a3140', ink: '#9fe0ff', size: 44})}), [PSU[0], .52, -.509]);
  box(stat, mat(0x1d232c, .5, .2), [PSU[0], .45, -.505], [.13, .018, .01]);
  for (let i = 0; i < 6; i++) mesh(stat, zAxis(new T.CylinderGeometry(.0035, .0035, .003, 10)), mat(0xd0d4da, .3, .9), [PSU[0] - .05 + i * .02, .45, -.4995]);
  mesh(root, new T.SphereGeometry(.004, 8, 6), glowMat(0x44ff77), [PSU[0] + .08, .56, -.508]);
  polyline(stat, mat(0x8a1f1f, .6, .1), [[.35, .45, -.499], [.35, .432, -.49], [.51, .432, -.49], [.51, 1.44, -.42], [.44, 1.5, -.345]], .0028);   // DC feed to the board
  polyline(stat, mat(0x111111, .6, .1), [[.41, .45, -.499], [.41, .425, -.49], [.505, .425, -.49], [.505, 1.43, -.425], [.44, 1.505, -.345]], .0028);
  polyline(stat, mat(0x15181d, .6, .1), [[.44, .5, -.731], [.44, .3, -.79], [.44, .16, -.86]], .0045);   // mains cord

  // ── drop path: IR sensor bars, beams, chute, bin, flap ──
  // Each bar is a housing holding a strip PCB: 7 IR LEDs in collimator tubes (emitter side) facing 7
  // photodiodes (receiver side) behind a dark-red IR filter window; brackets hold the bars to the walls.
  const barM = mat(0x22262e, .5, .3), filterM = new T.MeshStandardMaterial({color: 0x4a0d12, roughness: .15, metalness: .1, transparent: true, opacity: .7});
  const EM_X = BEAM.x0 - .006, RX_X = BEAM.x1 + .016;
  for (const [x, inward] of [[EM_X, 1], [RX_X, -1]]) {
    box(stat, barM, [x, BEAM.y, BEAM.z], [.012, .03, .08]);
    box(stat, mat(0x0e5a32, .5, .2), [x - inward * .003, BEAM.y, BEAM.z], [.0016, .024, .074]);
    box(stat, mat(0x15181d, .5, .2), [x, BEAM.y - .011, BEAM.z + .043], [.008, .006, .008]);   // cable gland
    const wall = inward > 0 ? M.x0 + .036 : COL.x0 - .023;
    box(stat, mat(0x6d7684, .4, .6), [(x + wall) / 2, BEAM.y + .012, BEAM.z], [Math.abs(wall - x), .003, .03]);   // bracket
  }
  box(root, filterM, [BEAM.x0 + .0005, BEAM.y, BEAM.z], [.002, .016, .078]);
  box(root, filterM, [BEAM.x1 + .0095, BEAM.y, BEAM.z], [.002, .016, .078]);
  polyline(stat, mat(0x2b2f36, .7, .1), [[EM_X, BEAM.y - .014, BEAM.z + .047], [EM_X, .552, -.02], [-.505, .552, -.79], [-.2, .552, -.812]], .002);   // emitter cable back to the harness
  // Teaching beams (real IR is invisible — the on-screen note says so): each beam is a thin hot core
  // inside a soft halo that fades toward its silhouette edges, launched from a glowing LED hot-spot.
  // Each beam is cut individually where a product's body crosses it, with a glow spot on the pack.
  const beams = [], emLed = [], rxLed = [], emGlow = [], hitGlow = [];
  const haloMat = new T.ShaderMaterial({
    uniforms: {uColor: {value: new T.Color(0xff1a0a)}, uOpacity: {value: 0}},
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 uColor; uniform float uOpacity; varying vec3 vN; varying vec3 vV; void main(){ float f = abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(uColor, uOpacity * f * f); }',
    transparent: true, depthWrite: false, side: T.DoubleSide});   // normal blend: stays red on the bright interior
  const coreMat = new T.MeshBasicMaterial({color: 0xff3a22, transparent: true, opacity: 0, depthWrite: false, toneMapped: false});
  const dotMat = () => new T.SpriteMaterial({map: TX.glowDot(), color: 0xff4a30, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false});
  const coreGeo = new T.CylinderGeometry(.0011, .0011, 1, 8, 1, true), haloGeo = new T.CylinderGeometry(.0034, .0034, 1, 16, 1, true);
  for (let i = 0; i < BEAM.count; i++) {
    const z = BEAM.z - .015 + i * .005;   // a tight light curtain centred on the drop path: a falling pack cuts every beam
    const b = new T.Group(); root.add(b); b.rotation.z = PI / 2; b.userData.z = z;
    const core = mesh(b, coreGeo, coreMat), halo = mesh(b, haloGeo, haloMat); core.renderOrder = halo.renderOrder = 3;
    beams.push(b);
    emLed.push(mesh(root, new T.SphereGeometry(.0019, 10, 8), glowMat(0x441010), [BEAM.x0 - .0012, BEAM.y, z]));
    rxLed.push(mesh(root, new T.BoxGeometry(.002, .0036, .0036), glowMat(0x103010), [BEAM.x1 + .0075, BEAM.y, z]));
    mesh(stat, new T.CylinderGeometry(.0023, .0023, .005, 10, 1, true), mat(0x101215, .6, .2), [BEAM.x0 - .002, BEAM.y, z]).rotation.z = PI / 2;   // collimator
    const eg = new T.Sprite(dotMat()); eg.position.set(BEAM.x0 + .001, BEAM.y, z); eg.scale.setScalar(.011); eg.renderOrder = 4; root.add(eg); emGlow.push(eg);
    const hg = new T.Sprite(dotMat()); hg.scale.setScalar(.016); hg.renderOrder = 4; hg.visible = false; root.add(hg); hitGlow.push(hg);
  }
  /** Where beam (y = BEAM.y, z) first enters a product's body (from the emitter side), or null. */
  const beamCut = (o, z) => {
    const kind = o.userData.kind, bottle = kind === 'water' || kind === 'soda', d = DIMS[kind];
    const [w, h, t] = bottle ? [d[0] * 2, d[1], d[0] * 2] : [d[0] * .97, d[1] * .9, d[2] * .8];   // bag body (crimps/puff edges excluded)
    const dy = BEAM.y - o.position.y, dz = z - o.position.z, c = Math.cos(-o.rotation.x), s = Math.sin(-o.rotation.x);
    const ly = dy * c - dz * s, lz = dy * s + dz * c;
    if (Math.abs(ly) > h / 2 || Math.abs(lz) > t / 2) return null;
    const half = bottle ? Math.sqrt(Math.max(0, d[0] ** 2 - lz * lz)) : w / 2;
    return o.position.x - half;
  };
  // delivery chute: steel ramp with a rubber pad, side guides and stiffeners, sloping DOWN to the flap
  const cl = Math.hypot(CHUTE.zTop - CHUTE.zBot, CHUTE.yTop - CHUTE.yBot), cw = CHUTE.x1 - CHUTE.x0;
  const chuteG = new T.Group(); stat.add(chuteG);
  chuteG.position.set((CHUTE.x0 + CHUTE.x1) / 2, (CHUTE.yTop + CHUTE.yBot) / 2, (CHUTE.zTop + CHUTE.zBot) / 2); chuteG.rotation.x = ALPHA;
  box(chuteG, mat(0x9aa3ad, .3, .7), [0, -.004, 0], [cw, .008, cl]);
  box(chuteG, mat(0x24272d, .9, 0), [0, PAD / 2, 0], [cw - .02, PAD, cl - .02]);                                // rubber pad
  for (const x of [-cw / 2, cw / 2]) box(chuteG, mat(0x6d7684, .4, .5), [x, .022, 0], [.006, .05, cl]);        // side guides
  for (let i = 0; i < 4; i++) box(chuteG, mat(0x6d7684, .4, .5), [0, -.014, -cl / 2 + .06 + i * (cl - .12) / 3], [cw - .02, .012, .008]);   // stiffeners
  box(chuteG, mat(0x6d7684, .4, .5), [0, .02, -cl / 2 + .003], [cw, .04, .006]);                               // back lip
  for (const x of [CHUTE.x0 + .05, CHUTE.x1 - .05]) {   // legs from the ramp's high end down to the plinth
    const zL = CHUTE.zTop + .05, yL = chuteY(zL) - .02;
    box(stat, mat(0x4a525e, .45, .5), [x, (yL + M.base) / 2, zL], [.012, yL - M.base, .012]);
  }
  const binLight = new T.PointLight(0xfff0d8, 0, .9, 1.5); binLight.position.set((BIN.x0 + BIN.x1) / 2, .36, -.12); root.add(binLight);
  // pickup flap on a hinge pin; an anti-theft baffle swings shut over the drop gap whenever it opens
  const flapG = new T.Group(); root.add(flapG); flapG.position.set((BIN.x0 + BIN.x1) / 2, BIN.y1, .004);
  const flapM = new T.MeshStandardMaterial({color: 0x10151f, roughness: .25, metalness: .3, transparent: true, opacity: .82});
  mesh(flapG, new T.BoxGeometry(BIN.x1 - BIN.x0, BIN.y1 - BIN.y0, .008), flapM, [0, -(BIN.y1 - BIN.y0) / 2, 0]);
  mesh(flapG, new T.PlaneGeometry(.3, .05), new T.MeshBasicMaterial({map: TX.sign('PUSH', {w: 256, h: 64, bg: null, ink: '#c9d6e8', size: 40}), transparent: true}), [0, -.05, .005]);
  for (const x of [-.2, .2]) mesh(flapG, new T.CylinderGeometry(.006, .006, .06, 12), mat(0x9aa3ad, .3, .8), [x, -.004, 0]).rotation.z = PI / 2;    // flap knuckles
  for (const x of [-.3, 0, .3]) mesh(stat, new T.CylinderGeometry(.006, .006, .05, 12), mat(0x9aa3ad, .3, .8), [(BIN.x0 + BIN.x1) / 2 + x, BIN.y1 - .004, .004]).rotation.z = PI / 2;   // frame knuckles
  rod(stat, mat(0xd0d4da, .3, .9), [BIN.x0 - .005, BIN.y1 - .004, .004], [BIN.x1 + .005, BIN.y1 - .004, .004], .0028);   // hinge pin
  box(root, mat(0x9aa3ad, .3, .8), [(BIN.x0 + BIN.x1) / 2, BIN.y1 + .01, .006], [BIN.x1 - BIN.x0 + .02, .01, .012]);
  const baffle = new T.Group(); root.add(baffle); baffle.position.set((BIN.x0 + BIN.x1) / 2, BIN.y1 + .01, -.042);
  box(baffle, mat(0x59616d, .4, .6), [0, .048, 0], [BIN.x1 - BIN.x0 - .01, .096, .004]);
  rod(stat, mat(0xd0d4da, .3, .9), [BIN.x0, BIN.y1 + .01, -.042], [BIN.x1, BIN.y1 + .01, -.042], .002);

  // ── refrigeration: compressor → condenser (heat out) → filter-drier → capillary tube (pressure drop)
  //    → evaporator + fan (heat in, cold air) → suction line back to the compressor ──
  const fridge = new T.Group(); root.add(fridge);
  const compressor = new T.Group(); fridge.add(compressor); compressor.position.fromArray(ANCHORS.compressor);
  mesh(compressor, new T.CylinderGeometry(.06, .065, .1, 24), mat(0x1f4a36, .4, .5), [0, -.03, 0]);
  ball(compressor, mat(0x1f4a36, .4, .5), [0, .02, 0], [.06, .045, .06]);
  for (const s of [-1, 1]) rod(compressor, steel, [s * .02, .05, 0], [s * .02, .09, -.02], .005);
  box(compressor, mat(0x15181d, .55, .2), [.068, -.02, .0], [.02, .04, .035]);                   // start relay / overload box
  rod(compressor, mat(0x15181d, .6, .1), [.078, -.03, .0], [.11, -.07, .05], .002);
  const compBase = [ANCHORS.compressor[0], M.base + .004, ANCHORS.compressor[2]];
  box(stat, mat(0x3a3f48, .5, .5), compBase, [.17, .006, .15]);                                     // base plate
  for (const [dx, dz] of [[-.06, -.05], [.06, -.05], [-.06, .05], [.06, .05]]) mesh(stat, new T.CylinderGeometry(.009, .011, .012, 12), mat(0x1a1a1a, .9, 0), [compBase[0] + dx, compBase[1] + .009, compBase[2] + dz]);   // rubber grommets
  const condM = mat(0x2b2f36, .5, .6), refrigerantLoop = [];
  { // serpentine condenser on the back (outside the back panel) with wire fins
    const z = M.z0 - .02, serp = [];
    for (let i = 0; i < 9; i++) { const y = .15 + i * .05; if (i % 2 === 0) serp.push([-.45, y, z], [.15, y, z]); else serp.push([.15, y, z], [-.45, y, z]); }
    for (let i = 0; i < 9; i++) rod(fridge, condM, serp[2 * i], serp[2 * i + 1], .005);
    for (let i = 0; i < 8; i++) { const y = .175 + i * .05; mesh(fridge, new T.TorusGeometry(.025, .005, 6, 12, PI), condM, [i % 2 ? -.45 : .15, y, z]).rotation.z = i % 2 ? PI / 2 : -PI / 2; }
    for (let i = 0; i < 13; i++) rod(stat, mat(0x3a3f48, .5, .5), [-.43 + i * .046, .13, z - .007], [-.43 + i * .046, .57, z - .007], .0016);
    refrigerantLoop.push([-.3, .3, -.68], [-.3, .3, -.82], [-.45, .15, z], ...serp, [.15, .55, z], [.08, .5, -.8], [.08, .36, -.7], [.02, .36, -.66], [-.08, .36, -.66], [-.2, .3, -.68], [-.3, .3, -.68]);
    // filter-drier on the liquid line, then the thin capillary coil (the expansion device)
    const fd = [[.15, .55, z], [.08, .5, -.8]], mid = fd[0].map((v, j) => (v + fd[1][j]) / 2), dir = new T.Vector3(...fd[1]).sub(new T.Vector3(...fd[0])).normalize();
    const drier = mesh(stat, new T.CylinderGeometry(.009, .009, .05, 14), copperM, mid); drier.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir);
    const cap = [], c0 = new T.Vector3(.08, .47, -.775), c1 = new T.Vector3(.08, .39, -.72), ax = c1.clone().sub(c0), u = new T.Vector3(1, 0, 0), v = ax.clone().normalize().cross(u);
    for (let i = 0; i <= 120; i++) { const f = i / 120, a = f * TAU * 6; cap.push(c0.clone().addScaledVector(ax, f).addScaledVector(u, Math.cos(a) * .012).addScaledVector(v, Math.sin(a) * .012)); }
    mesh(stat, new T.TubeGeometry(new T.CatmullRomCurve3(cap), 240, .0013, 5), copperM);
  }
  const evap = new T.Group(); fridge.add(evap); evap.position.fromArray(ANCHORS.evaporator);
  for (let i = 0; i < 15; i++) box(evap, mat(0xb8c4d0, .3, .8), [-.077 + i * .011, 0, 0], [.0018, .09, .14]);   // aluminium fins
  for (let i = 0; i < 3; i++) for (const zz of [-.05, .05]) rod(evap, copperM, [-.088, -.03 + i * .03, zz], [.088, -.03 + i * .03, zz], .005);   // tube passes
  for (let i = 0; i < 3; i++) for (const sx of [-1, 1]) { const ub = mesh(evap, new T.TorusGeometry(.05, .005, 6, 14, PI), copperM, [sx * .088, -.03 + i * .03, 0]); ub.rotation.set(PI / 2, 0, sx > 0 ? -PI / 2 : PI / 2); }   // return bends
  box(evap, mat(0x8a96a4, .4, .6), [0, -.055, 0], [.2, .006, .16]);                                 // drip tray
  rod(evap, mat(0x8a96a4, .4, .6), [.09, -.058, .06], [.11, -.18, .08], .003);                       // drain
  const fan = new T.Group(); fridge.add(fan); fan.position.fromArray(ANCHORS.fan);
  mesh(fan, new T.TorusGeometry(.055, .006, 8, 30), mat(0x3a3f48, .5, .4)).rotation.x = PI / 2;
  mesh(fan, new T.CylinderGeometry(.012, .012, .012, 16), mat(0x3a3f48, .5, .4), [0, 0, 0]);          // hub
  mesh(fan, new T.CylinderGeometry(.016, .016, .025, 16), mat(0x2a2f38, .5, .4), [0, .02, 0]);        // fan motor
  for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .3; rod(fan, mat(0x3a3f48, .5, .4), [Math.cos(a) * .016, .02, Math.sin(a) * .016], [Math.cos(a) * .055, .02, Math.sin(a) * .055], .002); }
  const blades = new T.Group(); fan.add(blades);
  for (let i = 0; i < 5; i++) { const b = box(blades, mat(0x8fa0b4, .4, .5), [Math.cos(i * TAU / 5) * .03, 0, Math.sin(i * TAU / 5) * .03], [.04, .003, .02]); b.rotation.y = -i * TAU / 5; b.rotation.x = .4; }
  polyline(root, copperM, refrigerantLoop, .004);
  const fluid = Array.from({length: 26}, () => mesh(root, new T.SphereGeometry(.007, 8, 6), glowMat(0xff6a3a)));
  const airM = new T.MeshBasicMaterial({color: 0x9fe8ff, transparent: true, opacity: .55, depthWrite: false, toneMapped: false});
  const air = Array.from({length: 40}, () => mesh(root, new T.SphereGeometry(.009, 8, 6), airM));
  const heatM = new T.MeshBasicMaterial({color: 0xff8a3a, transparent: true, opacity: .5, depthWrite: false, toneMapped: false});
  const heat = Array.from({length: 18}, () => mesh(root, new T.SphereGeometry(.012, 8, 6), heatM));
  const AIR_PATH = [[.02, .5, -.66], [.02, .6, -.82], [-.1, 1.75, -.82], [-.15, 1.76, -.4], [-.15, 1.7, -.1], [-.15, .7, -.08], [-.1, .62, -.4], [.02, .5, -.66]];
  // padlock gag (hook)
  const lock = new T.Group(); root.add(lock); lock.position.set(-.15, 1.0, .06);
  box(lock, mat(0xd8a830, .3, .85), [0, 0, 0], [.16, .13, .05]);
  const shackle = mesh(lock, new T.TorusGeometry(.055, .013, 10, 24, PI), mat(0xc8ccd2, .25, .9), [0, .065, 0]);
  box(lock, mat(0x1a1a1a), [0, -.01, .026], [.02, .045, .004]);
  const chains = [];
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const l = mesh(lock, new T.TorusGeometry(.022, .006, 6, 14), mat(0xb8bcc2, .3, .85), [s * (.11 + i * .036), .02 - i * .006 * s, -.01]); l.rotation.y = i % 2 ? PI / 2 : 0; l.rotation.z = PI / 2; chains.push(l); }
  lock.scale.setScalar(.001);
  // "little team" googly eyes
  const team = {
    validators: [googly(root, TEAM_EYES.validators[0], .011, [0, 0, 1]), googly(root, TEAM_EYES.validators[1], .011, [0, 1, 1])],
    motors: TEAM_EYES.motors.map(p => googly(root, p, .009, [0, 0, -1])),
    spirals: TEAM_EYES.spirals.map(p => googly(root, p, .009, [0, 0, 1])),
    sensors: [googly(root, [BEAM.x0 + .004, BEAM.y + .03, BEAM.z], .008, [1, 0, 0]), googly(root, [BEAM.x1 + .012, BEAM.y + .03, BEAM.z], .008, [-1, 0, 0])],
  };
  batch(stat);

  // ── update ──
  let keypadLit = null, lcdText = null;
  function setKeypad(lit) { if (lit === keypadLit) return; keypadLit = lit; keypadMesh.material.map = TX.keypad(lit); keypadMesh.material.needsUpdate = true; }
  function setLcd(a, b) { const k = a + '|' + b; if (k === lcdText) return; lcdText = k; lcdMesh.material.map = TX.lcd(a, b); lcdMesh.material.needsUpdate = true; }
  function flyCoin(c, from, to, u, spin) { c.visible = u > 0 && u < 1; if (!c.visible) return; const e = smooth(u); c.position.set(from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e + Math.sin(e * PI) * .06, from[2] + (to[2] - from[2]) * e); c.rotation.set(spin * u, 0, PI / 2); }
  const plen = pts => pts.slice(1).reduce((L, q, i) => L + Math.hypot(...q.map((v, j) => v - pts[i][j])), 0);
  const COIN_LEN = plen(COIN_PATH), REJ_LEN = plen(REJ);
  const fCoils = plen(COIN_PATH.slice(0, 3).concat([[CX, coilY(-.155), -.155]])) / COIN_LEN;
  /** A coin rolls on edge (axis along x, rolling without slipping): slot → coils (pause while read) →
   *  gate. Genuine: drops down the cash tube. Fake: deflected onto the reject chute, rolls out into the
   *  return cup and falls flat there. */
  function railCoin(c, t0, tCoils, tGate, fake, t) {
    c.visible = false;
    if (t < t0 || t > tGate + (fake ? 3 : 1.2)) return;
    c.visible = true;
    const hold = Math.min(.55, (tGate - tCoils) * .5);
    let f;
    if (t < tCoils) f = fCoils * smooth((t - t0) / (tCoils - t0));
    else if (t < tCoils + hold) f = fCoils;
    else if (t < tGate) f = fCoils + (1 - fCoils) * smooth((t - tCoils - hold) / (tGate - tCoils - hold));
    if (f !== undefined) { c.position.fromArray(along(COIN_PATH, f)); c.rotation.set(-f * COIN_LEN / CR, 0, PI / 2); return; }
    const u = t - tGate;
    if (!fake) {   // gate open: falls into the cash tube
      c.position.set(CX, COIN_PATH[3][1] - 4.9 * u * u, COIN_PATH[3][2] + (TUBE.z - COIN_PATH[3][2]) * smooth(u / .08));
      c.rotation.set(-COIN_LEN / CR - u * 6, 0, PI / 2);
      if (c.position.y < TUBE.bot + .02) c.visible = false; return;
    }
    const r = clamp(u / .75);           // gate shut: off the flap, down the reject chute, into the cup
    if (r < 1) { c.position.fromArray(along(REJ, smooth(r) * .97 + .03 * r)); c.rotation.set(smooth(r) * REJ_LEN / CR, 0, PI / 2); return; }
    const k = smooth(clamp((u - .75) / .18));
    c.position.set(PAY.ret[0], REJ.at(-1)[1] + (.7735 - REJ.at(-1)[1]) * k, REJ.at(-1)[2] + .006 * k);
    c.rotation.set(REJ_LEN / CR, 0, PI / 2 * (1 - k));
  }
  function pulse(p, path, u) { p.visible = u > 0 && u < 1; if (p.visible) p.position.fromArray(along(path, u)); }
  function eyesLook(pupils, dx, dy) { for (const p of pupils) { p.position.x = p.userData.x0 ?? (p.userData.x0 = p.position.x); p.position.x = p.userData.x0 + dx; p.position.y = (p.userData.y0 ?? (p.userData.y0 = p.position.y)) + dy; } }

  return {
    root, parts, coils, motors, products, ANCHORS,
    xray: t => Math.min(ramp(B.open - .1, B.open + .5, t), 1 - ramp(B.together - .2, B.together + .6, t)),
    update(t) {
      // shell: explode on "open", settle back as a ghost; solid again on "together"
      const xr = Math.min(ramp(B.open - .1, B.open + .5, t), 1 - ramp(B.together - .2, B.together + .6, t));
      const ex = Math.min(ramp(B.open, B.open + .55, t), 1 - ramp(B.journey - .25, B.journey + .45, t));
      for (const p of Object.values(parts)) p.position.fromArray(p.userData.offset.map(v => v * smooth(ex)));
      const op = 1 - .9 * xr;
      for (const m of ghostMats) { m.opacity = m === headerM || m === logoSticker.material ? 1 - .75 * xr : op; m.depthWrite = op > .97; }
      edgeM.opacity = .85 * xr; outline.visible = outline2.visible = xr > .01;
      glassM.opacity = .14 * (1 - .6 * xr);
      flapM.opacity = .82 - .62 * xr; flapM.depthWrite = xr < .05;
      binLight.intensity = .9 * xr;
      // coils + snacks
      for (const c of Object.values(coils)) c.group.rotation.z = c.phase - TAU * laneRev(c.row, c.lane, t);
      for (const o of products) {
        const {row, lane, k, kind} = o.userData, h = DIMS[kind][1];
        let pose = null;
        if (row === HERO.row && lane === HERO.lane && k <= 1) {
          if (k === 0) { pose = heroBag('hook', t); if (t > B.journey + .3) pose = null; }   // hook bag is taken away before the tour
          else {
            pose = heroBag('main', t);
            const rp = replayBag(t); if (rp && t > REPLAY.t0) pose = rp;           // the instant replay re-runs the fall
            if (t > B.deliver - .05) pose = null;                                   // in the customer's hand
          }
        } else if (row === STUCK.row && lane === STUCK.lane && k === 0) pose = stuckBag(t);
        else {
          pose = {x: LANES[lane], y: ROWS[row] + h / 2, z: slotZ(row, k, laneRev(row, lane, t)), rx: 0};
        }
        o.visible = !!pose && !pose.hidden;
        if (!o.visible) continue;
        o.position.set(pose.x, pose.y, pose.z); o.rotation.set(pose.rx || 0, 0, 0);
        if (o.userData.frost) o.userData.frost.opacity = .45 * ramp(B.cold - .4, B.cold + .3, t) * (1 - ramp(B.glass, B.glass + .6, t));
      }
      // hero face: calm → nervous at the edge → screaming fall → dizzy in the bin
      const tipK = clamp((t - (B.edge - .3)) / .6), fallK = t > B.drop ? 1 : 0;
      heroFace.f.visible = t > SPIN.main[0] - 4;
      for (const e of heroFace.eyes) e.scale.set(.014 * (1 + .25 * tipK), .017 * (1 + .45 * tipK), .006);
      eyesLook(heroFace.pupils, 0, -.004 * tipK);
      heroFace.brows.forEach((b, i) => { b.rotation.z = (i ? -1 : 1) * .45 * tipK; b.position.y = .036 + .006 * tipK; });
      heroFace.mouth.rotation.z = tipK > .5 ? PI : 0; heroFace.mouth.scale.setScalar(1 + 1.2 * fallK * win(t, B.drop, B.slides + .6, .05, .3));
      // parachute: pops at the drop, never opens properly, droops and shrinks
      const pc = win(t, B.drop + .12, B.slides + .3, .12, .3);
      chute.scale.set(Math.max(.001, pc * (.55 + .2 * Math.sin(t * 22))), Math.max(.001, pc * (1 - .55 * ramp(B.drop + .3, B.drop + .8, t))), Math.max(.001, pc * .7));
      chute.rotation.z = Math.sin(t * 17) * .3 * pc;
      // stuck bag face: terrified clinging, relief never comes
      const cl = win(t, B.product - .4, B.again + .25, .2, .15);
      stuckFace.f.visible = t > B.product - 3 && t < B.again + 1.5;
      for (const e of stuckFace.eyes) e.scale.set(.014 * (1 + .3 * cl), .017 * (1 + .5 * cl), .006);
      eyesLook(stuckFace.pupils, Math.sin(t * 9) * .003 * cl, -.003 * cl);
      stuckFace.brows.forEach((b, i) => { b.rotation.z = (i ? -1 : 1) * .5 * cl; });
      stuckFace.mouth.rotation.z = cl > .3 ? PI : 0;
      // motors: gears + rotor follow the coil; hero housing turns see-through for the cutaway
      for (const m of Object.values(motors)) {
        const rev = laneRev(m.row, m.lane, t);
        const aO = TAU * rev;                                             // output (= coil) angle
        m.gearBig.rotation.z = phO - aO; m.idler.rotation.z = aO * RATIO_I; m.gearSmall.rotation.z = phM - aO * RATIO_M;
        if (m.rotor) m.rotor.rotation.z = phM - aO * RATIO_M;
        const off = Math.abs(Math.atan2(Math.sin(aO), Math.cos(aO)));            // notch distance from the lever
        m.lever.rotation.z = m.LEVER0 + .3 * smooth(clamp((.3 - off) / .12));
        const isHero = m.row === HERO.row && m.lane === HERO.lane;
        const coord = win(t, B.coordinates - .1 + (ROWKEYS.indexOf(m.row) * 4 + m.lane) * .05, B.coordinates + 1.3, .05, .3) * (.5 + .5 * Math.sin(t * 18 + m.lane));
        const on = Math.max(isHero ? Math.max(win(t, B.motor - .1, MAIN_END, .1, .25), win(t, SPIN.hook[0], SPIN.hook[1], .05, .2)) : 0,
          m.row === STUCK.row && m.lane === STUCK.lane ? Math.max(win(t, STUCK_TURN[0], STUCK_TURN[1], .05, .2), win(t, RETRY_TURN[0], RETRY_TURN[1], .05, .2)) : 0, coord, win(t, B.motors, B.together, .1, .3) * .7);
        m.glow.color.setRGB(.2 + .8 * on, .2 + .7 * on, .2);
        if (m.housingM) { const cut = Math.max(win(t, B.motor - .1, B.clever, .3, .4), win(t, B.rotates - .5, B.nudging + .6, .3, .4)); m.housingM.opacity = 1 - .86 * cut; m.housingM.depthWrite = cut < .05; }
      }
      // hook: coins fly in, B3 pressed, padlock + chains on "locked"
      const hand = [.25, 1.08, .32];
      flyCoin(coinsHook[0], hand, [PAY.coin[0], PAY.coin[1], 0], (t - (B.coins - .35)) / .45, 18);
      flyCoin(coinsHook[1], hand, [PAY.coin[0], PAY.coin[1], 0], (t - (B.coins - .05)) / .45, 21);
      const lk = pop(t, B.locked - .1, .3) * (1 - ramp(B.which - .7, B.which - .3, t));
      lock.scale.setScalar(Math.max(.001, lk)); lock.rotation.z = Math.sin(t * 20) * .05 * lk; shackle.position.y = .065;
      // keypad + LCD story
      let lit = '';
      if (t > B.button - .15 && t < B.drops + .8) lit = 'B3';
      if (t > B.choose - .1 && t < B.choose + .35) lit = 'B';
      else if (t > B.choose + .35 && t < B.motor) lit = 'B3';
      setKeypad(lit);
      const credit = t < B.coins ? 0 : t < B.drops ? 2 : t < B.credit - .3 ? 0 : t < B.credit + .9 ? Math.round(20 * smooth((t - (B.credit - .3)) / 1.2)) / 10 : t < B.motor ? 2 : t < B.restore ? .5 : t < B.design ? 2 : .5;
      if (t > B.button - .15 && t < B.drops + 1.6) setLcd('B3 $1.50', 'VENDING…');
      else if (t > B.choose && t < B.motor + .5) setLcd(t > B.choose + .35 ? 'B3 $1.50' : 'B_', `CREDIT $${credit.toFixed(2)}`);
      else if (t > B.restore - .1 && t < B.design) setLcd('REFUND', `CREDIT $${credit.toFixed(2)}`);
      else setLcd(credit ? `$${credit.toFixed(2)}` : 'INSERT', credit ? 'MAKE SELECTION' : 'COINS · CARD');
      // coin validator: real coin (accepted) then a fake washer (rejected, escorted out)
      railCoin(coinMain, B.coinsIn - .25, B.validator + .25, B.physical + .65, false, t);
      railCoin(fakeCoin, B.physical + .05, B.physical + .45, B.reject - .02, true, t);
      const scanA = win(t, B.validator + .2, B.physical + .6, .1, .1), scanB = win(t, B.physical + .55, B.reject, .05, .1);
      coils2.forEach((c, i) => { const s = Math.max(scanA * (.5 + .5 * Math.sin(t * 30 + i * 2)), 0); c.material.emissive.setRGB(scanB > .1 ? scanB : s * .2, s * .9, s * .3); });
      // accept gate: solenoid energises only for the genuine coin (flap swings up, plunger pulls in)
      const tAcc = B.physical + .65, gOpen = win(t, tAcc - .08, tAcc + .3, .08, .12);
      gate.rotation.x = .25 - 1.45 * gOpen; plunger.position.z = TUBE.z - .027 - .006 * gOpen; solM.emissive.setRGB(.5 * gOpen, .25 * gOpen, 0);
      // bill: gripped by the rollers → over the scan line + magnetic head → cassette → pushed onto the stack
      const bu = t - (B.bills - .05);
      bill.visible = bu > 0;
      const P_UP = BILL_Y + .0035, P_DN = STACK_TOP + .0012 + .0028;           // push-plate stroke (centre heights)
      let zB = .1, pz = 0;
      if (bu < .45) zB = .1 - .17 * smooth(bu / .45);
      else if (bu < 1.4) zB = -.07 - .09 * smooth((bu - .45) / .95);
      else if (bu < 1.9) zB = -.16 + (CZ + .16) * smooth((bu - 1.4) / .5);
      else { zB = CZ; pz = bu < 2.3 ? smooth((bu - 1.9) / .35) : 1 - smooth((bu - 2.4) / .35); }
      pusher.position.y = P_UP - (P_UP - P_DN) * pz;
      const yB = bu < 1.9 ? BILL_Y : bu < 2.3 ? pusher.position.y - .0028 : STACK_TOP + .0012;
      if (bill.visible) bill.position.set(.43, yB, zB);
      const fed = bu <= 0 ? 0 : clamp(.1 - Math.max(zB, -.23), 0, .33);           // metres of bill pulled through
      rollers.forEach(r => { r.rotation.x = r.userData.side * fed / .005; });
      scanBar.visible = t > B.scanned - .1 && t < B.scanned + 1.0;
      if (scanBar.visible) scanBar.material.color.setRGB(.3, .7 + .3 * Math.sin(t * 40), .55);
      scanLeds.material.color.setRGB(.1, .35 + .5 * win(t, B.scanned - .1, B.scanned + 1, .05, .1), .2);
      // card: phone taps, rings pulse, the 4 status lights fill up, all green on APPROVED
      const ph = win(t, B.card - .5, B.controller - .3, .35, .35);
      phone.visible = ph > .01; phone.position.set(PAY.card[0] + .02, PAY.card[1] + .01, .03 + .25 * (1 - smooth(ph)) + .012 * Math.max(0, Math.sin((t - B.card) * 6)) * (t < B.approval ? 1 : 0)); phone.rotation.set(-.05, -.2 * (1 - ph), .08);
      cardRings.forEach((r, i) => { const u = ((t - B.card) * 1.6 - i * .33) % 1, on = t > B.card && t < B.approval + .3; r.scale.setScalar(on ? Math.max(.001, .4 + u) : .001); r.material.opacity = on ? .9 * (1 - u) : 0; });
      phoneScreen.material.map = TX.sign(t > B.approval ? 'PAID ✓' : 'PAY', {w: 128, h: 256, bg: t > B.approval ? '#2a9a4a' : '#1d6fd8', ink: '#ffffff', size: 40});
      const lit4 = t < B.card ? 0 : t < B.approval ? 1 + Math.floor(3 * (t - B.card) / (B.approval - B.card)) : t < B.controller + .6 ? 4 : 0;
      cardLeds.forEach((l, i) => { const on = i < lit4; l.material.color.setRGB(on ? .25 : .08, on ? 1 : .2, on ? .45 : .1); });
      // signals to the controller + manager face
      pulse(pulses[0], PATHS.coin, (t - (B.signal - .7)) / .7);
      pulse(pulses[1], PATHS.bill, (t - (B.signal - .55)) / .7);
      pulse(pulses[2], PATHS.card, (t - (B.signal - .35)) / .6);
      pulse(pulses[3], PATHS.beam, (t - (B.interrupts + .25)) / 1.3);
      pulse(pulses[4], PATHS.beam, (t - (B.again + .55)) / 1.3);
      const sigWin = win(t, B.signal, B.credit + 1, .1, .3);
      leds.forEach((l, i) => { const on = Math.max(sigWin * (Math.sin(t * 16 + i) > 0 ? 1 : .2), win(t, B.registers, B.delivery + 1, .1, .3) * (i === 3 ? 1 : .2), win(t, B.power - .2, B.shelf, .1, .3) * (i === 1 ? 1 : 0)); l.material.color.setRGB(.15 + .2 * on, .25 + .75 * on, .15 + .3 * on); });
      // manager expressions: looks toward whatever it is thinking about
      const look = t < B.choose ? [0, 0] : t < B.power ? [.004, .003] : t < B.clever ? [-.006, -.004] : t < B.product ? [0, -.005] : [.0, 0];
      eyesLook(mgr.pupils, look[0] + (t > B.product && t < B.again ? Math.sin(t * 3) * .004 : 0), look[1]);
      const impatient = win(t, B.product, B.again, .2, .2);
      mgr.brows.forEach((b, i) => { b.rotation.z = (i ? 1 : -1) * (.35 * impatient - .2 * win(t, B.power, B.motor + 1, .1, .2)); });
      mgr.mouth.rotation.z = impatient > .4 ? 0 : PI;
      // power to the ONE motor: the hot path fills toward B3
      const fill = clamp((t - B.power) / (B.motor - B.power)) * (1 - ramp(B.clever, B.clever + .5, t));
      hotSegs.forEach((s, i) => { s.visible = fill > 0 && i / hotSegs.length <= fill; });
      pulse(pulses[5], hotPath, fill < 1 ? fill : -1);
      // IR beams: off → on at "beam"; broken where a bag crosses; glow sheet in the sensor chapter
      const beamOn = Math.max(win(t, B.beam - .15, B.design, .2, .4), win(t, B.sensors - .1, B.together, .1, .3), win(t, B.drop + .2, B.compartment, .1, .2) * .6);
      haloMat.uniforms.uOpacity.value = .45 * beamOn; coreMat.opacity = .95 * beamOn;
      const near = beamOn > .02 ? products.filter(p => p.visible && Math.abs(p.position.y - BEAM.y) < .12 && Math.abs(p.position.z - BEAM.z) < .12) : [];
      beams.forEach((b, i) => {
        const z = b.userData.z; let cut = null;
        for (const p of near) { const c = beamCut(p, z); if (c !== null && c < BEAM.x1 && (cut === null || c < cut)) cut = c; }
        const x1 = cut === null ? BEAM.x1 + .006 : Math.max(BEAM.x0 + .002, cut);
        b.visible = beamOn > .02;
        b.position.set((BEAM.x0 + x1) / 2, BEAM.y, z); b.scale.set(1, Math.max(.001, x1 - BEAM.x0), 1);
        emLed[i].material.color.setRGB(.25 + .75 * beamOn, .06 + .3 * beamOn, .06 + .2 * beamOn);
        emGlow[i].material.opacity = .9 * beamOn;
        hitGlow[i].visible = beamOn > .02 && cut !== null; hitGlow[i].position.set(x1 - .001, BEAM.y, z); hitGlow[i].material.opacity = beamOn;
        const rx = cut === null ? beamOn : 0; rxLed[i].material.color.setRGB(.06, .2 + .8 * rx, .06);
      });
      // pickup flap swings in when the customer reaches; the bin bag goes to the hand
      flapG.rotation.x = -.9 * Math.max(win(t, B.fell + .1, B.open - .2, .25, .25), win(t, B.together + .2, B.deliver + .5, .3, .35));
      baffle.rotation.x = flapG.rotation.x / .9 * PI / 2;                     // anti-theft baffle closes the drop gap while the flap is open
      // refrigeration
      const cool = win(t, B.refrigerated - .2, B.glass + .5, .3, .5);
      blades.rotation.y = t * 25 * cool;
      compressor.position.y = ANCHORS.compressor[1] + Math.sin(t * 90) * .0012 * cool;
      fluid.forEach((f, i) => { f.visible = cool > .02; if (!f.visible) return; const u = (i / fluid.length + t * .12) % 1; f.position.fromArray(along(refrigerantLoop, u)); const hot = u < .55 ? 1 - u / .55 * .3 : .2; f.material.color.setRGB(.3 + .7 * hot, .3 + .2 * hot, 1 - .7 * hot); f.scale.setScalar(cool); });
      const airOn = win(t, B.cooling - .2, B.glass + .4, .3, .5);
      air.forEach((a, i) => { a.visible = airOn > .02; if (!a.visible) return; const u = (i / air.length + t * .07) % 1; a.position.fromArray(along(AIR_PATH, u)); a.position.x += Math.sin(i * 7.3) * .18; a.scale.setScalar(airOn * (.7 + .5 * Math.sin(i))); });
      airM.opacity = .5 * airOn;
      heat.forEach((h, i) => { h.visible = cool > .02; if (!h.visible) return; const u = (i / heat.length + t * .3) % 1; h.position.set(-.45 + (i * .137 % 1) * .6, .2 + (i * .29 % 1) * .3 + u * .15, M.z0 - .03 - u * .25); h.scale.setScalar(cool * (1 - u)); });
      // the little team: googly eyes pop on at their word, look around, pop off when the shell closes
      const teamT = {validators: B.validators, motors: B.motors, spirals: B.spirals, sensors: B.sensors};
      for (const [k, list] of Object.entries(team)) list.forEach((e, i) => { const s = pop(t, teamT[k] - .1 + i * .06, .3) * (1 - ramp(B.together - .3, B.together, t)); e.scale.setScalar(Math.max(.001, s)); e.rotation.z = Math.sin(t * 3 + i) * .15; });
      // signal-chapter glow on the board's CPU face
      const cpuGlow = Math.max(win(t, B.controller, B.credit + 1, .2, .3), win(t, B.registers, B.delivery + .6, .1, .3), win(t, B.computers, B.together, .1, .3));
      tie.rotation.z = Math.sin(t * 6) * .1 * cpuGlow;
    },
  };
}
