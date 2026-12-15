// The snack machine, inside and out. Everything animated is a pure function of narration time t.
//  • cabinet shell (x-rays to a ghost + cyan outline from "open this vending machine" until "together")
//  • 5 trays × 4 lanes of real helical spirals; snacks sit between the turns and advance when a coil turns
//  • per-lane vend motor + gearbox (hero motor B3 has a see-through housing, rotor and gears)
//  • pay column: coin validator (rail, sensor coils, accept gate, reject path), bill validator + stacker,
//    contactless reader, LCD, keypad; controller PCB with a little office-manager face; wiring harness
//  • drop path: infrared emitter/receiver bars, sloped delivery chute, pickup bin + flap
//  • refrigeration (compressor, condenser, evaporator + fan, refrigerant loop, cold-air flow)
import {T, mat, mesh, box, ball, rod, batch} from './kit.js';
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
  C: {pitch: .066, kinds: ['choco', 'choco', 'cookie', 'choco']},
  D: {pitch: .088, kinds: ['cookie', 'cookie', 'choco', 'cookie']},
  E: {pitch: .125, kinds: ['water', 'soda', 'water', 'soda']},
};
const DIMS = {   // w, h, d  (bottles: radius, height)
  chips: [.122, .175, .044], chips2: [.122, .175, .044], candy: [.1, .14, .036],
  choco: [.13, .085, .024], cookie: [.118, .118, .05], water: [.031, .2], soda: [.031, .2],
};
export const productHeight = kind => DIMS[kind][1];

// ── shared timing helpers (also used by tools/sfx-cues.mjs through world exports) ────────────────────
/** Revolutions of a lane's coil at time t. */
export function laneRev(row, lane, t) {
  if (row === HERO.row && lane === HERO.lane) return smooth((t - SPIN.hook[0]) / (SPIN.hook[1] - SPIN.hook[0])) + smooth((t - SPIN.main[0]) / (SPIN.main[1] - SPIN.main[0]));
  if (row === STUCK.row && lane === STUCK.lane)   // a turn that leaves the bag hanging, then the retry turn
    return .62 * smooth((t - (B.product - 1.3)) / 1.1) + .55 * smooth((t - (B.again - .55)) / .75);
  return 0;
}
/** Hero bag k=0 (hook vend) and k=1 (explained vend): pose {x,y,z,rx,ry,visible,phase}. */
const g = 9.81;
const HOOK_FREEZE = [4.86, 6.05];                 // the dramatic freeze holds the falling bag mid-air
const hookClock = t => t < HOOK_FREEZE[0] ? t : t < HOOK_FREEZE[1] ? HOOK_FREEZE[0] : t - (HOOK_FREEZE[1] - HOOK_FREEZE[0]);
export const hookLand = HOOK_FREEZE[1] + .5;
export function fallPose(row, lane, kind, k, t, slow = 1, chuteAt = null) {
  // generic: rest on the tray, ride the coil, tip at the edge, fall (time-scaled), land on the chute, slide
  const P = STOCK[row].pitch, [w, h] = DIMS[kind], x = LANES[lane], y0 = ROWS[row] + h / 2;
  const rev = laneRev(row, lane, t);
  const z = TRAY.z1 - P * (k + .5) + P * rev;
  return {x, y: y0, z, rx: 0, h, w};
}
// hero vend timelines (seconds): tipping starts when the coil has pushed the bag past the edge
const HV = {
  hook: {k: 0, tip: SPIN.hook[1] - .28, drop: B.drops, slow: 1, land: null},
  main: {k: 1, tip: B.loses - .1, drop: B.drop, slow: .42, land: null},
};
const yRow = ROWS[HERO.row] + DIMS.chips[1] / 2;
const chuteY = z => CHUTE.yTop + (CHUTE.yBot - CHUTE.yTop) * (z - CHUTE.zTop) / (CHUTE.zBot - CHUTE.zTop);
const SLOPE = Math.atan2(CHUTE.yTop - CHUTE.yBot, CHUTE.zTop - CHUTE.zBot);   // chute angle (rad)
/** Fall + slide of a vended bag. u = seconds since drop (on the bag's own clock). */
function dropPath(u, xLane, h, d, slideDur) {
  const H = yRow - (chuteY(GAP_Z) + d / 2 + .01), tf = Math.sqrt(2 * H / g);
  if (u < tf) {   // free fall in the front gap, tumbling forward onto its back
    const k = u / tf;
    return {x: xLane, y: yRow - .5 * g * u * u, z: TRAY.z1 + (GAP_Z - TRAY.z1) * smooth(k * 1.6), rx: .55 + (PI / 2 - .55 + SLOPE * 0) * smooth(k), phase: 'fall', k};
  }
  const s = clamp((u - tf) / slideDur), e = s < .82 ? smooth(s / .82) * .97 : .97 + .03 * Math.sin((s - .82) / .18 * PI);   // slide + tiny bounce
  const z = GAP_Z + (CHUTE.zBot + .06 - GAP_Z) * e;
  return {x: xLane, y: chuteY(z) + d / 2 + .004, z, rx: PI / 2 + SLOPE, phase: s < 1 ? 'slide' : 'rest', k: s};
}
export function heroBag(which, t) {
  const v = HV[which], P = STOCK.B.pitch, [w, h, d] = DIMS.chips, x = LANES[HERO.lane];
  const ct = which === 'hook' ? hookClock(t) : t;
  if (ct < v.tip) { const rev = laneRev('B', HERO.lane, which === 'hook' ? ct : t); return {x, y: yRow, z: TRAY.z1 - P * (v.k + .5) + P * rev, rx: 0, phase: 'shelf'}; }
  if (ct < v.drop) {   // tipping over the front edge (pivot at the front-bottom corner)
    const k = smooth((ct - v.tip) / (v.drop - v.tip)), a = .55 * k, zEdge = TRAY.z1 + .004;
    const cy = ROWS.B + Math.cos(a) * h / 2, cz = zEdge - Math.cos(a) * d / 2 + Math.sin(a) * h / 2 * .9;
    return {x, y: cy, z: cz, rx: a, phase: 'tip', k};
  }
  const u = (ct - v.drop) * (which === 'hook' ? 1 : v.slow);
  const slide = which === 'hook' ? .35 : 1.25;
  return dropPath(u, x, h, d, slide);
}
/** Seconds (narration) when the explained bag crosses the beam plane / lands in the bin. */
export function heroEvents() {
  const ev = {}; let prev = heroBag('main', B.drop);
  for (let t = B.drop; t < B.drop + 6; t += .005) {
    const p = heroBag('main', t);
    if (!ev.beam && p.y < BEAM.y) ev.beam = t;
    if (!ev.chute && p.phase === 'slide') ev.chute = t;
    if (!ev.rest && p.phase === 'rest') { ev.rest = t; break; }
    prev = p;
  }
  return ev;
}
// sensor-chapter replay: the same fall re-run through the beams, slower
export const REPLAY = {t0: B.falling - .45, slow: .3};
export function replayBag(t) {
  const u = (t - REPLAY.t0) * REPLAY.slow, [w, h, d] = DIMS.chips;
  if (u < 0 || u > .62) return null;
  return dropPath(u, LANES[HERO.lane], h, d, 1.25);
}
// stuck bag B4: rides out to a hanging tilt, clings, then the retry turn drops it
export function stuckBag(t) {
  const P = STOCK.B.pitch, [w, h, d] = DIMS.candy, x = LANES[STUCK.lane], y0 = ROWS.B + h / 2;
  const rev = laneRev('B', STUCK.lane, t), z = TRAY.z1 - P * .5 + P * rev;
  const tDrop = B.again + .28;
  if (t < tDrop) {
    const over = clamp((z - (TRAY.z1 - d / 2)) / .05);   // how far past the edge
    const wobble = t > B.product - .1 ? Math.sin(t * 13) * .05 * win(t, B.product, B.again - .5, .2, .2) : 0;
    return {x, y: y0 - over * .02, z: Math.min(z, TRAY.z1 + .03), rx: over * .7 + wobble, phase: 'cling'};
  }
  const u = t - tDrop, yy = y0 - .5 * g * u * u;
  if (yy < BIN.y0 + .05) return null;
  return {x, y: yy, z: GAP_Z, rx: .7 + u * 5, phase: 'fall'};
}

// ── build helpers ─────────────────────────────────────────────────────────────────────────────────
function ghostMat(color, rough = .45, metal = .35) {   // fresh (animated opacity) — never cached
  return new T.MeshStandardMaterial({color, roughness: rough, metalness: metal, transparent: true, opacity: 1});
}
function puffyBag(w, h, d) {
  const geo = new T.BoxGeometry(1, 1, 1, 8, 10, 2), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const crimp = Math.abs(y) > .42 ? .12 : 1 - .55 * (2 * Math.abs(x)) ** 3;
    const puff = Math.sqrt(Math.max(0, 1 - (2 * y) ** 6)) * crimp;
    p.setXYZ(i, x * w * (1 - .05 * Math.abs(y)), y * h, z * d * Math.max(.12, puff));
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
function gearGeo(r, teeth, depth) {
  const s = new T.Shape(), n = teeth * 4;
  for (let i = 0; i <= n; i++) { const a = i / n * TAU, q = i % 4, rr = q === 1 || q === 2 ? r : r * .82; i ? s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  const hole = new T.Path(); hole.absarc(0, 0, r * .18, 0, TAU, true); s.holes.push(hole);
  const geo = new T.ExtrudeGeometry(s, {depth, bevelEnabled: false, curveSegments: 4}); geo.translate(0, 0, -depth / 2); return geo;
}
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
  bill: [[.43, 1.0, -.25], [.45, 1.0, -.36], [.45, 1.46, -.36], [.42, 1.52, -.345]],
  card: [[.38, 1.47, -.07], [.38, 1.47, -.2], [.4, 1.5, -.33]],
  beam: [[.205, .585, -.07], [.29, .585, -.12], [.29, .6, -.4], [.29, 1.45, -.4], [.33, 1.52, -.345]],
  motor: (row, lane) => [[.31, 1.7, -.345], [.31, 1.81, -.4], [.21, 1.81, -.81], [LANES[lane] + .05, 1.81, -.815], [LANES[lane] + .05, ROWS[row] + .104, -.815], [LANES[lane] + .02, ROWS[row] + .104, -.8]],
};
export const ANCHORS = {   // callout / HUD anchors
  board: BOARD, coinCoils: [.3, .955, -.16], coinSlot: [PAY.coin[0], PAY.coin[1], .005], billSlot: [PAY.bill[0], PAY.bill[1], .005],
  billScan: [.43, 1.03, -.12], card: [PAY.card[0], PAY.card[1], .01], keypad: [PAY.keypad[0], PAY.keypad[1], .01], display: [PAY.display[0], PAY.display[1], .01],
  ret: [PAY.ret[0], PAY.ret[1], .01], cashbox: [.37, .3, -.28],
  motorB3: [LANES[HERO.lane], ROWS.B + .104, MOTOR_Z], gearB3: [LANES[HERO.lane], ROWS.B + .085, -.748],
  spiralB3: [LANES[HERO.lane] + .045, ROWS.B + .09, -.3], spiralC: [LANES[1] + .05, ROWS.C + .07, -.25],
  emitter: [BEAM.x0 + .005, BEAM.y, BEAM.z], receiver: [BEAM.x1 + .02, BEAM.y, BEAM.z], chute: [-.15, .38, -.25], bin: [-.15, .28, -.03],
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
  const bagGeo = {}; const geoFor = kind => bagGeo[kind] ||= (() => {
    const d = DIMS[kind];
    if (kind === 'water' || kind === 'soda') return null;
    if (kind === 'choco' || kind === 'cookie') return new T.BoxGeometry(...d);
    return puffyBag(...d);
  })();
  function bottle(parent, kind) {
    const gr = new T.Group(); parent.add(gr);
    const clear = new T.MeshStandardMaterial({color: kind === 'soda' ? 0x5a1a12 : 0xd6f1ff, roughness: .08, metalness: 0, transparent: true, opacity: kind === 'soda' ? .92 : .55});
    mesh(gr, new T.CylinderGeometry(.031, .031, .13, 18), clear, [0, -.035, 0]);
    mesh(gr, new T.CylinderGeometry(.012, .031, .05, 18), clear, [0, .055, 0]);
    mesh(gr, new T.CylinderGeometry(.0135, .0135, .018, 14), mat(kind === 'soda' ? 0xc4202c : 0x2a7fd0, .4, .1), [0, .089, 0]);
    const label = mesh(gr, new T.CylinderGeometry(.0318, .0318, .06, 24, 1, true), new T.MeshStandardMaterial({map: TX.wrapper(kind), roughness: .5}), [0, -.03, 0]);
    const frost = mesh(gr, new T.CylinderGeometry(.034, .034, .15, 16, 1, true), new T.MeshStandardMaterial({color: 0xeaf6ff, roughness: .9, transparent: true, opacity: 0, depthWrite: false}), [0, -.02, 0]);
    gr.userData.frost = frost.material; return gr;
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
      coils[row + lane] = {group: cg, mesh: coilMesh, row, lane};
      // motor + gearbox (hero motor gets a see-through housing and visible rotor/gears)
      const mg = new T.Group(); root.add(mg); mg.position.set(LANES[lane], y + SPIRAL.lift, MOTOR_Z);
      const hero = row === HERO.row && lane === HERO.lane;
      const housingM = hero ? new T.MeshStandardMaterial({color: 0x3a4250, roughness: .45, metalness: .5, transparent: true}) : motorM;
      const can = mesh(mg, new T.CylinderGeometry(.022, .022, .05, 20), housingM, [0, .042, -.012]); can.rotation.x = PI / 2;
      box(mg, housingM, [0, .02, .02], [.07, .085, .022]);   // gearbox case
      const glow = mesh(mg, new T.SphereGeometry(.006, 10, 8), glowMat(0x333333), [.026, .07, .032]);   // status LED
      const glowMatL = glow.material;
      const gearBig = mesh(mg, gearGeo(.03, 14, .006), mat(0xd8b25a, .35, .8), [0, 0, .02]);
      const gearSmall = mesh(mg, gearGeo(.012, 7, .006), mat(0xe0e4ea, .3, .85), [0, .042, .02]);
      let rotor = null;
      if (hero) {
        rotor = new T.Group(); mg.add(rotor); rotor.position.set(0, .042, -.012);
        const rm = mesh(rotor, new T.CylinderGeometry(.014, .014, .04, 12), mat(0xb87333, .35, .8)); rm.rotation.x = PI / 2;
        for (let i = 0; i < 3; i++) { const bar = box(rotor, mat(0x8a5a2a, .4, .6), [0, 0, 0], [.03, .004, .042]); bar.rotation.z = i * PI / 3; }
        for (const s of [-1, 1]) { const mag = box(mg, mat(0x9a2a2a, .5, .3), [s * .019, .042, -.012], [.005, .024, .04]); mag.userData.keep = true; }
        rod(mg, mat(0xd0d4da, .3, .9), [0, .042, -.04], [0, .042, .025], .0025);
      }
      rod(mg, mat(0xd0d4da, .3, .9), [0, 0, .015], [0, 0, .045], .004);   // output shaft → coil coupling
      motors[row + lane] = {group: mg, gearBig, gearSmall, rotor, glow: glowMatL, housingM: hero ? housingM : null, row, lane};
      // snacks between the turns
      const n = Math.floor((SPIRAL.z1 - SPIRAL.z0 - .01) / st.pitch);
      for (let k = 0; k < n; k++) {
        let o;
        if (kind === 'water' || kind === 'soda') o = bottle(root, kind);
        else o = mesh(root, geoFor(kind), prodMat(kind));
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
  // coin validator: housing (clear cover), inclined rail, two sensor coils, accept gate, cash tube, reject path
  const coinG = new T.Group(); root.add(coinG);
  box(coinG, mat(0x1d232c, .5, .3), [.3, .955, -.16], [.006, .2, .22]);                          // back plate
  const coverM = new T.MeshStandardMaterial({color: 0xbfe6ff, roughness: .1, transparent: true, opacity: .16, depthWrite: false});
  box(coinG, coverM, [.318, .955, -.16], [.004, .2, .22]);
  rod(coinG, steel, [.309, 1.03, -.05], [.309, .9, -.25], .003);                                // rail
  const coils2 = [-.13, -.18].map(z => { const c = mesh(coinG, new T.TorusGeometry(.022, .005, 8, 24), new T.MeshStandardMaterial({color: 0xb87333, roughness: .35, metalness: .7, emissive: 0x000000}), [.309, 1.03 + (z + .05) * .65 + .012, z]); c.rotation.y = PI / 2; return c; });
  const gate = box(coinG, mat(0xe0b040, .4, .5), [.309, .895, -.255], [.012, .004, .03]);
  rod(coinG, mat(0x8a96a4, .4, .5), [.309, .88, -.26], [.309, .38, -.26], .016).material = new T.MeshStandardMaterial({color: 0xbfe6ff, roughness: .1, transparent: true, opacity: .2, depthWrite: false});   // cash tube (clear)
  polyline(coinG, steel, [[.309, .89, -.27], [.36, .84, -.1], [.38, .81, -.02]], .003);           // reject path to the return cup
  box(root, mat(0x5a6470, .45, .6), [.37, .26, -.28], [.2, .2, .3]);                              // cashbox
  mesh(root, new T.PlaneGeometry(.12, .045), new T.MeshBasicMaterial({map: TX.sign('CASHBOX', {w: 256, h: 96, bg: '#2a3140', ink: '#ffd25a', size: 44})}), [.37, .3, -.129]);
  const mkCoin = (fake) => { const c = mesh(root, new T.CylinderGeometry(.012, .012, .0025, 24), fake ? mat(0x8a8f96, .55, .5) : brass); c.rotation.z = PI / 2; if (fake) { const hole = mesh(c, new T.CylinderGeometry(.005, .005, .003, 16), mat(0x111111, .8, 0)); } return c; };
  const coinsHook = [mkCoin(false), mkCoin(false)], coinMain = mkCoin(false), fakeCoin = mkCoin(true);
  const fakeFace = new T.Group(); fakeCoin.add(fakeFace); fakeFace.rotation.z = -PI / 2;
  for (const s of [-1, 1]) { ball(fakeFace, mat(0xffffff, .3, 0), [.0016, s * .004, .0035], [.0028, .003, .0028]); box(fakeFace, mat(0x111111), [.0018, s * .004, .0068], [.004, .0012, .0012]).rotation.x = s * .5; }
  // bill validator + stacker
  const billG = new T.Group(); root.add(billG);
  box(billG, mat(0x232a34, .5, .3), [.43, 1.03, -.13], [.13, .06, .2]);
  box(billG, coverM, [.43, 1.065, -.13], [.125, .004, .19]);
  const scanBar = mesh(billG, new T.BoxGeometry(.11, .003, .006), glowMat(0x4dff9a), [.43, 1.061, -.08]);
  box(billG, mat(0x2a3140, .5, .3), [.43, 1.03, -.29], [.12, .12, .1]);
  const bill = mesh(root, new T.PlaneGeometry(.066, .14), new T.MeshStandardMaterial({color: 0x8fcf8a, roughness: .7, side: T.DoubleSide, map: TX.sign('$1', {w: 128, h: 256, bg: '#9ad69a', ink: '#2a6a3a', size: 70})}));
  bill.rotation.x = -PI / 2;
  // contactless reader
  const cardG = new T.Group(); root.add(cardG);
  box(cardG, mat(0x1b2129, .5, .3), [.38, 1.475, -.03], [.14, .12, .05]);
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
  // wiring harness: background wires + a hot overlay for the selected path
  const wireM = mat(0x2b2f36, .6, .1), hotM = glowMat(0xffd23a), sigM = glowMat(0x66e6ff);
  const wires = {};
  for (const row of ROWKEYS) for (let lane = 0; lane < 4; lane++) polyline(stat, wireM, PATHS.motor(row, lane), .0022);
  for (const k of ['coin', 'bill', 'card', 'beam']) polyline(stat, mat(k === 'beam' ? 0x8a2a2a : 0x2b4a6a, .6, .1), PATHS[k], .0024);
  const hotPath = PATHS.motor(HERO.row, HERO.lane), hotSegs = [];
  { const N = 60; let prev = along(hotPath, 0); for (let i = 1; i <= N; i++) { const p = along(hotPath, i / N); const s = rod(root, hotM, prev, p, .0034); s.visible = false; hotSegs.push(s); prev = p; } }
  const pulses = Array.from({length: 6}, () => { const p = mesh(root, new T.SphereGeometry(.008, 10, 8), sigM); p.visible = false; return p; });
  // power supply
  box(stat, mat(0x5a6470, .45, .6), [.38, .5, -.62], [.2, .16, .22]);
  mesh(root, new T.PlaneGeometry(.12, .045), new T.MeshBasicMaterial({map: TX.sign('POWER', {w: 256, h: 96, bg: '#2a3140', ink: '#9fe0ff', size: 44})}), [.38, .5, -.509]);

  // ── drop path: IR sensor bars, beams, chute, bin, flap ──
  const barM = mat(0x22262e, .5, .3);
  box(stat, barM, [BEAM.x0 - .006, BEAM.y, BEAM.z], [.012, .03, .08]);
  box(stat, barM, [BEAM.x1 + .016, BEAM.y, BEAM.z], [.012, .03, .08]);
  const beams = [], emLed = [], rxLed = [];
  for (let i = 0; i < BEAM.count; i++) {
    const z = BEAM.z - .033 + i * .011;
    const b = mesh(root, new T.CylinderGeometry(.0016, .0016, 1, 6), glowMat(0xff2a2a, .85)); b.rotation.z = PI / 2; b.renderOrder = 3; b.userData.z = z; beams.push(b);
    emLed.push(mesh(root, new T.SphereGeometry(.0035, 8, 6), glowMat(0x441010), [BEAM.x0 + .001, BEAM.y, z]));
    rxLed.push(mesh(root, new T.SphereGeometry(.0035, 8, 6), glowMat(0x103010), [BEAM.x1 + .009, BEAM.y, z]));
  }
  const beamGlow = mesh(root, new T.PlaneGeometry(BEAM.x1 - BEAM.x0, .07), new T.MeshBasicMaterial({color: 0xff3020, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false}), [(BEAM.x0 + BEAM.x1) / 2, BEAM.y, BEAM.z]);
  beamGlow.rotation.x = -PI / 2;
  const chuteM = mat(0x9aa3ad, .3, .7);
  const cl = Math.hypot(CHUTE.zTop - CHUTE.zBot, CHUTE.yTop - CHUTE.yBot);
  const chutePlate = box(stat, chuteM, [(CHUTE.x0 + CHUTE.x1) / 2, (CHUTE.yTop + CHUTE.yBot) / 2 - .006, (CHUTE.zTop + CHUTE.zBot) / 2], [CHUTE.x1 - CHUTE.x0, .008, cl]);
  chutePlate.rotation.x = -SLOPE;
  for (const x of [CHUTE.x0, CHUTE.x1]) { const rail = box(stat, mat(0x6d7684, .4, .5), [x, (CHUTE.yTop + CHUTE.yBot) / 2 + .02, (CHUTE.zTop + CHUTE.zBot) / 2], [.006, .05, cl]); rail.rotation.x = -SLOPE; }
  box(stat, mat(0x3a4250, .5, .4), [(CHUTE.x0 + CHUTE.x1) / 2, (CHUTE.yBot + BIN.y0) / 2 - .02, CHUTE.zBot - .03], [CHUTE.x1 - CHUTE.x0, .16, .01]);  // bin back stop
  box(stat, mat(0x2a3140, .55, .3), [(BIN.x0 + BIN.x1) / 2, BIN.y0 - .004, (CHUTE.zBot + 0) / 2], [BIN.x1 - BIN.x0, .008, -CHUTE.zBot]);  // bin floor
  const binLight = new T.PointLight(0xfff0d8, 0, .9, 1.5); binLight.position.set((BIN.x0 + BIN.x1) / 2, .36, -.12); root.add(binLight);
  const flapG = new T.Group(); root.add(flapG); flapG.position.set((BIN.x0 + BIN.x1) / 2, BIN.y1, .004);
  const flapM = new T.MeshStandardMaterial({color: 0x10151f, roughness: .25, metalness: .3, transparent: true, opacity: .82});
  mesh(flapG, new T.BoxGeometry(BIN.x1 - BIN.x0, BIN.y1 - BIN.y0, .008), flapM, [0, -(BIN.y1 - BIN.y0) / 2, 0]);
  mesh(flapG, new T.PlaneGeometry(.3, .05), new T.MeshBasicMaterial({map: TX.sign('PUSH', {w: 256, h: 64, bg: null, ink: '#c9d6e8', size: 40}), transparent: true}), [0, -.05, .005]);
  box(root, mat(0x9aa3ad, .3, .8), [(BIN.x0 + BIN.x1) / 2, BIN.y1 + .008, .006], [BIN.x1 - BIN.x0 + .02, .014, .012]);

  // ── refrigeration ──
  const fridge = new T.Group(); root.add(fridge);
  const compressor = new T.Group(); fridge.add(compressor); compressor.position.fromArray(ANCHORS.compressor);
  mesh(compressor, new T.CylinderGeometry(.06, .065, .1, 20), mat(0x1f4a36, .4, .5), [0, -.03, 0]);
  ball(compressor, mat(0x1f4a36, .4, .5), [0, .02, 0], [.06, .045, .06]);
  for (const s of [-1, 1]) rod(compressor, steel, [s * .02, .05, 0], [s * .02, .09, -.02], .005);
  const condM = mat(0x2b2f36, .5, .6), refrigerantLoop = [];
  { // serpentine condenser on the back (outside the back panel)
    const z = M.z0 - .02, pts = [];
    for (let i = 0; i < 9; i++) { const y = .15 + i * .05; pts.push([-.45, y, z], [.15, y, z]); if (i % 2) pts.reverse; }
    const serp = []; for (let i = 0; i < 9; i++) { const y = .15 + i * .05; if (i % 2 === 0) serp.push([-.45, y, z], [.15, y, z]); else serp.push([.15, y, z], [-.45, y, z]); }
    polyline(fridge, condM, serp, .005);
    for (let i = 0; i < 6; i++) box(fridge, mat(0x3a3f48, .5, .5), [-.45 + i * .12, .35, z - .006], [.004, .44, .004]);
    refrigerantLoop.push([-.3, .3, -.68], [-.3, .3, -.82], [-.45, .15, z], ...serp, [.15, .55, z], [.08, .5, -.8], [.08, .36, -.7], [.02, .36, -.66], [-.08, .36, -.66], [-.2, .3, -.68], [-.3, .3, -.68]);
  }
  const evap = new T.Group(); fridge.add(evap); evap.position.fromArray(ANCHORS.evaporator);
  for (let i = 0; i < 7; i++) box(evap, mat(0xb8c4d0, .3, .8), [-.07 + i * .022, 0, 0], [.004, .09, .14]);
  for (let i = 0; i < 3; i++) rod(evap, mat(0xb87333, .35, .8), [-.08, -.03 + i * .03, -.05], [.08, -.03 + i * .03, -.05], .005);
  const fan = new T.Group(); fridge.add(fan); fan.position.fromArray(ANCHORS.fan);
  mesh(fan, new T.TorusGeometry(.055, .006, 8, 30), mat(0x3a3f48, .5, .4)).rotation.x = PI / 2;
  const blades = new T.Group(); fan.add(blades);
  for (let i = 0; i < 5; i++) { const b = box(blades, mat(0x8fa0b4, .4, .5), [Math.cos(i * TAU / 5) * .028, 0, Math.sin(i * TAU / 5) * .028], [.045, .003, .02]); b.rotation.y = -i * TAU / 5; b.rotation.x = .4; }
  polyline(root, mat(0xb87333, .35, .8), refrigerantLoop, .004);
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
    validators: [googly(root, [.325, 1.0, -.07], .011, [0, 0, 1]), googly(root, [.43, 1.075, -.05], .011, [0, 1, 1])],
    motors: LANES.map(x => googly(root, [x, ROWS.B + .13, -.79], .009, [0, 0, -1])),
    spirals: [googly(root, [LANES[HERO.lane], ROWS.B + .13, -.13], .009, [0, 0, 1])],
    sensors: [googly(root, [BEAM.x0 + .004, BEAM.y + .03, BEAM.z], .008, [1, 0, 0]), googly(root, [BEAM.x1 + .012, BEAM.y + .03, BEAM.z], .008, [-1, 0, 0])],
  };
  batch(stat);

  // ── update ──
  const tmp = new T.Vector3();
  let keypadLit = null, lcdText = null;
  function setKeypad(lit) { if (lit === keypadLit) return; keypadLit = lit; keypadMesh.material.map = TX.keypad(lit); keypadMesh.material.needsUpdate = true; }
  function setLcd(a, b) { const k = a + '|' + b; if (k === lcdText) return; lcdText = k; lcdMesh.material.map = TX.lcd(a, b); lcdMesh.material.needsUpdate = true; }
  function flyCoin(c, from, to, u, spin) { c.visible = u > 0 && u < 1; if (!c.visible) return; const e = smooth(u); c.position.set(from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e + Math.sin(e * PI) * .06, from[2] + (to[2] - from[2]) * e); c.rotation.set(spin * u, 0, PI / 2); }
  const RAIL = [[.309, 1.045, -.03], [.309, 1.03, -.05], [.309, .9, -.25]];
  function railCoin(c, t0, tCoils, tGate, fake, t) {   // coin enters the slot, rolls down the rail, pauses in the coils, then gate
    c.visible = false;
    if (t < t0 || t > tGate + 1.2) return;
    c.visible = true; c.rotation.set(0, PI / 2, PI / 2);
    if (t < tCoils) { const p = along(RAIL, .5 * smooth((t - t0) / (tCoils - t0))); c.position.fromArray(p); c.rotation.x = -(t - t0) * 9; return; }
    if (t < tGate) { const p = along(RAIL, .5 + .5 * smooth((t - tCoils - .55) / (tGate - tCoils - .55))); c.position.fromArray(p); c.rotation.x = -t * 4; return; }
    const u = t - tGate;
    if (!fake) { c.position.set(.309, .89 - 4.9 * u * u, -.26); if (c.position.y < .4) c.visible = false; return; }
    const p = along([[.309, .89, -.27], [.36, .84, -.1], [.38, .81, -.02], [.38, .79, .03]], clamp(u / .55)); c.position.fromArray(p); c.rotation.x = -u * 20;
    c.scale.setScalar(1 + .0 * u);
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
      for (const c of Object.values(coils)) c.group.rotation.z = -TAU * laneRev(c.row, c.lane, t);
      for (const o of products) {
        const {row, lane, k, kind} = o.userData, h = DIMS[kind][1];
        let pose = null;
        if (row === HERO.row && lane === HERO.lane && k <= 1) {
          if (k === 0) { pose = heroBag('hook', t); if (t > B.journey + .3) pose = null; }   // hook bag is taken away before the tour
          else {
            pose = heroBag('main', t);
            const rp = replayBag(t); if (rp && t > REPLAY.t0) pose = rp;           // the instant replay re-runs the fall
            else if (t > REPLAY.t0 && t < B.falling + 2.2) pose = {...heroBag('main', B.drop + 8), hidden: true};
            if (t > B.deliver - .05) pose = null;                                   // in the customer's hand
          }
        } else if (row === STUCK.row && lane === STUCK.lane && k === 0) pose = stuckBag(t);
        else {
          const P = STOCK[row].pitch, rev = laneRev(row, lane, t);
          pose = {x: LANES[lane], y: ROWS[row] + h / 2, z: TRAY.z1 - P * (k + .5) + P * rev, rx: 0};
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
        m.gearBig.rotation.z = -TAU * rev; m.gearSmall.rotation.z = TAU * rev * 2.5; if (m.rotor) m.rotor.rotation.z = TAU * rev * 2.5;
        const isHero = m.row === HERO.row && m.lane === HERO.lane;
        const coord = win(t, B.coordinates - .1 + (ROWKEYS.indexOf(m.row) * 4 + m.lane) * .05, B.coordinates + 1.3, .05, .3) * (.5 + .5 * Math.sin(t * 18 + m.lane));
        const on = Math.max(isHero ? Math.max(win(t, B.motor - .1, SPIN.main[1] + .2, .1, .3), win(t, SPIN.hook[0], SPIN.hook[1], .05, .2)) : 0,
          m.row === STUCK.row && m.lane === STUCK.lane ? Math.max(win(t, B.product - 1.3, B.product - .2, .05, .2), win(t, B.again - .55, B.again + .2, .05, .2)) : 0, coord, win(t, B.motors, B.together, .1, .3) * .7);
        m.glow.color.setRGB(.2 + .8 * on, .2 + .7 * on, .2);
        if (m.housingM) m.housingM.opacity = 1 - .82 * win(t, B.rotates - .5, B.nudging + .6, .3, .4);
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
      railCoin(fakeCoin, B.physical + .05, B.physical + .5, B.reject - .02, true, t);
      const scanA = win(t, B.validator + .2, B.physical + .6, .1, .1), scanB = win(t, B.physical + .55, B.reject, .05, .1);
      coils2.forEach((c, i) => { const s = Math.max(scanA * (.5 + .5 * Math.sin(t * 30 + i * 2)), 0); c.material.emissive.setRGB(scanB > .1 ? scanB : s * .2, s * .9, s * .3); });
      gate.rotation.x = (t > B.reject - .1 && t < B.reject + .6) ? -.6 : 0;
      // bill: in → scan → into the stacker
      const bu = t - (B.bills - .05);
      bill.visible = bu > 0 && t < B.card - .1;
      if (bill.visible) { const zIn = bu < .45 ? .1 - .18 * smooth(bu / .45) : bu < 1.4 ? -.08 - .08 * smooth((bu - .45) / .95) : -.16 - .14 * smooth((bu - 1.5) / .5); bill.position.set(.43, 1.063, zIn); }
      scanBar.visible = t > B.scanned - .1 && t < B.scanned + 1.0; if (scanBar.visible) scanBar.position.z = -.03 - .14 * ((t - B.scanned) / 1.0) % .14;
      // card: phone taps, rings pulse until APPROVED
      const ph = win(t, B.card - .5, B.controller - .3, .35, .35);
      phone.visible = ph > .01; phone.position.set(PAY.card[0] + .02, PAY.card[1] + .01, .03 + .25 * (1 - smooth(ph)) + .012 * Math.max(0, Math.sin((t - B.card) * 6)) * (t < B.approval ? 1 : 0)); phone.rotation.set(-.05, -.2 * (1 - ph), .08);
      cardRings.forEach((r, i) => { const u = ((t - B.card) * 1.6 - i * .33) % 1, on = t > B.card && t < B.approval + .3; r.scale.setScalar(on ? Math.max(.001, .4 + u) : .001); r.material.opacity = on ? .9 * (1 - u) : 0; });
      phoneScreen.material.map = TX.sign(t > B.approval ? 'PAID ✓' : 'PAY', {w: 128, h: 256, bg: t > B.approval ? '#2a9a4a' : '#1d6fd8', ink: '#ffffff', size: 40});
      // signals to the controller + manager face
      pulse(pulses[0], PATHS.coin, (t - (B.signal - .7)) / .7);
      pulse(pulses[1], PATHS.bill, (t - (B.signal - .55)) / .7);
      pulse(pulses[2], PATHS.card, (t - (B.signal - .35)) / .6);
      const beamBreak = heroEvents.cache ||= heroEvents();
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
      let blocker = null;
      for (const p of products) if (p.visible && (p.userData.row === 'B') && Math.abs(p.position.y - BEAM.y) < .1 && p.position.z > BEAM.z - .07) blocker = p;
      const bx = blocker ? blocker.position.x - .075 : BEAM.x1;
      beams.forEach((b, i) => {
        const x1 = Math.max(BEAM.x0 + .002, Math.min(BEAM.x1, bx));
        b.visible = beamOn > .02; b.material.opacity = .85 * beamOn;
        b.position.set((BEAM.x0 + x1) / 2, BEAM.y, b.userData.z); b.scale.set(1, Math.max(.001, x1 - BEAM.x0), 1);
        emLed[i].material.color.setRGB(.25 + .75 * beamOn, .06, .06);
        const rx = blocker ? 0 : beamOn; rxLed[i].material.color.setRGB(.06, .2 + .8 * rx, .06);
      });
      beamGlow.material.opacity = .12 * beamOn;
      // pickup flap swings in when the customer reaches; the bin bag goes to the hand
      flapG.rotation.x = -.9 * Math.max(win(t, B.fell + .1, B.open - .2, .25, .25), win(t, B.together + .2, B.deliver + .5, .3, .35));
      // refrigeration
      const cool = win(t, B.refrigerated - .2, B.glass + .5, .3, .5);
      fan.visible = true; blades.rotation.y = t * 25 * cool;
      compressor.position.y = ANCHORS.compressor[1] + Math.sin(t * 90) * .0012 * cool;
      fluid.forEach((f, i) => { f.visible = cool > .02; if (!f.visible) return; const u = (i / fluid.length + t * .12) % 1; f.position.fromArray(along(refrigerantLoop, u)); const hot = u < .55 ? 1 - u / .55 * .3 : .2; f.material.color.setRGB(.3 + .7 * hot, .3 + .2 * hot, 1 - .7 * hot); f.scale.setScalar(cool); });
      const airOn = win(t, B.cooling - .2, B.glass + .4, .3, .5);
      air.forEach((a, i) => { a.visible = airOn > .02; if (!a.visible) return; const u = (i / air.length + t * .07) % 1; a.position.fromArray(along(AIR_PATH, u)); a.position.x += Math.sin(i * 7.3) * .18; a.scale.setScalar(airOn * (.7 + .5 * Math.sin(i))); });
      airM.opacity = .5 * airOn;
      heat.forEach((h, i) => { h.visible = cool > .02; if (!h.visible) return; const u = (i / heat.length + t * .3) % 1; h.position.set(-.45 + (i * .137 % 1) * .6, .2 + (i * .29 % 1) * .3 + u * .15, M.z0 - .03 - u * .25); h.scale.setScalar(cool * (1 - u)); });
      // the little team: googly eyes pop on at their word, look around, pop off when the shell closes
      const teamT = {validators: B.validators, motors: B.motors, spirals: B.spirals, sensors: B.sensors};
      for (const [k, list] of Object.entries(team)) list.forEach((e, i) => { const s = pop(t, teamT[k] - .1 + i * .06, .3) * (1 - ramp(B.together - .3, B.together, t)); e.scale.setScalar(Math.max(.001, s)); e.userData.pupils.forEach(p => { p.position.x = (p.position.x > 0 ? 1 : -1) * Math.abs(p.position.x) ; }); e.rotation.z = Math.sin(t * 3 + i) * .15; });
      // signal-chapter glow on the board's CPU face
      const cpuGlow = Math.max(win(t, B.controller, B.credit + 1, .2, .3), win(t, B.registers, B.delivery + .6, .1, .3), win(t, B.computers, B.together, .1, .3));
      tie.rotation.z = Math.sin(t * 6) * .1 * cpuGlow;
    },
  };
}
