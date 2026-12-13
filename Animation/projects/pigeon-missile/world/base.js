// The airbase: runway and flight line (hangars, tower, parked fighters and a
// bomber, windsock, barracks, water tower, fuel farm), the parade flag, the
// launch ramp with its missiles, the messenger-pigeon loft, the viewing stand
// for Skinner's demonstration, the supply convoy, and headquarters (radar
// tower, electronics room, director's office with the cancellation stamp and
// the 1944 calendar). Includes the people who act in those places.
import {T, mat, mesh, box, ball, rod, batch} from './kit.js';
import {ZONES} from './layout.js';
import {gableHut, quonset, crate, sandbags, barrel, signPlane, chair, table, lamp} from './build.js';
import {jeep, truck, fighter, bomber} from './vehicles.js';
import {missile} from './missile.js';
import {pigeon, peckWave, aimPoint} from './pigeon.js';
import {person} from './people.js';
import {usFlag, seaPhoto, shipSprite, calendar, sign, concrete} from './textures.js';
import {RAIL, RAIL_PITCH, hookMissile, hookGuidance, hookPeckPhase, demoMissile, HOOK, DEMO, convoyX} from '../story/paths.js';
/** Hook booster burnout + jettison (narration s); the rest of the flight is a pecked glide. */
export const HOOK_JETTISON = HOOK.launch + 2.0;
import {ramp, clamp, hash} from '../direction/math.js';

const glow = c => new T.MeshBasicMaterial({color: c, toneMapped: false});
const orient = (obj, d) => { obj.rotation.set(0, 0, 0); obj.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), new T.Vector3(...d).normalize()); };

export function buildBase(scene) {
  const group = new T.Group(); group.name = 'airbase'; scene.add(group);
  const statics = new T.Group(); group.add(statics);
  const R = ZONES.runway;
  // Runway: concrete slab with threshold bars and centre-line.
  const con = concrete(); con.wrapS = con.wrapT = T.RepeatWrapping;
  const rwM = new T.MeshStandardMaterial({map: con, roughness: .9}); con.repeat.set(R.length / 16, R.width / 16);
  const rw = mesh(group, new T.PlaneGeometry(R.length, R.width), rwM, [R.x, 0.05, R.z]); rw.rotation.x = -Math.PI / 2; rw.receiveShadow = true;
  const paint = mat(0xf1eee4, .7);
  for (let x = R.x - R.length / 2 + 40; x < R.x + R.length / 2 - 40; x += 30) box(statics, paint, [x, 0.08, R.z], [14, 0.02, 0.9]);
  for (const e of [-1, 1]) for (let i = -7; i <= 7; i++) if (i) box(statics, paint, [R.x + e * (R.length / 2 - 12), 0.08, R.z + i * 2.6], [16, 0.02, 1.4]);
  // Taxiway + apron.
  const apron = mesh(group, new T.PlaneGeometry(300, 40), rwM.clone(), [-470, 0.04, 147]); apron.rotation.x = -Math.PI / 2; apron.receiveShadow = true;
  // Hangars, tower, windsock.
  for (const h of ZONES.hangars) quonset(statics, {x: h.x, z: h.z, w: h.w, d: h.d, h: h.h});
  signPlane(statics, 'HANGAR 2', [-470, 11.0, 127.2], [10, 1.8], 0, {bg: '#e9dfc4', ink: '#2a3a40'});
  const TW = ZONES.tower;
  box(statics, mat(0xd9d0b8, .85), [TW.x, 7, TW.z], [10, 14, 10]);
  for (let y = 3; y < 14; y += 3.4) for (const s of [-1, 1]) box(statics, mat(0x9fb8be, .2, .3), [TW.x + s * 2.4, y, TW.z + 5.03], [1.4, 1.4, 0.06]);
  box(statics, mat(0x34444a, .5, .4), [TW.x, 14.3, TW.z], [13, 0.6, 13]);
  box(statics, mat(0xa9d0d8, .08, .3), [TW.x, 16.3, TW.z], [11.6, 3.4, 11.6]);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(statics, mat(0x34444a), [TW.x + sx * 5.8, 16.3, TW.z + sz * 5.8], [0.3, 3.4, 0.3]);
  box(statics, mat(0x34444a, .5, .4), [TW.x, 18.2, TW.z], [13, 0.5, 13]);
  rod(statics, mat(0xc9c4b2), [TW.x, 18.4, TW.z], [TW.x, 24, TW.z], 0.08);
  for (let i = 0; i < 14; i++) box(statics, mat(i % 2 ? 0xc0392b : 0xf1eee4), [TW.x, 15.2 - i * 1.05, TW.z - 5.04], [10.04, 1.05, 0.02]);
  rod(statics, mat(0xc9c4b2), [-150, 0, 160], [-150, 7, 160], 0.07);
  const sock = mesh(group, new T.ConeGeometry(0.6, 3.2, 12, 1, true), new T.MeshStandardMaterial({color: 0xe8743a, side: T.DoubleSide, roughness: .8}), [-148.4, 6.7, 160]); sock.rotation.z = Math.PI / 2;
  // Parked aircraft on the apron and the flight line.
  const planes = [fighter(group, {x: -560, z: 150, yaw: Math.PI}), fighter(group, {x: -520, z: 152, yaw: Math.PI, color: 0x6f7a5a}), fighter(group, {x: -420, z: 150, yaw: Math.PI}),
    fighter(group, {x: -100, z: 190, yaw: -Math.PI / 2})];
  const parkedBomber = bomber(group, {x: -330, z: 150, y: 2.4, yaw: Math.PI});
  // Barracks, water tower, fuel farm.
  for (const b of ZONES.barracks) gableHut(statics, {x: b.x, z: 40, w: 10, d: 28});
  for (const b of ZONES.barracks) gableHut(statics, {x: b.x, z: -60, w: 10, d: 28, wall: 0xcfc6ae});
  const WT = ZONES.waterTower;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) rod(statics, mat(0x6a6f72, .5, .6), [WT.x + sx * 5, 0, WT.z + sz * 5], [WT.x + sx * 3.2, 18, WT.z + sz * 3.2], 0.25);
  mesh(statics, new T.CylinderGeometry(5.2, 5.2, 7, 20), mat(0xc9c4b2, .5, .4), [WT.x, 21.5, WT.z]);
  mesh(statics, new T.ConeGeometry(5.6, 2.6, 20), mat(0x6a6f72, .5, .5), [WT.x, 26.3, WT.z]);
  const F = ZONES.fuel;
  for (let i = 0; i < 3; i++) { const c = mesh(statics, new T.CylinderGeometry(2.2, 2.2, 10, 16), mat(0xd8d2c0, .45, .4), [F.x + i * 6, 2.8, F.z]); c.rotation.x = Math.PI / 2; for (const dz of [-3, 3]) box(statics, mat(0x6a6f72), [F.x + i * 6, 0.6, F.z + dz], [3.6, 1.2, 0.5]); }
  mesh(statics, new T.CylinderGeometry(4.5, 4.5, 9, 22), mat(0xc9c4b2, .45, .4), [F.x - 12, 4.5, F.z]);
  for (let i = 0; i < 12; i++) barrel(statics, [F.x + 22 + (i % 4) * 0.8, 0, F.z - 3 + Math.floor(i / 4) * 0.8], i % 3 ? 0x4e6a53 : 0x8a4a3a);
  // Parade flag with stone ring.
  const FL = ZONES.flag;
  rod(statics, mat(0xe9e4d6, .4, .5), [FL.x, 0, FL.z], [FL.x, 14, FL.z], 0.12);
  ball(statics, mat(0xd9b14a, .3, .8), [FL.x, 14.15, FL.z], 0.2);
  for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; ball(statics, mat(0xe9e4d6, .9), [FL.x + Math.cos(a) * 3, 0.12, FL.z + Math.sin(a) * 3], [0.35, 0.22, 0.3]); }
  const flagGeo = new T.PlaneGeometry(4.2, 2.2, 20, 8); flagGeo.translate(2.1, 0, 0);
  const flagBase = flagGeo.attributes.position.array.slice();
  const flag = mesh(group, flagGeo, new T.MeshStandardMaterial({map: usFlag(), side: T.DoubleSide, roughness: .8}), [FL.x + 0.1, 12.8, FL.z]);
  flag.name = 'us-flag';
  // Launch ramp: concrete pad, twin rails on A-frames, blast wall, sandbags.
  const RP = ZONES.ramp;
  box(statics, mat(0xb4b0a4, .9), [RP.x, 0.12, RP.z], [46, 0.24, 14]);
  const steel = mat(0x5a6266, .5, .6);
  for (const dz of [-0.42, 0.42]) {
    const a = [RAIL.x0 - 2, RAIL.y0 - 0.62, RAIL.z + dz], b = [RAIL.x1, RAIL.y1 - 0.62, RAIL.z + dz];
    rod(statics, steel, a, b, 0.09);
  }
  for (let u = 0; u <= 1.001; u += 0.125) {
    const x = RAIL.x0 + (RAIL.x1 - RAIL.x0) * u, y = RAIL.y0 - 0.66 + (RAIL.y1 - RAIL.y0) * u;
    for (const dz of [-1, 1]) rod(statics, steel, [x, 0.24, RAIL.z + dz * 1.6], [x, y, RAIL.z + dz * 0.42], 0.07);
    rod(statics, steel, [x, y, RAIL.z - 0.42], [x, y, RAIL.z + 0.42], 0.05);
  }
  box(statics, mat(0x9a958a, .9), [RAIL.x0 - 6, 1.6, RAIL.z], [1.2, 3.2, 8]);
  sandbags(statics, RAIL.x0 - 4, RAIL.z + 12, 5, -2.6, -0.6, 3);
  for (let i = 0; i < 5; i++) crate(statics, [RAIL.x0 + 2 + i * 1.3, 0.45 + (i === 2 ? 0.9 : 0), RAIL.z - 5.5], [1.1, 0.9, 1.1]);
  // Work platform (ladder) beside the missile nose.
  box(statics, mat(0x8a6f4c, .8), [RAIL.x0 + 3.6, 0.9, RAIL.z + 1.5], [1.6, 0.12, 1.0]);
  for (const sx of [-0.7, 0.7]) for (const sz of [-0.4, 0.4]) rod(statics, mat(0x6a5a3a), [RAIL.x0 + 3.6 + sx, 0, RAIL.z + 1.5 + sz], [RAIL.x0 + 3.6 + sx, 0.9, RAIL.z + 1.5 + sz], 0.04);
  signPlane(statics, 'LAUNCH AREA', [RAIL.x0 - 6, 2.6, RAIL.z + 4.05], [5, 1], 0, {bg: '#e8c64a', ink: '#1d2124'});
  // Messenger loft on legs.
  const LO = ZONES.loft;
  for (const sx of [-1.3, 1.3]) for (const sz of [-0.9, 0.9]) rod(statics, mat(0x6a5a3a), [LO.x + sx, 0, LO.z + sz], [LO.x + sx, 1.6, LO.z + sz], 0.07);
  box(statics, mat(0xd8cfb4, .85), [LO.x, 2.5, LO.z], [3, 1.8, 2]);
  const lr = new T.Shape(); lr.moveTo(-1.8, 0); lr.lineTo(0, 1.0); lr.lineTo(1.8, 0); lr.lineTo(-1.8, 0);
  const lrg = new T.ExtrudeGeometry(lr, {depth: 2.6, bevelEnabled: false}); lrg.translate(0, 0, -1.3);
  mesh(statics, lrg, mat(0x8a3a2e, .8), [LO.x, 3.4, LO.z]);
  box(statics, mat(0x7a5a3a, .8), [LO.x, 1.95, LO.z + 1.35], [2.6, 0.08, 0.7]);
  for (let i = 0; i < 3; i++) box(statics, mat(0x2a2420), [LO.x - 0.9 + i * 0.9, 2.3, LO.z + 1.01], [0.45, 0.55, 0.04]);
  signPlane(statics, 'MESSAGE CENTER', [LO.x, 3.05, LO.z + 1.02], [2.4, 0.42], 0, {bg: '#f1eee4', ink: '#2a3a40', font: 'bold 50px Caption, Arial Black, sans-serif'});
  // Viewing stand: two tiers, rail, bunting; demo table; projection screen.
  const ST = ZONES.stand;
  box(statics, mat(0x8a6f4c, .8), [ST.x, 0.3, ST.z + 1], [16, 0.6, 4]);
  box(statics, mat(0x7a5f3f, .8), [ST.x, 0.6, ST.z + 4], [16, 1.2, 3]);
  for (let i = -7; i <= 7; i++) rod(statics, mat(0xe9e4d6), [ST.x + i * 1.1, 0.6, ST.z - 1], [ST.x + i * 1.1, 1.6, ST.z - 1], 0.035);
  rod(statics, mat(0xe9e4d6), [ST.x - 7.7, 1.6, ST.z - 1], [ST.x + 7.7, 1.6, ST.z - 1], 0.05);
  for (let i = 0; i < 20; i++) { const tri = new T.Shape(); tri.moveTo(-0.38, 0); tri.lineTo(0.38, 0); tri.lineTo(0, -0.55); tri.lineTo(-0.38, 0); const o = mesh(statics, new T.ShapeGeometry(tri), mat([0xb8323a, 0xf4f1ea, 0x2b3a6b][i % 3], .8), [ST.x - 7.6 + i * 0.8, 1.58, ST.z - 1.04]); o.rotation.y = Math.PI; }
  for (let i = -3; i <= 3; i++) { chair(statics, ST.x + i * 1.6, ST.z + 1.2, Math.PI, 0.6); chair(statics, ST.x + i * 1.6 + 0.8, ST.z + 4.2, Math.PI, 1.2); }
  table(statics, ST.x, ST.z - 10, 4.2, 1.3, 0.85, 0x6a4f34);
  box(statics, mat(0x2b3a6b, .9), [ST.x, 0.55, ST.z - 9.33], [4.2, 0.6, 0.02]);
  // Projection screen behind the demo table.
  for (const sx of [-3, 3]) rod(statics, mat(0x2a2e30), [ST.x - 5 + sx, 0, ST.z - 14], [ST.x - 5 + sx, 5.4, ST.z - 14], 0.07);
  box(statics, mat(0x2a2e30, .6), [ST.x - 5, 3.25, ST.z - 14.06], [6.4, 4.3, 0.08]);
  batch(statics);
  const projSea = mesh(group, new T.PlaneGeometry(6, 3.9), new T.MeshBasicMaterial({map: seaPhoto(), toneMapped: false}), [ST.x - 5, 3.25, ST.z - 13.98]);
  projSea.name = 'demo-projection';
  const projShip = mesh(group, new T.PlaneGeometry(1.7, 0.85), new T.MeshBasicMaterial({map: shipSprite(), transparent: true, alphaTest: .05, toneMapped: false}), [ST.x - 5, 3.25, ST.z - 13.94]);
  const cross = new T.Group(); cross.position.set(ST.x - 5, 3.25, ST.z - 13.9); group.add(cross);
  mesh(cross, new T.RingGeometry(0.34, 0.42, 28), glow(0x6dff8a));
  for (const [w, h] of [[1.5, 0.05], [0.05, 1.5]]) mesh(cross, new T.PlaneGeometry(w, h), glow(0x6dff8a), [0, 0, 0.005]);
  const trackLabel = signPlane(group, 'TRACKING', [ST.x - 5, 5.05, ST.z - 13.93], [1.8, 0.32], 0, {bg: null, ink: '#6dff8a', font: 'bold 70px Caption, Arial Black, sans-serif'});
  // Simulator box on the demo table: open front, small screen, harnessed pigeon.
  const sim = new T.Group(); sim.position.set(ST.x + 1.1, 0.85, ST.z - 10); group.add(sim);
  // The bird stands a neck-length from the screen (screen at its head height) so each peck lands on the ship.
  const simS = new T.Group(); sim.add(simS); const SIM_Y = 0.27;
  box(simS, mat(0x9a7a50, .8), [0, 0.36, -0.3], [0.9, 0.72, 0.04]);
  for (const sx of [-1, 1]) box(simS, mat(0x9a7a50, .8), [sx * 0.45, 0.36, 0], [0.04, 0.72, 0.64]);
  box(simS, mat(0x9a7a50, .8), [0, 0.74, 0], [0.94, 0.04, 0.68]);
  box(simS, mat(0x6a5a3a, .8), [0, 0.02, 0], [0.94, 0.04, 0.68]);
  batch(simS);
  const simScreen = mesh(sim, new T.PlaneGeometry(0.4, 0.3), new T.MeshBasicMaterial({map: seaPhoto(), toneMapped: false}), [0, SIM_Y, -0.27]);
  const simShip = mesh(sim, new T.PlaneGeometry(0.17, 0.085), new T.MeshBasicMaterial({map: shipSprite(), transparent: true, alphaTest: .05, toneMapped: false}), [0, SIM_Y, -0.265]);
  const simBird = pigeon(sim, {scale: 0.9, harness: true, name: 'demo-pigeon'}); simBird.root.position.set(0, 0.05, -0.07); simBird.root.rotation.y = Math.PI; const simAim = new T.Vector3();
  rod(group, mat(0x1d2124), [ST.x + 1.1, 0.9, ST.z - 10.3], [ST.x - 5, 1.2, ST.z - 13.9], 0.015);
  // Crate of three hungry pigeons + empty seed dish.
  const cr = new T.Group(); cr.position.set(ST.x - 1.1, 0.85, ST.z - 10); group.add(cr);
  const crS = new T.Group(); cr.add(crS);
  box(crS, mat(0xa88a5a, .85), [0, 0.02, 0], [1.2, 0.04, 0.5]);
  for (let i = 0; i < 9; i++) box(crS, mat(0xa88a5a, .85), [-0.58 + i * 0.145, 0.25, -0.24], [0.04, 0.5, 0.03]);
  for (const sx of [-0.6, 0.6]) box(crS, mat(0xa88a5a, .85), [sx, 0.25, 0], [0.03, 0.5, 0.5]);
  box(crS, mat(0x8a6f4c, .85), [0, 0.5, 0], [1.24, 0.03, 0.54]);
  mesh(crS, new T.CylinderGeometry(0.12, 0.09, 0.05, 16), mat(0xd9d2bf, .4), [0.85, 0.03, 0.05]);
  batch(crS);
  const hungry = [0, 1, 2].map(i => { const p = pigeon(cr, {scale: 0.95, palette: ['rock', 'dark', 'checker'][i], phase: i, name: `hungry-pigeon-${i}`}); p.root.position.set(-0.36 + i * 0.36, 0.04, 0.0); return p; });
  // West of the demo table: the demonstration's support crew. A Signal Corps
  // newsreel camera filming the tracking screen, the field radio table that
  // talks to the range (its cable runs to the screen), a briefing easel, and
  // the radio jeep — so turns between the screen, the stand and the crate
  // always travel across the demonstration, never across empty grass.
  const NR = [ST.x - 7.2, ST.z - 5.8], nrYaw = Math.atan2(ST.x - 5 - NR[0], ST.z - 14 - NR[1]);
  const newsreel = new T.Group(); newsreel.position.set(NR[0], 0, NR[1]); newsreel.rotation.y = nrYaw; group.add(newsreel);
  const nrS = new T.Group(); newsreel.add(nrS);
  for (const a of [0, 2.1, 4.2]) rod(nrS, mat(0x3a3530, .6), [0, 1.3, 0], [Math.sin(a) * 0.55, 0, Math.cos(a) * 0.55 - 0.1], 0.025);
  box(nrS, mat(0x2a2e30, .45, .5), [0, 1.48, 0], [0.3, 0.32, 0.5]);
  mesh(nrS, new T.CylinderGeometry(0.07, 0.08, 0.22, 14), mat(0x1d2124, .3, .6), [0, 1.48, 0.34]).rotation.x = Math.PI / 2;
  mesh(nrS, new T.CircleGeometry(0.055, 14), mat(0x6a8a9a, .05, .6), [0, 1.48, 0.452]);
  batch(nrS);
  const reels = [0.16, -0.16].map(z => { const r = mesh(newsreel, new T.CylinderGeometry(0.17, 0.17, 0.06, 18), mat(0x4a4f52, .4, .6), [0, 1.82, z]); r.rotation.z = Math.PI / 2; return r; });
  const dressS = new T.Group(); group.add(dressS);
  table(dressS, ST.x - 8.5, ST.z - 9.0, 1.5, 0.75, 0.8, 0x5a4a3a);
  box(dressS, mat(0x4f5a44, .6, .3), [ST.x - 8.8, 1.0, ST.z - 9.05], [0.6, 0.38, 0.4]);
  for (let k = 0; k < 3; k++) mesh(dressS, new T.CircleGeometry(0.035, 12), mat(0xe9e4d6, .4), [ST.x - 9.0 + k * 0.15, 1.06, ST.z - 8.84]);
  rod(dressS, mat(0x8a8f92, .3, .7), [ST.x - 9.0, 1.18, ST.z - 9.15], [ST.x - 9.0, 3.2, ST.z - 9.15], 0.008);
  box(dressS, mat(0x1d2124, .5), [ST.x - 8.2, 0.84, ST.z - 9.0], [0.22, 0.07, 0.1]);
  rod(dressS, mat(0x1d2124), [ST.x - 8.8, 0.03, ST.z - 9.3], [ST.x - 8, 0.03, ST.z - 14], 0.012);
  for (const a of [[-0.45, 0.2], [0.45, 0.2], [0, -0.45]]) rod(dressS, mat(0x6a4f34, .8), [ST.x - 5.5, 2.25, ST.z - 3.4], [ST.x - 5.5 + a[1], 0, ST.z - 3.4 + a[0]], 0.03);
  batch(dressS);
  signPlane(group, 'DEMONSTRATION', [ST.x - 5.33, 1.55, ST.z - 3.4], [1.3, 1.25], Math.PI / 2,
    {w: 512, h: 492, bg: '#e9e1c8', ink: '#2a3a40', font: 'bold 54px Caption, Arial Black, sans-serif', lines: ['TRACKING TEST', 'TARGET: SHIP', 'GUIDANCE:', '3 PIGEONS']});
  jeep(group, {x: ST.x - 15, z: ST.z - 11, yaw: 0.4});
  // Missiles on the ramp: the hook flight and the demonstration flight.
  const hook = missile(group, {name: 'hook-missile'});
  const demo = missile(group, {name: 'demo-missile'});
  // The hook's spent booster, tumbling away after the jettison.
  const spent = hook.booster.clone(); spent.traverse(o => { if (o !== spent && o.parent === spent && o.children.length) o.visible = false; }); group.add(spent); spent.visible = false;
  const flash = mesh(group, new T.SphereGeometry(1, 16, 10), new T.MeshBasicMaterial({color: 0xfff1c0, transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false}), [0, -50, 0]);
  const smoke = Array.from({length: 26}, () => mesh(group, new T.SphereGeometry(1, 10, 8), new T.MeshStandardMaterial({color: 0xe9e6de, transparent: true, opacity: 0.55, depthWrite: false, roughness: 1}), [0, -60, 0]));
  // Convoy and staff cars.
  const convoy = [truck(group, {x: 250, z: 2.6, yaw: -Math.PI / 2}), truck(group, {x: 264, z: 2.6, yaw: -Math.PI / 2}), jeep(group, {x: 278, z: 2.6, yaw: -Math.PI / 2})];
  jeep(group, {x: 60, z: 112, yaw: 0.3}); jeep(group, {x: 88, z: 113, yaw: -0.2});
  jeep(group, {x: -70, z: -30, yaw: Math.PI / 2});
  truck(group, {x: -400, z: 165, yaw: Math.PI / 2, cargo: 'AVIATION FUEL'});
  // HQ shell: open south front (cutaway) with posts and lintel.
  const H = ZONES.hq, hq = new T.Group(); group.add(hq); const hqS = new T.Group(); hq.add(hqS);
  const x0 = H.x - H.w / 2, x1 = H.x + H.w / 2, zb = H.z - H.d / 2, zf = H.z + H.d / 2;
  const wallM = mat(0xd9d0b8, .85), inWall = mat(0xe6dfcb, .9);
  box(hqS, mat(0x9a958a, .9), [H.x, 0.15, H.z], [H.w + 1, 0.3, H.d + 1]);
  box(hqS, wallM, [H.x, 4.15, zb + 0.25], [H.w, 7.7, 0.5]);
  for (const x of [x0 + 0.25, x1 - 0.25]) box(hqS, wallM, [x, 4.15, H.z], [0.5, 7.7, H.d]);
  // Partition between electronics and the director's office: a waist-high
  // counter wall with glazing above (wired-glass office screen), so the view
  // carries from the radio racks straight to the desk where the stamp falls.
  box(hqS, inWall, [H.x, 0.8, H.z - 2], [0.3, 1.0, H.d - 4]);
  box(hqS, mat(0x8a7a62, .7), [H.x, 1.33, H.z - 2], [0.42, 0.06, H.d - 4]);
  box(hqS, mat(0x6a5a48, .7), [H.x, 7.75, H.z - 2], [0.2, 0.3, H.d - 4]);
  for (let k = 0; k <= 4; k++) box(hqS, mat(0x6a5a48, .7), [H.x, 4.55, H.z - 8 + k * 3], [0.12, 6.1, 0.12]);
  box(hqS, mat(0x6a6f72, .6), [H.x, 8.15, H.z + 0.4], [H.w + 1.6, 0.5, H.d + 1.6]);
  box(hqS, mat(0xd9d0b8, .85), [H.x, 7.35, zf + 0.1], [H.w, 1.1, 0.4]);
  for (const x of [x0 + 0.3, H.x, x1 - 0.3]) box(hqS, wallM, [x, 3.7, zf], [0.6, 6.8, 0.6]);
  box(hqS, mat(0x8a7a62, .8), [H.x, 0.32, H.z], [H.w - 1, 0.04, H.d - 1]);
  for (const x of [x0 + 4, x0 + 12, H.x + 5, H.x + 12]) { box(hqS, mat(0x9fb8be, .15, .3), [x, 4.4, zb + 0.53], [2.6, 2.2, 0.04]); box(hqS, mat(0x9fb8be, .15, .3), [x, 4.4, zb - 0.03], [2.6, 2.2, 0.04]); }
  // Electronics room (west): racks with tubes, radio, desk console.
  const EL = x0 + 0.6;
  for (let i = 0; i < 5; i++) { box(hqS, mat(0x4a5a58, .5, .4), [EL + 1.2 + i * 1.5, 1.55, zb + 0.9], [1.3, 2.5, 0.7]); for (let d = 0; d < 3; d++) mesh(hqS, new T.CircleGeometry(0.1, 16), mat(0xe9e4d6, .4), [EL + 0.9 + i * 1.5 + d * 0.3, 2.4, zb + 1.26]); }
  box(hqS, mat(0x5a4a3a, .7), [x0 + 9, 0.85, zb + 4.4], [3.6, 0.1, 1.2]);
  for (const sx of [-1.6, 1.6]) box(hqS, mat(0x5a4a3a, .7), [x0 + 9 + sx, 0.42, zb + 4.4], [0.1, 0.8, 1.1]);
  box(hqS, mat(0x3a4a48, .5, .4), [x0 + 9, 1.35, zb + 4.1], [1.6, 0.9, 0.6]);
  box(hqS, mat(0x3a4a48, .5, .4), [x0 + 10.9, 1.2, zb + 4.15], [0.9, 0.6, 0.55]);
  // Director's office (east): desk, chair, cabinets, flag, map.
  const DX = H.x + 8.5, DZ = H.z - 1.4;
  box(hqS, mat(0x5a3f2c, .6), [DX, 0.82, DZ], [2.6, 0.08, 1.2]);
  box(hqS, mat(0x5a3f2c, .6), [DX - 1.0, 0.43, DZ], [0.6, 0.75, 1.1]); box(hqS, mat(0x5a3f2c, .6), [DX + 1.0, 0.43, DZ], [0.6, 0.75, 1.1]);
  box(hqS, mat(0x4a3424, .6), [DX, 0.5, DZ + 0.56], [2.0, 0.6, 0.04]);
  box(hqS, mat(0x2b2b2b, .5), [DX - 0.9, 0.95, DZ - 0.2], [0.3, 0.12, 0.22]);
  box(hqS, mat(0x3c6a4a, .4, .3), [DX + 0.9, 1.1, DZ - 0.35], [0.4, 0.06, 0.2]);
  rod(hqS, mat(0xc9a35a, .3, .8), [DX + 0.9, 0.86, DZ - 0.35], [DX + 0.9, 1.08, DZ - 0.35], 0.015);
  for (let i = 0; i < 3; i++) box(hqS, mat(0x6a7a72, .5, .4), [x1 - 1.2, 0.8, zb + 1.2 + i * 0.75], [0.7, 1.6, 0.7]);
  rod(hqS, mat(0xd9b14a, .3, .8), [x1 - 1.6, 0.3, H.z + 4], [x1 - 1.6, 3.3, H.z + 4], 0.03);
  box(hqS, mat(0xc9bfa2, .8), [H.x + 4, 4.0, zb + 0.53], [3.2, 2.1, 0.03]);
  for (const x of [H.x + 2, x1 - 5]) { chair(hqS, x, H.z + 2, 0.4); }
  chair(hqS, DX, DZ - 1.1, 0);
  batch(hqS);
  mesh(hq, new T.PlaneGeometry(H.d - 4, 6.1), new T.MeshPhysicalMaterial({color: 0xcfe3e6, roughness: .1, transparent: true, opacity: .12, depthWrite: false, side: T.DoubleSide}), [H.x, 4.55, H.z - 2]).rotation.y = Math.PI / 2;
  const hqFlag = mesh(hq, new T.PlaneGeometry(1.2, 0.7), new T.MeshStandardMaterial({map: usFlag(), side: T.DoubleSide}), [x1 - 1.0, 2.9, H.z + 4]);
  // Desk props that act.
  const folder = new T.Group(); folder.position.set(DX + 0.1, 0.87, DZ + 0.05); hq.add(folder);
  box(folder, mat(0xd8b878, .8), [0, 0, 0], [0.62, 0.02, 0.44]);
  const fl = mesh(folder, new T.PlaneGeometry(0.5, 0.12), new T.MeshStandardMaterial({map: sign('PROJECT PIGEON', {w: 512, h: 120, bg: '#d8b878', ink: '#2a2418', font: 'bold 64px Caption, Arial Black, sans-serif'})}), [0, 0.012, -0.12]); fl.rotation.x = -Math.PI / 2;
  const stampMark = mesh(folder, new T.PlaneGeometry(0.5, 0.17), new T.MeshBasicMaterial({map: sign('CANCELLED', {w: 512, h: 170, bg: null, ink: '#c4202a', font: 'bold 104px Caption, Arial Black, sans-serif', border: '#c4202a'}), transparent: true, alphaTest: 0.1}), [0, 0.016, 0.08]);
  stampMark.rotation.x = -Math.PI / 2; stampMark.rotation.z = 0.12; stampMark.name = 'cancellation-stamp';
  const stamp = new T.Group(); hq.add(stamp);
  box(stamp, mat(0x3a2a20, .6), [0, 0, 0], [0.22, 0.06, 0.12]);
  rod(stamp, mat(0x7a5a3a, .6), [0, 0.03, 0], [0, 0.2, 0], 0.025); ball(stamp, mat(0x7a5a3a, .6), [0, 0.24, 0], 0.05);
  const cal = mesh(hq, new T.PlaneGeometry(1.5, 2.0), new T.MeshStandardMaterial({map: calendar(), roughness: .8}), [DX + 0.4, 3.5, zb + 0.54]); cal.name = 'calendar-1944';
  // Scopes: radar PPI sweep and oscilloscope trace.
  const ppi = new T.Group(); ppi.position.set(x0 + 9, 1.62, zb + 4.42); ppi.rotation.x = -0.35; hq.add(ppi);
  mesh(ppi, new T.CircleGeometry(0.32, 32), glow(0x0f3a22));
  for (const r of [0.12, 0.22, 0.31]) mesh(ppi, new T.RingGeometry(r - 0.006, r, 40), glow(0x2fae5a), [0, 0, 0.002]);
  const sweep = new T.Group(); sweep.position.z = 0.004; ppi.add(sweep);
  mesh(sweep, new T.CircleGeometry(0.31, 16, 0, 0.6), new T.MeshBasicMaterial({color: 0x5dff8a, transparent: true, opacity: 0.55, toneMapped: false}));
  const blip = mesh(ppi, new T.CircleGeometry(0.02, 10), glow(0xcfffd8), [0.12, 0.15, 0.006]);
  const osc = new T.Group(); osc.position.set(x0 + 10.9, 1.25, zb + 4.43); hq.add(osc);
  mesh(osc, new T.PlaneGeometry(0.6, 0.4), glow(0x0c2a1a));
  const oscPts = new Float32Array(64 * 3), oscGeo = new T.BufferGeometry(); oscGeo.setAttribute('position', new T.BufferAttribute(oscPts, 3));
  const trace = new T.Line(oscGeo, new T.LineBasicMaterial({color: 0x7dff9a, toneMapped: false})); trace.position.z = 0.005; osc.add(trace);
  const tubes = [];
  for (let i = 0; i < 5; i++) for (let k = 0; k < 6; k++) tubes.push(mesh(hq, new T.CylinderGeometry(0.035, 0.035, 0.14, 8), new T.MeshBasicMaterial({color: 0xff9a3a, toneMapped: false}), [EL + 0.75 + i * 1.5 + k * 0.18, 1.6 + (k % 2) * 0.2, zb + 1.27]));
  signPlane(hq, 'HEADQUARTERS', [H.x, 7.35, zf + 0.31], [9, 1.0], 0, {bg: '#d9d0b8', ink: '#2a3a40'});
  signPlane(hq, 'ELECTRONICS', [x0 + 8.5, 5.6, zb + 0.53], [4.2, 0.6], 0, {bg: '#2a3a40', ink: '#e9dfc4', font: 'bold 60px Caption, Arial Black, sans-serif'});
  // Radar tower with rotating dish.
  const RD = ZONES.radar;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) rod(group, mat(0x6a6f72, .5, .6), [RD.x + sx * 3, 0, RD.z + sz * 3], [RD.x + sx * 1.2, 12, RD.z + sz * 1.2], 0.12);
  for (const y of [4, 8]) for (const s of [-1, 1]) { const w = 3 - y * 0.15; rod(group, mat(0x6a6f72), [RD.x - w, y, RD.z + s * w], [RD.x + w, y, RD.z + s * w], 0.06); rod(group, mat(0x6a6f72), [RD.x + s * w, y, RD.z - w], [RD.x + s * w, y, RD.z + w], 0.06); }
  box(group, mat(0x5a6266, .5, .5), [RD.x, 12.2, RD.z], [3.4, 0.3, 3.4]);
  const dish = new T.Group(); dish.position.set(RD.x, 13.2, RD.z); group.add(dish);
  const dg = mesh(dish, new T.SphereGeometry(2.6, 24, 10, 0, Math.PI * 2, 0, 0.75), new T.MeshStandardMaterial({color: 0xd8d2c4, roughness: .45, metalness: .4, side: T.DoubleSide}), [0, 0, -2.2]); dg.rotation.x = -Math.PI / 2 + 0.35;
  rod(dish, mat(0x5a6266), [0, -0.8, 0], [0, 0.6, 0], 0.15); rod(dish, mat(0x5a6266), [0, 0.2, 0], [0, 0.4, 1.6], 0.04);

  /* ---------------------------------------------------------- people */
  const cast = [];
  const FLx = FL.x, FLz = FL.z;
  // Flag party: two saluting soldiers + a marching squad on the main road.
  cast.push(person(group, 'flag-salute-1', 'soldier', FLx - 2, FLz + 5, Math.PI, t => ({arms: t < 6 ? [null, -2.5, null, -0.6] : null})));
  cast.push(person(group, 'flag-salute-2', 'soldier2', FLx + 2, FLz + 5, Math.PI, t => ({arms: t < 6 ? [null, -2.5, null, -0.6] : null})));
  for (let i = 0; i < 8; i++) {
    const row = Math.floor(i / 2), side = i % 2 ? 1.1 : -1.1;
    cast.push(person(group, `march-${i}`, i % 3 ? 'soldier' : 'soldier2', -40 - row * 1.8, side + 4, Math.PI / 2, t => ({walk: t < 14, dx: Math.min(t, 14) * 1.6}), {walks: true}));
  }
  // Ramp technician placing the pigeon (stands on the platform).
  const techX = RAIL.x0 + 3.6, techZ = RAIL.z + 1.65;
  cast.push(person(group, 'ramp-technician', 'mechanic', techX, techZ, Math.PI, t => ({pose: t < 3.2 ? 'hold' : null, arms: t > 3.2 && t < 6.6 ? [-0.3, -0.3, 0.3, -0.3] : null, look: t > 6.83 && t < 9 ? -0.9 : 0}), {y: 0.96}));
  const heldBird = pigeon(group, {scale: 1, name: 'held-pigeon'});
  cast.push(person(group, 'ramp-officer', 'officer2', RAIL.x0 - 2, RAIL.z + 7, Math.PI * 0.75, t => ({pose: t > 6.9 && t < 10 ? 'point' : null, look: t > 6.9 ? 0.5 : 0}), {spec: {accessory: 'clipboard'}}));
  cast.push(person(group, 'ramp-soldier', 'soldier', RAIL.x0 + 9, RAIL.z - 6.5, 0.2, t => ({pose: t > 6.83 && t < 9 ? 'up' : null})));
  // Loft: soldier offering a letter to the messenger pigeon.
  cast.push(person(group, 'loft-soldier', 'soldier2', LO.x + 0.2, LO.z + 2.7, Math.PI, t => ({pose: t > 3.8 && t < 6.6 ? 'point' : null, mouth: t > 4.0 && t < 6.0})));
  const letter = box(group, mat(0xf2ead2, .9), [LO.x + 0.45, 1.75, LO.z + 2.05], [0.24, 0.02, 0.16]);
  const messenger = pigeon(group, {scale: 1.05, canister: true, name: 'messenger-pigeon'}); messenger.root.position.set(LO.x, 2.0, LO.z + 1.45);
  const loftBirds = [0, 1].map(i => { const p = pigeon(group, {scale: 0.95, palette: i ? 'pale' : 'dark', phase: i * 2}); p.root.position.set(LO.x - 0.9 + i * 1.8, 2.0, LO.z + 1.4); p.root.rotation.y = i ? -0.5 : 0.5; return p; });
  // Viewing stand audience (faces north) + Skinner at the demo table.
  const audience = [['general', 0, 0], ['colonel', -1.6, 0], ['navy', 1.6, 0], ['officer', -3.2, 0], ['officer2', 3.2, 0], ['clerk', -0.8, 1], ['officer', 0.8, 1], ['radioman', 2.4, 1]];
  audience.forEach(([pre, dx, row], i) => cast.push(person(group, `stand-${pre}-${i}`, pre, ST.x + dx, ST.z + 1.0 + row * 3, Math.PI, t => {
    if (pre === 'general') return {arms: t > 90.1 ? [-1.15, -1.15, -0.75, 0.75] : t > 83 && t < 84.6 ? [null, -2.5, null, -0.6] : null, look: t > 90.15 && t < 92.2 ? 0.35 * Math.sin((t - 90.15) * 6) : t > 88.8 ? -0.1 : 0, nod: t > 88.9 && t < 90 ? 0.12 : 0, mouth: t > 90.15 && t < 92.4};
    return {look: t > 86.6 && t < 89 ? -0.5 : 0, pose: t > 87.2 && t < 88.4 && i % 2 ? 'point' : null};
  }, {y: row ? 1.2 : 0.6})));
  cast.push(person(group, 'demo-skinner', 'skinner', ST.x + 0.2, ST.z - 11.6, 0, t => ({hidden: t < 80, pose: t > 84.9 && t < 86.4 ? 'present' : t > 86.4 && t < 88.6 ? 'point' : null, look: t > 86.4 && t < 88.6 ? 1.2 : 0})));
  cast.push(person(group, 'newsreel-cameraman', 'officer2', NR[0] - 0.62 * Math.sin(nrYaw), NR[1] - 0.62 * Math.cos(nrYaw), nrYaw, t => ({hidden: t < 80, pose: 'hold', look: t > 88.8 && t < 91 ? -0.6 : 0})));
  cast.push(person(group, 'signal-radioman', 'radioman', ST.x - 8.5, ST.z - 8.25, Math.PI, t => ({hidden: t < 80, arms: [-0.9, -0.7, 0.2, -0.2], mouth: t > 86.4 && t < 88.4, look: t > 86.4 && t < 88.6 ? 0.5 : 0})));
  cast.push(person(group, 'demo-assistant', 'assistant', ST.x - 2.9, ST.z - 11.2, 0.3, () => ({}), {spec: {accessory: 'clipboard'}}));
  // HQ: radioman at the scopes, director at the desk with the stamp.
  cast.push(person(group, 'hq-radioman', 'radioman', x0 + 9.3, zb + 5.7, Math.PI, t => ({look: -0.3 + 0.2 * Math.sin(t * 0.5), arms: [-0.9, -0.7, 0.2, -0.2]})));
  cast.push(person(group, 'hq-engineer', 'engineer', x0 + 12.4, zb + 5.6, Math.PI * 0.8, t => ({pose: t > 95.4 && t < 97.2 ? 'point' : null, mouth: t > 94.6 && t < 97.3})));
  cast.push(person(group, 'hq-director', 'general', DX - 0.1, DZ - 0.95, 0, t => ({arms: t > 97.6 && t < 98.7 ? [null, -1.05 - 0.25 * Math.sin(clamp((t - 97.6) / 1.1) * Math.PI), null, -0.12] : null, nod: t > 98.0 && t < 98.6 ? 0.25 : 0, look: t > 99.1 ? 0.6 : 0})));
  cast.push(person(group, 'hq-clerk', 'clerk', DX + 2.6, DZ + 1.4, -2.6, t => ({look: t > 99.1 ? -0.6 : 0}), {spec: {accessory: 'clipboard'}}));

  return {
    group, hook, demo, cast,
    focus: {flag: [FL.x, 8, FL.z], loft: [LO.x, 2.2, LO.z + 1.6], stand: [ST.x, 1.6, ST.z], demoTable: [ST.x, 1.2, ST.z - 10], screen: [ST.x - 5, 3.25, ST.z - 14], desk: [DX, 0.9, DZ], calendar: [DX + 0.4, 3.5, zb + 0.6], electronics: [x0 + 9.5, 1.5, zb + 3.5], radar: [RD.x, 13, RD.z]},
    stats: {parkedAircraft: planes.length + 1, hangars: ZONES.hangars.length, barracks: ZONES.barracks.length * 2},
    update(t, camera) {
      // Flag wave.
      const fp = flagGeo.attributes.position;
      for (let i = 0; i < fp.count; i++) { const x = flagBase[i * 3], y = flagBase[i * 3 + 1]; fp.setZ(i, Math.sin(x * 1.7 - t * 5.2 + y * 0.4) * 0.22 * (x / 4.2)); fp.setY(i, y - (x / 4.2) * 0.12 * (1 + Math.sin(t * 2 + x))); }
      fp.needsUpdate = true; flagGeo.computeVertexNormals();
      // Hook missile (chapter 1) and demo missile (chapter 7).
      const hm = hookMissile(t), dm = demoMissile(t);
      hook.root.visible = t < HOOK.impact + 0.05;
      hook.root.position.fromArray(hm.p); orient(hook.root, hm.d);
      const closing = clamp((t - HOOK.railEnd) / (HOOK.impact - HOOK.railEnd));
      hook.update(t, {burn: t > HOOK.launch && t < HOOK_JETTISON ? 1 : 0, booster: t < HOOK_JETTISON, err: t > HOOK.railEnd ? hookGuidance(t) : undefined, close: closing, phase: hookPeckPhase(t), peck: t > 3.1 ? undefined : 0});
      hook.bird.root.visible = t > 3.1;
      // Spent booster: drops away below and behind the gliding bomb, tumbling.
      const jd = t - HOOK_JETTISON; spent.visible = jd > 0 && jd < 1.6;
      if (spent.visible) {
        const q = hookMissile(HOOK_JETTISON + jd - 0.32 * jd * jd), j0 = hookMissile(HOOK_JETTISON);
        const o = new T.Vector3(-0.9, -0.56, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(1, 0, 0), new T.Vector3(...j0.d).normalize()));
        spent.position.set(q.p[0] + o.x, q.p[1] + o.y - 1.1 * jd - 4.9 * jd * jd, q.p[2] + o.z);
        orient(spent, q.d); spent.rotateZ(-2.4 * jd); spent.rotateX(1.1 * jd);
      }
      demo.root.visible = t > 79.5 && t < DEMO.end;
      demo.root.position.fromArray(dm.p); orient(demo.root, dm.d);
      demo.update(t, {burn: t > DEMO.launch && t < DEMO.launch + 3 ? 1 : 0, booster: t < DEMO.launch + 3});
      // Booster smoke trail from the active launch.
      const trail = (path, t0, list, stop = Infinity) => { list.forEach((s, i) => { const tt = t0 + i * 0.09; const age = t - tt; if (age < 0 || age > 2.6 || tt > stop) { s.visible = false; return; } s.visible = true; const p = path(tt).p; s.position.set(p[0] - 1.6, p[1] - 0.5 + age * 1.2, p[2]); s.scale.setScalar(0.4 + age * 1.6); s.material.opacity = 0.55 * (1 - age / 2.6); }); };
      if (t > HOOK.launch - 0.2 && t < HOOK.launch + 5.5) trail(hookMissile, HOOK.launch, smoke, HOOK_JETTISON);
      else if (t > DEMO.launch - 0.2 && t < DEMO.launch + 6) trail(demoMissile, DEMO.launch, smoke);
      else smoke.forEach(s => { s.visible = false; });
      // Ship impact flash (the ship set adds the splash).
      const fi = t - HOOK.impact; flash.visible = fi > 0 && fi < 0.5;
      if (flash.visible) { flash.position.set(...hookMissile(HOOK.impact).p); flash.scale.setScalar(2 + fi * 26); flash.material.opacity = 0.9 * (1 - fi / 0.5); }
      // Held pigeon in the technician's hands until it is seated at 3.1 s.
      heldBird.root.visible = t >= 0.8 && t < 3.1;
      if (heldBird.root.visible) { const u = clamp((t - 2.3) / 0.8); const a = [techX, 0.96 + 1.12, techZ - 0.55], b = [RAIL.x0 + 1.72 * Math.cos(RAIL_PITCH), RAIL.y0 + 0.36, RAIL.z]; heldBird.root.position.set(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + Math.sin(u * Math.PI) * 0.3, a[2] + (b[2] - a[2]) * u); heldBird.root.rotation.y = Math.PI / 2 * u + Math.PI * (1 - u); heldBird.update(t, {look: 0.4 * Math.sin(t * 2), flap: u > 0 && u < 1 ? 0.5 : 0}); }
      // Messenger pigeon refuses the letter: turns its head away, shakes it.
      const refuse = t > 4.0 && t < 6.6;
      messenger.update(t, {look: refuse ? 1.1 + 0.35 * Math.sin((t - 4) * 9) * (t < 5.6 ? 1 : 0) : 0.2, tilt: refuse ? -0.2 : 0});
      messenger.root.rotation.y = refuse ? 0.5 : 0;
      letter.visible = t > 3.6 && t < 6.8;
      loftBirds.forEach((b, i) => b.update(t, {peck: i ? peckWave(t, 1.2, 0.3) * 0.5 : 0, look: 0.4 * Math.sin(t * 0.7 + i)}));
      // Demonstration: the ship drifts, the pigeon's crosshair follows it.
      const ds = [1.6 * Math.sin(t * 0.55), 0.7 * Math.sin(t * 0.8 + 1)];
      projShip.position.set(ST.x - 5 + ds[0], 3.25 + ds[1], ST.z - 13.94);
      const lag = t > 85.2 ? 0.18 : 1.4, dc = [1.6 * Math.sin((t - lag) * 0.55), 0.7 * Math.sin((t - lag) * 0.8 + 1)];
      cross.position.set(ST.x - 5 + dc[0], 3.25 + dc[1], ST.z - 13.9);
      cross.scale.setScalar(1 + 0.25 * peckWave(t, 2.4));
      simShip.position.set(ds[0] * 0.05, SIM_Y + ds[1] * 0.05, -0.265);
      simBird.update(t, {peck: t > 84.9 && t < 94 ? peckWave(t, 2.4) : 0, aim: aimPoint(simShip, [0, 0, 0], 0.003, simAim)});
      hungry.forEach((b, i) => b.update(t, {look: t > 92.3 ? 0.3 * (i - 1) : 0.5 * Math.sin(t * 0.8 + i), lean: t > 92.4 ? 0.35 : 0, open: t > 92.5 && Math.sin(t * 8 + i * 2) > 0, tilt: t > 92.4 ? -0.4 : 0}));
      // Convoy.
      convoy.forEach((v, i) => { v.root.position.x = convoyX(t, i); for (const w of v.wheels) w.rotation.x = -convoyX(t, i) / 0.5; });
      // HQ: scopes, tubes, stamp.
      sweep.rotation.z = -t * 2.4; blip.visible = Math.sin(t * 2.4) > 0.2;
      for (let i = 0; i < 64; i++) { const x = -0.28 + i / 63 * 0.56; oscPts[i * 3] = x; oscPts[i * 3 + 1] = 0.12 * Math.sin(x * 26 - t * 9) * Math.sin(x * 3 + t); oscPts[i * 3 + 2] = 0; }
      oscGeo.attributes.position.needsUpdate = true;
      tubes.forEach((m, i) => m.material.color.setHSL(0.07, 1, 0.45 + 0.15 * Math.sin(t * 7 + i * 1.7)));
      const sd = t < 97.6 ? 0 : t < 98.05 ? (t - 97.6) / 0.45 : t < 98.45 ? 1 : Math.max(0, 1 - (t - 98.45) / 0.5);
      stamp.position.set(DX + 0.1, 0.93 + (1 - sd) * 0.42, DZ + 0.13 - (1 - sd) * 0.25);
      stamp.rotation.z = (1 - sd) * 0.3;
      stampMark.visible = t >= 98.45;
      dish.rotation.y = t * 0.9;
      for (const r of reels) r.rotation.x = t > 84.6 && t < 94.5 ? t * 4 : 0;
    },
  };
}
