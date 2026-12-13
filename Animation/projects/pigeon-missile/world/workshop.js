// The engineering workshop: a tall gable hangar with sliding doors open to
// the south and the PROJECT PIGEON banner above. Inside: Skinner's blueprint
// table, the cutaway guidance mock-up on its cradle, an overhead crane,
// workbenches and tool walls, spare nose cones, gas bottles, crates — and at
// the west end the briefing corner where the engineer explains, at a
// chalkboard, that the guidance system has feathers.
import {T, mat, mesh, box, ball, rod, batch} from './kit.js';
import {ZONES} from './layout.js';
import {signPlane, crate, chair, table, lamp, barrel} from './build.js';
import {mockup} from './missile.js';
import {pigeon, peckWave} from './pigeon.js';
import {person} from './people.js';
import {blueprint, chalkboard, planks} from './textures.js';
import {ramp, clamp, hash} from '../direction/math.js';

export const MOCK_ORIGIN = [ZONES.workshop.x, 0, ZONES.workshop.z + 1];

export function buildWorkshop(scene) {
  const S = ZONES.workshop, group = new T.Group(); group.name = 'workshop'; scene.add(group);
  const x0 = S.x - S.w / 2, x1 = S.x + S.w / 2, zb = S.z - S.d / 2, zf = S.z + S.d / 2, H = 10.5;
  const shell = new T.Group(); group.add(shell); shell.userData.noShadowCast = true;
  const wall = new T.MeshStandardMaterial({color: 0x8d977f, roughness: .7, metalness: .25});
  const inner = mat(0xc9c6b4, .85);
  // Corrugated walls (ribbed boxes), front split around the 24 m door.
  const W = (x, y, z, w, h, d) => box(shell, wall, [x, y, z], [w, h, d]);
  W(S.x, H / 2, zb + 0.3, S.w, H, 0.6); W(x0 + 0.3, H / 2, S.z, 0.6, H, S.d); W(x1 - 0.3, H / 2, S.z, 0.6, H, S.d);
  W((x0 + S.x - 12) / 2, H / 2, zf - 0.3, S.x - 12 - x0, H, 0.6); W((x1 + S.x + 12) / 2, H / 2, zf - 0.3, x1 - S.x - 12, H, 0.6);
  for (let x = x0 + 1; x < x1; x += 1.2) { if (Math.abs(x - S.x) < 12.2) continue; box(shell, mat(0x7a846d, .7, .3), [x, H / 2, zf + 0.02], [0.12, H, 0.06]); }
  box(shell, inner, [S.x, H / 2, zb + 0.62], [S.w - 1.4, H, 0.04]);
  // Gable roof (prism), trusses inside.
  const sh = new T.Shape(); sh.moveTo(-S.w / 2 - 0.8, 0); sh.lineTo(0, 4); sh.lineTo(S.w / 2 + 0.8, 0); sh.lineTo(-S.w / 2 - 0.8, 0);
  const rg = new T.ExtrudeGeometry(sh, {depth: S.d + 1.2, bevelEnabled: false}); rg.translate(0, 0, -(S.d + 1.2) / 2);
  mesh(shell, rg, new T.MeshStandardMaterial({color: 0x6a735f, roughness: .7, metalness: .3, side: T.DoubleSide}), [S.x, H, S.z]);
  for (const s of [-1, 1]) { const tri = new T.Shape(); tri.moveTo(-S.w / 2, 0); tri.lineTo(0, 4); tri.lineTo(S.w / 2, 0); tri.lineTo(-S.w / 2, 0); mesh(shell, new T.ShapeGeometry(tri), new T.MeshStandardMaterial({color: 0x8d977f, roughness: .7, side: T.DoubleSide}), [S.x, H, S.z + s * (S.d / 2 - 0.1)]); }
  for (let z = zb + 3; z < zf - 1; z += 5) { rod(shell, mat(0x5a6266, .5, .6), [x0 + 0.6, H, z], [x1 - 0.6, H, z], 0.1); rod(shell, mat(0x5a6266, .5, .6), [x0 + 0.6, H, z], [S.x, H + 3.8, z], 0.08); rod(shell, mat(0x5a6266, .5, .6), [x1 - 0.6, H, z], [S.x, H + 3.8, z], 0.08); }
  box(shell, mat(0x8a8478, .9), [S.x, 0.06, S.z], [S.w - 1, 0.12, S.d - 1]);
  // Sliding door leaves parked either side of the opening.
  for (const s of [-1, 1]) box(shell, mat(0x6a735f, .6, .4), [S.x + s * 15.5, H / 2, zf + 0.5], [7, H - 0.4, 0.3]);
  rod(shell, mat(0x3a3f38), [S.x - 20, H + 0.1, zf + 0.6], [S.x + 20, H + 0.1, zf + 0.6], 0.08);
  batch(shell);
  // In front of the roof prism's end cap (which overhangs the gable to zf + 0.6).
  const banner = signPlane(group, 'PROJECT PIGEON', [S.x, H + 1.6, zf + 0.68], [15, 2.6], 0, {w: 1024, h: 180, bg: '#e9dfc4', ink: '#a8322c', border: '#2a3a40', font: 'bold 120px Caption, Arial Black, sans-serif'});
  banner.name = 'project-pigeon-banner';
  signPlane(group, 'ENGINEERING · BLDG 7', [S.x + 17, 8.6, zf + 0.04], [7, 0.8], 0, {w: 1024, h: 120, bg: '#2a3a40', ink: '#e9dfc4', font: 'bold 64px Caption, Arial Black, sans-serif'});
  // Dressing.
  const dress = new T.Group(); group.add(dress);
  // Overhead crane beam and hoist.
  for (const x of [x0 + 3, x1 - 3]) rod(dress, mat(0xd8a23c, .5, .5), [x, 0, zb + 2], [x, 9, zb + 2], 0.18);
  box(dress, mat(0xd8a23c, .5, .5), [S.x, 9.1, zb + 2], [S.w - 5, 0.5, 0.4]);
  // Workbenches + pegboards along the east wall.
  for (let i = 0; i < 3; i++) {
    const z = zb + 5 + i * 6.5;
    box(dress, mat(0x6a4f34, .7), [x1 - 1.6, 0.9, z], [1.2, 0.08, 4]);
    for (const dz of [-1.8, 1.8]) box(dress, mat(0x4a3424, .7), [x1 - 1.6, 0.45, z + dz], [1.1, 0.9, 0.1]);
    box(dress, mat(0xb8a27a, .9), [x1 - 0.68, 2.2, z], [0.04, 1.6, 3.8]);
    for (let k = 0; k < 8; k++) rod(dress, mat(0x5a6266, .4, .7), [x1 - 0.7, 2.6 - (k % 2) * 0.5, z - 1.6 + k * 0.45], [x1 - 0.85, 2.2 - (k % 2) * 0.5, z - 1.6 + k * 0.45], 0.025);
    box(dress, mat(0x3a4a5a, .5, .5), [x1 - 1.6, 1.1, z - 1.2], [0.3, 0.3, 0.4]);
  }
  // Spare nose cones on a rack, gas bottles, drums, crates.
  for (let i = 0; i < 3; i++) { const n = mesh(dress, new T.ConeGeometry(0.9, 2.0, 20), mat(0x8d927c, .5, .3), [x1 - 6 - i * 2.2, 1.1, zf - 3.5]); n.rotation.z = -Math.PI / 2; box(dress, mat(0x5a6266), [x1 - 6 - i * 2.2, 0.15, zf - 3.5], [0.8, 0.3, 1.4]); }
  for (let i = 0; i < 5; i++) mesh(dress, new T.CylinderGeometry(0.16, 0.16, 1.5, 12), mat(i % 2 ? 0x3c6a4a : 0x8a3a2e, .4, .5), [x0 + 1.2 + i * 0.4, 0.75, zf - 1.4]);
  for (let i = 0; i < 4; i++) barrel(dress, [x0 + 4 + i * 0.8, 0, zf - 1.6], 0x4e6a53);
  for (let i = 0; i < 6; i++) crate(dress, [S.x + 6 + (i % 3) * 1.3, 0.55 + Math.floor(i / 3) * 1.1, zb + 2.2], [1.2, 1.1, 1.2]);
  for (const x of [S.x - 14, S.x - 4, S.x + 6, S.x + 15]) for (const z of [S.z - 6, S.z + 4]) lamp(dress, [x, H, z], 3.4);
  batch(dress);
  for (let i = 0; i < 3; i++) signPlane(group, 'PROJECT PIGEON', [S.x + 6 + i * 1.3, 0.55, zb + 2.82], [1.0, 0.22], 0, {w: 512, h: 112, bg: '#a88a5a', ink: '#2a2418', font: 'bold 56px Caption, Arial Black, sans-serif'});
  // Skinner's blueprint table.
  const BX = S.x + 9, BZ = S.z + 7.5;
  table(group, BX, BZ, 2.6, 1.5, 0.95, 0x5a3f2c);
  const bp = mesh(group, new T.PlaneGeometry(2.3, 1.3), new T.MeshStandardMaterial({map: blueprint(), roughness: .9}), [BX, 0.955, BZ]); bp.rotation.x = -Math.PI / 2; bp.rotation.z = 0.04;
  for (const [dx, dz] of [[-1.1, -0.6], [1.1, -0.6], [-1.1, 0.6], [1.1, 0.6]]) box(group, mat(0x5a6266, .4, .6), [BX + dx, 0.97, BZ + dz], [0.08, 0.03, 0.08]);
  rod(group, mat(0xd8a23c, .4), [BX + 0.6, 0.97, BZ + 0.3], [BX + 0.9, 0.97, BZ + 0.1], 0.01);
  // The guidance mock-up.
  const mock = mockup(group); mock.root.position.set(...MOCK_ORIGIN);
  // Briefing corner: chalkboard on an easel, chairs, table with a feather.
  const CX = x0 + 4.5, CZ = S.z - 1;
  const easel = new T.Group(); easel.position.set(CX, 0, CZ); easel.rotation.y = Math.PI / 2; group.add(easel);
  for (const s of [-1, 1]) rod(easel, mat(0x6a4f34, .8), [s * 2.2, 0, 0.3], [s * 2.0, 3.3, 0], 0.06);
  box(easel, mat(0x6a4f34, .8), [0, 2.05, -0.02], [4.4, 2.4, 0.08]);
  const board = mesh(easel, new T.PlaneGeometry(4.1, 2.1), new T.MeshStandardMaterial({map: chalkboard(), roughness: .95}), [0, 2.05, 0.03]); board.name = 'feathers-chalkboard';
  table(group, CX + 3.6, CZ, 1.2, 2.6, 0.78, 0x6a4f34);
  for (let i = 0; i < 4; i++) chair(group, CX + 5.4, CZ - 1.8 + i * 1.2, -Math.PI / 2);
  // A feather that drifts down onto the table at "has feathers".
  const feather = new T.Group(); group.add(feather);
  const vane = mesh(feather, new T.SphereGeometry(1, 12, 6), mat(0xa9b1bb, .8), [0, 0, 0], [0.035, 0.006, 0.13]);
  rod(feather, mat(0xe9e4d6, .6), [0, 0.004, -0.15], [0, 0.004, 0.14], 0.004);
  const walker = pigeon(group, {scale: 1.0, palette: 'rock', name: 'briefing-pigeon'});

  /* ---------------------------------------------------------- people */
  const cast = [];
  cast.push(person(group, 'workshop-skinner', 'skinner', BX, BZ - 1.15, 0, t => ({hidden: t < 45.8 || t > 80.8, pose: t > 47.9 && t < 50 ? 'point' : null, nod: t > 47.9 && t < 50 ? 0.3 : 0.1, look: t > 50 ? -0.9 : 0})));
  cast.push(person(group, 'mockup-assistant', 'assistant', S.x + 3.4, S.z + 3.4, -2.6, t => ({pose: t > 67.6 && t < 69.2 ? 'hold' : null, look: -0.4})));
  cast.push(person(group, 'mechanic-bench', 'mechanic', x1 - 2.9, zb + 5, Math.PI / 2, t => ({arms: [-0.9, -0.9 + 0.2 * Math.sin(t * 6), 0.2, -0.2]})));
  cast.push(person(group, 'mechanic-crane', 'mechanic', S.x - 8, zb + 3.6, 0.6, t => ({look: Math.sin(t * 0.4) * 0.5})));
  cast.push(person(group, 'briefing-engineer', 'engineer', CX + 0.7, CZ + 2.5, 2.0, t => ({pose: t > 75 && t < 80.7 ? (t > 77.5 && t < 79.2 ? 'point' : 'present') : null, yaw: 2.0 + 1.53 * ramp(77.3, 77.8, t) * (1 - ramp(79.1, 79.6, t)), mouth: t > 75 && t < 80.7 && Math.sin(t * 9) > 0, look: 0})));
  [['general', -1.8], ['colonel', -0.6], ['navy', 0.6], ['officer', 1.8]].forEach(([pre, dz], i) => cast.push(person(group, `briefing-${pre}`, pre, CX + 6.3, CZ + dz, -Math.PI / 2, t => ({
    look: t > 79.3 && t < 80.6 ? (i % 2 ? 0.4 : -0.4) : 0, nod: t > 79.3 ? -0.15 : 0, mouth: t > 79.4 && t < 80.4 && i === 0,
    arms: i === 0 && t > 78.2 ? [-1.15, -1.15, -0.75, 0.75] : null}))));

  return {
    group, mock, cast,
    focus: {door: [S.x, 4, zf], banner: [S.x, H + 1.6, zf], blueprint: [BX, 1.0, BZ], board: [CX + 0.1, 2.0, CZ], briefing: [CX + 3.6, 1.2, CZ]},
    stats: {workbenches: 3, spareNoseCones: 3},
    update(t) {
      mock.update(t);
      // Feather drifts down 79.0 → 80.4, swaying.
      const u = clamp((t - 79.0) / 1.4);
      feather.visible = t > 78.9;
      feather.position.set(CX + 3.6 + 0.25 * Math.sin(u * 7), 0.79 + (1 - u) * 2.2 + 0.01, CZ + 0.2 + 0.15 * Math.cos(u * 6));
      feather.rotation.set(u < 1 ? 0.5 * Math.sin(u * 9) : 0, u * 2, u < 1 ? 0.4 * Math.cos(u * 8) : 0);
      // A pigeon strolls across the briefing table during the explanation.
      const w = clamp((t - 75.3) / 4.6);
      walker.root.visible = t > 74.9 && t < 81;
      walker.root.position.set(CX + 3.6, 0.79, CZ - 1.15 + w * 2.0);
      walker.root.rotation.y = 0;
      walker.update(t, {walk: w > 0 && w < 1 ? 2.2 : 0, look: t > 78.6 ? -1.2 : 0, peck: t > 80 ? peckWave(t, 2) : 0});
    },
  };
}
