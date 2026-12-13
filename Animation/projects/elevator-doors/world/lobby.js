// The lobby set: marble floor, elevator wall with four openings, pillars, a
// vintage walnut wing around elevator D, ceiling + downlights, signage, call
// stations, plants, benches, reception desk, water cooler, clock, wet-floor sign.
import {T, mat, mesh, box, ball, rod, batch} from './kit.js';
import {ROOM, CEIL_Y, ELEV, HEADER} from './layout.js';
import * as TX from './textures.js';

function tex(t, rx, ry) { const c = t.clone(); c.wrapS = c.wrapT = T.RepeatWrapping; c.repeat.set(rx, ry); c.needsUpdate = true; return c; }
function faceBox(parent, size, pos, sideMat, frontMat) { return mesh(parent, new T.BoxGeometry(...size), [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat], pos); }
const WING = [-12.2, -4.3];   // vintage walnut wing (x range)

function plant(parent, x, z, s = 1, pot = 0xf2efe8) {
  const g = new T.Group(); parent.add(g); g.position.set(x, 0, z); g.scale.setScalar(s);
  mesh(g, new T.CylinderGeometry(.26, .2, .5, 20), mat(pot, .5, .05), [0, .25, 0]);
  mesh(g, new T.CylinderGeometry(.27, .27, .05, 20), mat(pot === 0xf2efe8 ? 0xd9d4ca : 0x7a4a2a, .5, .05), [0, .5, 0]);
  mesh(g, new T.CylinderGeometry(.23, .23, .02, 16), mat(0x4a3424, .9, 0), [0, .51, 0]);
  const greens = [0x3f8a4a, 0x4fa35a, 0x2f7a40, 0x5cb866];
  for (let i = 0; i < 9; i++) {
    const a = i * 2.39, r = .1 + (i % 3) * .07, h = .9 + (i % 4) * .22;
    rod(g, mat(0x3a6a34, .8, 0), [0, .5, 0], [Math.cos(a) * r, h - .1, Math.sin(a) * r], .015);
    ball(g, mat(greens[i % 4], .7, 0), [Math.cos(a) * r * 1.3, h, Math.sin(a) * r * 1.3], [.17, .11, .17]);
  }
  batch(g); return g;
}
function bench(parent, x, z, rot = 0, vintage = false) {
  const g = new T.Group(); parent.add(g); g.position.set(x, 0, z); g.rotation.y = rot;
  const wood = vintage ? mat(0x6e4226, .6, 0) : mat(0xc89a62, .6, 0), metal = vintage ? mat(0xc9a24e, .35, .75) : mat(0x3a4046, .4, .6);
  for (let k = 0; k < 4; k++) box(g, wood, [0, .45, -.18 + k * .12], [1.6, .04, .1]);
  for (let k = 0; k < 3; k++) box(g, wood, [0, .62 + k * .13, -.27], [1.6, .09, .03]);
  for (const sx of [-.7, .7]) { box(g, metal, [sx, .22, 0], [.05, .44, .44]); box(g, metal, [sx, .62, -.29], [.05, .4, .04]); }
  batch(g); return g;
}

export function buildLobby(scene) {
  const group = new T.Group(); group.name = 'lobby'; scene.add(group);
  const statics = new T.Group(); group.add(statics);
  const W0 = ROOM.x0, W1 = ROOM.x1, Z1 = ROOM.z1;

  // ── floor (polished marble, 1.2 m tiles), carpet runner in the vintage wing
  const floorTex = tex(TX.marble(), (W1 - W0) / 4.8, (Z1 + .36) / 4.8);
  const floor = mesh(group, new T.BoxGeometry(W1 - W0, .1, Z1 + .36), new T.MeshStandardMaterial({map: floorTex, roughness: .28, metalness: .05}), [(W0 + W1) / 2, -.05, (Z1 - .36) / 2]);
  floor.receiveShadow = true;
  const runner = mesh(group, new T.BoxGeometry(2.2, .016, 3.8), new T.MeshStandardMaterial({map: TX.canvasTex('runner', 256, 512, (g, w, h) => {
    g.fillStyle = '#7a1f22'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d9b664'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28);
    g.lineWidth = 3; g.strokeRect(34, 34, w - 68, h - 68);
    for (let y = 80; y < h - 60; y += 70) { g.beginPath(); g.moveTo(w / 2, y); g.lineTo(w / 2 + 40, y + 30); g.lineTo(w / 2, y + 60); g.lineTo(w / 2 - 40, y + 30); g.closePath(); g.stroke(); }
  }), roughness: .95, metalness: 0}), [ELEV.D.x, .004, 2.15]);
  runner.receiveShadow = true;

  // ── elevator wall (front skin z ∈ [-.05, 0]) with a 1.9 m x 3.05 m hole per elevator (the elevator fills its surround)
  const holes = Object.values(ELEV).map(e => [e.x - .95, e.x + .95]).sort((a, b) => a[0] - b[0]);
  const cuts = [W0, ...holes.flat(), W1, ...WING].sort((a, b) => a - b);
  for (let i = 0; i + 1 < cuts.length; i++) {
    const a = cuts[i], b = cuts[i + 1]; if (b - a < .01) continue;
    const mid = (a + b) / 2, inHole = holes.some(([h0, h1]) => mid > h0 && mid < h1), wing = mid > WING[0] && mid < WING[1];
    const tx = wing ? TX.walnut() : TX.wallPanel();
    const tile = wing ? [.9, 1.8] : [1.6, 1.6];
    const y0 = inHole ? HEADER.y1 : 0, hgt = CEIL_Y - y0;
    mesh(statics, new T.BoxGeometry(b - a, hgt, .05), new T.MeshStandardMaterial({map: tex(tx, (b - a) / tile[0], hgt / tile[1]), roughness: wing ? .55 : .8, metalness: 0}), [mid, y0 + hgt / 2, -.025]);
  }
  // baseboard (skips the openings), cornice
  const base = [W0, ...Object.values(ELEV).flatMap(e => [e.x - .8, e.x + .8]).sort((a, b) => a - b), W1];
  for (let i = 0; i + 1 < base.length; i += 2) box(statics, mat(0x5b524a, .5, .1), [(base[i] + base[i + 1]) / 2, .07, .015], [base[i + 1] - base[i], .14, .03]);
  box(statics, mat(0xe8e1d4, .6, 0), [(W0 + W1) / 2, CEIL_Y - .12, .06], [W1 - W0, .24, .12]);
  box(statics, mat(0xcfc6b6, .6, 0), [(W0 + W1) / 2, CEIL_Y - .27, .03], [W1 - W0, .06, .06]);
  // side walls + front wall
  for (const [x, wing] of [[W0, true], [W1, false]]) mesh(statics, new T.BoxGeometry(.1, CEIL_Y, Z1 + .36),
    new T.MeshStandardMaterial({map: tex(wing ? TX.walnut() : TX.wallPanel(), (Z1 + .36) / 1.6, CEIL_Y / 1.6), roughness: .7}), [x + (wing ? -.05 : .05), CEIL_Y / 2, (Z1 - .36) / 2]);
  box(statics, mat(0xd9cfbf, .8, 0), [(W0 + W1) / 2, CEIL_Y / 2, Z1 + .05], [W1 - W0, CEIL_Y, .1]);

  // ── ceiling + recessed downlights (3 cm proud of the tiles)
  mesh(statics, new T.BoxGeometry(W1 - W0, .1, Z1 + .36), new T.MeshStandardMaterial({map: tex(TX.ceilingTile(), (W1 - W0) / 1.2, (Z1 + .36) / 1.2), roughness: .9}), [(W0 + W1) / 2, CEIL_Y + .05, (Z1 - .36) / 2]);
  const lampM = new T.MeshStandardMaterial({color: 0xffffff, emissive: 0xfff3dc, emissiveIntensity: 1.4});
  const discs = new T.Group(); group.add(discs);
  for (let x = W0 + 1.5; x < W1; x += 2.5) for (const z of [1.4, 4.4, 7.4, 10.4]) {
    const d = mesh(discs, new T.CylinderGeometry(.16, .16, .02, 18), lampM, [x, CEIL_Y - .03, z]);
    mesh(discs, new T.CylinderGeometry(.2, .2, .012, 18), mat(0xb9b4aa, .4, .6), [x, CEIL_Y - .016, z]);
  }
  batch(discs);

  // ── pillars between the elevators (stone shaft + plinth + capital)
  const stone = mat(0xd3c7b2, .7, 0), stoneDark = mat(0xb8aa92, .6, 0);
  for (const x of [-4.3, 2.5, 7.5, 12.5]) {
    box(statics, stone, [x, CEIL_Y / 2, .22], [.5, CEIL_Y, .5]);
    box(statics, stoneDark, [x, .1, .235], [.62, .2, .56]);
    box(statics, stoneDark, [x, CEIL_Y - .38, .235], [.62, .16, .56]);
    for (const dx of [-.12, 0, .12]) box(statics, mat(0xc8bba4, .7, 0), [x + dx, CEIL_Y / 2, .475], [.04, CEIL_Y - .9, .02]);
  }

  // ── signage: numbers above the doors, ELEVATORS band, vintage plaque
  const signSide = mat(0x2a2f36, .5, .3);
  ['D', 'A', 'B', 'C'].forEach((id, i) => {
    const e = ELEV[id], label = String(i + 1);
    faceBox(statics, [.34, .34, .04], [e.x, 3.42, .02], e.style === 'vintage' ? mat(0xc9a24e, .35, .75) : signSide,
      new T.MeshStandardMaterial({map: TX.sign(label, {w: 128, h: 128, bg: e.style === 'vintage' ? '#2a1c10' : '#1f2a33', ink: e.style === 'vintage' ? '#e8c873' : '#f4efe2', size: 92, radius: 64}), roughness: .5}));
    // hall call station
    faceBox(statics, [.13, .26, .03], [e.x + (e.style === 'vintage' ? 1.05 : .98), 1.12, .015], e.style === 'vintage' ? mat(0xc9a24e, .35, .75) : mat(0xaab2b8, .35, .7),
      new T.MeshStandardMaterial({map: TX.callPanel(false), roughness: .4, metalness: .3}));
  });
  faceBox(statics, [7.0, .34, .05], [5, 3.86, .025], signSide, new T.MeshStandardMaterial({map: TX.sign('ELEVATORS', {w: 1024, h: 64, bg: '#1f2a33', ink: '#f4efe2', size: 44, radius: 0}), roughness: .5}));
  faceBox(statics, [1.1, .3, .04], [ELEV.D.x, 3.86, .02], mat(0x8a6a2e, .4, .7), new T.MeshStandardMaterial({map: TX.sign('EST. 1928', {w: 512, h: 140, bg: '#2a1c10', ink: '#e8c873', size: 76, border: '#c9a24e'}), roughness: .4, metalness: .3}));
  // vintage wing sconces (bracket, glowing bulb, frosted shade)
  for (const dx of [-1.35, 1.35]) {
    const x = ELEV.D.x + dx;
    box(statics, mat(0xc9a24e, .35, .75), [x, 2.25, .03], [.12, .22, .06]);
    rod(statics, mat(0xc9a24e, .35, .75), [x, 2.25, .06], [x, 2.36, .2], .015);
    ball(group, new T.MeshStandardMaterial({color: 0xfff1d0, emissive: 0xffc46e, emissiveIntensity: 1.6}), [x, 2.42, .2], [.06, .07, .06]);
    mesh(statics, new T.CylinderGeometry(.06, .11, .14, 16, 1, true), new T.MeshStandardMaterial({color: 0xfff4e0, roughness: .5, side: T.DoubleSide, transparent: true, opacity: .8}), [x, 2.5, .2]);
  }
  // framed picture + clock
  faceBox(statics, [.9, .65, .04], [-10.6, 2.0, .02], mat(0xc9a24e, .35, .75), new T.MeshStandardMaterial({map: TX.canvasTex('painting', 256, 192, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#e9c98a'); sky.addColorStop(1, '#a8664a'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    g.fillStyle = '#4a3020'; for (let i = 0; i < 6; i++) g.fillRect(20 + i * 38, h - 60 - (i % 3) * 30, 28, 60 + (i % 3) * 30);
    g.strokeStyle = '#c9a24e'; g.lineWidth = 12; g.strokeRect(0, 0, w, h);
  }), roughness: .6}));
  const clock = new T.Group(); group.add(clock); clock.position.set(-1.9, 3.35, .03);
  mesh(clock, new T.CylinderGeometry(.24, .24, .05, 32), mat(0x2a2f36, .4, .4), [0, 0, 0]).rotation.x = Math.PI / 2;
  mesh(clock, new T.CylinderGeometry(.21, .21, .06, 32), mat(0xfbf8f0, .5, 0), [0, 0, .005]).rotation.x = Math.PI / 2;
  for (let k = 0; k < 12; k++) box(clock, mat(0x2a2f36), [Math.sin(k * Math.PI / 6) * .17, Math.cos(k * Math.PI / 6) * .17, .04], [.015, .035, .01]);
  const hour = new T.Group(), minute = new T.Group(); clock.add(hour, minute); hour.position.z = minute.position.z = .045;
  box(hour, mat(0x1a1c1f), [0, .055, 0], [.02, .11, .008]); box(minute, mat(0x1a1c1f), [0, .08, .006], [.014, .16, .008]);

  // ── props
  plant(statics, 2.5, .95, 1.0); plant(statics, 7.5, .95, .9); plant(statics, 12.5, .95, 1.05); plant(statics, -5.2, .9, 1.1, 0x7a4a2a); plant(statics, -10.9, .8, 1.0, 0x7a4a2a);
  plant(statics, 16.2, 6.5, 1.3); plant(statics, -13.2, 6.0, 1.2, 0x7a4a2a);
  bench(statics, 8.6, 4.4, 0); bench(statics, -1.5, 5.6, .3); bench(statics, -10.4, 2.4, Math.PI / 2, true);
  // water cooler
  const wc = new T.Group(); statics.add(wc); wc.position.set(14.0, 0, .45);
  box(wc, mat(0xe9e9e4, .5, .1), [0, .5, 0], [.36, 1.0, .36]);
  mesh(wc, new T.CylinderGeometry(.15, .15, .42, 20), new T.MeshStandardMaterial({color: 0x8fc7f0, roughness: .1, transparent: true, opacity: .7}), [0, 1.24, 0]);
  box(wc, mat(0x3a8ad8, .4, .1), [-.06, .82, .19], [.04, .05, .03]); box(wc, mat(0xd8452f, .4, .1), [.06, .82, .19], [.04, .05, .03]);
  // reception desk + monitor + welcome sign
  const desk = new T.Group(); statics.add(desk); desk.position.set(14.7, 0, 4.2);
  box(desk, mat(0x6e4a32, .55, 0), [0, .55, 0], [3.0, 1.1, .7]); box(desk, mat(0xe9e4da, .4, .05), [0, 1.13, .05], [3.1, .06, .9]);
  faceBox(desk, [1.6, .3, .02], [0, .66, .36], mat(0x6e4a32, .55, 0), new T.MeshStandardMaterial({map: TX.sign('WELCOME', {w: 512, h: 96, bg: '#6e4a32', ink: '#f2d8a0', size: 62, radius: 0}), roughness: .5}));
  box(desk, mat(0x23282d, .4, .3), [.6, 1.4, -.1], [.5, .32, .03]); box(desk, mat(0x23282d, .4, .3), [.6, 1.2, -.1], [.06, .12, .06]);
  box(desk, new T.MeshBasicMaterial({color: 0x9fd2ff}), [.6, 1.4, -.08], [.44, .26, .005]);
  // wet-floor sign
  const wet = new T.Group(); statics.add(wet); wet.position.set(-2.6, 0, 3.1); wet.rotation.y = .5;
  for (const s of [-1, 1]) { const p = faceBox(wet, [.34, .62, .015], [0, .31, s * .09], mat(0xf2c230, .5, 0), new T.MeshStandardMaterial({map: TX.sign('CAUTION', {w: 256, h: 420, bg: '#f2c230', ink: '#1a1a1a', size: 44, lines: ['CAUTION', 'WET', 'FLOOR'], radius: 0}), roughness: .5})); p.rotation.x = s * -.25; if (s < 0) p.rotation.y = Math.PI; }
  // trash bin
  mesh(statics, new T.CylinderGeometry(.2, .17, .7, 20), mat(0x6a7178, .4, .6), [13.0, .35, 1.0]);
  batch(statics);

  // ── lights
  scene.add(new T.HemisphereLight(0xfff6ea, 0x8a7a66, 1.25));
  scene.add(new T.AmbientLight(0xffffff, .18));
  const key = new T.DirectionalLight(0xfff0dc, 1.7); key.position.set(4, 13, 15); key.target.position.set(1, 0, 1);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, {left: -17, right: 17, top: 12, bottom: -12, near: 1, far: 50}); key.shadow.bias = -.0004; key.shadow.normalBias = .03;
  scene.add(key, key.target);
  const fill = new T.DirectionalLight(0xdfe8ff, .45); fill.position.set(-10, 6, 8); scene.add(fill);
  scene.background = new T.Color(0xd9cfbf);

  return {group, floor, clock: {hour, minute},
    stats: {lobbyProps: 18},
    update(t) { minute.rotation.z = -t * .02; hour.rotation.z = -1.2 - t * .002; }};
}
