// Story stations on the branch boardwalk and around comb A. Each beat of the
// narration has a place and a specific action timed to its key word.
import {T, mat, mesh, box, ball, rod, batch} from './kit.js';
import * as TX from './textures.js';
import {bee, swarm} from './bee.js';
import {morphCellGeometry} from './comb.js';
import {DECK_Y, STATIONS, LEAF, LOGO, R, W, DEPTH, cellCenter, BUILD, COMB} from './layout.js';
import {TIMES} from '../story/beats.js';
import {clamp, ramp, smooth, sample, hash, mix} from '../direction/math.js';

const S = STATIONS, Y = DECK_Y;
const textured = (map, opts = {}) => new T.MeshStandardMaterial({map, roughness: .7, metalness: 0, ...opts});
const plane = (parent, map, w, h, pos, rot = [0, 0, 0], opts = {}) => {
  const m = mesh(parent, new T.PlaneGeometry(w, h), textured(map, opts), pos); m.rotation.set(...rot); return m;
};
const hexPrism = (r, h) => { const g = new T.CylinderGeometry(r, r, h, 6); g.rotateY(Math.PI / 6); return g; }; // flat sides front
const bounce = u => { u = clamp(u); return u < .7 ? smooth(u / .7) * 1.08 : 1.08 - .08 * smooth((u - .7) / .3); };
const pop = (t, at, len = .35) => t < at ? 0 : bounce((t - at) / len);

function table(parent, x, z, w, d, h = .78, color = 0xb98a4e) {
  box(parent, mat(color, .7, 0), [x, Y + h, z], [w, .08, d]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) rod(parent, mat(0x6e4a2a, .7, 0), [x + sx * (w / 2 - .1), Y, z + sz * (d / 2 - .1)], [x + sx * (w / 2 - .1), Y + h, z + sz * (d / 2 - .1)], .045);
  return Y + h + .04;
}
function signBoard(parent, text, x, y, z, w = 2.6, h = .55, opts = {}) {
  const g = new T.Group(); g.position.set(x, y, z); parent.add(g);
  box(g, mat(0x7a5230, .7, 0), [0, 0, -.04], [w + .12, h + .12, .06]);
  plane(g, TX.sign(text, {w: 512, h: Math.round(512 * h / w), size: opts.size || 62, bg: opts.bg || '#f6e7b8', ink: opts.ink || '#3a2410'}), w, h, [0, 0, 0]);
  return g;
}

export function buildStations(scene, comb) {
  const group = new T.Group(); group.name = 'stations'; scene.add(group);
  const statics = new T.Group(); group.add(statics);
  const labels = new T.Group(); group.add(labels);   // textured signs: never batched (batch drops UVs)

  // ---------------------------------------------------------------- the boardwalk
  const x0 = -46.5, x1 = 15.8;
  box(statics, mat(0xd8a85a, .7, 0), [(x0 + x1) / 2, Y - .13, 0], [x1 - x0, .26, 6.2]);
  box(statics, mat(0xa8763a, .7, 0), [(x0 + x1) / 2, Y - .1, 3.12], [x1 - x0, .3, .14]);
  box(statics, mat(0xa8763a, .7, 0), [(x0 + x1) / 2, Y - .1, -3.12], [x1 - x0, .3, .14]);
  for (let x = x0 + .6; x < x1; x += 2.4) {
    box(statics, mat(0xc79a50, .75, 0), [x, Y + .003, 0], [.05, .02, 6.1]);  // plank seams
    for (const z of [-2.2, 2.2]) rod(statics, mat(0x7a5230, .7, 0), [x, Y - .25, z], [x, Y - 3.4, z * .4], .09);
  }
  for (const [k, text] of [['architect', 'ARCHITECT'], ['trials', 'SHAPE TRIALS'], ['compare', 'GAP CHECK'], ['meter', 'WAX METER'], ['wax', 'WAX WORKS'], ['ruler', 'DRAWING DEPT.']]) {
    const st = S[k], post = [st.x + st.w / 2 - .4, -2.4];
    rod(statics, mat(0x7a5230, .7, 0), [post[0], Y, post[1]], [post[0], Y + 2.5, post[1]], .05);
    signBoard(labels, text, post[0], Y + 2.75, post[1] + .05, 2.2, .46, {size: 58});
  }

  // ---------------------------------------------------------------- S1 architect office
  const A = S.architect;
  const draft = new T.Group(); draft.position.set(A.x - 2.6, Y, -1.1); group.add(draft);
  rod(draft, mat(0x6e4a2a, .7, 0), [0, 0, 0], [0, 1.0, 0], .06);
  box(draft, mat(0x6e4a2a, .7, 0), [0, .02, 0], [.9, .04, .7]);
  const top = new T.Group(); top.position.y = 1.05; top.rotation.x = -.55; draft.add(top);
  box(top, mat(0xe8dcc0, .7, 0), [0, 0, 0], [1.6, .05, 1.1]);
  plane(top, TX.blueprint(), 1.45, 1.0, [0, .03, 0], [-Math.PI / 2, 0, 0]);
  rod(top, mat(0xb03030, .5, 0), [-.5, .07, .3], [.3, .07, .45], .02);              // pencil
  const easel = new T.Group(); easel.position.set(A.x + .9, Y, -.15); group.add(easel);
  for (const sx of [-1, 1]) rod(easel, mat(0x8a5a30, .7, 0), [sx * .45, 0, .25], [sx * .12, 1.75, -.05], .04);
  rod(easel, mat(0x8a5a30, .7, 0), [0, 0, -.5], [0, 1.6, -.1], .04);
  box(easel, mat(0x8a5a30, .7, 0), [0, .78, .1], [1.0, .06, .18]);
  const sample7 = new T.Group(); sample7.position.set(0, 1.25, .12); sample7.rotation.x = -.12; easel.add(sample7);
  const cellG = new T.CylinderGeometry(.19, .19, .22, 6, 1, true); cellG.rotateX(Math.PI / 2);
  for (const [dx, dy] of [[0, 0], [.33, 0], [-.33, 0], [.165, .285], [-.165, .285], [.165, -.285], [-.165, -.285]]) {
    const m = mesh(sample7, cellG, new T.MeshStandardMaterial({color: 0xf0c050, roughness: .5, side: T.DoubleSide}), [dx, dy, 0]); m.rotation.z = Math.PI / 6 * 0;
    mesh(sample7, new T.CircleGeometry(.17, 6), mat(0xe39a19, .25, 0), [dx, dy, -.04]);
  }
  const board = plane(labels, TX.chalkboard(), 2.0, 1.5, [A.x - .4, Y + 1.85, -2.6]);
  rod(statics, mat(0x6e4a2a, .7, 0), [A.x - 1.3, Y, -2.66], [A.x - 1.3, Y + 1.2, -2.66], .05);
  rod(statics, mat(0x6e4a2a, .7, 0), [A.x + .5, Y, -2.66], [A.x + .5, Y + 1.2, -2.66], .05);
  const lamp = new T.Group(); lamp.position.set(A.x - 3.3, Y, -.4); statics.add(lamp);
  rod(lamp, mat(0x33363a, .5, .4), [0, 0, 0], [0, 1.9, 0], .04); rod(lamp, mat(0x33363a, .5, .4), [0, 1.9, 0], [.45, 1.75, .2], .035);
  mesh(lamp, new T.ConeGeometry(.22, .3, 16, 1, true), mat(0x2f6b4f, .5, .2), [.48, 1.62, .22]);
  const magnifier = new T.Group(); group.add(magnifier);
  mesh(magnifier, new T.TorusGeometry(.16, .025, 8, 24), mat(0x8a5a2a, .4, .3), [0, 0, 0]);
  mesh(magnifier, new T.CircleGeometry(.15, 24), new T.MeshStandardMaterial({color: 0xddeeff, transparent: true, opacity: .35, roughness: .05}), [0, 0, 0]);
  rod(magnifier, mat(0x5a3a1e, .6, 0), [0, -.16, 0], [0, -.42, 0], .03);

  // ---------------------------------------------------------------- S2 shape trials
  const B = S.trials, trialTop = table(statics, B.x, .2, 3.6, 2.2);
  const tray = new T.Group(); tray.position.set(B.x - .35, trialTop, .2); group.add(tray);
  const TR = .3, TW = Math.sqrt(3) * TR, slots = [];
  for (let q = -2; q <= 2; q++) for (let r = -2; r <= 2; r++) {
    if (Math.abs(q + r) > 2) continue;
    slots.push([TW * (q + r / 2), 1.5 * TR * r, Math.abs(q) + Math.abs(r) + Math.abs(q + r)]);
  }
  box(tray, mat(0xe9d9b0, .7, 0), [0, .01, 0], [3.0, .03, 2.6]);
  const redHex = new T.CylinderGeometry(TR * .998, TR * .998, .03, 6);
  for (const [x, z] of slots) mesh(tray, redHex, mat(0xe0453a, .6, 0), [x, .04, z]);
  const pieceH = .1;
  const circles = slots.map(([x, z]) => mesh(tray, new T.CylinderGeometry(TR * .82, TR * .82, pieceH, 28), mat(0x5aa0e0, .45, 0), [x, 3, z]));
  const sqG = new T.BoxGeometry(TR * 1.25, pieceH, TR * 1.25), triG = new T.CylinderGeometry(TR * 1.05, TR * 1.05, pieceH, 3);
  const misfits = slots.map(([x, z], i) => mesh(tray, i % 2 ? sqG : triG, mat(i % 2 ? 0x8fcf5a : 0xb57ad8, .45, 0), [x, 3, z]));
  const hexes = slots.map(([x, z]) => mesh(tray, hexPrism(TR * .985, pieceH), mat(0xf2b234, .35, .05), [x, 3, z]));
  hexes.forEach(h => h.rotation.y = 0);
  const calc = new T.Group(); group.add(calc);
  box(calc, mat(0x2c3036, .5, .2), [0, .08, 0], [.75, .16, 1.0]);
  plane(calc, TX.calcKeys(), .62, .7, [0, .165, .1], [-Math.PI / 2, 0, 0]);
  const calcScreen = plane(calc, TX.calcDisplay('8÷6=?'), .6, .2, [0, .165, -.32], [-Math.PI / 2, 0, 0]);
  const calcErr = plane(calc, TX.calcDisplay('ERROR'), .6, .2, [0, .166, -.32], [-Math.PI / 2, 0, 0]);

  // ---------------------------------------------------------------- S3 gap check board
  const C = S.compare;
  const cboard = new T.Group(); cboard.position.set(C.x, Y, -1.4); group.add(cboard);
  for (const sx of [-1, 1]) rod(cboard, mat(0x7a5230, .7, 0), [sx * 1.25, 0, 0], [sx * 1.25, 3.3, 0], .07);
  box(cboard, mat(0xf3ead2, .7, 0), [0, 2.2, -.05], [2.7, 2.1, .1]);
  const cells = new T.Group(); cells.position.set(0, 2.15, .02); cboard.add(cells);
  const cellScale = .62, mGeo = morphCellGeometry({depth: .22, circleOuter: .405, circleInner: .33, wall: .07});
  const boardCells = [];
  const boardMat = new T.MeshStandardMaterial({color: 0xf0bf4a, roughness: .45});
  for (let r = -2; r <= 2; r++) for (let q = -2; q <= 2; q++) {
    if (Math.abs(q + r) > 2) continue;
    const x = W * (q + r / 2) * cellScale, y = -1.5 * R * r * cellScale;
    mesh(cells, new T.CircleGeometry(R * cellScale * 1.0, 6).rotateZ(Math.PI / 2), mat(0xe0453a, .6, 0), [x, y, .003]);
    const m = mesh(cells, mGeo, boardMat, [x, y, 0], [cellScale, cellScale, 1]); m.morphTargetInfluences = [0];
    mesh(cells, new T.CircleGeometry(.3 * cellScale, 6).rotateZ(Math.PI / 2), mat(0xe39a19, .3, 0), [x, y, .03]);
    boardCells.push({m, d: Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r))});
  }
  const gapsLabel = signBoard(labels, 'RED = WASTED GAPS', C.x, Y + 3.55, -1.32, 2.6, .4, {size: 50, bg: '#fff4d6', ink: '#c8352b'});
  const why = new T.Group(); why.position.set(C.x + 1.75, Y + 3.0, -.6); group.add(why);
  mesh(why, hexPrism(.55, .14).rotateX(Math.PI / 2), mat(0xf2b234, .4, 0), [0, 0, 0]);
  plane(why, TX.sign('?', {w: 128, h: 128, bg: null, ink: '#3a2410', size: 110}), .8, .8, [0, 0, .08], [0, 0, 0], {transparent: true});

  // ---------------------------------------------------------------- S3b wax-saving meter
  const Mx = S.meter;
  const meter = new T.Group(); meter.position.set(Mx.x + .4, Y, -1.2); group.add(meter);
  rod(meter, mat(0x5a5f66, .5, .4), [0, 0, 0], [0, 2.0, 0], .08);
  mesh(meter, new T.CylinderGeometry(.95, .95, .12, 40).rotateX(Math.PI / 2), mat(0x8a6a3a, .5, .3), [0, 2.55, -.07]);
  plane(meter, TX.meterDial(), 1.8, 1.8, [0, 2.55, 0]);
  const needle = new T.Group(); needle.position.set(0, 2.47, .04); meter.add(needle);
  box(needle, mat(0x2a1a10, .5, .2), [0, .38, 0], [.06, .76, .03]); ball(needle, mat(0x2a1a10, .5, .2), [0, 0, .01], .08);
  signBoard(labels, 'WAX-SAVING METER', Mx.x + .4, Y + 3.75, -1.15, 2.4, .38, {size: 48});
  const mTop = table(statics, Mx.x + .2, .9, 3.2, 1.4, .62);
  const cups = [], icons = [];
  const AREA = .55;   // equal storage per cup; wall length is what differs
  [['tri', 3, Math.sqrt(4 * AREA / Math.sqrt(3))], ['sq', 4, Math.sqrt(AREA)], ['hex', 6, Math.sqrt(2 * AREA / (3 * Math.sqrt(3)))]].forEach(([k, sides, a], i) => {
    const circum = sides === 3 ? a / Math.sqrt(3) : sides === 4 ? a / Math.sqrt(2) : a;
    const x = Mx.x - .85 + i * 1.05, cup = new T.Group(); cup.position.set(x, mTop, 1.0); group.add(cup);
    const wallMat = new T.MeshStandardMaterial({color: 0xf0c050, roughness: .45, side: T.DoubleSide, emissive: 0xff6a00, emissiveIntensity: 0});
    const wall = mesh(cup, new T.CylinderGeometry(circum, circum, .55, sides, 1, true), wallMat, [0, .28, 0]);
    wall.rotation.y = sides === 4 ? Math.PI / 4 : sides === 6 ? Math.PI / 6 * 0 : Math.PI / 2;
    const honey = mesh(cup, new T.CylinderGeometry(circum * .96, circum * .96, 1, sides), new T.MeshStandardMaterial({color: 0xe39a19, roughness: .2, emissive: 0x3a1c00, emissiveIntensity: .4}), [0, 0, 0]);
    honey.rotation.y = wall.rotation.y;
    const icon = plane(cup, TX.shapeIcon(k, false), .42, .42, [0, .02, .72], [-Math.PI / 2 + .5, 0, 0]);
    const iconLit = plane(cup, TX.shapeIcon(k, true), .42, .42, [0, .021, .72], [-Math.PI / 2 + .5, 0, 0]);
    cups.push({wall, wallMat, honey, icon, iconLit, sides});
  });

  // ---------------------------------------------------------------- S3c wax works
  const Wx = S.wax;
  const energy = new T.Group(); energy.position.set(Wx.x + 1.6, Y, -.6); group.add(energy);
  rod(energy, mat(0x5a5f66, .5, .4), [0, 0, 0], [0, 1.4, 0], .06);
  box(energy, mat(0x2a2d33, .5, .2), [0, 1.85, 0], [.62, 1.2, .2]);
  box(energy, mat(0x2a2d33, .5, .2), [0, 2.5, 0], [.26, .1, .16]);
  const energyBar = mesh(energy, new T.BoxGeometry(.46, 1, .06), new T.MeshStandardMaterial({color: 0x46c04e, emissive: 0x1d5a20, emissiveIntensity: .6}), [0, 1.85, .1]);
  plane(labels, TX.sign('ENERGY', {w: 256, h: 64, size: 44, bg: '#2a2d33', ink: '#fff2c0'}), .66, .17, [Wx.x + 1.6, Y + 1.13, -.48]);
  const honeyDrop = ball(group, new T.MeshStandardMaterial({color: 0xf0a020, roughness: .15, emissive: 0x5a2a00, emissiveIntensity: .4}), [0, 0, 0], .15);
  const jar = new T.Group(); jar.position.set(Wx.x - 1.3, Y, .3); statics.add(jar);
  mesh(jar, new T.CylinderGeometry(.32, .3, .62, 20), new T.MeshStandardMaterial({color: 0xe8a020, roughness: .2}), [0, .31, 0]);
  mesh(jar, new T.CylinderGeometry(.34, .34, .1, 20), mat(0xc84a2a, .6, 0), [0, .67, 0]);
  plane(labels, TX.sign('HONEY', {w: 256, h: 96, size: 50}), .5, .19, [Wx.x - 1.3, Y + .32, .62]);
  const flakeTray = new T.Group(); flakeTray.position.set(Wx.x + .1, Y, 1.25); statics.add(flakeTray);
  box(flakeTray, mat(0x8a5a30, .7, 0), [0, .04, 0], [1.0, .08, .7]);
  const flakeG = new T.CylinderGeometry(.11, .11, .015, 5);
  const flakeM = new T.MeshStandardMaterial({color: 0xfff4d8, roughness: .3, transparent: true, opacity: .85});
  const flakes = Array.from({length: 8}, () => mesh(group, flakeG, flakeM));

  // ---------------------------------------------------------------- S4 drawing dept (ruler gag)
  const Rx = S.ruler, deskTop = table(statics, Rx.x, .1, 1.8, 1.1, .7);
  plane(group, TX.paperHexes(), 1.1, .8, [Rx.x - .1, deskTop + .006, .2], [-Math.PI / 2, 0, 0]);
  box(statics, mat(0x9a6a3a, .7, 0), [Rx.x, Y + .38, -.9], [.6, .06, .6]);        // stool
  for (const sx of [-1, 1]) rod(statics, mat(0x6e4a2a, .7, 0), [Rx.x + sx * .22, Y, -.9], [Rx.x + sx * .22, Y + .38, -.9], .04);
  const ruler = new T.Group(); group.add(ruler);
  box(ruler, mat(0xf2d27a, .6, 0), [0, 0, 0], [.9, .015, .12]);
  for (let i = 0; i < 9; i++) box(ruler, mat(0x3a2410, .6, 0), [-.4 + i * .1, .009, -.04], [.012, .004, .04]);
  const pencil = new T.Group(); group.add(pencil);
  rod(pencil, mat(0xe8b430, .6, 0), [0, 0, 0], [0, .5, 0], .025); mesh(pencil, new T.ConeGeometry(.025, .08, 8), mat(0x3a2a1a, .6, 0), [0, -.04, 0]).rotation.x = Math.PI;
  const nope = new T.Group(); nope.position.set(Rx.x, deskTop + .9, .3); group.add(nope);
  mesh(nope, new T.TorusGeometry(.75, .09, 10, 40), mat(0xe03a2e, .5, 0), [0, 0, 0]);
  const slash = box(nope, mat(0xe03a2e, .5, 0), [0, 0, 0], [1.45, .17, .1]); slash.rotation.z = Math.PI / 4;

  // ---------------------------------------------------------------- "NATURE AT WORK" sign at the growing edge
  const [bx, by] = cellCenter(BUILD.col, BUILD.row);
  const natureSign = new T.Group(); group.add(natureSign);
  rod(natureSign, mat(0x8a6a3a, .6, 0), [-.9, .3, 0], [-.6, 5, 0], .02); rod(natureSign, mat(0x8a6a3a, .6, 0), [.9, .3, 0], [.6, 5, 0], .02);
  box(natureSign, mat(0x1d1d1d, .6, 0), [0, 0, -.03], [2.1, .7, .05]);
  plane(natureSign, TX.sign('NATURE AT WORK', {w: 512, h: 160, size: 58, bg: '#ffcc1a', ink: '#1d1d1d', border: '#1d1d1d'}), 2.0, .62, [0, 0, 0]);

  // ---------------------------------------------------------------- pantry sign + leaf perch
  const pantrySign = new T.Group(); pantrySign.position.set(9.2, 222.3, 1.2); group.add(pantrySign);
  rod(pantrySign, mat(0x8a6a3a, .6, 0), [-1, .3, 0], [-1, 7, -1], .02); rod(pantrySign, mat(0x8a6a3a, .6, 0), [1, .3, 0], [1, 7, -1], .02);
  box(pantrySign, mat(0x7a5230, .7, 0), [0, 0, -.04], [2.9, .8, .06]);
  plane(pantrySign, TX.sign('THE PANTRY', {w: 512, h: 140, size: 70}), 2.8, .72, [0, 0, 0]);
  const leaf = new T.Group(); leaf.position.set(LEAF.x, LEAF.y, LEAF.z); group.add(leaf);
  const ls = new T.Shape(); ls.moveTo(-2.9, 0); ls.quadraticCurveTo(-.5, 1.9, 2.9, 0); ls.quadraticCurveTo(-.5, -1.9, -2.9, 0);
  const lg = new T.ExtrudeGeometry(ls, {depth: .08, bevelEnabled: false, curveSegments: 16}); lg.rotateX(-Math.PI / 2);
  const lp = lg.attributes.position; for (let i = 0; i < lp.count; i++) { const x = lp.getX(i), z = lp.getZ(i); lp.setY(i, lp.getY(i) + .05 * x * x * .1 + .12 * z * z); }
  lg.computeVertexNormals();
  mesh(leaf, lg, mat(0x5aa83a, .6, 0), [0, -.08, 0]);
  rod(leaf, mat(0x3f7a2a, .6, 0), [-2.9, .02, 0], [2.7, .03, 0], .04);
  rod(group, mat(0x4a3a22, .7, 0), [LEAF.x + 1.2, LEAF.y - .05, LEAF.z - 1.4], [LEAF.x + 2.6, 231, -1.6], .18);   // stalk behind the perch

  // ---------------------------------------------------------------- cast
  const archie = bee(group, {name: 'archie-architect', glasses: true, cap: true});
  const waxie = bee(group, {name: 'waxie-worker', stripe: 2});
  const drafter = bee(group, {name: 'drafter-ruler', stripe: 1, glasses: false});
  const builders = [0, 1, 2].map(i => bee(group, {name: 'builder-' + i, stripe: i % 3, scale: .92}));
  const napper = bee(group, {name: 'napper', stripe: 2, scale: .78});
  const peeker = bee(group, {name: 'peeker', stripe: 1, scale: .78});
  const chain = [0, 1, 2, 3].map(i => bee(group, {name: 'chain-' + i, stripe: i % 3, scale: .9}));
  const zzz = plane(group, TX.zzz(), .9, .9, [0, 0, 0], [0, 0, 0], {transparent: true, depthWrite: false});
  const flyers = swarm(group, 24);
  const chainFlake = mesh(group, flakeG, flakeM);
  const bill = new T.Group(); group.add(bill);
  plane(bill, TX.loanBill(), .6, .8, [0, 0, 0], [0, 0, 0], {side: T.DoubleSide});
  const stampFree = plane(bill, TX.stamp('DEBT FREE', '#1f8a3a'), .62, .24, [0, .02, .01], [0, 0, .25], {transparent: true, depthWrite: false});

  // ---------------------------------------------------------------- Mr. Syn logo (tiles leave the comb)
  const logo = new T.Group(); group.add(logo);
  const tileG = hexPrism(R * .98, .45).rotateX(Math.PI / 2).rotateZ(Math.PI / 6 * 0);
  const tileM = new T.MeshStandardMaterial({color: 0xf2b234, roughness: .3, metalness: .1, emissive: 0x7a3a00, emissiveIntensity: .25});
  const tileEdge = new T.MeshStandardMaterial({color: 0x5a3008, roughness: .5});
  const tiles = comb.logoCells.map((c, i) => {
    const g = new T.Group(); logo.add(g);
    const m = mesh(g, tileG, tileM); m.rotation.z = Math.PI / 6; // pointy-top like the comb
    mesh(g, new T.CylinderGeometry(R * 1.02, R * 1.02, .4, 6, 1, true).rotateX(Math.PI / 2), tileEdge, [0, 0, -.03]).rotation.z = Math.PI / 6;
    const dc = c.col - 0, dr = c.row - 30;
    const [tx, ty] = cellCenter(dc, 30 + dr), [ox, oy] = cellCenter(0, 30);
    return {g, off: [(tx - ox) * 1.18, (ty - oy) * 1.18], from: [c.x, c.y, DEPTH * .5], to: [LOGO.x + (tx - ox) * 1.18, LOGO.y + .9 + (ty - oy) * 1.18, LOGO.z], seed: hash(i, 7)};
  });
  // The honeycomb cluster then transforms into the channel badge: the centre cell sinks into the
  // logo, the other cells spin out into a honeycomb ring around it (top slot left for Archie).
  const BADGE = [LOGO.x, LOGO.y + .9, LOGO.z], LOGO_R = 2.0, RING_R = 2.52;
  const outer = tiles.filter(tl => Math.hypot(...tl.off) > .1).sort((a, b) => Math.atan2(a.off[1], a.off[0]) - Math.atan2(b.off[1], b.off[0]));
  outer.forEach((tl, k) => { const a = Math.PI / 2 + Math.PI / outer.length + k * 2 * Math.PI / outer.length;
    tl.ring = [BADGE[0] + RING_R * Math.cos(a), BADGE[1] + RING_R * Math.sin(a), BADGE[2]]; });
  for (const tl of tiles) if (!tl.ring) { tl.ring = [...BADGE]; tl.centre = true; }
  const coin = new T.Group(); coin.name = 'channel-logo'; group.add(coin); coin.position.set(BADGE[0], BADGE[1], BADGE[2] + .12);
  const logoFace = new T.Mesh(new T.PlaneGeometry(2 * LOGO_R / .985, 2 * LOGO_R / .985),
    new T.MeshBasicMaterial({map: TX.channelLogo(), transparent: true, alphaTest: .5, toneMapped: false, fog: false}));
  logoFace.position.z = .24; coin.add(logoFace);
  mesh(coin, new T.CylinderGeometry(LOGO_R * .995, LOGO_R * .995, .46, 64, 1, true).rotateX(Math.PI / 2), new T.MeshStandardMaterial({color: 0x0a3ccf, roughness: .35, metalness: .2, emissive: 0x06205a, emissiveIntensity: .4}));
  mesh(coin, new T.CircleGeometry(LOGO_R * .995, 64), new T.MeshStandardMaterial({color: 0xf2b234, roughness: .35, emissive: 0x7a3a00, emissiveIntensity: .3}), [0, 0, -.235], [0, Math.PI, 0]);
  const MORPH = TIMES.backdrop - .15;
  const backdrop = plane(group, TX.outroBackdrop(), 60, 60, [LOGO.x, LOGO.y, LOGO.z - 6], [0, 0, 0], {transparent: true, opacity: 0, depthWrite: false, emissive: 0xffffff, emissiveMap: TX.outroBackdrop(), emissiveIntensity: .75, fog: false});
  backdrop.renderOrder = -1;
  const tag = plane(group, TX.tagline('STAY CURIOUS'), 5.4, .67, [LOGO.x, LOGO.y - 4.0, LOGO.z + .3], [0, 0, 0], {transparent: true, depthWrite: false, emissive: 0xffffff, emissiveMap: TX.tagline('STAY CURIOUS'), emissiveIntensity: .12});
  const logoBee = bee(group, {name: 'logo-bee', glasses: true, cap: true, scale: .8});

  batch(statics);

  // ---------------------------------------------------------------- Archie's blocking
  // [t, x, y, z, yaw]; flight between keys whose y differs from the deck.
  const ak = [
    [0, A.x - .9, Y, .45, 1.15], [10.35, A.x - .9, Y, .45, 1.15],
    [10.95, B.x + 1.25, Y, -.95, .25], [17.6, B.x + 1.25, Y, -.95, .25], [18.25, B.x + 1.55, Y, -.75, -.3], [20.3, B.x + 1.55, Y, -.75, -.1],
    [21.05, C.x - 1.75, Y, -.15, .7], [26.0, C.x - 1.75, Y, -.15, .7],
    [27.3, Mx.x - 1.7, Y, .1, .65], [31.6, Mx.x - 1.7, Y, .1, .65], [32.4, -4, 229.4, 4.8, .4],   // dives under the boardwalk, out of the wax-works shot
    [33.4, 19.4, 222, 2.6, -.5], [35.2, 19.2, 216.6, 2.4, -.6], [40.6, 19.0, 216.6, 2.4, -.6], [44, 19.0, 216.6, 2.4, -.6],
    [60.3, 21, 214, 4, -.4], [62.0, LEAF.x + .7, LEAF.y + .35, LEAF.z + .1, .75], [76, LEAF.x + .7, LEAF.y + .35, LEAF.z + .1, .75],
  ];
  const archiePose = t => {
    const p = sample(ak, t, 1, 4), [x, y, z, yaw] = p;
    let i = 0; while (i < ak.length - 2 && t > ak[i + 1][0]) i++;
    const a = ak[i], b = ak[i + 1], moving = t > a[0] && t < b[0] && (Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) > .3);
    const onLeaf = t > 62.0 && t < 76;
    const ground = onLeaf ? LEAF.y + .02 : y > Y - 1 ? Y : -Infinity;   // deck, leaf, or hovering in the air
    const airborne = moving || (y > ground + .05);
    const lift = moving ? Math.sin(clamp((t - a[0]) / (b[0] - a[0])) * Math.PI) * 1.2 : 0;
    return {x, y: Math.max(y, ground) + (airborne && !onLeaf ? lift : 0), z, yaw, fly: airborne ? 1 : 0};
  };

  return {
    group, stats: {stations: 6, heroBees: 13},
    focus: {
      architect: [A.x - .5, Y + 1.2, .1], tray: [B.x - .35, trialTop + .1, .2], calc: [B.x + .9, trialTop + .1, .4],
      board: [C.x, Y + 2.2, -1.3], meter: [Mx.x + .2, Y + 1.8, -.2], wax: [Wx.x, Y + .9, .2], ruler: [Rx.x, Y + 1.0, 0],
      build: [bx, by, .3], leaf: [LEAF.x + .7, LEAF.y + .9, LEAF.z], logo: [LOGO.x, LOGO.y - .6, LOGO.z],
    },
    archiePose,
    update(t) {
      // ---- Archie
      const ap = archiePose(t);
      const capFall = t < TIMES.capDrop ? null : clamp((t - TIMES.capDrop) / (TIMES.capLand - TIMES.capDrop));
      const capOn = t >= TIMES.capDrop;
      const capY = capFall === null ? 0 : capFall < 1 ? 3.2 * (1 - capFall * capFall) : Math.max(0, .12 * Math.sin((t - TIMES.capLand) * 14) * Math.exp(-(t - TIMES.capLand) * 6));
      let pose = {...ap, cap: capOn, capDrop: capY, pitch: ap.fly ? .75 : 0};
      if (t < 5.3) Object.assign(pose, {look: .25, nod: .25, armR: [-1.25, .1, .9], gazeX: .01, gazeY: -.01});          // magnifier to the sample
      else if (t < TIMES.capDrop) Object.assign(pose, {look: t > TIMES.geometry - .4 ? -.75 : .2, nod: -.05, tilt: t > TIMES.geometry - .4 ? .2 : 0, browUp: t > TIMES.geometry - .4, mouth: t > TIMES.geometry - .4 ? 'o' : 'smile', armR: [-1.25, .1, .9], armL: [.1, .5, 1.6]});
      else if (t < 10.35) Object.assign(pose, {look: -.7, nod: -.1, mouth: t > TIMES.capLand ? 'grin' : 'o', wide: t > TIMES.capLand, armL: t > TIMES.capLand + .25 ? [-2.7, .4, .3] : [.1, .4, .5], armR: [-1.25, .1, .9], hop: t > TIMES.capLand ? .08 * Math.max(0, Math.sin((t - TIMES.capLand) * 9)) : 0});
      else if (t < 20.4) {
        const hexOK = t > TIMES.nature1;
        Object.assign(pose, {look: t < TIMES.calcPush - .2 ? -.55 : -.2, nod: .35, mouth: t < TIMES.misfits ? 'smile' : t < TIMES.hexIn ? 'o' : 'grin',
          tilt: t > TIMES.misfits && t < TIMES.hexIn ? .25 : 0, armR: hexOK && t < TIMES.calcPush - .3 ? [-2.6, .5, .2] : [.1, .35, .4],
          armL: t > TIMES.calcPush - .2 && t < TIMES.calcFall ? [-1.5, -.15, .1] : [.1, .35, .4]});
      } else if (t < 26.6) Object.assign(pose, {look: -.35, mouth: t < 22.2 ? 'open' : 'smile', armR: t < 22.2 ? [-.6, 1.2, 1.2] : [-1.5, .55, .05], armL: t < 22.2 ? [-.6, 1.2, 1.2] : [.1, .35, .4], browUp: t < 22.2});
      else if (t < 32) Object.assign(pose, {look: -.6, nod: .15, mouth: t > TIMES.meterHex ? 'grin' : 'smile', armR: t > TIMES.meterHex ? [-2.5, .5, .3] : [.1, .35, .4]});
      else if (t < 60) Object.assign(pose, {look: .4, armR: t > TIMES.wait - .25 && t < 43 ? [-2.9, .15, .1] : [-1.0, .2, 1.3], armL: [-.8, .1, 1.1], mouth: t > TIMES.wait - .25 && t < 43 ? 'open' : 'smile', browUp: t > TIMES.wait - .25 && t < 43, pitch: .25});
      else {
        const holding = t > TIMES.loan - .2;
        Object.assign(pose, {look: t > 62 ? -.15 : 0, mouth: t > TIMES.debt ? 'grin' : 'smile', wide: t > TIMES.debt,
          armL: [.25, .95, 1.8], armR: holding ? [-2.3, .45, .5] : [.25, .95, 1.8], hop: t > TIMES.debt ? .06 * Math.max(0, Math.sin((t - TIMES.debt) * 10)) : 0});
      }
      pose.hidden = t > 76.5;
      archie.update(t, pose);
      magnifier.visible = t < 20.4;
      if (magnifier.visible) { magnifier.position.copy(archie.hand(1)); magnifier.position.y += .25; magnifier.rotation.set(0, archie.root.rotation.y, 0); }
      // ---- shape trials: circles → misfits → hexagons
      const dropIn = (m, x, z, t0, from = 2.4) => { const u = clamp((t - t0) / .3); m.visible = t >= t0; m.position.set(x, .06 + pieceH / 2 + (1 - u * u) * from, z); };
      slots.forEach(([x, z, d], i) => {
        const c0 = TIMES.circles + d * .12 + hash(i, 1) * .25, out = TIMES.misfits - .25;
        const c = circles[i];
        if (t < out) { dropIn(c, x, z, c0); c.position.x = x; }
        else { const u = clamp((t - out) / .35); c.visible = u < 1; c.position.set(x + u * u * 3.5, .11 + u * 1.5, z); }
        const m = misfits[i], m0 = TIMES.misfits + d * .1 + hash(i, 2) * .3, mOut = TIMES.hexIn - .3;
        if (t < mOut) {
          dropIn(m, x + (hash(i, 3) - .5) * .18, z + (hash(i, 4) - .5) * .18, m0);
          const wob = t > m0 + .3 ? Math.sin((t - m0) * 9 + i) * .2 * Math.exp(-(t - m0 - .3) * 1.5) : 0;
          m.rotation.set(wob * .4, hash(i, 5) * 3 + wob, wob * .3);
        } else { const u = clamp((t - mOut) / .3); m.visible = u < 1; m.position.y = .11 + u * 1.8; m.position.x = x - u * 2.5; }
        const h = hexes[i], h0 = TIMES.hexIn + (18 - i) * ((TIMES.nature1 - TIMES.hexIn) / 19);
        const u = clamp((t - h0) / .32);
        h.visible = t >= h0 - .02;
        h.position.set(x + (1 - smooth(u)) * 3.2, .06 + pieceH / 2 + (1 - u) * .25, z);
      });
      // calculator: pushed off the table, tumbles off the deck
      {
        const base = [B.x + 1.0, trialTop, .35];
        const u = clamp((t - TIMES.calcPush) / (TIMES.calcFall - TIMES.calcPush));
        let p = [base[0], base[1], base[2] + smooth(u) * .55], rx = 0;
        if (t > TIMES.calcFall) { const f = t - TIMES.calcFall; p = [base[0], base[1] - 4.9 * f * f * 1.4, base[2] + .55 + f * 2.4]; rx = f * 5; }
        calc.position.set(...p); calc.rotation.set(rx, -.25, 0);
        calc.visible = t < TIMES.calcFall + 1.6;
        calcErr.visible = t > TIMES.calcPush - .5; calcScreen.visible = !calcErr.visible;
      }
      // ---- gap check board: circles settle into hexagons, red gaps vanish
      boardCells.forEach(c => { c.m.morphTargetInfluences[0] = smooth(clamp((t - TIMES.morphBoard - c.d * .12) / .8)); });
      const wy = pop(t, TIMES.why - .1);
      why.scale.setScalar(Math.max(.001, wy)); why.rotation.y = Math.sin(t * 2) * .15;
      // ---- meter: equal storage, different wax
      const storage = ramp(TIMES.storage - .3, TIMES.storage + .9, t);
      const lit = [TIMES.meterTri, TIMES.meterSq, TIMES.meterHex];
      const needleAt = [.95, .35, -.9];
      let angle = 1.25;
      lit.forEach((at, i) => { if (t > at) angle = needleAt[i]; });
      const k = lit.findIndex((at, i) => t > at && (i === 2 || t < lit[i + 1]));
      if (k >= 0) { const prev = k ? needleAt[k - 1] : 1.25, u = smooth(clamp((t - lit[k]) / .45)); angle = prev + (needleAt[k] - prev) * u + Math.sin((t - lit[k]) * 18) * .05 * Math.exp(-(t - lit[k]) * 4); }
      needle.rotation.z = angle;
      cups.forEach((c, i) => {
        c.honey.scale.y = .02 + storage * .48; c.honey.position.y = c.honey.scale.y / 2 + .01;
        const on = k === i || (i === 2 && t > TIMES.meterHex);
        c.wallMat.emissiveIntensity = on ? .45 : 0; c.iconLit.visible = on; c.icon.visible = !on;
      });
      // ---- wax works: honey in, wax flakes out, energy drains
      const wp = {x: Wx.x, y: Y, z: .2, yaw: .35};
      const eat = clamp((t - TIMES.eatHoney) / .8), flaking = t > TIMES.waxFlakes - .3;
      const tired = ramp(TIMES.energy - .3, TIMES.energy + .5, t);
      waxie.update(t, {...wp, look: eat > 0 && eat < 1 ? -.6 : -.2, mouth: eat > .6 && eat < 1 ? 'open' : tired > .5 ? 'o' : 'smile',
        squint: tired > .6 && ((t * 1.3) % 1) < .12, nod: tired * .25, armL: [-1.3, .5, .9], armR: flaking ? [-.4, .6, 1.2] : [-1.3, -.2, 1.1], pitch: -tired * .08});
      honeyDrop.visible = t > TIMES.eatHoney - .4 && eat < 1;
      const jarTop = [Wx.x - 1.3, Y + .8, .3], mouth = waxie.head.localToWorld(new T.Vector3(0, .15, .3));
      honeyDrop.position.set(mix(jarTop[0], mouth.x, smooth(eat)), mix(jarTop[1], mouth.y, smooth(eat)) + Math.sin(eat * Math.PI) * .4, mix(jarTop[2], mouth.z, smooth(eat)));
      flakes.forEach((f, i) => {
        const t0 = TIMES.waxFlakes - .2 + i * .14, u = clamp((t - t0) / .55);
        f.visible = t > t0;
        const start = waxie.body.localToWorld(new T.Vector3((i % 2 ? 1 : -1) * .18, .02, .14));
        const end = [Wx.x + .1 + (hash(i, 1) - .5) * .7, Y + .1 + i * .012, 1.25 + (hash(i, 2) - .5) * .4];
        f.position.set(mix(start.x, end[0], u), mix(start.y, end[1], u) + Math.sin(u * Math.PI) * .35, mix(start.z, end[2], u));
        f.rotation.set(u * 4 + i, i, u * 2);
      });
      const lvl = 1 - .78 * ramp(TIMES.waxFlakes, TIMES.energy + .4, t);
      energyBar.scale.y = Math.max(.02, lvl); energyBar.position.y = 1.85 - (1 - lvl) * .5;
      energyBar.material.color.setHex(lvl > .55 ? 0x46c04e : lvl > .32 ? 0xf0b030 : 0xe0453a);
      // ---- drawing dept: ruler + pencil, then NOPE
      const drawing = t < TIMES.rulerNo + .2;
      drafter.update(t, {x: Rx.x, y: Y + .38, z: -.75, yaw: 0, sit: true, nod: drawing ? .45 : -.1, look: drawing ? 0 : .3,
        armL: drawing ? [-1.05, -.25, .9] : [-2.4, .9, .3], armR: drawing ? [-1.0, -.1, .7 + Math.sin(t * 7) * .15] : [-2.4, .9, .3],
        mouth: drawing ? 'smile' : 'o', browUp: !drawing, wide: !drawing});
      ruler.position.set(Rx.x - .15, deskTop + .012, .25); ruler.rotation.set(0, drawing ? .15 : .15 + clamp(t - TIMES.rulerNo) * 2, 0);
      if (!drawing) { const f = clamp((t - TIMES.rulerNo - .2) / .6); ruler.position.y = deskTop + .012 + Math.sin(f * Math.PI) * .6; ruler.position.z = .25 + f * .8; }
      const ph = drafter.hand(1); pencil.position.copy(ph); pencil.rotation.set(.5, 0, -.3); pencil.visible = drawing;
      const np = pop(t, TIMES.rulerNo - .05, .3);
      nope.visible = np > 0 && t < TIMES.buildCells + .8; nope.scale.setScalar(Math.max(.001, np)); nope.rotation.y = -.1;
      // ---- builders at the growing edge (heads in the cells, wiggling: "their movements")
      const bcells = [[-2, 0], [2, 0], [1, -2]];   // outer ring: the centre cells stay visible for the macro
      builders.forEach((b, i) => {
        const [cx, cy] = cellCenter(BUILD.col + bcells[i][0], BUILD.row + bcells[i][1]);
        const shimmy = Math.sin(t * 8 + i * 2) * .1, active = t > TIMES.buildCells - 1.5 && t < TIMES.payoff + 1;
        b.update(t, {hidden: !active, x: cx + shimmy * .5, y: cy - .5, z: .72 + .55 + Math.sin(t * 5 + i) * .05, yaw: Math.PI, pitch: Math.PI / 2 * .98, roll: shimmy * .6,
          armL: [-2.2, .3, .3], armR: [-2.2, .3, .3], fly: 0});
      });
      const ns = pop(t, TIMES.natureEng - .1, .45);
      natureSign.visible = ns > 0 && t < TIMES.payoff + 1.4;
      natureSign.position.set(bx - 1.2, by + 2.0 + (1 - Math.min(1, ns)) * 3, 1.7); natureSign.scale.setScalar(1.25); natureSign.rotation.z = Math.sin(t * 2.2) * .05;
      // ---- tiny rooms: napping bee and a peeking neighbour
      const [nx, ny] = cellCenter(16, 39), [px, py] = cellCenter(18, 40);
      const roomsOn = t > TIMES.payoff + 1 && t < TIMES.efficient + .6;
      napper.update(t, {hidden: !roomsOn, x: nx, y: ny - .55, z: DEPTH - .45, yaw: 0, pitch: Math.PI / 2 * .55, squint: true, nod: .3, mouth: 'o', armL: [-.6, .2, 1.2], armR: [-.6, .2, 1.2]});
      zzz.visible = roomsOn; zzz.position.set(nx + .55, ny + .6 + Math.sin(t * 2) * .08, DEPTH + .5); zzz.scale.setScalar(.8 + .1 * Math.sin(t * 3));
      const peek = smooth(clamp((t - TIMES.rooms - .2) / .5));
      peeker.update(t, {hidden: !roomsOn, x: px, y: py - .55, z: DEPTH - .55 + peek * .3, yaw: -.2, pitch: Math.PI / 2 * .5, mouth: 'grin', armR: [-2.6, .6, .3 + Math.sin(t * 9) * .4], armL: [-.4, .2, 1]});
      // ---- teamwork: wax passed bee to bee + flyers on wings
      const chainOn = t > TIMES.efficient + 1.4 && t < TIMES.loan - .1;
      chain.forEach((b, i) => {
        const cx = 15.6 + i * 1.25, cy = 194.6 + i * .55;
        b.update(t, {hidden: !chainOn, x: cx, y: cy + Math.sin(t * 3 + i) * .08, z: 3.2, yaw: -.25 + (i % 2 ? .3 : -.1), fly: 1, pitch: .2, armR: [-1.6, .7, .2], armL: [-1.6, -.2, .4], mouth: 'smile'});
      });
      const leg = ((t - TIMES.teamwork) / .62) % 3, li = Math.floor(clamp(leg, 0, 2.999)), lu = smooth(leg - li);
      chainFlake.visible = chainOn;
      if (chainOn) { const a = chain[li].hand(1), b = chain[li + 1].hand(-1); chainFlake.position.lerpVectors(a, b, lu); chainFlake.position.y += Math.sin(lu * Math.PI) * .25; chainFlake.rotation.set(t * 3, t, 0); }
      flyers.begin();
      if (t > TIMES.teamwork - .8 && t < TIMES.loan + .5) for (let i = 0; i < 24; i++) {
        const ph = hash(i, 2) * 6.28, sp = .55 + hash(i, 3) * .35, rad = 4 + hash(i, 4) * 6;
        const a = (t - TIMES.teamwork) * sp + ph;
        const p = new T.Vector3(19 + Math.cos(a) * rad, 197 + Math.sin(a * 1.3) * 2.2 + (hash(i, 5) - .5) * 5, 5.5 + Math.sin(a) * rad * .45);
        const f = new T.Vector3(-Math.sin(a) * rad, Math.cos(a * 1.3) * 2.8, Math.cos(a) * rad * .45);
        flyers.add(p, f, new T.Vector3(0, 1, 0), {wing: 1, t, size: .9});
      }
      flyers.end();
      // ---- student loan statement with DEBT FREE stamp
      bill.visible = t > TIMES.loan - .2 && t < 76.5;
      if (bill.visible) { bill.position.copy(archie.hand(1)); bill.position.x -= .36; bill.position.y += .0; bill.position.z += .34; bill.rotation.set(0, .55, Math.sin(t * 2) * .04); }
      const st = pop(t, TIMES.debt, .25);
      stampFree.visible = st > 0; stampFree.scale.setScalar(Math.max(.001, 1.6 - .6 * Math.min(st, 1)));
      // ---- logo: cells lift from the comb and assemble the Mr. Syn badge
      logo.visible = t > TIMES.logoLift;
      tiles.forEach((tl, i) => {
        const t0 = TIMES.logoLift + .2 + tl.seed * 1.4, u = smooth(clamp((t - t0) / 2.0));
        const arc = Math.sin(u * Math.PI);
        const v = smooth(clamp((t - MORPH - tl.seed * .25) / 1.1)), swirl = Math.sin(v * Math.PI);
        const cx = mix(tl.from[0], tl.to[0], u) + arc * (tl.seed - .5) * 6, cy = mix(tl.from[1], tl.to[1], u) + arc * 2.5, cz = mix(tl.from[2], tl.to[2], u);
        tl.g.position.set(mix(cx, tl.ring[0], v), mix(cy, tl.ring[1], v), mix(cz, tl.ring[2], v) + swirl * .8);
        const s = (1 + u * .18) * (tl.centre ? 1 - v : 1 - .42 * v) * (1 + .05 * Math.sin(t * 3 + tl.seed * 6) * v); tl.g.scale.setScalar(Math.max(.001, s));
        tl.g.rotation.set(arc * 1.5 * (tl.seed - .5), arc * 2.5, v * Math.PI * 2 / 3);
      });
      const bd = ramp(TIMES.backdrop - .6, TIMES.backdrop + .9, t);
      backdrop.material.opacity = bd; backdrop.visible = bd > 0;
      tileM.emissiveIntensity = .25 + .35 * bd + .6 * Math.exp(-Math.max(0, t - TIMES.brand) * 4) * (t > TIMES.brand ? 1 : 0);
      // channel logo: coin-flips in from its honey back while the cells ring out; pulses on "Syn"
      const lv = pop(t, MORPH + .3, .75);
      coin.visible = lv > 0;
      coin.scale.setScalar(Math.max(.001, lv) * (1 + .07 * (t > TIMES.brand ? Math.exp(-(t - TIMES.brand) * 5) : 0)));
      coin.rotation.y = -Math.PI * (1 - smooth(clamp((t - MORPH - .3) / 1.05)));
      const tg = ramp(TIMES.brand + .95, TIMES.brand + 1.5, t);
      tag.visible = tg > 0; tag.material.opacity = tg;
      const lb = pop(t, MORPH + 1.15, .5);
      logoBee.update(t, {hidden: lb <= 0, x: BADGE[0], y: BADGE[1] + RING_R + .55 + Math.sin(t * 2.4) * .06, z: LOGO.z + .5, yaw: 0, fly: 1, pitch: .15, cap: true, mouth: 'grin', armR: [-2.6, .4, .2 + Math.sin(t * 8) * .3], armL: [-.4, .3, .8]});
      logoBee.root.scale.setScalar(.8 * Math.max(.001, lb));
    },
  };
}
