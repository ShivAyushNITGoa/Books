// A cosy sewing corner around the machine: a wooden sewing cabinet with the machine set flush into it,
// a cutting mat, a tomato pin cushion, scissors, a measuring tape, folded fabric, a thread rack and a
// pegboard on the striped wall, a desk lamp — layered dressing so every angle has depth at real scale.
import {T, mat, mesh, box, ball, rod, batch} from './kit.js';
import * as TX from './textures.js';
import {TABLE, BED, PEDAL} from './layout.js';

const rep = (tex, x, y) => { const t = tex.clone(); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x, y); t.needsUpdate = true; return t; };
export function buildRoom(scene) {
  const g = new T.Group(); g.name = 'room'; scene.add(g);
  const floor = mesh(g, new T.PlaneGeometry(8, 8), new T.MeshStandardMaterial({map: TX.tile(), roughness: .6}), [0, 0, 0]);
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  const wallM = new T.MeshStandardMaterial({map: TX.wallPaint(), roughness: .9});
  const wall = mesh(g, new T.PlaneGeometry(8, 3.2), wallM, [0, 1.6, -1.55]); wall.receiveShadow = true;
  for (const x of [-3.2, 3.2]) { const w = mesh(g, new T.PlaneGeometry(6, 3.2), wallM, [x, 1.6, 1.2]); w.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; }
  const stat = new T.Group(); g.add(stat);
  box(stat, mat(0x8a5a3a, .6, 0), [0, .05, -1.535], [8, .1, .03]);                                   // skirting
  // ── sewing cabinet: wooden top with a cut-out the machine bed sits in (flush), legs, a drawer
  const top = new T.MeshStandardMaterial({map: rep(TX.wood(), 2, 1), roughness: .55});
  const ty = TABLE.y - TABLE.thick / 2, th = TABLE.thick;
  const slab = (x0, x1, z0, z1) => { const m = mesh(g, new T.BoxGeometry(x1 - x0, th, z1 - z0), top, [(x0 + x1) / 2, ty, (z0 + z1) / 2]); m.receiveShadow = true; m.castShadow = true; return m; };
  slab(TABLE.x0, TABLE.x1, BED.z1, TABLE.z1); slab(TABLE.x0, TABLE.x1, TABLE.z0, BED.z0);
  slab(TABLE.x0, BED.x0, BED.z0, BED.z1); slab(BED.x1, TABLE.x1, BED.z0, BED.z1);
  const legM = mat(0x8a5a36, .6, 0);
  for (const x of [TABLE.x0 + .05, TABLE.x1 - .05]) for (const z of [TABLE.z0 + .05, TABLE.z1 - .05]) box(stat, legM, [x, (TABLE.y - th) / 2, z], [.05, TABLE.y - th, .05]);
  box(stat, mat(0xb98250, .6, 0), [0, TABLE.y - th - .06, 0], [TABLE.x1 - TABLE.x0 - .08, .12, TABLE.z1 - TABLE.z0 - .08]);   // apron
  box(stat, mat(0xd8a66c, .5, 0), [.38, TABLE.y - th - .06, TABLE.z1 - .035], [.3, .085, .01]);                                 // drawer front
  ball(stat, mat(0xe8c25a, .3, .6), [.38, TABLE.y - th - .06, TABLE.z1 - .025], .012);
  // ── on the table: cutting mat (left), pin cushion, scissors, tape, folded fabric (right), thread cones
  const matM = new T.MeshStandardMaterial({map: TX.cuttingMat(), roughness: .8});
  mesh(g, new T.BoxGeometry(.3, .003, .4), matM, [-.44, TABLE.y + .0015, .1]).receiveShadow = true;
  const pin = new T.Group(); g.add(pin); pin.position.set(.36, TABLE.y, .22);
  mesh(pin, new T.SphereGeometry(.045, 24, 16), mat(0xe8402f, .7, 0), [0, .035, 0], [1, .75, 1]).castShadow = true;
  for (let i = 0; i < 6; i++) { const a = i * 1.05; rod(pin, mat(0xd8dde4, .3, .8), [Math.cos(a) * .015, .05, Math.sin(a) * .015], [Math.cos(a) * .03, .1, Math.sin(a) * .03], .001); ball(pin, mat([0xffd23f, 0x3fa7ff, 0x7ad65a][i % 3], .4, 0), [Math.cos(a) * .03, .1, Math.sin(a) * .03], .005); }
  for (const s of [-1, 1]) { const l = mesh(pin, new T.SphereGeometry(.012, 12, 8), mat(0x3c9a4a, .7, 0), [s * .012, .066, 0], [1.6, .4, .8]); l.rotation.y = s * .6; }
  const sc = new T.Group(); g.add(sc); sc.position.set(-.4, TABLE.y + .006, -.12); sc.rotation.y = .5;          // scissors
  for (const s of [-1, 1]) { const b = box(sc, mat(0xd8dde4, .25, .9), [s * .004, 0, -.06], [.012, .003, .12]); b.rotation.y = s * .08; const r = mesh(sc, new T.TorusGeometry(.016, .005, 8, 20), mat(0xe8402f, .5, 0), [s * .018, 0, .03]); r.rotation.x = Math.PI / 2; }
  const tape = mesh(g, new T.CylinderGeometry(.04, .04, .012, 32), mat(0xffd23f, .5, 0), [.46, TABLE.y + .006, -.2]); tape.castShadow = true;
  box(stat, mat(0xfff3cf, .6, 0), [.42, TABLE.y + .001, -.1], [.02, .002, .16]);
  const stackC = [0xe86a8a, 0x5ab8a8, 0xf2b632, 0x6a7ae8];
  stackC.forEach((c, i) => box(stat, mat(c, .9, 0), [.45, TABLE.y + .008 + i * .016, .38], [.22, .015, .14]));
  for (let i = 0; i < 4; i++) { const c = new T.Group(); g.add(c); c.position.set(-.52 + i * .07, TABLE.y, -.42);
    mesh(c, new T.CylinderGeometry(.018, .028, .11, 18), mat([0xff4b5c, 0x2f86ff, 0x7ad65a, 0xffd23f][i], .7, 0), [0, .055, 0]).castShadow = true;
    mesh(c, new T.CylinderGeometry(.006, .006, .02, 10), mat(0xf4efe2, .6, 0), [0, .12, 0]); }
  // desk lamp (back left)
  const lamp = new T.Group(); g.add(lamp); lamp.position.set(-.5, TABLE.y, -.3);
  mesh(lamp, new T.CylinderGeometry(.06, .07, .02, 24), mat(0x2b6cb0, .4, .3), [0, .01, 0]);
  rod(lamp, mat(0x2b6cb0, .4, .3), [0, .02, 0], [.05, .3, .05], .008); rod(lamp, mat(0x2b6cb0, .4, .3), [.05, .3, .05], [.17, .36, .14], .008);
  const shade = mesh(lamp, new T.ConeGeometry(.06, .09, 24, 1, true), new T.MeshStandardMaterial({color: 0x2b6cb0, roughness: .4, metalness: .3, side: T.DoubleSide}), [.19, .33, .16]); shade.rotation.z = -.9;
  // ── wall: pegboard with tools, thread rack, posters
  const peg = mesh(g, new T.PlaneGeometry(1.2, .6), new T.MeshStandardMaterial({map: TX.pegboard(), roughness: .8}), [-.35, 1.45, -1.537]);   // 3 mm proud of its backing board (was coplanar → z-fighting shimmer)
  peg.receiveShadow = true;
  box(stat, mat(0x9a6a40, .6, 0), [-.35, 1.45, -1.545], [1.24, .64, .01]);
  for (let i = 0; i < 5; i++) { const r = mesh(g, new T.TorusGeometry(.05 + i * .006, .006, 8, 24), mat([0xff4b5c, 0xffd23f, 0x2f86ff, 0x7ad65a, 0xe86a8a][i], .6, 0), [-.75 + i * .2, 1.5, -1.52]); r.scale.set(1, 1, .6); }
  const rack = new T.Group(); g.add(rack); rack.position.set(.6, 1.35, -1.52);
  box(rack, mat(0xb98250, .6, 0), [0, 0, 0], [.6, .5, .02]);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const sp = mesh(rack, new T.CylinderGeometry(.018, .018, .06, 14), mat([0xff4b5c, 0xff9a3f, 0xffd23f, 0x7ad65a, 0x2f86ff, 0xa56ae8][(c + r) % 6], .7, 0), [-.24 + c * .095, -.16 + r * .16, .04]); }
  const posters = [['SEW WHAT?', ['MEASURE TWICE', 'CUT ONCE', 'SEW FOREVER'], '#e8402f', '#fff3d6', 1.35], ['STITCH LAB', ['NEEDLE ↓', 'LOOP ↺', 'LOCK ✓'], '#2b6cb0', '#fff3d6', -1.3]];
  for (const [title, lines, bg, ink, x] of posters) { mesh(g, new T.PlaneGeometry(.42, .58), new T.MeshStandardMaterial({map: TX.poster(title, lines, bg, ink), roughness: .8}), [x, 1.5, -1.53]); box(stat, mat(0x2a2a2a, .5, .2), [x, 1.5, -1.538], [.46, .62, .01]); }
  // foot pedal on the floor, with its cable up to the machine
  const pedal = new T.Group(); pedal.name = 'pedal'; g.add(pedal); pedal.position.set(PEDAL.x, 0, PEDAL.z);
  box(pedal, mat(0x2b2f38, .5, .2), [0, .02, 0], [.14, .04, .2]);
  const pad = box(pedal, mat(0xe8402f, .5, .1), [0, .055, .005], [.12, .02, .17]); pad.name = 'pedalPad'; pad.userData.keep = true;
  const cable = new T.CatmullRomCurve3([[PEDAL.x, .03, PEDAL.z - .1], [PEDAL.x + .05, .02, .3], [.25, .3, .1], [.2, .7, .06]].map(p => new T.Vector3(...p)));
  mesh(g, new T.TubeGeometry(cable, 40, .005, 6), mat(0x1b1f2a, .6, 0));
  batch(stat);
  // lights (real scale: the key light's shadow frustum hugs the table)
  scene.add(new T.HemisphereLight(0xfff6ea, 0x8a6c5a, 1.0));
  scene.add(new T.AmbientLight(0xffffff, .18));
  const key = new T.DirectionalLight(0xfff0dc, 2.0); key.position.set(1.4, 3.0, 2.4); key.target.position.set(0, .85, 0);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, {left: -.8, right: .8, top: .8, bottom: -.6, near: 1.5, far: 5.5}); key.shadow.bias = -.0002; key.shadow.normalBias = .002;
  scene.add(key, key.target);
  const fill = new T.DirectionalLight(0xdfe8ff, .55); fill.position.set(-3, 2, 2.5); scene.add(fill);
  const rim = new T.DirectionalLight(0xffe6c8, .5); rim.position.set(0, 2.5, -4); scene.add(rim);
  scene.background = new T.Color(0xe8d2c0);
  return {group: g, pedalPad: pad};
}
