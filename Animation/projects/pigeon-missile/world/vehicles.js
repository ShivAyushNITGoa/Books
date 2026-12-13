// Vehicles and aircraft: WWII jeep, cargo truck (with stencilled crates),
// single-engine fighter, four-engine bomber (animated props + bomb doors),
// and modern hatchback / sedan / SUV for the city. Built from the shared kit;
// static shells batched, wheels/propellers left free to animate.
import {T, mat, mesh, box, ball, rod, batch} from './kit.js';
import {sign} from './textures.js';

const wheel = (p, pos, r = 0.42, w = 0.28, c = 0x1d2124) => { const o = mesh(p, new T.CylinderGeometry(r, r, w, 16), mat(c, .85), pos); o.rotation.z = Math.PI / 2; mesh(p, new T.CylinderGeometry(r * .5, r * .5, w + .02, 12), mat(0x8a8f86, .4, .6), pos).rotation.z = Math.PI / 2; return o; };

export function jeep(parent, {x = 0, z = 0, yaw = 0, star = true} = {}) {
  const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; parent.add(g);
  const s = new T.Group(); g.add(s); const od = mat(0x5f6b45, .65, .2);
  box(s, od, [0, 0.75, 0], [1.6, 0.55, 3.3]);
  box(s, od, [0, 0.95, 1.25], [1.5, 0.3, 0.9]);
  box(s, mat(0x3a3f33), [0, 1.0, 1.72], [1.3, 0.35, 0.05]);
  for (let i = -2; i <= 2; i++) box(s, mat(0x2a2e26), [i * 0.2, 1.0, 1.75], [0.08, 0.3, 0.02]);
  box(s, mat(0x9fb8be, .1, .3), [0, 1.45, 0.75], [1.45, 0.55, 0.05]);
  for (const sx of [-0.55, 0.55]) { box(s, mat(0x5a4a3a), [sx, 0.95, -0.15], [0.55, 0.15, 0.6]); box(s, mat(0x5a4a3a), [sx, 1.25, -0.45], [0.55, 0.55, 0.12]); }
  for (const sx of [-1, 1]) box(s, od, [sx * 0.86, 0.85, 1.05], [0.18, 0.12, 1.1]);
  mesh(s, new T.CylinderGeometry(0.42, 0.42, 0.25, 14), mat(0x2a2e26), [0, 1.05, -1.8]).rotation.x = Math.PI / 2;
  if (star) { const st = mesh(s, new T.CircleGeometry(0.3, 5), mat(0xf4f1ea, .7), [0, 1.111, 1.3]); st.rotation.x = -Math.PI / 2; }
  batch(s);
  const wheels = [[-0.78, 0.42, 1.15], [0.78, 0.42, 1.15], [-0.78, 0.42, -1.1], [0.78, 0.42, -1.1]].map(p => wheel(g, p));
  return {root: g, wheels};
}

export function truck(parent, {x = 0, z = 0, yaw = 0, cargo = 'PROJECT PIGEON'} = {}) {
  const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; parent.add(g);
  const s = new T.Group(); g.add(s); const od = mat(0x56623f, .65, .2);
  box(s, od, [0, 1.45, 2.6], [2.3, 1.6, 1.9]);
  box(s, mat(0x9fb8be, .1, .3), [0, 1.85, 3.56], [2.0, 0.7, 0.04]);
  box(s, od, [0, 1.0, 3.9], [2.2, 0.9, 1.0]);
  box(s, mat(0x2c3028), [0, 0.95, 4.42], [1.6, 0.6, 0.06]);
  box(s, mat(0x3c3f38), [0, 0.75, 0], [2.4, 0.35, 7.6]);
  box(s, mat(0x6b5a42), [0, 1.05, -1.0], [2.4, 0.3, 4.4]);
  for (const sx of [-1, 1]) box(s, mat(0x6b5a42), [sx * 1.15, 1.6, -1.0], [0.1, 0.8, 4.4]);
  batch(s);
  // Stencilled crates on the bed.
  const label = new T.MeshStandardMaterial({map: sign(cargo, {w: 512, h: 160, bg: '#a88a5a', ink: '#2a2418', font: 'bold 54px Caption, Arial Black, sans-serif'}), roughness: .85});
  const crateM = mat(0xa88a5a, .85);
  for (const [cx, cy, cz] of [[-0.55, 1.65, -2.4], [0.55, 1.65, -2.4], [-0.55, 1.65, -1.2], [0.55, 1.65, -1.2], [0, 2.55, -1.8], [-0.55, 1.65, 0.0]]) {
    box(g, crateM, [cx, cy, cz], [1.0, 0.9, 1.1]);
    const f = mesh(g, new T.PlaneGeometry(0.95, 0.3), label, [cx + 0.505 * Math.sign(cx || 1), cy, cz]); f.rotation.y = Math.PI / 2 * Math.sign(cx || 1);
  }
  const wheels = [[-1.05, 0.5, 3.4], [1.05, 0.5, 3.4], [-1.05, 0.5, -1.2], [1.05, 0.5, -1.2], [-1.05, 0.5, -2.6], [1.05, 0.5, -2.6]].map(p => wheel(g, p, 0.5, 0.36));
  return {root: g, wheels};
}

export function fighter(parent, {x = 0, z = 0, y = 0, yaw = 0, color = 0x6a7a52} = {}) {
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = yaw; parent.add(g);
  const s = new T.Group(); g.add(s); const c = mat(color, .55, .3);
  const fus = mesh(s, new T.CapsuleGeometry(0.65, 6.2, 6, 14), c, [0, 1.9, 0]); fus.rotation.x = Math.PI / 2;
  box(s, c, [0, 1.6, 0.6], [11, 0.18, 1.9]);
  box(s, c, [0, 2.0, -3.6], [3.6, 0.12, 0.9]);
  box(s, c, [0, 2.6, -3.7], [0.12, 1.3, 1.0]);
  ball(s, mat(0x9fc8d0, .1, .3), [0, 2.55, 0.4], [0.45, 0.4, 0.9]);
  ball(s, mat(0xd8d2c0), [0, 1.9, 3.9], [0.32, 0.32, 0.4]);
  for (const sx of [-1, 1]) {
    rod(s, mat(0x3a3f33), [sx * 1.4, 1.5, 0.9], [sx * 1.5, 0.45, 1.1], 0.07);
    const w = mesh(s, new T.CylinderGeometry(0.42, 0.42, 0.2, 14), mat(0x1d2124), [sx * 1.5, 0.42, 1.1]); w.rotation.z = Math.PI / 2;
    const st = mesh(s, new T.CircleGeometry(0.5, 5), mat(0xf4f1ea), [sx * 3.6, 1.7, 0.6]); st.rotation.x = -Math.PI / 2;
  }
  mesh(s, new T.SphereGeometry(0.12, 8, 6), mat(0x1d2124), [0, 1.05, -3.2]);
  rod(s, mat(0x3a3f33), [0, 1.6, -3.2], [0, 1.1, -3.2], 0.04);
  batch(s);
  const prop = new T.Group(); prop.position.set(0, 1.9, 4.25); g.add(prop);
  for (let i = 0; i < 3; i++) { const b = box(prop, mat(0x22262a), [0, 0.75, 0], [0.18, 1.5, 0.06]); const pv = new T.Group(); pv.rotation.z = i * 2.094; pv.add(b); prop.add(pv); }
  return {root: g, prop};
}

export function bomber(parent, {x = 0, z = 0, y = 0, yaw = 0} = {}) {
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = yaw; parent.add(g);
  const s = new T.Group(); g.add(s); const c = mat(0x7a8268, .5, .35), d = mat(0x5f6752, .5, .35);
  const fus = mesh(s, new T.CapsuleGeometry(1.25, 15, 6, 16), c, [0, 0, 0]); fus.rotation.x = Math.PI / 2;
  ball(s, mat(0xa9d0d8, .1, .3), [0, 0.1, 8.6], [0.95, 0.95, 1.2]);
  box(s, d, [0, -0.2, 1.2], [32, 0.35, 4.2]);
  box(s, d, [0, 0.3, -7.6], [10, 0.25, 2.2]);
  box(s, c, [0, 2.4, -7.6], [0.3, 4.2, 2.6]);
  ball(s, mat(0xa9d0d8, .1, .3), [0, 1.2, 4.8], [0.75, 0.5, 1.1]);
  for (const sx of [-10, -5.2, 5.2, 10]) { mesh(s, new T.CylinderGeometry(0.55, 0.6, 3.0, 12), c, [sx, -0.25, 2.6]).rotation.x = Math.PI / 2; }
  for (const sx of [-1, 1]) { const st = mesh(s, new T.CircleGeometry(0.9, 5), mat(0xf4f1ea), [sx * 12, -0.0, 1.2]); st.rotation.x = -Math.PI / 2; }
  batch(s);
  const props = [-10, -5.2, 5.2, 10].map(sx => { const p = new T.Group(); p.position.set(sx, -0.25, 4.15); g.add(p); for (let i = 0; i < 3; i++) { const pv = new T.Group(); pv.rotation.z = i * 2.094; p.add(pv); box(pv, mat(0x22262a), [0, 0.95, 0], [0.22, 1.9, 0.06]); } return p; });
  const doors = [-1, 1].map(sx => { const dg = new T.Group(); dg.position.set(sx * 0.7, -1.15, 0.5); g.add(dg); box(dg, d, [sx * -0.35, 0, 0], [0.7, 0.06, 3.0]); return dg; });
  return {root: g, props, doors, spin(t) { for (const p of props) p.rotation.z = t * 40; }, open(u) { doors.forEach((dg, i) => { dg.rotation.z = (i ? -1 : 1) * u * 1.3; }); }};
}

const CAR_COLORS = [0xd8463a, 0x2f6fa8, 0xe9e4d6, 0x2a2e33, 0x8a9aa4, 0xe0b53c, 0x3c7a5a, 0x7a3a5a];
export function car(parent, {x = 0, z = 0, yaw = 0, color = 0, kind = 0} = {}) {
  const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; parent.add(g);
  const s = new T.Group(); g.add(s);
  const c = mat(CAR_COLORS[color % CAR_COLORS.length], .3, .5), glass = mat(0x2a3a48, .1, .6);
  const L = kind === 2 ? 4.7 : kind === 1 ? 4.6 : 3.9, H = kind === 2 ? 1.0 : 0.75;
  box(s, c, [0, 0.55 + H / 2 - 0.2, 0], [1.8, H, L]);
  ball(s, c, [0, 0.6, L / 2 - 0.25], [0.88, 0.32, 0.4]);
  const cab = kind === 1 ? [L * 0.45, -0.1] : [L * 0.62, -0.25];
  box(s, c, [0, 0.55 + H + 0.25, cab[1]], [1.62, 0.6, cab[0]]);
  box(s, glass, [0, 0.55 + H + 0.25, cab[1]], [1.66, 0.46, cab[0] - 0.3]);
  box(s, glass, [0, 0.55 + H + 0.22, cab[1] + cab[0] / 2 - 0.05], [1.5, 0.48, 0.06]);
  for (const sx of [-0.6, 0.6]) { box(s, mat(0xfff4d0, .2), [sx, 0.75, L / 2 + 0.01], [0.38, 0.16, 0.04]); box(s, mat(0xc0302a, .3), [sx, 0.8, -L / 2 - 0.01], [0.38, 0.14, 0.04]); }
  box(s, mat(0x2a2e33, .7), [0, 0.42, L / 2 + 0.02], [1.7, 0.2, 0.06]);
  box(s, mat(0x2a2e33, .7), [0, 0.42, -L / 2 - 0.02], [1.7, 0.2, 0.06]);
  for (const sx of [-1, 1]) box(s, mat(0x2a2e33), [sx * 0.95, 1.25, cab[1] + cab[0] / 2 - 0.3], [0.12, 0.1, 0.18]);
  batch(s);
  for (const [sx, sz] of [[-0.85, L * 0.32], [0.85, L * 0.32], [-0.85, -L * 0.32], [0.85, -L * 0.32]]) wheel(g, [sx, 0.36, sz], 0.36, 0.24);
  return {root: g, length: L};
}
