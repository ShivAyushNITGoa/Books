// The coast: bombing range on the coastal plain (bullseye rings, plywood
// ship target, marker flags, observation bunker with observers), the bomber
// run with falling bombs, dust plumes and craters that land wide of the
// target; the beach, dunes, rocks, jetty and lighthouse; and out at sea the
// target ship that the hook missile hits (splash column, fireball, smoke).
import {T, mat, mesh, box, ball, rod, batch} from './kit.js';
import {ZONES, heightAt, shoreX, SEA_LEVEL} from './layout.js';
import {sandbags, crate, signPlane} from './build.js';
import {bomber} from './vehicles.js';
import {person} from './people.js';
import {BOMB_RUN, bomberPos, IMPACTS, bombPos, HOOK} from '../story/paths.js';
import {ramp, clamp, hash} from '../direction/math.js';

const puffMat = c => new T.MeshStandardMaterial({color: c, transparent: true, opacity: 0.8, depthWrite: false, roughness: 1});

function ship(parent, x, z) {
  const g = new T.Group(); g.position.set(x, SEA_LEVEL, z); g.rotation.y = 0.35; parent.add(g); const s = new T.Group(); g.add(s);
  const hull = new T.Shape(); hull.moveTo(-34, -4.5); hull.lineTo(26, -4.5); hull.quadraticCurveTo(38, -2.5, 40, 0); hull.quadraticCurveTo(38, 2.5, 26, 4.5); hull.lineTo(-34, 4.5); hull.quadraticCurveTo(-37, 0, -34, -4.5);
  const hg = new T.ExtrudeGeometry(hull, {depth: 6.5, bevelEnabled: false}); hg.rotateX(-Math.PI / 2); hg.translate(0, -2.5, 0);
  mesh(s, hg, mat(0x5d6468, .6, .3));
  const dk = new T.ExtrudeGeometry(hull, {depth: 0.2, bevelEnabled: false}); dk.rotateX(-Math.PI / 2); dk.scale(0.98, 1, 0.94); dk.translate(0, 4.0, 0);
  mesh(s, dk, mat(0x8b8478, .8));
  box(s, mat(0x9a3a2e, .7), [0, -1.9, 0], [74, 1.2, 9.2]);
  box(s, mat(0xd8d2c4, .7), [-14, 7, 0], [12, 6, 7.5]);
  box(s, mat(0xd8d2c4, .7), [-15, 11, 0], [8, 2.6, 6.5]);
  for (let i = 0; i < 6; i++) box(s, mat(0x2a3a48, .2, .4), [-20 + i * 2.2, 11.2, 3.27], [1.2, 0.8, 0.05]);
  mesh(s, new T.CylinderGeometry(1.6, 1.8, 7, 16), mat(0x2a2e33, .6), [-6, 9.5, 0]);
  box(s, mat(0xc0392b, .6), [-6, 12.4, 0], [3.7, 0.9, 3.7]);
  for (const x of [14, -30]) { rod(s, mat(0x6a6f72), [x, 4, 0], [x, 18, 0], 0.25); rod(s, mat(0x6a6f72), [x, 14, -3], [x, 14, 3], 0.1); }
  for (const x of [6, 22]) { box(s, mat(0x6a6f72, .6, .4), [x, 4.9, 0], [8, 1.6, 6]); }
  for (let i = 0; i < 10; i++) box(s, mat(0x8a6a44, .8), [2 + (i % 5) * 4, 6.3, -1.5 + Math.floor(i / 5) * 3], [3, 1.4, 2.6]);
  batch(s);
  return g;
}

export function buildCoast(scene) {
  const group = new T.Group(); group.name = 'coast'; scene.add(group);
  const RG = ZONES.range, statics = new T.Group(); group.add(statics);
  // Bullseye rings (each 4 cm above the last).
  [[36, 0xe9e4d6], [27, 0xc8503c], [18, 0xe9e4d6], [9, 0xc8503c], [3, 0x22262a]].forEach(([r, c], i) => {
    const d = mesh(statics, new T.CircleGeometry(r, 56), mat(c, .9), [RG.x, 0.05 + i * 0.04, RG.z]); d.rotation.x = -Math.PI / 2;
  });
  // Plywood ship silhouette at the centre, braced.
  const tgt = new T.Group(); tgt.position.set(RG.x, 0, RG.z); tgt.rotation.y = 0.3; statics.add(tgt);
  box(tgt, mat(0x9a8a6a, .9), [0, 1.6, 0], [14, 2.8, 0.2]);
  box(tgt, mat(0x9a8a6a, .9), [-1.5, 3.8, 0], [4, 1.8, 0.2]);
  box(tgt, mat(0x9a8a6a, .9), [0.6, 5.2, 0], [0.8, 1.6, 0.2]);
  for (let i = -3; i <= 3; i++) rod(tgt, mat(0x7a6a4a), [i * 2, 0, -1.6], [i * 2, 2.4, 0], 0.08);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * 6.283, fx = RG.x + Math.cos(a) * 44, fz = RG.z + Math.sin(a) * 44;
    rod(statics, mat(0xe9e4d6), [fx, 0, fz], [fx, 4.5, fz], 0.06);
    box(statics, mat(0xe8743a, .8), [fx + 0.7, 4.0, fz], [1.4, 0.9, 0.05]);
  }
  signPlane(statics, 'BOMBING RANGE · KEEP OUT', [RG.x - 60, 2.2, RG.z + 70], [6, 1.1], 0.6, {w: 1024, h: 180, bg: '#e8c64a', ink: '#1d2124', font: 'bold 80px Caption, Arial Black, sans-serif'});
  rod(statics, mat(0x6a5a3a), [RG.x - 62.6, 0, RG.z + 70.6], [RG.x - 62.6, 1.6, RG.z + 70.6], 0.07);
  rod(statics, mat(0x6a5a3a), [RG.x - 57.6, 0, RG.z + 68], [RG.x - 57.6, 1.6, RG.z + 68], 0.07);
  // Observation bunker: concrete block, slit, sandbagged roof, periscope.
  const BK = ZONES.bunker;
  box(statics, mat(0xa9a597, .9), [BK.x, 1.4, BK.z], [10, 2.8, 6]);
  box(statics, mat(0x1d2124, .9), [BK.x, 1.9, BK.z - 3.02], [7, 0.45, 0.06]);
  box(statics, mat(0x9a968a, .9), [BK.x, 2.95, BK.z], [10.6, 0.3, 6.6]);
  const roofBags = new T.Group(); roofBags.position.y = 3.1; statics.add(roofBags);
  sandbags(roofBags, BK.x, BK.z + 1, 4.2, -Math.PI * 0.95, -Math.PI * 0.05, 2);
  rod(statics, mat(0x2a2e30, .4, .6), [BK.x + 3.5, 3.1, BK.z + 1], [BK.x + 3.5, 4.4, BK.z + 1], 0.06);
  // Beach: rocks, dune grass, jetty, lighthouse, beached boat.
  for (let i = 0; i < 70; i++) {
    const z = -900 + hash(i, 5) * 1800, x = shoreX(z) + 5 + hash(i, 6) * 60, y = heightAt(x, z);
    const r = 0.8 + hash(i, 7) * 2.6;
    ball(statics, mat(0x8a8274, .95), [x, y + r * 0.2, z], [r, r * 0.6, r * 0.8]);
  }
  const JZ = 210, jx0 = shoreX(JZ) + 20;
  for (let i = 0; i < 18; i++) { const x = jx0 + i * 5; for (const s of [-1.6, 1.6]) rod(statics, mat(0x5a4632, .9), [x, heightAt(x, JZ + s) - 2, JZ + s], [x, 1.2, JZ + s], 0.18); }
  box(statics, mat(0x8a6a44, .85), [jx0 + 42, 1.3, JZ], [90, 0.25, 3.6]);
  const LH = ZONES.lighthouse, ly = heightAt(LH.x, LH.z);
  for (let i = 0; i < 6; i++) mesh(statics, new T.CylinderGeometry(3.4 - i * 0.3, 3.7 - i * 0.3, 4.6, 20), mat(i % 2 ? 0xc0392b : 0xf1eee4, .7), [LH.x, ly + 2.3 + i * 4.6, LH.z]);
  mesh(statics, new T.CylinderGeometry(2.4, 2.4, 3, 16), mat(0xa9d0d8, .1, .3), [LH.x, ly + 29.6, LH.z]);
  mesh(statics, new T.ConeGeometry(2.8, 2.6, 16), mat(0x2a2e33, .5, .4), [LH.x, ly + 32.4, LH.z]);
  box(statics, mat(0xd8d2c4, .8), [LH.x + 7, ly + 2, LH.z + 3], [7, 4, 6]);
  batch(statics);
  // Target ship at sea.
  const SH = ZONES.ship, theShip = ship(group, SH.x, SH.z);
  // Hook impact: splash column, fireball, smoke column.
  const splash = [0, 1, 2, 3, 4].map(i => mesh(group, new T.ConeGeometry(4 + i, 18 + i * 4, 14, 1, true), puffMat(0xf4f6f2), [0, -80, 0]));
  const fire = [0, 1, 2, 3, 4, 5].map(() => mesh(group, new T.SphereGeometry(1, 12, 8), new T.MeshBasicMaterial({color: 0xffa040, transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false}), [0, -80, 0]));
  const smoke = Array.from({length: 14}, () => mesh(group, new T.SphereGeometry(1, 12, 8), puffMat(0x4a4a4a), [0, -80, 0]));
  const IP = [SH.x - 4, SEA_LEVEL, SH.z];
  // Bombers, bombs, plumes and craters.
  const bombers = [0, 1, 2].map(() => bomber(group, {}));
  const bombs = IMPACTS.map(() => { const b = mesh(group, new T.CapsuleGeometry(0.32, 1.4, 4, 10), mat(0x3f453a, .6, .3), [0, -80, 0]); return b; });
  const plumes = IMPACTS.map(() => [0, 1, 2].map(k => mesh(group, new T.SphereGeometry(1, 12, 8), puffMat(k ? 0xc9b58f : 0xe9d9b0), [0, -80, 0])));
  const craters = IMPACTS.map((b, i) => {
    const g = new T.Group(); g.position.set(b.x, 0.03, b.z); group.add(g); g.visible = false;
    const r = 4 + hash(i, 9) * 2.5;
    const d = mesh(g, new T.CircleGeometry(r, 28), mat(0x5a4e38, .95), [0, 0.02, 0]); d.rotation.x = -Math.PI / 2;
    mesh(g, new T.TorusGeometry(r, r * 0.22, 6, 28), mat(0x8a7a58, .95), [0, 0.1, 0], [1, 1, 0.35]).rotation.x = Math.PI / 2;
    return g;
  });
  // Observers on the bunker roof.
  const cast = [];
  cast.push(person(group, 'range-observer', 'officer', BK.x - 1.5, BK.z + 0.8, Math.PI * 0.9, t => ({arms: t < 17.7 ? [-1.5, -1.5, 0.35, -0.35] : [-2.2, -2.2, 0.6, -0.6], look: t > 17.7 ? 0.3 * Math.sin(t * 4) : 0, mouth: t > 17.6}), {y: 3.1}));
  cast.push(person(group, 'range-radioman', 'radioman', BK.x + 1.5, BK.z + 0.6, Math.PI * 1.1, t => ({pose: t > 16.9 && t < 18.4 ? 'point' : null}), {y: 3.1}));
  cast.push(person(group, 'beach-sentry', 'soldier', shoreX(60) - 30, 60, Math.PI / 2, t => ({look: t > 11 && t < 14 ? -0.4 : 0})));
  return {
    group, cast, ship: theShip,
    focus: {range: [RG.x, 2, RG.z], bunker: [BK.x, 4, BK.z], ship: [SH.x, 6, SH.z]},
    stats: {craters: craters.length, bombers: 3},
    update(t) {
      // Bombers.
      bombers.forEach((b, i) => {
        const p = bomberPos(t, i); b.root.visible = t > BOMB_RUN.t0 - 0.5 && t < 21;
        b.root.position.set(...p); b.root.rotation.y = -Math.PI / 2; b.spin(t); b.open(ramp(14.4, 14.9, t) * (1 - ramp(17, 17.5, t)));
      });
      // Bombs fall; dust plumes rise; craters stay.
      IMPACTS.forEach((imp, i) => {
        const tr = imp.t - BOMB_RUN.fall, falling = t > tr && t < imp.t;
        bombs[i].visible = falling;
        if (falling) { const p = bombPos(t, imp), q = bombPos(t + 0.05, imp); bombs[i].position.set(...p); bombs[i].quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(p[0] - q[0], p[1] - q[1], p[2] - q[2]).normalize()); }
        const age = t - imp.t;
        plumes[i].forEach((m, k) => {
          m.visible = age > 0 && age < 4.5;
          if (!m.visible) return;
          const a = age + k * 0.08;
          m.position.set(imp.x + (k - 1) * 2.4, 2 + a * (3 + k * 2), imp.z + (k % 2) * 2);
          m.scale.setScalar(2 + a * (5 + k * 1.5)); m.material.opacity = 0.75 * (1 - age / 4.5);
        });
        craters[i].visible = age > 0;
      });
      // Ship hit.
      const age = t - HOOK.impact;
      splash.forEach((m, i) => { m.visible = age > 0 && age < 3.2; if (!m.visible) return; const u = clamp(age / (1.2 + i * 0.25)); m.position.set(IP[0] + (i - 2) * 2.2, IP[1] + (9 + i * 2) * u, IP[2] + (i % 2) * 2); m.scale.set(0.5 + u * 0.9, Math.max(0.05, u), 0.5 + u * 0.9); m.material.opacity = 0.85 * (1 - clamp((age - 1.2) / 2)); });
      fire.forEach((m, i) => { m.visible = age > 0 && age < 2.4; if (!m.visible) return; m.position.set(IP[0] + (hash(i, 1) - 0.5) * 8, IP[1] + 4 + age * (3 + i), IP[2] + (hash(i, 2) - 0.5) * 6); m.scale.setScalar(3 + age * (4 + i)); m.material.opacity = 0.9 * (1 - age / 2.4); m.material.color.setHSL(0.08 - age * 0.02, 1, 0.55 - age * 0.12); });
      smoke.forEach((m, i) => { const a = age - i * 0.25; m.visible = a > 0 && t < 40; if (!m.visible) return; m.position.set(IP[0] - a * 1.5 + (hash(i, 3) - 0.5) * 4, IP[1] + 6 + a * 5.5, IP[2] + a * 0.8); m.scale.setScalar(4 + a * 2.2); m.material.opacity = Math.max(0, 0.65 - a * 0.025); });
      theShip.rotation.z = age > 0 && age < 3 ? 0.04 * Math.sin(age * 5) * (1 - age / 3) : 0;
      theShip.position.y = SEA_LEVEL + 0.25 * Math.sin(t * 0.8);
    },
  };
}
