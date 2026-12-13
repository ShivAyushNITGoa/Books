// The weapon, twice:
//  • missile(): the flying glide bomb (Pelican-type) with a glass peek canopy
//    over the nose so the pigeon at the controls is visible in flight, three
//    nose lenses, wings with roundels, twin-fin tail with moving elevators
//    and rudders, and a strap-on launch booster.
//  • mockup(): Skinner's full guidance mock-up on a workshop cradle — the nose
//    cone, body and tail with the top-near quadrant cut away. Inside: three
//    lenses, three compartments with low partitions, three rear-projection
//    screens, three harnessed pigeons, pneumatic pickup tubes, the combiner
//    valve block with gauge and lamp, the main signal line along the body,
//    the tail servo, push-rods and the moving elevators. Signal pulses run
//    the whole route when the narration explains it.
import {T, mat, mesh, box, ball, rod, batch} from './kit.js';
import {pigeon, peckWave, aimPoint} from './pigeon.js';
import {seaPhoto, shipSprite, sign} from './textures.js';
import {ramp, clamp} from '../direction/math.js';

const OLIVE = 0x5d6a4c, OLIVE_D = 0x4a5640, NOSE = 0x8d927c;
const glow = (c, o = 1) => new T.MeshBasicMaterial({color: c, transparent: o < 1, opacity: o, depthWrite: o >= 1, toneMapped: false});

/** Lathe around +x. points: [r, axial]. phi range trims the surface (cutaways). */
function lathe(points, phiStart = 0, phiLength = Math.PI * 2, segs = 40) {
  const g = new T.LatheGeometry(points.map(([r, a]) => new T.Vector2(r, a)), segs, phiStart, phiLength);
  g.rotateZ(-Math.PI / 2);
  return g;
}
function roundel(parent, pos, r, up = 1) {
  const g = new T.Group(); g.position.fromArray(pos); g.rotation.x = -Math.PI / 2 * up; parent.add(g);
  mesh(g, new T.CircleGeometry(r, 28), mat(0x2b3a6b, .7), [0, 0, 0]);
  const s = new T.Shape();
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .38 : r * .92; i ? s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  mesh(g, new T.ShapeGeometry(s), mat(0xf4f1ea, .7), [0, 0, 0.012]);
  return g;
}

export function missile(parent, opt = {}) {
  const root = new T.Group(); root.name = opt.name || 'pigeon-missile'; parent.add(root);
  const shell = new T.Group(); root.add(shell);
  const olive = mat(OLIVE, .55, .25);
  const prof = [[0.001, -2.72], [0.16, -2.7], [0.36, -2.2], [0.48, -1.5], [0.48, 1.4], [0.45, 2.0], [0.38, 2.5], [0.26, 2.85], [0.2, 3.0], [0.001, 3.03]];
  mesh(shell, lathe(prof.slice(0, 5)), olive);
  mesh(shell, lathe(prof.slice(4)), mat(NOSE, .5, .25));
  for (const x of [-1.5, -0.3, 1.4]) mesh(shell, lathe([[0.485, x - .03], [0.485, x + .03]]), mat(0x3e4836, .5, .3));
  // Wings, dihedral, roundels.
  for (const s of [-1, 1]) {
    const w = box(shell, mat(OLIVE_D, .6, .2), [0.1, -0.08, s * 1.05], [0.95, 0.06, 1.75]); w.rotation.x = s * 0.06;
    roundel(shell, [0.1, -0.035 + 0.05, s * 1.25], 0.26);
  }
  // Tail: stabiliser + twin fins.
  box(shell, mat(OLIVE_D, .6, .2), [-2.25, 0, 0], [0.5, 0.045, 1.6]);
  for (const s of [-1, 1]) box(shell, mat(OLIVE_D, .6, .2), [-2.25, 0.22, s * 0.8], [0.55, 0.62, 0.045]);
  // Guidance bay under the peek canopy: deck, two low partitions → three
  // compartments, a translucent screen in front of each bird (the image from
  // its own nose lens lands there), and the pneumatic pickup tubes that carry
  // each screen's tilt back to the combiner valve and on to the tail servos.
  box(shell, mat(0x2a2f2c, .8), [1.75, 0.34, 0], [0.95, 0.03, 0.66]);
  for (const z of [-0.13, 0.13]) box(shell, mat(0xb7a98e, .7), [1.68, 0.42, z], [0.62, 0.13, 0.018]);
  // Screens sit one neck-length in front of each bird so every peck physically lands on the image.
  const BAYS = [{x: 1.74, z: 0, s: 0.9, sx: 1.96}, {x: 1.56, z: -0.24, s: 0.78, sx: 1.76}, {x: 1.56, z: 0.24, s: 0.78, sx: 1.76}];
  const tubeM = mat(0x2b2b2b, .6);
  for (const b of BAYS) {
    box(shell, mat(0x3a3f3a, .6, .3), [b.sx + 0.012, 0.5, b.z], [0.012, 0.19, 0.24]);           // screen frame
    rod(shell, tubeM, [b.sx, 0.4, b.z], [1.32, 0.37, b.z * 0.4], 0.008);                         // pickup tube aft
  }
  rod(shell, tubeM, [1.32, 0.37, 0], [-2.2, 0.37, 0], 0.012);                                   // main line to the tail servo
  box(shell, mat(0xb08a42, .35, .7), [1.28, 0.39, 0], [0.12, 0.08, 0.16]);                      // combiner valve block
  // Three lenses on the nose, one per bird.
  const lensM = mat(0x16242c, .08, .6);
  [[0, 0.11], [-0.1, -0.06], [0.1, -0.06]].forEach(([z, y]) => {
    mesh(shell, new T.CylinderGeometry(0.06, 0.07, 0.06, 16), mat(0x9a8f62, .3, .8), [2.98, y, z]).rotation.z = Math.PI / 2;
    mesh(shell, new T.SphereGeometry(0.052, 14, 8), lensM, [3.01, y, z], [0.5, 1, 1]);
  });
  batch(shell);
  // Strap-on launch booster (jettisoned at burnout; the guided phase is an
  // unpowered glide, like Skinner's Pelican glide bomb).
  const booster = new T.Group(); booster.position.set(-0.9, -0.56, 0); root.add(booster);
  mesh(booster, new T.CylinderGeometry(0.14, 0.14, 1.4, 12), mat(0x7c7a70, .5, .4), [0, 0, 0]).rotation.z = Math.PI / 2;
  mesh(booster, new T.ConeGeometry(0.14, 0.22, 12), mat(0x7c7a70, .5, .4), [0.81, 0, 0]).rotation.z = -Math.PI / 2;
  for (const s of [-1, 1]) rod(booster, mat(0x3e4836), [0.3, 0.08, s * .05], [0.3, 0.2, s * .05], .03);
  // Moving controls.
  const elev = new T.Group(); elev.position.set(-2.5, 0, 0); root.add(elev); box(elev, mat(0x6d7a58), [-0.1, 0, 0], [0.2, 0.035, 1.5]);
  const rudders = [-1, 1].map(s => { const r = new T.Group(); r.position.set(-2.52, 0.22, s * 0.8); root.add(r); box(r, mat(0x6d7a58), [-0.1, 0, 0], [0.2, 0.55, 0.035]); return r; });
  // Three harnessed pigeons, one per compartment, each facing its own screen.
  const base = opt.name || 'missile';
  const birds = BAYS.map((b, i) => {
    const p = pigeon(root, {scale: b.s, harness: true, phase: i * 1.3, palette: ['rock', 'checker', 'dark'][i], name: i ? `${base}-pigeon-${i === 1 ? 'l' : 'r'}` : `${base}-pigeon`});
    p.root.position.set(b.x, 0.355, b.z); p.root.rotation.y = Math.PI / 2; return p;
  });
  const screens = BAYS.map(b => {
    const scr = mesh(root, new T.PlaneGeometry(0.2, 0.15), new T.MeshBasicMaterial({map: seaPhoto(), toneMapped: false}), [b.sx, 0.5, b.z]);
    scr.rotation.y = -Math.PI / 2;
    const ship = mesh(root, new T.PlaneGeometry(0.13, 0.065), new T.MeshBasicMaterial({map: shipSprite(), transparent: true, alphaTest: .05, toneMapped: false}), [b.sx - 0.005, 0.5, b.z]);
    ship.rotation.y = -Math.PI / 2;
    // Null crosshair: the bird keeps the ship pecked onto it.
    const cm = glow(0xf3e9a8, 0.7);
    for (const [w, h] of [[0.2, 0.004], [0.004, 0.15]]) mesh(root, new T.PlaneGeometry(w, h), cm, [b.sx - 0.008, 0.5, b.z]).rotation.y = -Math.PI / 2;
    const hit = mesh(root, new T.RingGeometry(0.012, 0.022, 16), glow(0xffe36a, 0.95), [b.sx - 0.011, 0.5, b.z]);
    hit.rotation.y = -Math.PI / 2;
    return {ship, hit, b};
  });
  const canopy = mesh(root, new T.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    new T.MeshPhysicalMaterial({color: 0xcfe9ef, roughness: .05, metalness: 0, transparent: true, opacity: .2, depthWrite: false}), [1.78, 0.35, 0], [0.62, 0.44, 0.4]);
  canopy.renderOrder = 2;
  mesh(root, new T.TorusGeometry(1, 0.025, 6, 30), mat(0x3e4836, .4, .4), [1.78, 0.35, 0], [0.62, 0.4, 1]).rotation.x = Math.PI / 2;
  // Booster flame (shown while burning).
  const flame = new T.Group(); flame.position.set(-0.75, 0, 0); booster.add(flame);
  const f1 = mesh(flame, new T.ConeGeometry(0.13, 0.9, 12, 1, true), glow(0xffc35a, .9), [-0.45, 0, 0]); f1.rotation.z = Math.PI / 2;
  const f2 = mesh(flame, new T.ConeGeometry(0.075, 0.55, 10, 1, true), glow(0xfff2c8), [-0.28, 0, 0]); f2.rotation.z = Math.PI / 2;
  const aims = BAYS.map(() => new T.Vector3());
  const FOV = 0.21, HALF = [0.075, 0.055]; // lens half-field (rad) → screen half-size (m)
  return {
    root, bird: birds[0], birds, booster, flame, screens,
    /** o.err = [yaw, pitch] target bearing off the nose (rad); o.close = 0..1 range closing;
     *  o.steer overrides the servo deflection (default: driven by the pecked error). */
    update(t, o = {}) {
      const [ey, ep] = o.err || [0.02 * Math.sin(t * 0.9), 0.015 * Math.sin(t * 1.3)];
      const sz = Math.max(-1, Math.min(1, ey / FOV)), sy = Math.max(-1, Math.min(1, ep / FOV));
      const [pitch, yaw] = o.steer || [sy * 1.6, sz * 1.6];
      elev.rotation.z = pitch * 0.45; for (const r of rudders) r.rotation.y = -yaw * 0.45;
      booster.visible = o.booster ?? true;
      flame.visible = (o.burn ?? 0) > 0.02; flame.scale.set(0.6 + 0.4 * (o.burn ?? 0) + 0.08 * Math.sin(t * 40), 1, 1);
      const grow = 0.7 + 0.9 * (o.close ?? 0), off = Math.hypot(sz, sy);
      screens.forEach(({ship, hit, b}, i) => {
        // The lens image on each screen: ship offset from the crosshair by the bearing error.
        const dz = sz * HALF[0] + 0.004 * Math.sin(t * 0.9 + i), dy = sy * HALF[1] + 0.003 * Math.sin(t * 1.3 + i);
        ship.position.set(b.sx - 0.005, 0.5 + dy, b.z + dz); ship.scale.setScalar(grow);
        // Pecks: faster the further the image is off centre; each strike lands on the ship.
        const pk = o.peck === 0 ? 0 : o.phase !== undefined ? peckWave(o.phase, 1, i * 0.37) : peckWave(t, 2.6, i * 0.37);
        // Aimed: the beak points at the ship image and each strike lands on it.
        birds[i].update(t, {peck: pk, aim: aimPoint(ship, [0, 0, 0], 0.003, aims[i])});
        hit.visible = pk > 0.8; hit.position.set(b.sx - 0.011, 0.5 + dy, b.z + dz); hit.scale.setScalar(0.8 + pk);
      });
    },
  };
}

/* ------------------------------------------------------------------ mock-up */

export const MOCKUP = {cy: 1.75, R: 0.95};

export function mockup(parent) {
  const root = new T.Group(); root.name = 'guidance-mockup'; parent.add(root);
  const {cy, R} = MOCKUP;
  const statics = new T.Group(); root.add(statics);
  const KEEP = [0, Math.PI * 1.5]; // remove the top-near quadrant
  const outer = mat(OLIVE, .55, .25), inner = new T.MeshStandardMaterial({color: 0xc9cfc3, roughness: .8, side: T.BackSide});
  const noseOuter = mat(NOSE, .5, .25), cutRed = mat(0xc4473a, .6);
  const noseP = [[R, 0], [0.93, 0.5], [0.86, 1.0], [0.72, 1.5], [0.52, 1.95], [0.36, 2.2], [0.001, 2.32]];
  const bodyP = [[0.45, -5.9], [0.7, -5.5], [R, -4.8], [R, 0]];
  const place = o => { o.position.y = cy; return o; };
  for (const [P, M] of [[noseP, noseOuter], [bodyP, outer]]) {
    place(mesh(statics, lathe(P, ...KEEP, 48), M));
    place(mesh(statics, lathe(P.map(([r, a]) => [r * 0.97, a]), ...KEEP, 48), inner));
  }
  // Ribs (frames) — partial ring bands in the kept arc.
  const rib = mat(0x8d9486, .5, .4);
  for (const a of [-4.4, -3.4, -2.4, -1.4, -0.4, 0.4, 1.2]) {
    const r = a <= 0 ? R : a < 1 ? 0.92 : 0.83;
    place(mesh(statics, lathe([[r * 0.88, a - 0.035], [r * 0.97, a - 0.035], [r * 0.97, a + 0.035], [r * 0.88, a + 0.035]], ...KEEP, 40), rib));
  }
  // Red cut edges along both cut lines.
  const profile = [...bodyP, ...noseP.slice(1)];
  for (const edge of [0, 1]) {
    const pts = profile.map(([r, a]) => new T.Vector3(a, cy + (edge ? r * 0.985 : 0), edge ? 0 : r * 0.985));
    mesh(statics, new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, 'centripetal'), 80, 0.028, 6, false), cutRed);
  }
  // Interior deck and three compartments.
  const deckY = cy - 0.34;
  box(statics, mat(0x6f665a, .8), [0.68, deckY, 0], [1.2, 0.04, 1.32]);
  const partitions = [];
  for (const z of [-0.26, 0.26]) partitions.push(box(root, new T.MeshStandardMaterial({color: 0xb7a98e, roughness: .7, emissive: 0x000000}), [0.66, deckY + 0.11, z], [1.05, 0.18, 0.025]));
  // Three lenses at the nose tip (+ brass bezels).
  const lensPos = [[2.2, cy - 0.06, -0.15], [2.22, cy + 0.12, 0], [2.2, cy - 0.06, 0.15]];
  for (const p of lensPos) {
    mesh(statics, new T.CylinderGeometry(0.075, 0.085, 0.08, 18), mat(0xa38f55, .3, .8), p).rotation.z = Math.PI / 2;
    mesh(statics, new T.SphereGeometry(0.066, 16, 10), mat(0x1b2c35, .05, .6), [p[0] + 0.03, p[1], p[2]], [0.45, 1, 1]);
  }
  // Valve-block combiner + main line + tail servo.
  const comb = [-0.48, cy - 0.36, 0];
  box(statics, mat(0xb08a42, .35, .7), comb, [0.38, 0.24, 0.34]);
  mesh(statics, new T.CircleGeometry(0.075, 24), mat(0xf2eee2, .6), [comb[0], comb[1] + 0.02, comb[2] + 0.175]);
  box(statics, mat(0x34383a, .4, .6), [-4.75, cy - 0.32, 0], [0.4, 0.26, 0.3]);
  // Wings, tail plane, cradle and dolly.
  for (const s of [-1, 1]) { box(statics, mat(OLIVE_D, .6, .2), [-2.6, cy - 0.25, s * 2.0], [1.3, 0.07, 2.4]); roundel(statics, [-2.6, cy - 0.2, s * 2.3], 0.42); }
  box(statics, mat(OLIVE_D, .6, .2), [-5.35, cy, 0], [0.75, 0.06, 2.6]);
  for (const s of [-1, 1]) box(statics, mat(OLIVE_D, .6, .2), [-5.35, cy + 0.4, s * 1.3], [0.8, 0.85, 0.06]);
  const steel = mat(0x4b5258, .5, .6), pad = mat(0x5a3f2c, .8);
  for (const x of [-3.7, -0.9]) {
    box(statics, pad, [x, cy - R - 0.06, 0], [0.5, 0.14, 1.2]);
    for (const s of [-1, 1]) rod(statics, steel, [x, 0.32, s * 0.6], [x, cy - R - 0.1, s * 0.4], 0.06);
  }
  box(statics, mat(0x6b7a7f, .5, .5), [-2.3, 0.22, 0], [5.6, 0.22, 1.5]);
  for (const x of [-4.8, 0.2]) for (const s of [-1, 1]) mesh(statics, new T.CylinderGeometry(0.16, 0.16, 0.12, 14), mat(0x1f2326, .8), [x, 0.16, s * 0.72]).rotation.x = Math.PI / 2;
  batch(statics);
  // Screens (rear projection) — each a group facing the bird (−x).
  const screens = [], beams = [], ships = [], marks = [], birds = [], tubes = [];
  const bayZ = [-0.5, 0, 0.5], PERCH_X = 0.80, PERCH_Y = deckY + 0.11;  // head level with the screen
  const aims = bayZ.map(() => new T.Vector3());
  bayZ.forEach((z, i) => {
    const g = new T.Group(); g.position.set(1.0, deckY + 0.3, z); g.rotation.y = -Math.PI / 2; root.add(g);
    const tilt = new T.Group(); tilt.rotation.x = -0.32; g.add(tilt);
    box(tilt, mat(0x2b3034, .5, .5), [0, 0, -0.02], [0.4, 0.34, 0.03]);
    for (const [px, py] of [[-0.2, 0], [0.2, 0], [0, 0.17], [0, -0.17]]) mesh(tilt, new T.CylinderGeometry(0.018, 0.018, 0.06, 8), mat(0xc9a35a, .3, .8), [px, py, -0.02]).rotation.x = Math.PI / 2;
    const scr = mesh(tilt, new T.PlaneGeometry(0.34, 0.28), new T.MeshBasicMaterial({map: seaPhoto(), toneMapped: false, color: 0x222222}), [0, 0, 0.0]);
    scr.name = i === 1 ? 'guidance-screen' : `guidance-screen-${i}`;
    const sh = mesh(tilt, new T.PlaneGeometry(0.16, 0.08), new T.MeshBasicMaterial({map: shipSprite(), transparent: true, alphaTest: .05, toneMapped: false}), [0, 0, 0.006]);
    const mk = new T.Group(); mk.position.z = 0.012; tilt.add(mk);
    mesh(mk, new T.RingGeometry(0.022, 0.03, 20), glow(0xffe08a), [0, 0, 0]);
    for (const [w, h] of [[0.09, 0.006], [0.006, 0.09]]) mesh(mk, new T.PlaneGeometry(w, h), glow(0xffe08a), [0, 0, 0.001]);
    screens.push(scr); ships.push(sh); marks.push(mk);
    // Light beam from the lens to the back of the screen.
    const L = new T.Vector3(...lensPos[i]), S = new T.Vector3(1.06, deckY + 0.3, z), v = S.clone().sub(L);
    const beam = mesh(root, new T.CylinderGeometry(0.17, 0.05, v.length(), 18, 1, true), new T.MeshBasicMaterial({color: 0xbff2ff, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide}), L.clone().addScaledVector(v, 0.5).toArray());
    beam.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), v.normalize()); beams.push(beam);
    // Pigeon on its perch.
    const b = pigeon(root, {scale: 0.92, harness: true, palette: ['checker', 'rock', 'dark'][i], phase: i * 0.7, name: `bay-pigeon-${i}`});
    // Perched one neck-length from its screen, so every peck lands on the projected image.
    b.root.position.set(PERCH_X, PERCH_Y, z); b.root.rotation.y = Math.PI / 2; birds.push(b);
    box(root, mat(0x8a6f4c, .8), [PERCH_X, deckY + 0.02 + 0.045, z], [0.14, 0.09, 0.24]);  // perch block
    // Pickup tube to the combiner.
    const curve = new T.CatmullRomCurve3([
      new T.Vector3(1.04, deckY + 0.14, z), new T.Vector3(1.02, deckY + 0.04, z * 1.02), new T.Vector3(0.4, deckY + 0.035, z * 0.95 + (i - 1) * 0.08),
      new T.Vector3(-0.05, deckY + 0.04, z * 0.6), new T.Vector3(-0.3, comb[1] + 0.02, z * 0.18)], false, 'centripetal');
    mesh(root, new T.TubeGeometry(curve, 50, 0.014, 6, false), mat(0xb7823f, .4, .5));
    tubes.push(curve);
  });
  // Main line along the body to the servo, then push-rods to the elevators.
  const main = new T.CatmullRomCurve3([
    new T.Vector3(-0.68, comb[1], 0.08), new T.Vector3(-1.2, cy - 0.5, 0.32), new T.Vector3(-2.6, cy - 0.55, 0.36),
    new T.Vector3(-4.0, cy - 0.5, 0.32), new T.Vector3(-4.55, cy - 0.34, 0.1)], false, 'centripetal');
  mesh(root, new T.TubeGeometry(main, 80, 0.022, 8, false), mat(0xb7823f, .4, .5));
  const elevators = [-1, 1].map(s => { const e = new T.Group(); e.position.set(-5.72, cy, s * 0.72); root.add(e); box(e, mat(0x7a8a5c, .5, .2), [-0.18, 0, 0], [0.36, 0.05, 1.1]); return e; });
  const rods = [-1, 1].map(s => rod(root, steel, [-4.85, cy - 0.3, s * 0.1], [-5.7, cy - 0.02, s * 0.5], 0.018));
  const lamp = ball(root, new T.MeshStandardMaterial({color: 0x2c3a2c, emissive: 0x000000, roughness: .3}), [comb[0], comb[1] + 0.15, comb[2]], 0.045);
  const needle = new T.Group(); needle.position.set(comb[0], comb[1] + 0.02, comb[2] + 0.18); root.add(needle);
  box(needle, mat(0xb8323a), [0, 0.03, 0], [0.008, 0.06, 0.004]);
  const servoLamp = ball(root, glow(0x3a3020), [-4.75, cy - 0.17, 0], 0.03);
  // Signal pulses (pooled).
  const pulseM = glow(0xffd25a);
  const pulses = Array.from({length: 18}, () => { const p = ball(root, pulseM, [0, -10, 0], 0.03); p.visible = false; return p; });
  // Placard.
  const plac = mesh(root, new T.PlaneGeometry(1.6, 0.4), new T.MeshStandardMaterial({map: sign('GUIDANCE MOCK-UP', {w: 512, h: 128, bg: '#e9dfc4', ink: '#22313a', font: 'bold 56px Caption, Arial Black, sans-serif', border: '#22313a'}), roughness: .7}), [-1.8, 0.75, 1.2]);
  rod(root, steel, [-1.8, 0, 1.2], [-1.8, 0.55, 1.2], 0.025);
  plac.rotation.x = -0.3;

  const presentAt = [68.48, 54.33, 68.95];
  return {
    root, birds, screens, partitions, lamp,
    focus: {screen: [1.0, deckY + 0.3, 0], combiner: comb, servo: [-4.75, cy - 0.3, 0], nose: [0.9, cy - 0.1, 0]},
    update(t) {
      const lens = ramp(51.3, 52.1, t);
      const signals1 = t > 59.3 && t < 64.7, signals3 = t > 71.6 && t < 75.2;
      screens.forEach((s, i) => {
        const on = lens * (i === 1 ? 1 : ramp(presentAt[i] - 0.3, presentAt[i] + 0.2, t));
        s.material.color.setScalar(0.13 + 0.87 * on);
        beams[i].material.opacity = 0.16 * on;
        const sx = 0.075 * Math.sin(t * 0.8 + i * 1.9), sy = 0.045 * Math.sin(t * 0.63 + i);
        ships[i].visible = on > 0.4; ships[i].position.set(sx, sy, 0.006);
        const peckOn = birds[i].root.visible && (i === 1 ? t > 57.15 : t > presentAt[i] + 0.7);
        marks[i].visible = peckOn && on > 0.4;
        marks[i].position.set(sx, sy, 0.012);  // the peck mark sits where the beak lands: on the ship
        marks[i].scale.setScalar(1 + 0.6 * peckWave(t, 2.3, i * 0.31));
      });
      // Birds (after the ships move): once pecking, the beak tracks the ship image and every
      // strike lands on it; before that they glance about.
      birds.forEach((b, i) => {
        const at = presentAt[i], u = clamp((t - at) / 0.5);
        b.root.visible = t >= at;
        b.root.position.y = PERCH_Y + (1 - u) * (1 - u) * 0.38 + Math.abs(Math.sin(u * Math.PI)) * 0.03 * (u < 1 ? 1 : 0);
        const pecking = i === 1 ? t > 57.15 : t > at + 0.7;
        if (pecking && ships[i].visible) b.update(t, {peck: peckWave(t, 2.3, i * 0.31), aim: aimPoint(ships[i], [0, 0, 0], 0.003, aims[i])});
        else b.update(t, {peck: 0, flap: u < 1 ? 0.6 : 0, look: 0.25 * Math.sin(t * 1.4 + i)});
      });
      // Pulses: bay tubes then main line.
      let n = 0;
      const put = (curve, u) => { if (n >= pulses.length) return; const p = pulses[n++]; p.visible = true; p.position.copy(curve.getPointAt(clamp(u, 0, 1))); };
      for (const p of pulses) p.visible = false;
      tubes.forEach((c, i) => {
        const on = (i === 1 && signals1) || signals3;
        if (on) for (let k = 0; k < 3; k++) put(c, ((t * 0.8) + k / 3 + i * 0.13) % 1);
      });
      if ((signals1 && t > 60.0) || (signals3 && t > 72.2)) for (let k = 0; k < 4; k++) put(main, ((t * 0.55) + k / 4) % 1);
      // Control response: correction, then settle on course.
      const steer = (ramp(60.9, 61.6, t) * (1 - ramp(62.9, 64.0, t)) * Math.sin(t * 2.6) * 0.6)
        + (ramp(72.4, 72.9, t) * (1 - ramp(73.6, 74.6, t)) * Math.sin(t * 3.1) * 0.35);
      elevators.forEach(e => { e.rotation.z = steer; });
      servoLamp.material.color.set((signals1 && t > 60.6) || (signals3 && t > 72.6) ? 0xffd25a : 0x3a3020);
      const hl = ramp(69.6, 70.0, t) * (1 - ramp(71.3, 71.8, t));
      for (const p of partitions) p.material.emissive.setRGB(0.55 * hl, 0.42 * hl, 0.1 * hl);
      const combining = t > 71.7 && t < 75.2;
      lamp.material.emissive.set(t > 72.5 && t < 75.4 ? 0x3cff6a : combining && Math.sin(t * 18) > 0 ? 0xffb030 : 0x000000);
      needle.rotation.z = combining ? -0.9 + 0.9 * ramp(71.8, 72.8, t) + 0.05 * Math.sin(t * 9) * (1 - ramp(72.6, 73.2, t)) : -0.9;
    },
  };
}
