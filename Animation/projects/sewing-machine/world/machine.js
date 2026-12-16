// The Stitch-O-Matic: a real-scale household lockstitch machine (metres), cartoon-styled.
// Casing (seafoam arm, head, pillar, cream bed) can explode away and ghost; everything inside is driven by
// ONE number, S = stitches sewn (story/stitch.js), through world/kinematics.js:
//   motor → belt → handwheel/main shaft → crank → link → needle bar → needle  (1 turn per stitch)
//   main shaft → take-up lever (cam)                                           (1 per stitch)
//   main shaft → vertical shaft → lower shaft → bevel gears → rotary hook        (2 turns per stitch)
//   lower shaft → feed dogs (rise · carry · drop · return)                       (1 per stitch)
// Gags: spool + bobbin have faces, the feed dogs grow tiny legs, the main shaft conducts with a baton.
import {T, mat, mesh, box, ball, rod, rr} from './kit.js';
import * as TX from './textures.js';
import {N, BED_Y, BED, ARM, HEAD, PILLAR, SHAFT_Y, LOWER_Y, CRANK, NEEDLE, FAB, FAB_TOP, HOOK, CASE, BOBBIN, DOGS, FOOT,
  SPOOL, GUIDE, TAKEUP, HANDWHEEL, MOTOR, PEDAL, TABLE} from './layout.js';
import * as K from './kinematics.js';

const PI = Math.PI, X0 = N[0];
/** set a material's opacity; recompiles only when it crosses opaque ↔ transparent (three r151+ forces alpha = 1 on opaque programs) */
export function fade(m, o, decal = false) {
  const tr = decal || o < .999; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; }
  m.opacity = o; m.depthWrite = !tr; m.visible = o > .004;
}
export const ANCHORS = {
  needle: [X0, BED_Y + .005, 0], plate: [X0 + .022, BED_Y, .02], spool: [SPOOL.x, 1.1, SPOOL.z + .017],
  guide: GUIDE.pre, discs: GUIDE.discs, takeup: [TAKEUP.x, 1.03, TAKEUP.z], bobbin: [HOOK.cx, BOBBIN.y1, HOOK.cz],
  case: [HOOK.cx - CASE.r, (CASE.y0 + CASE.y1) / 2, HOOK.cz], spring: [HOOK.cx + CASE.r * Math.cos(.55), CASE.y1 - .002, HOOK.cz + CASE.r * Math.sin(.55)],
  motor: [.14, MOTOR.y + .02, MOTOR.z], belt: [MOTOR.pulleyX, .965, -.04], handwheel: [HANDWHEEL.x + .012, SHAFT_Y + .03, .02],
  shaft: [.03, SHAFT_Y, 0], crank: [CRANK.x + .004, SHAFT_Y, 0], link: [X0 + .002, .985, 0], needleBar: [X0, .9, 0],
  foot: [X0, FAB_TOP + .003, .009], dogs: [X0 + DOGS.xs[1] - X0, BED_Y - .001, .004], lower: [.02, LOWER_Y, HOOK.cz],
  pedal: [PEDAL.x, .07, PEDAL.z], hookPoint: [HOOK.cx, HOOK.pointY, HOOK.cz + HOOK.R], fabric: [X0 - .03, FAB_TOP, .05],
};
export const SYSTEMS = ['motor', 'shaft', 'link', 'needle', 'takeup', 'tension', 'spool', 'hook', 'bobbin', 'dogs', 'foot', 'lower', 'guides'];
const GLOW = 0xffc23a;
// one fresh material per (system, look) so a whole mechanism can light up
function sysMats() {
  const reg = new Map(), bySys = Object.fromEntries(SYSTEMS.map(s => [s, []]));
  return {
    m(sys, color, rough = .45, metal = .5, extra = {}) {
      const k = sys + '|' + color + '|' + rough + '|' + metal + '|' + JSON.stringify(extra);
      if (!reg.has(k)) {
        // saturated parts glow in their OWN hue (a red spool stays red, not washed to cream); neutral metal glows warm
        const c = new T.Color(color), hsl = {}; c.getHSL(hsl);
        const textured = !!extra.map, colorful = hsl.s > .4 || textured;
        const em = textured ? new T.Color(0xffffff).lerp(new T.Color(GLOW), .3) : colorful ? c.clone().lerp(new T.Color(GLOW), .3) : new T.Color(GLOW);
        const m = new T.MeshStandardMaterial({color, roughness: rough, metalness: metal, emissive: em, emissiveIntensity: 0, ...(textured ? {emissiveMap: extra.map} : {}), ...extra}); m.userData.glowGain = colorful ? .55 : 1; reg.set(k, m); bySys[sys].push(m);
      }
      return reg.get(k);
    },
    glow(sys, v) { for (const m of bySys[sys]) m.emissiveIntensity = v * m.userData.glowGain; },
  };
}
// rounded soft "toy" box: rounded rect in XY extruded along z, bevelled
function softBox(parent, m, x0, x1, y0, y1, z0, z1, r = .02, bev = .004) {
  const w = x1 - x0 - 2 * bev, h = y1 - y0 - 2 * bev, d = z1 - z0 - 2 * bev;
  const g = new T.ExtrudeGeometry(rr(w, h, Math.min(r, w / 2 - .001, h / 2 - .001)), {depth: d, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 8});
  g.translate(0, 0, -d / 2);
  return mesh(parent, g, m, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]);
}
function gearGeo(r, teeth, depth, tooth = r * .14) {
  const s = new T.Shape(), n = teeth * 4;
  for (let i = 0; i <= n; i++) { const a = i / n * PI * 2, q = i % 4, rr2 = q === 1 || q === 2 ? r + tooth : r; const x = Math.cos(a) * rr2, y = Math.sin(a) * rr2; i ? s.lineTo(x, y) : s.moveTo(x, y); }
  const hole = new T.Path(); hole.absarc(0, 0, r * .3, 0, PI * 2, true); s.holes.push(hole);
  const g = new T.ExtrudeGeometry(s, {depth, bevelEnabled: false, curveSegments: 4}); g.translate(0, 0, -depth / 2); return g;
}
const axisX = g => { g.rotateZ(PI / 2); return g; };   // cylinder along x
const axisZ = g => { g.rotateX(PI / 2); return g; };   // cylinder along z
function face(parent, size, {smile = true, color = 0x1b1f2a} = {}) {
  const g = new T.Group(); parent.add(g);
  const white = mat(0xffffff, .3, 0), ink = mat(color, .3, 0);
  const eyes = [];
  for (const s of [-1, 1]) {
    const e = new T.Group(); g.add(e); e.position.set(s * size * .9, size * .35, 0);
    ball(e, white, [0, 0, 0], [size * .62, size * .72, size * .4]);
    ball(e, ink, [0, -size * .08, size * .3], [size * .3, size * .36, size * .14]);
    ball(e, white, [size * .1, size * .06, size * .4], size * .08);
    eyes.push(e);
  }
  if (smile) { const m = mesh(g, new T.TorusGeometry(size * .55, size * .09, 6, 16, PI * .8), ink, [0, -size * .35, size * .05]); m.rotation.z = PI * 1.1; }
  return {group: g, eyes};
}

export function buildMachine(scene) {
  const S = sysMats();
  const root = new T.Group(); root.name = 'machine'; scene.add(root);
  // ═════════ CASING (ghostable + explodable) ═════════
  const shellMats = [];
  const shellMat = (color, rough = .38, metal = .05, map = null) => { const m = new T.MeshStandardMaterial({color, roughness: rough, metalness: metal, map, transparent: false}); shellMats.push(m); return m; };
  const mint = shellMat(0x7fd3bd), cream = shellMat(0xfff1d6, .45), red = shellMat(0xe0453a, .4);
  const decalM = new T.MeshStandardMaterial({map: TX.brandDecal(), transparent: true, roughness: .4, depthWrite: false}); shellMats.push(decalM); decalM.userData.decal = true;
  const dialM = new T.MeshStandardMaterial({map: TX.dial(), roughness: .4}); shellMats.push(dialM);
  const pieces = {};
  const piece = (name, home, dir) => { const g = new T.Group(); g.name = name; root.add(g); pieces[name] = {g, dir}; return g; };
  const arm = piece('arm', 0, [0, .1, -.06]), head = piece('head', 0, [-.12, .02, .03]), pillar = piece('pillar', 0, [.13, 0, .02]), bed = piece('bed', 0, [0, -.03, .16]);
  softBox(arm, mint, ARM.x0, ARM.x1, ARM.y0, ARM.y1, ARM.z0, ARM.z1, .03);
  box(arm, red, [.04, ARM.y0 + .022, ARM.z1 + .0005], [.25, .006, .002]);
  const dec = mesh(arm, new T.PlaneGeometry(.17, .0425), decalM, [.045, 1.04, ARM.z1 + .0015]);
  softBox(head, mint, HEAD.x0, HEAD.x1, HEAD.y0, HEAD.y1 + .002, HEAD.z0, HEAD.z1, .022);
  softBox(head, cream, HEAD.x0 - .004, HEAD.x0 + .006, HEAD.y0 + .02, HEAD.y1 - .02, HEAD.z0 + .008, HEAD.z1 - .008, .01, .002);   // end cap
  softBox(pillar, mint, PILLAR.x0, PILLAR.x1 - .003, BED_Y - .01, ARM.y1 - .012, PILLAR.z0, PILLAR.z1, .025);
  mesh(pillar, new T.CircleGeometry(.018, 32), dialM, [.162, .93, PILLAR.z1 + .0012]);
  box(pillar, red, [.18, .885, PILLAR.z1 + .002], [.004, .03, .003]);                               // stitch-length lever
  softBox(bed, cream, BED.x0, BED.x1, BED.y0, BED_Y - .0003, BED.z0, BED.z1, .02, .003);
  for (const p of Object.values(pieces)) p.g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  dec.castShadow = false;
  // ═════════ NEEDLE PLATE (separately ghostable) ═════════
  const plateM = new T.MeshStandardMaterial({color: 0xd5dbe3, roughness: .28, metalness: .85, side: T.DoubleSide});
  const plateShape = rr(.08, .07, .008, X0 + .002, 0);
  const holes = [];
  for (const x of DOGS.xs) holes.push(rr(DOGS.w + .0012, DOGS.len + .0042, .0006, x, -DOGS.zc, true));
  holes.push(rr(.0042, .0024, .0011, X0, 0, true));                                                   // needle hole (wide-ish slot)
  plateShape.holes = holes;
  const pg = new T.ExtrudeGeometry(plateShape, {depth: .002, bevelEnabled: false, curveSegments: 8}); pg.rotateX(-PI / 2);
  const plate = mesh(root, pg, plateM, [0, BED_Y - .002, 0]); plate.receiveShadow = true;
  const guideM = new T.MeshStandardMaterial({color: 0x5b6573, roughness: .4, metalness: .6, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1});
  for (let i = 0; i < 4; i++) box(root, guideM, [X0 + .014 + i * .006, BED_Y + .00006, .02], [.0006, .00012, .018]).userData.keep = true;   // seam guide lines (fade with the plate)
  // ═════════ UPPER MECHANISM ═════════
  const upper = new T.Group(); upper.name = 'upper'; root.add(upper);
  const steel = c => S.m(c, 0xc9ced6, .3, .85), brass = c => S.m(c, 0xd9a63a, .3, .8);
  // main shaft + bushings
  rod(upper, steel('shaft'), [CRANK.x + .004, SHAFT_Y, 0], [HANDWHEEL.x - .002, SHAFT_Y, 0], .0045);
  for (const x of [-.05, .05, .15]) mesh(upper, axisX(new T.CylinderGeometry(.008, .008, .012, 16)), S.m('shaft', 0x8a929e, .5, .6), [x, SHAFT_Y, 0]);
  // crank disc (rotates about x) + pin
  const crank = new T.Group(); crank.position.set(CRANK.x, SHAFT_Y, 0); upper.add(crank);
  mesh(crank, axisX(new T.CylinderGeometry(.017, .017, .006, 28)), brass('shaft'), [0, 0, 0]);
  mesh(crank, axisX(new T.CylinderGeometry(.0025, .0025, .012, 12)), steel('link'), [-.006, CRANK.r, 0]);
  // link + needle bar + clamp + needle
  const link = new T.Group(); upper.add(link);
  const linkRod = rod(link, S.m('link', 0xe0453a, .4, .3), [0, 0, 0], [0, 1, 0], .0028); linkRod.userData.r = .0028;
  const bar = new T.Group(); upper.add(bar);
  rod(bar, steel('link'), [0, 0, 0], [0, .075, 0], .0034);                                          // bar (from stud up)
  rod(bar, steel('link'), [0, -NEEDLE.offset + NEEDLE.len, 0], [0, 0, 0], .0034);                     // bar (down to clamp)
  box(bar, S.m('link', 0x8a929e, .4, .7), [0, -NEEDLE.offset + NEEDLE.len + .004, 0], [.0085, .007, .008]);   // clamp
  mesh(bar, axisZ(new T.CylinderGeometry(.0016, .0016, .004, 10)), S.m('link', 0xd9a63a, .3, .8), [0, -NEEDLE.offset + NEEDLE.len + .004, .005]);   // clamp screw
  mesh(bar, axisX(new T.CylinderGeometry(.0024, .0024, .006, 12)), brass('link'), [0, 0, 0]);       // stud
  const needleM = S.m('needle', 0xeef2f7, .15, .95);
  const nd = new T.Group(); bar.add(nd); nd.position.y = -NEEDLE.offset;                              // needle tip at nd origin
  mesh(nd, new T.CylinderGeometry(NEEDLE.shankR, NEEDLE.shankR, NEEDLE.shankLen, 14), needleM, [0, NEEDLE.len - NEEDLE.shankLen / 2, 0]);
  mesh(nd, new T.CylinderGeometry(NEEDLE.r, NEEDLE.r, NEEDLE.len - NEEDLE.shankLen - .0012, 14), needleM, [0, (NEEDLE.len - NEEDLE.shankLen + .0012) / 2, 0]);
  mesh(nd, new T.ConeGeometry(NEEDLE.r, .0012, 14), needleM, [0, .0006, 0]).rotation.x = PI;
  const dark = mat(0x1b2230, .6, .2);
  box(nd, dark, [0, NEEDLE.eye, 0], [NEEDLE.r * .55, NEEDLE.eyeLen, NEEDLE.r * 2.15]);                // eye (through, front-to-back)
  box(nd, mat(0x7a8696, .4, .7), [0, NEEDLE.eye + .0016, -NEEDLE.r * .78], [NEEDLE.r * 1.5, .0018, NEEDLE.r * .5]);   // scarf (back, hook side)
  box(nd, mat(0x9aa6b6, .4, .7), [0, .012, NEEDLE.r * .85], [NEEDLE.r * .5, .02, NEEDLE.r * .4]);       // long groove (front)
  const blur = mesh(upper, new T.CylinderGeometry(NEEDLE.r * 1.6, NEEDLE.r * 1.6, 1, 10), new T.MeshBasicMaterial({color: 0xdfe8f4, transparent: true, opacity: 0, depthWrite: false}), [X0, 0, 0]);
  blur.userData.keep = true;
  // presser bar + foot
  const footM = S.m('foot', 0xd5dbe3, .22, .9);
  rod(upper, footM, [X0, FAB_TOP + .008, FOOT.barZ], [X0, HEAD.y0 + .03, FOOT.barZ], .0028);
  box(upper, footM, [X0, FAB_TOP + .0058, FOOT.barZ], [.006, .006, .006]);
  const sole = new T.Shape(); { const w = FOOT.w / 2, z0 = -FOOT.z1, z1 = -FOOT.z0; sole.moveTo(-w, z0 + .003); sole.lineTo(-w, z1 - .002); sole.quadraticCurveTo(-w, z1, -w + .002, z1); sole.lineTo(w - .002, z1); sole.quadraticCurveTo(w, z1, w, z1 - .002); sole.lineTo(w, z0 + .003); sole.lineTo(.0025, z0); sole.lineTo(-.0025, z0); sole.closePath();
    const h = new T.Path(); h.moveTo(-.0024, -.0016); h.lineTo(.0024, -.0016); h.lineTo(.0024, .0016); h.lineTo(-.0024, .0016); h.closePath(); sole.holes.push(h); }
  const sg = new T.ExtrudeGeometry(sole, {depth: .0011, bevelEnabled: false}); sg.rotateX(-PI / 2);
  mesh(upper, sg, footM, [X0, FAB_TOP + .00005, 0]);
  const toe = mesh(upper, new T.CylinderGeometry(.0016, .0016, FOOT.w, 14, 1, false, 0, PI), footM, [X0, FAB_TOP + .0017, FOOT.z1 - .0012]); toe.rotation.set(0, 0, PI / 2);
  box(upper, footM, [X0, FAB_TOP + .0033, -.0062], [.0034, .0048, .0042]);                            // ankle (behind the needle)
  // take-up lever
  const tk = new T.Group(); upper.add(tk);
  const tkArm = rod(tk, S.m('takeup', 0xe0453a, .35, .3), [0, 0, 0], [0, 1, 0], .0022); tkArm.userData.r = .0022;
  const tkEye = mesh(tk, new T.TorusGeometry(.0026, .0009, 8, 18), S.m('takeup', 0xd5dbe3, .25, .9), [0, 0, 0]);
  mesh(upper, axisZ(new T.CylinderGeometry(.004, .004, .006, 16)), S.m('takeup', 0x8a929e, .4, .6), TAKEUP.pivot);
  // tension discs + dial + spring, guides, check spring
  const tension = new T.Group(); tension.position.set(...GUIDE.discs); upper.add(tension);
  const discM = S.m('tension', 0xe6ebf2, .15, .95);
  const discA = mesh(tension, axisZ(new T.CylinderGeometry(.0085, .0085, .0011, 28)), discM, [0, 0, -.0024]);
  const discB = mesh(tension, axisZ(new T.CylinderGeometry(.0085, .0085, .0011, 28)), discM, [0, 0, .0024]);
  mesh(tension, axisZ(new T.CylinderGeometry(.0018, .0018, .016, 10)), S.m('tension', 0x8a929e, .4, .6), [0, 0, .002]);
  const spring = new T.Group(); tension.add(spring);
  for (let i = 0; i < 4; i++) mesh(spring, new T.TorusGeometry(.0032, .0004, 6, 16), S.m('tension', 0xb9c0ca, .3, .8), [0, 0, .0045 + i * .0012]);
  const knob = mesh(tension, axisZ(new T.CylinderGeometry(.0095, .0095, .004, 28)), new T.MeshStandardMaterial({map: TX.dial(), roughness: .45}), [0, 0, .011]);
  const loopM = S.m('guides', 0xd5dbe3, .25, .9);
  for (const p of [GUIDE.top, GUIDE.pre, GUIDE.low]) { const r = mesh(upper, new T.TorusGeometry(.0022, .0006, 8, 16), loopM, p); r.rotation.y = PI / 2; }
  const check = mesh(upper, new T.TorusGeometry(.0028, .0005, 6, 16, PI * 1.5), loopM, GUIDE.check);
  // needle-bar thread guide (rides on the clamp)
  const nbGuide = mesh(bar, new T.TorusGeometry(.0014, .0004, 6, 12), loopM, [0, -NEEDLE.offset + NEEDLE.len + .009, .0035]);
  // spool on its pin (face is fixed, the spool turns behind it)
  const spoolG = new T.Group(); spoolG.position.set(SPOOL.x, ARM.y1, SPOOL.z); upper.add(spoolG);
  rod(spoolG, S.m('spool', 0x8a929e, .4, .6), [0, 0, 0], [0, SPOOL.h + .01, 0], .0022);
  const spoolTurn = new T.Group(); spoolG.add(spoolTurn);
  const wt = TX.winding('#ff4b5c').clone(); wt.wrapS = wt.wrapT = T.RepeatWrapping; wt.repeat.set(3, 1); wt.needsUpdate = true;
  mesh(spoolTurn, new T.CylinderGeometry(SPOOL.r, SPOOL.r, SPOOL.h - .006, 32), S.m('spool', 0xffffff, .55, 0, {map: wt}), [0, SPOOL.h / 2, 0]);
  for (const y of [.0015, SPOOL.h - .0015]) mesh(spoolTurn, new T.CylinderGeometry(SPOOL.r + .002, SPOOL.r + .002, .003, 32), S.m('spool', 0xf4e2bf, .6, 0), [0, y, 0]);
  const spoolFace = face(spoolG, .0042); spoolFace.group.position.set(0, SPOOL.h * .55, SPOOL.r + .0004);
  // handwheel (rotates about x) + belt pulley
  const wheel = new T.Group(); wheel.position.set(HANDWHEEL.x, SHAFT_Y, 0); upper.add(wheel);
  mesh(wheel, axisX(new T.CylinderGeometry(HANDWHEEL.r, HANDWHEEL.r, .022, 40)), S.m('shaft', 0xfff1d6, .45, .05), [0, 0, 0]);
  mesh(wheel, new T.TorusGeometry(HANDWHEEL.r - .002, .004, 8, 40).rotateY(PI / 2), S.m('shaft', 0xe0453a, .4, .1), [0, 0, 0]);
  mesh(wheel, axisX(new T.CylinderGeometry(.012, .012, .03, 20)), S.m('shaft', 0xe0453a, .4, .1), [.006, 0, 0]);
  for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3; ball(wheel, S.m('shaft', 0xe0453a, .4, .1), [.0112, Math.cos(a) * .028, Math.sin(a) * .028], [.0012, .008, .008]); }
  mesh(wheel, axisX(new T.CylinderGeometry(MOTOR.wheelPulleyR, MOTOR.wheelPulleyR, .008, 32)), S.m('motor', 0x3a3f48, .5, .4), [MOTOR.pulleyX - HANDWHEEL.x, 0, 0]);
  // maestro gag: top hat + baton on the main shaft
  const maestro = new T.Group(); maestro.position.set(.03, SHAFT_Y, 0); upper.add(maestro);
  const hat = new T.Group(); hat.position.set(0, .0105, 0); maestro.add(hat);
  mesh(hat, new T.CylinderGeometry(.009, .009, .0016, 24), mat(0x1b1f2a, .4, .1), [0, 0, 0]);
  mesh(hat, new T.CylinderGeometry(.006, .0062, .012, 24), mat(0x1b1f2a, .4, .1), [0, .006, 0]);
  mesh(hat, new T.CylinderGeometry(.0063, .0063, .0022, 24), mat(0xe0453a, .4, .1), [0, .0022, 0]);
  const baton = new T.Group(); maestro.add(baton);
  rod(baton, mat(0xffffff, .4, 0), [0, 0, .006], [0, .03, .02], .0007); ball(baton, mat(0xffffff, .4, 0), [0, .03, .02], .0012);
  const noteM = new T.SpriteMaterial({map: TX.notes(), transparent: true, depthWrite: false});
  const notes = [0, 1, 2].map(() => { const s = new T.Sprite(noteM); s.scale.set(.012, .012, 1); maestro.add(s); return s; });
  // ═════════ DRIVE: motor, belt ═════════
  const drive = new T.Group(); drive.name = 'drive'; root.add(drive);
  mesh(drive, axisX(new T.CylinderGeometry(MOTOR.r, MOTOR.r, MOTOR.x1 - MOTOR.x0, 28)), S.m('motor', 0x3a3f48, .45, .5), [(MOTOR.x0 + MOTOR.x1) / 2, MOTOR.y, MOTOR.z]);
  mesh(drive, axisX(new T.CylinderGeometry(MOTOR.r + .001, MOTOR.r + .001, .012, 28)), S.m('motor', 0xff8a3a, .4, .2), [MOTOR.x0 + .006, MOTOR.y, MOTOR.z]);
  for (let i = 0; i < 6; i++) box(drive, S.m('motor', 0x2a2f36, .5, .4), [(MOTOR.x0 + MOTOR.x1) / 2, MOTOR.y + Math.cos(i * PI / 3) * (MOTOR.r + .0008), MOTOR.z + Math.sin(i * PI / 3) * (MOTOR.r + .0008)], [.05, .002, .002]);
  const mPulley = new T.Group(); mPulley.position.set(MOTOR.pulleyX, MOTOR.y, MOTOR.z); drive.add(mPulley);
  rod(drive, S.m('motor', 0x8a929e, .4, .6), [MOTOR.x1, MOTOR.y, MOTOR.z], [MOTOR.pulleyX + .004, MOTOR.y, MOTOR.z], .002);
  mesh(mPulley, axisX(new T.CylinderGeometry(MOTOR.pulleyR, MOTOR.pulleyR, .008, 20)), S.m('motor', 0xd9a63a, .3, .8), [0, 0, 0]);
  box(mPulley, S.m('motor', 0xe0453a, .4, .2), [.0042, MOTOR.pulleyR * .5, 0], [.001, MOTOR.pulleyR * .8, .0015]);
  { // belt: closed loop around both pulleys (x = pulley plane)
    const c1 = new T.Vector2(MOTOR.y, MOTOR.z), c2 = new T.Vector2(SHAFT_Y, 0), r1 = MOTOR.pulleyR + .0012, r2 = MOTOR.wheelPulleyR + .0012;
    const d = c2.clone().sub(c1).normalize(), base = Math.atan2(d.y, d.x), pts = [];
    for (let i = 0; i <= 20; i++) { const a = base + PI / 2 + i / 20 * PI; pts.push(new T.Vector3(MOTOR.pulleyX, c1.x + Math.cos(a) * r1, c1.y + Math.sin(a) * r1)); }
    for (let i = 0; i <= 30; i++) { const a = base - PI / 2 + i / 30 * PI; pts.push(new T.Vector3(MOTOR.pulleyX, c2.x + Math.cos(a) * r2, c2.y + Math.sin(a) * r2)); }
    mesh(drive, new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 120, .0016, 6, true), S.m('motor', 0x2a2522, .7, .1), [0, 0, 0]);
  }
  // ═════════ LOWER MECHANISM: vertical shaft, lower shaft, bevel gears, hook, bobbin case, bobbin, feed dogs ═════════
  const lower = new T.Group(); lower.name = 'lower'; root.add(lower);
  const VX = .162;
  rod(lower, steel('lower'), [VX, LOWER_Y, HOOK.cz], [VX, SHAFT_Y - .012, HOOK.cz], .0035);
  const gearTop = mesh(lower, gearGeo(.009, 14, .004), brass('lower'), [VX, SHAFT_Y - .009, HOOK.cz]); gearTop.geometry.rotateX(PI / 2);
  const gearMain = new T.Group(); gearMain.position.set(VX, SHAFT_Y, 0); upper.add(gearMain);
  const gm = mesh(gearMain, gearGeo(.014, 22, .004), brass('lower'), [-.008, 0, 0]); gm.geometry.rotateY(PI / 2);
  const gearBot = mesh(lower, gearGeo(.009, 14, .004), brass('lower'), [VX, LOWER_Y + .008, HOOK.cz]); gearBot.geometry.rotateX(PI / 2);
  const lshaft = new T.Group(); lshaft.position.set(0, LOWER_Y, HOOK.cz); lower.add(lshaft);
  rod(lower, steel('lower'), [X0 - .006, LOWER_Y, HOOK.cz], [VX + .006, LOWER_Y, HOOK.cz], .0032);
  const gearL1 = new T.Group(); gearL1.position.set(VX - .008, LOWER_Y, HOOK.cz); lower.add(gearL1);
  mesh(gearL1, gearGeo(.009, 14, .004).rotateY(PI / 2), brass('lower'), [0, 0, 0]);
  const gearL2 = new T.Group(); gearL2.position.set(X0 + .009, LOWER_Y, HOOK.cz); lower.add(gearL2);
  mesh(gearL2, gearGeo(.0075, 12, .004).rotateY(PI / 2), brass('hook'), [0, 0, 0]);
  const cams = [];
  for (const x of [-.06, -.08]) { const c = new T.Group(); c.position.set(x, LOWER_Y, HOOK.cz); lower.add(c); mesh(c, axisX(new T.CylinderGeometry(.0065, .0065, .004, 20)), S.m('dogs', 0x8a929e, .4, .6), [0, .0025, 0]); cams.push(c); }
  // hook (vertical spindle, rotates about y). Point modelled at local +z, angle π/2 in layout terms.
  const hook = new T.Group(); hook.position.set(HOOK.cx, 0, HOOK.cz); lower.add(hook);
  const hookM = S.m('hook', 0xe8b23e, .25, .85, {side: T.DoubleSide});
  rod(hook, steel('hook'), [0, LOWER_Y - .002, 0], [0, HOOK.y0, 0], .0026);
  const hg = mesh(hook, gearGeo(.0075, 12, .003), hookM, [0, LOWER_Y + .0085, 0]); hg.geometry.rotateX(PI / 2);
  const cupH = HOOK.y1 - HOOK.y0;
  mesh(hook, new T.CylinderGeometry(.0106, .0104, .0034, 40, 1, true, .1, PI * 2 - .7), hookM, [0, HOOK.y0 + .0017, 0]);   // low race band: the loop and the case stay visible
  mesh(hook, new T.CylinderGeometry(.0106, .0106, .0012, 40), hookM, [0, HOOK.y0 + .0006, 0]);
  const rim = mesh(hook, new T.TorusGeometry(.0105, .0005, 8, 40, PI * 2 - .7), hookM, [0, HOOK.y0 + .0034, 0]); rim.rotation.set(PI / 2, -(PI / 2 + .6), 0, 'YXZ');
  for (let i = 0; i < 3; i++) { const a = 3.5 + i * 1.05; rod(hook, hookM, [Math.cos(a) * .0104, HOOK.y0 + .003, Math.sin(a) * .0104], [Math.cos(a - .25) * .0103, HOOK.pointY - .0004, Math.sin(a - .25) * .0103], .0006); }   // struts to the beak's race (clear of the needle side)
  { // the beak: a curved horn that ends in the point at angle π/2 (local +z), tip leading toward -x
    const pts = []; for (let i = 0; i <= 8; i++) { const a = -.75 + i / 8 * .75, r = .0102 + (HOOK.R - .0102) * (i / 8); pts.push(new T.Vector3(-Math.sin(a) * r, HOOK.pointY - .0008 + .0008 * (i / 8), Math.cos(a) * r)); }
    // (pts run from 43° behind the point to the point; x = -r·sin(a) → positive x behind, 0 at the tip)
    for (let i = 0; i < pts.length - 1; i++) { const r0 = .0011 * (1 - i / 8) + .00012; const c = mesh(hook, new T.CylinderGeometry(r0 * .75, r0, pts[i].distanceTo(pts[i + 1]) * 1.05, 10), hookM); c.position.copy(pts[i]).lerp(pts[i + 1], .5); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), pts[i + 1].clone().sub(pts[i]).normalize()); }
  }
  const hookBlur = mesh(lower, new T.CylinderGeometry(.0112, .0112, cupH * .9, 40, 1, true), new T.MeshBasicMaterial({color: 0xffd36a, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide}), [HOOK.cx, (HOOK.y0 + HOOK.y1) / 2, HOOK.cz]);
  // bobbin case (stationary, held by the retainer) + tension spring + screw
  const caseG = new T.Group(); caseG.position.set(HOOK.cx, 0, HOOK.cz); lower.add(caseG);
  const caseM = S.m('bobbin', 0xaab3c0, .3, .85, {side: T.DoubleSide});
  mesh(caseG, new T.CylinderGeometry(CASE.r, CASE.r, CASE.y1 - CASE.y0, 36, 1, true), caseM, [0, (CASE.y0 + CASE.y1) / 2, 0]);
  mesh(caseG, new T.CylinderGeometry(CASE.r, CASE.r, .0008, 36), caseM, [0, CASE.y0 + .0004, 0]);
  const springA = .55;
  const spr = box(caseG, S.m('bobbin', 0xe0453a, .35, .5), [Math.cos(springA) * (CASE.r + .0005), CASE.y1 - .0032, Math.sin(springA) * (CASE.r + .0005)], [.0003, .002, .0042]);
  spr.rotation.y = -springA; spr.userData.keep = true;
  mesh(caseG, axisX(new T.CylinderGeometry(.0009, .0009, .0012, 10)), S.m('bobbin', 0xd9a63a, .3, .8), [Math.cos(springA + .5) * (CASE.r + .0006), CASE.y1 - .0035, Math.sin(springA + .5) * (CASE.r + .0006)]).rotation.y = -springA - .5;
  box(caseG, S.m('bobbin', 0x8a929e, .4, .6), [-CASE.r - .0014, CASE.y1 - .0016, 0], [.003, .0025, .004]);   // retainer finger (stops the case turning)
  // bobbin: clear flanges + blue winding (turns as thread pays out) + its face (fixed)
  const bobbin = new T.Group(); bobbin.position.set(HOOK.cx, 0, HOOK.cz); lower.add(bobbin);
  const bobTurn = new T.Group(); bobbin.add(bobTurn);
  const bt = TX.winding('#2f86ff').clone(); bt.wrapS = bt.wrapT = T.RepeatWrapping; bt.repeat.set(4, 1); bt.needsUpdate = true;
  mesh(bobTurn, new T.CylinderGeometry(BOBBIN.r - .0012, BOBBIN.r - .0012, BOBBIN.y1 - BOBBIN.y0 - .0012, 28), S.m('bobbin', 0xffffff, .5, 0, {map: bt}), [0, (BOBBIN.y0 + BOBBIN.y1) / 2, 0]);
  for (const y of [BOBBIN.y0 + .0003, BOBBIN.y1 - .0003]) mesh(bobTurn, new T.CylinderGeometry(BOBBIN.r, BOBBIN.r, .0006, 28), S.m('bobbin', 0xe8f4ff, .1, 0, {transparent: true, opacity: .55}), [0, y, 0]);
  mesh(bobTurn, new T.CylinderGeometry(.0012, .0012, BOBBIN.y1 - BOBBIN.y0 + .0004, 12), S.m('bobbin', 0xffffff, .3, .2), [0, (BOBBIN.y0 + BOBBIN.y1) / 2, 0]);
  const bobFace = face(bobbin, .0016); bobFace.group.position.set(-.0008, BOBBIN.y1 + .0002, .0034); bobFace.group.rotation.x = -PI / 2 + .35;
  // feed dogs (two toothed bars) on a feed bar; tiny legs for the gag
  const dogsG = new T.Group(); lower.add(dogsG);
  const dogM = S.m('dogs', 0x5b6573, .4, .7);
  const dogMats = [dogM];
  const legs = [];
  const tp = new T.Shape(); tp.moveTo(-.00055, 0); tp.lineTo(.00045, 0); tp.lineTo(-.00035, .00055); tp.closePath();   // profile in z/y: steep face toward -z (feed direction)
  const toothGeo = new T.ExtrudeGeometry(tp, {depth: DOGS.w, bevelEnabled: false}); toothGeo.rotateY(-PI / 2);
  for (const x of DOGS.xs) {
    box(dogsG, dogM, [x, -DOGS.h / 2 - .0004, DOGS.zc], [DOGS.w, DOGS.h - .0008, DOGS.len]);
    for (let i = 0; i < 12; i++) mesh(dogsG, toothGeo, dogM, [x + DOGS.w / 2, -.0004, DOGS.zc - DOGS.len / 2 + .0008 + i * (DOGS.len - .0016) / 11]);   // low sawtooth ridges raked toward the feed
    for (const zz of [-.005, .005]) { const l = new T.Group(); l.position.set(x, -DOGS.h, DOGS.zc + zz); dogsG.add(l);
      rod(l, mat(0x1b1f2a, .5, .1), [0, 0, 0], [0, -.0035, 0], .00035); const shoe = ball(l, mat(0xe0453a, .4, .1), [0, -.0037, .0005], [.0007, .00045, .0011]); legs.push(l); }
  }
  box(dogsG, S.m('dogs', 0x8a929e, .4, .6), [X0, -DOGS.h - .0007, DOGS.zc], [.013, .0012, .008]);
  const dogFaces = DOGS.xs.map(x => { const f = face(dogsG, .0007, {smile: true}); f.group.position.set(x + DOGS.w / 2 + .00012, -DOGS.h * .5, DOGS.zc + .003); f.group.rotation.y = PI / 2; return f; });
  // ═════════ PEDAL FOOT (cartoon sneaker) ═════════
  const shoe = new T.Group(); shoe.name = 'shoe'; root.add(shoe);
  ball(shoe, mat(0x2b6cb0, .5, .05), [0, .03, 0], [.05, .03, .12]);
  box(shoe, mat(0xffffff, .5, 0), [0, .004, 0], [.1, .01, .24]);
  ball(shoe, mat(0xffffff, .5, 0), [0, .028, .075], [.04, .02, .04]);
  mesh(shoe, new T.CylinderGeometry(.04, .045, .12, 18), mat(0xf2b632, .7, 0), [0, .11, -.05]);
  shoe.traverse(o => { if (o.isMesh) o.castShadow = true; });

  const tmp = new T.Vector3();
  const place = (o, a, b) => { const v = tmp.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o.scale.set(o.userData.r, v.length(), o.userData.r); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); };
  const state = {S: 0};
  return {
    root, pieces, upper, lower, drive, plate, plateM, footM, caseM, guideM, dogMats, shellMats, spoolFace, bobFace, dogFaces, state,
    glow: (sys, v) => S.glow(sys, v),
    /** look: {explode, ghost, plateGhost, footGhost, caseGhost, legs, maestro, fast, press, shoe, t} */
    update(Sv, look) {
      state.S = Sv;
      const n = K.needle(Sv), psi = n.psi;
      crank.rotation.x = psi;
      place(linkRod, n.pin, [X0, n.stud, 0]);
      bar.position.set(X0, n.stud, 0);
      wheel.rotation.x = psi; mPulley.rotation.x = psi * MOTOR.wheelPulleyR / MOTOR.pulleyR;
      gearMain.rotation.x = psi;
      const hk = K.hookAngle(Sv); hook.rotation.y = PI / 2 - hk;
      gearTop.rotation.y = hk; gearBot.rotation.y = hk; gearL1.rotation.x = hk; gearL2.rotation.x = hk;
      for (const c of cams) c.rotation.x = psi;
      const tu = K.takeUpY(Sv), eye = [TAKEUP.x, tu, TAKEUP.z];
      place(tkArm, TAKEUP.pivot, eye); tkEye.position.set(...eye); tkEye.rotation.set(0, PI / 2, 0);
      const d = K.dogs(Sv); dogsG.position.set(0, d.y, d.dz);
      const sq = Math.max(0, Math.sin(psi * 2)) * .0002 * (1 - look.fast);
      discA.position.z = -.0024 + sq; discB.position.z = .0024 - sq;
      spoolTurn.rotation.y = -Sv * .7; bobTurn.rotation.y = Sv * 1.3;
      // motion blur when running fast
      blur.material.opacity = .32 * look.fast; blur.visible = look.fast > .02;
      if (blur.visible) { const top = BED_Y + .028, bot = BED_Y - .0161; blur.position.set(X0, (top + bot) / 2, 0); blur.scale.set(1, top - bot, 1); }
      hookBlur.material.opacity = .3 * look.fast; hookBlur.visible = look.fast > .02;
      // gags
      for (let i = 0; i < legs.length; i++) { const l = legs[i]; l.scale.setScalar(Math.max(.001, look.legs)); l.rotation.x = Math.sin(Sv * PI * 2 + (i % 2) * PI) * .6; }
      for (const f of dogFaces) f.group.scale.setScalar(Math.max(.001, look.legs));
      maestro.visible = look.maestro > .01; maestro.scale.setScalar(Math.max(.001, look.maestro));
      baton.rotation.x = Math.sin(look.t * 9) * .7; baton.rotation.z = Math.cos(look.t * 4.5) * .3;
      notes.forEach((s, i) => { const u = (look.t * .9 + i / 3) % 1; s.position.set(.01 * Math.sin(i * 2 + u * 6), .02 + u * .05, .012 + .006 * i); s.material.opacity = Math.sin(u * PI); });
      const blink = (t, ph) => (Math.sin(t * 1.3 + ph) > .985 ? .15 : 1);
      for (const e of spoolFace.eyes) e.scale.y = blink(look.t, 0);
      for (const e of bobFace.eyes) e.scale.y = blink(look.t, 2);
      // casing: explode + ghost
      for (const p of Object.values(pieces)) p.g.position.set(p.dir[0] * look.explode, p.dir[1] * look.explode, p.dir[2] * look.explode);
      for (const m of shellMats) fade(m, look.ghost, !!m.userData.decal);
      for (const p of Object.values(pieces)) p.g.traverse(o => { if (o.isMesh) o.castShadow = look.ghost > .6; });
      fade(plateM, look.plateGhost); fade(guideM, look.plateGhost);
      fade(footM, look.footGhost);
      fade(caseM, look.caseGhost);
      // subsystem spread in the exploded view
      upper.position.y = .03 * look.explode; drive.position.z = -.05 * look.explode; lower.position.y = -.035 * look.explode;
      // pedal shoe
      shoe.visible = look.shoe > .001;
      shoe.position.set(PEDAL.x, .062 + .25 * (1 - look.shoe) - .008 * look.press, PEDAL.z + .02);
      return {needle: n, takeUp: eye, dogs: d};
    },
  };
}
