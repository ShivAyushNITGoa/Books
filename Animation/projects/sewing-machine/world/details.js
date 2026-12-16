// Fine mechanical detail for the Stitch-O-Matic — everything a real household lockstitch machine shows when
// you open it up, driven by the same stitch clock S as the main parts (so nothing moves "on its own"):
//   upper : shaft collars + set screws (turn with the shaft), needle-bar bushings, presser-bar spring and
//           pressure screw, thread-check spring (flicks with the take-up slack), knurled handwheel rim,
//           bobbin winder, sewing light
//   drive : moving belt cogs (the belt visibly travels), motor brush caps + vents, power cord to the pedal
//   lower : feed-lift eccentric + lift rod + feed rock arm (the dogs' rise/carry/drop comes from the shaft),
//           bobbin-case latch
//   plate : two slotted screws, engraved seam-guide numbers (fade with the plate)
import {T, mat, mesh, box, ball, rod} from './kit.js';
import * as TX from './textures.js';
import {N, BED_Y, SHAFT_Y, LOWER_Y, HOOK, CASE, DOGS, FOOT, FAB_TOP, MOTOR, HANDWHEEL, PEDAL, ARM, HEAD, GUIDE, TAKEUP} from './layout.js';
import * as K from './kinematics.js';
import {fade} from './machine.js';

const PI = Math.PI, X0 = N[0], TAU = PI * 2;
const axisX = g => { g.rotateZ(PI / 2); return g; };
const O = new T.Object3D();
/** many identical small parts in ONE draw call: f(i, O) poses each instance */
function inst(parent, geo, m, n, f) { const im = new T.InstancedMesh(geo, m, n); for (let i = 0; i < n; i++) { O.position.set(0, 0, 0); O.rotation.set(0, 0, 0); O.scale.set(1, 1, 1); f(i, O); O.updateMatrix(); im.setMatrixAt(i, O.matrix); } im.userData.keep = true; parent.add(im); return im; }
const unit = new T.BoxGeometry(1, 1, 1);

export function buildDetails(machine) {
  const {upper, lower, drive, root} = machine;
  const spin = [];                                     // groups that turn with the main shaft (rotation.x = ψ)
  const steel = mat(0xc9ced6, .3, .85), dark = mat(0x2a2f36, .5, .4), brassM = mat(0xd9a63a, .3, .8), black = mat(0x15181e, .6, .1);
  // ── shaft collars with set screws: the screw heads make the shaft's rotation readable
  for (const x of [-.035, .066, .135]) {
    const g = new T.Group(); g.position.set(x, SHAFT_Y, 0); upper.add(g); spin.push(g);
    mesh(g, axisX(new T.CylinderGeometry(.0068, .0068, .005, 20)), steel);
    box(g, dark, [0, .0069, 0], [.0022, .0012, .0022]);
    box(g, brassM, [0, -.0069, 0], [.0016, .0008, .0016]);
  }
  // ── handwheel: knurled grip ridges on the rim (turn with the wheel)
  { const g = new T.Group(); g.position.set(HANDWHEEL.x, SHAFT_Y, 0); upper.add(g); spin.push(g);
    const rib = mat(0xe8dcc2, .5, .05);
    inst(g, unit, rib, 36, (i, o) => { const a = i / 36 * TAU; o.position.set(0, Math.cos(a) * (HANDWHEEL.r + .0004), Math.sin(a) * (HANDWHEEL.r + .0004)); o.rotation.x = -a; o.scale.set(.016, .0013, .0022); }); }
  // ── needle-bar bushings (inside the head) + presser-bar spring and its pressure screw on top of the head
  for (const y of [.877, .972]) mesh(upper, new T.CylinderGeometry(.0046, .0046, .009, 16), mat(0x8a929e, .4, .6), [X0, y, 0]);
  { const pts = [], turns = 9, y0 = .872, y1 = .902, r = .0036;
    for (let i = 0; i <= turns * 16; i++) { const u = i / (turns * 16), a = u * turns * TAU; pts.push(new T.Vector3(X0 + Math.cos(a) * r, y0 + (y1 - y0) * u, FOOT.barZ + Math.sin(a) * r)); }
    mesh(upper, new T.TubeGeometry(new T.CatmullRomCurve3(pts), turns * 16, .0006, 5, false), mat(0x9aa4b2, .3, .8));
    mesh(upper, new T.CylinderGeometry(.0055, .0055, .0025, 16), mat(0x8a929e, .4, .6), [X0, y0 - .0012, FOOT.barZ]);   // spring seat collar
    const knob = new T.Group(); knob.position.set(X0, HEAD.y1 + .004, FOOT.barZ); upper.add(knob);
    mesh(knob, new T.CylinderGeometry(.0065, .0065, .006, 24), mat(0xc9ced6, .35, .8));
    inst(knob, unit, mat(0x9aa4b2, .35, .8), 16, (i, o) => { const a = i / 16 * TAU; o.position.set(Math.cos(a) * .0066, 0, Math.sin(a) * .0066); o.scale.set(.0008, .0058, .0008); }); }
  // ── thread-check spring: a small wire finger that flicks as the take-up lever gives and takes slack
  const check = new T.Group(); check.position.set(...GUIDE.check); upper.add(check);
  const checkArm = rod(check, mat(0xd5dbe3, .25, .9), [0, 0, 0], [.0075, 0, .0004], .00045);
  ball(check, mat(0xd5dbe3, .25, .9), [.0075, 0, .0004], .0009);
  // ── bobbin winder on top of the arm (spindle, rubber tyre against the handwheel, stop latch)
  { const g = new T.Group(); g.position.set(.19, ARM.y1, .026); upper.add(g);
    box(g, mat(0xd5dbe3, .3, .8), [0, .003, 0], [.022, .006, .014]);
    rod(g, steel, [-.004, .006, 0], [-.004, .022, 0], .0018);
    mesh(g, new T.TorusGeometry(.0058, .0018, 8, 20).rotateY(PI / 2), black, [.012, .0085, 0]);
    box(g, mat(0xe0453a, .4, .2), [-.012, .008, 0], [.004, .004, .008]); }
  // ── sewing light under the arm, over the needle (warm bulb, unlit housing)
  { const g = new T.Group(); g.position.set(X0 + .03, HEAD.y0 - .001, .026); upper.add(g);
    mesh(g, new T.SphereGeometry(.009, 20, 10, 0, TAU, 0, PI / 2).rotateX(PI), mat(0xfff1d6, .45, .05));
    mesh(g, new T.SphereGeometry(.0055, 16, 10), new T.MeshBasicMaterial({color: 0xffe2a0, toneMapped: false}), [0, -.003, 0]); }
  // ── drive: belt cogs that travel with the belt, motor brush caps + end-bell vents, power cord to the pedal
  const c1 = new T.Vector2(MOTOR.y, MOTOR.z), c2 = new T.Vector2(SHAFT_Y, 0), r1 = MOTOR.pulleyR + .0012, r2 = MOTOR.wheelPulleyR + .0012;
  const dd = c2.clone().sub(c1).normalize(), base = Math.atan2(dd.y, dd.x), bp = [];
  for (let i = 0; i <= 20; i++) { const a = base + PI / 2 + i / 20 * PI; bp.push(new T.Vector3(MOTOR.pulleyX, c1.x + Math.cos(a) * r1, c1.y + Math.sin(a) * r1)); }
  for (let i = 0; i <= 30; i++) { const a = base - PI / 2 + i / 30 * PI; bp.push(new T.Vector3(MOTOR.pulleyX, c2.x + Math.cos(a) * r2, c2.y + Math.sin(a) * r2)); }
  const belt = new T.CatmullRomCurve3(bp, true), beltLen = belt.getLength();
  const cogM = new T.MeshStandardMaterial({color: 0x6a5546, roughness: .7, metalness: .1});
  const NC = 40, cogs = new T.InstancedMesh(unit, cogM, NC); cogs.userData.keep = true; cogs.frustumCulled = false; drive.add(cogs);
  const Y = new T.Vector3(0, 1, 0), tg = new T.Vector3();
  for (const s of [1, -1]) mesh(drive, new T.CylinderGeometry(.004, .004, .006, 6), black, [(MOTOR.x0 + MOTOR.x1) / 2 + .012, MOTOR.y + s * (MOTOR.r + .002), MOTOR.z]);   // carbon-brush caps
  inst(drive, unit, black, 8, (i, o) => { const a = i / 8 * TAU; o.position.set(MOTOR.x0 - .0004, MOTOR.y + Math.cos(a) * .013, MOTOR.z + Math.sin(a) * .013); o.rotation.x = -a; o.scale.set(.001, .006, .0018); });   // end-bell vents
  { const p = [[MOTOR.x0 - .002, MOTOR.y - .01, MOTOR.z - .004], [.09, .86, -.1], [.12, .8, -.11], [.25, .7985, -.1], [.27, .7985, .2], [.28, .7985, .5], [.29, .785, .556], [.27, .5, .57], [.15, .15, .57], [PEDAL.x, .065, PEDAL.z - .088]].map(q => new T.Vector3(...q));
    mesh(root, new T.TubeGeometry(new T.CatmullRomCurve3(p, false, 'centripetal'), 140, .0028, 8, false), mat(0x22262e, .6, .05)); }
  // ── lower: feed-lift eccentric on the lower shaft, lift rod up to the feed bar, rock arm that carries it
  const FX = X0 + .028, feedArmM = new T.MeshStandardMaterial({color: 0x8a929e, roughness: .4, metalness: .6}), eccM = new T.MeshStandardMaterial({color: 0xd9a63a, roughness: .3, metalness: .8});
  const ecc = mesh(lower, axisX(new T.CylinderGeometry(.0048, .0048, .004, 22)), eccM, [FX, LOWER_Y, HOOK.cz]); ecc.userData.keep = true;
  const strapM = new T.MeshStandardMaterial({color: 0x8a929e, roughness: .4, metalness: .6}), strap = mesh(lower, new T.TorusGeometry(.0053, .0011, 8, 22).rotateY(PI / 2), strapM, [FX, LOWER_Y, HOOK.cz]); strap.userData.keep = true;
  const liftRod = rod(lower, feedArmM, [0, 0, 0], [0, 1, 0], 1); liftRod.userData.keep = true;
  const feedArm = box(lower, feedArmM, [0, 0, 0], [FX - X0 + .002, .0012, .0034]); feedArm.userData.keep = true;
  rod(lower, steel, [X0 - .02, LOWER_Y + .006, DOGS.zc + .014], [FX + .006, LOWER_Y + .006, DOGS.zc + .014], .0022);   // feed rock shaft
  const rockArm = rod(lower, feedArmM, [0, 0, 0], [0, 1, 0], 1); rockArm.userData.keep = true;
  // ── bobbin-case latch (fades with the case)
  const latchM = new T.MeshStandardMaterial({color: 0x8a929e, roughness: .4, metalness: .6});
  box(lower, latchM, [HOOK.cx, CASE.y1 + .0003, HOOK.cz - .0018], [.0018, .0005, .0056]);
  ball(lower, latchM, [HOOK.cx, CASE.y1 + .0006, HOOK.cz - .0046], [.0012, .0006, .0012]);
  // ── needle plate: slotted screws + engraved seam-guide numbers (fade with the plate)
  const screwM = new T.MeshStandardMaterial({color: 0xaeb6c2, roughness: .3, metalness: .85}), slotM = new T.MeshStandardMaterial({color: 0x2a2f36, roughness: .6, metalness: .2});
  for (const [x, z] of [[X0 - .03, -.025], [X0 + .034, -.025]]) {
    mesh(root, new T.CylinderGeometry(.0024, .0026, .0005, 20), screwM, [x, BED_Y + .00025, z]);
    box(root, slotM, [x, BED_Y + .00052, z], [.0036, .00012, .0005]).rotation.y = .6;
  }
  const numMats = [];
  ['3', '4', '5', '6'].forEach((s, i) => {
    const m = new T.MeshStandardMaterial({map: TX.sign(s, {w: 128, h: 128, bg: null, ink: '#39424f', size: 96}), transparent: true, depthWrite: false, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2});
    const o = mesh(root, new T.PlaneGeometry(.0042, .0042), m, [X0 + .014 + i * .006, BED_Y + .00012, .0315]); o.rotation.x = -PI / 2; o.renderOrder = 3; numMats.push(m);
  });
  const quat = new T.Quaternion();
  const place = (o, a, b, r) => { tg.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o.scale.set(r, tg.length(), r); o.quaternion.setFromUnitVectors(Y, tg.normalize()); };
  return {
    clipMats: [feedArmM, eccM, strapM], plateMats: [screwM, slotM, ...numMats],
    update(S, look) {
      const psi = TAU * K.frac(S);
      for (const g of spin) g.rotation.x = psi;
      // check spring follows the take-up slack (0 = lever up / thread tight, 1 = lever down / slack)
      const slack = 1 - (K.takeUpY(S) - TAKEUP.y0) / (TAKEUP.y1 - TAKEUP.y0);
      check.rotation.z = -.15 - .55 * slack;
      // belt cogs: belt surface speed = wheel-pulley rim speed; hidden at full speed (no wagon-wheel strobing)
      const off = (S * TAU * r2 / beltLen) % 1, show = look.fast < .35;
      cogs.visible = show;
      if (show) { for (let i = 0; i < NC; i++) { const u = (i / NC + off) % 1; O.position.copy(belt.getPointAt(u)); belt.getTangentAt(u, tg); O.quaternion.setFromUnitVectors(Y, tg); O.scale.set(.0038, .0012, .0036); O.updateMatrix(); cogs.setMatrixAt(i, O.matrix); } cogs.instanceMatrix.needsUpdate = true; }
      // feed mechanism: the eccentric's centre IS the lift-rod pin; the rod reaches the feed arm under the dogs
      const d = K.dogs(S), e = .0016, h = 2 * d.lift - 1, side = K.frac(S - K.PH.rise) < (K.PH.feed1 - K.PH.rise) ? 1 : -1;
      const pin = [FX, LOWER_Y + e * h, HOOK.cz + side * e * Math.sqrt(Math.max(0, 1 - h * h))];
      ecc.position.set(...pin); strap.position.set(...pin);
      const armY = d.y - DOGS.h - .0013, armZ = DOGS.zc + d.dz;
      feedArm.position.set((X0 + FX) / 2, armY, armZ);
      place(liftRod, [pin[0], pin[1] + .005, pin[2]], [FX, armY - .0005, armZ], .0011);
      place(rockArm, [X0 + .013, LOWER_Y + .006, DOGS.zc + .014], [X0 + .013, armY - .0005, armZ - .002], .001);
      // ghosting follows the parts they belong to
      fade(latchM, look.caseGhost); fade(screwM, look.plateGhost); fade(slotM, look.plateGhost);
      for (const m of numMats) fade(m, look.plateGhost, true);
    },
  };
}
