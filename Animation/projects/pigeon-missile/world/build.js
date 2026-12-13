// Shared architecture + dressing helpers for the sets.
import {T, mat, mesh, box, ball, rod} from './kit.js';
import {sign} from './textures.js';
import {hash} from '../direction/math.js';

/** Plane carrying a text sign. Front faces +z of its own frame. */
export function signPlane(parent, text, pos, size, yaw = 0, opts = {}) {
  const m = new T.MeshStandardMaterial({map: sign(text, opts), roughness: .8, transparent: !opts.bg, alphaTest: opts.bg === null ? .1 : 0});
  const o = mesh(parent, new T.PlaneGeometry(size[0], size[1]), m, pos); o.rotation.y = yaw; o.userData.noShadowCast = true;
  return o;
}

/** Gable-roofed hut (long axis along z unless yaw). */
export function gableHut(parent, {x, z, w = 10, d = 28, h = 3.6, yaw = 0, wall = 0xd9d0b8, roof = 0x5c6650, trim = 0x8a5a3a, windows = true}) {
  const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; parent.add(g);
  box(g, mat(0x8a8478, .9), [0, 0.25, 0], [w + 0.6, 0.5, d + 0.6]);
  box(g, mat(wall, .85), [0, 0.5 + h / 2, 0], [w, h, d]);
  const rh = w * 0.38;
  const shape = new T.Shape(); shape.moveTo(-w / 2 - 0.6, 0); shape.lineTo(0, rh); shape.lineTo(w / 2 + 0.6, 0); shape.lineTo(-w / 2 - 0.6, 0);
  const rg = new T.ExtrudeGeometry(shape, {depth: d + 1.2, bevelEnabled: false}); rg.translate(0, 0, -(d + 1.2) / 2);
  mesh(g, rg, mat(roof, .8), [0, 0.5 + h, 0]);
  if (windows) for (let i = -Math.floor(d / 5) / 2 + 0.5; i < Math.floor(d / 5) / 2; i++) for (const s of [-1, 1]) {
    box(g, mat(0x9fb8be, .15, .3), [s * (w / 2 + 0.03), 0.5 + h * 0.58, i * 5], [0.06, 1.1, 1.4]);
    box(g, mat(trim, .8), [s * (w / 2 + 0.06), 0.5 + h * 0.58, i * 5], [0.04, 1.3, 0.12]);
  }
  box(g, mat(trim, .8), [0, 0.5 + 1.1, d / 2 + 0.03], [1.2, 2.2, 0.08]);
  return g;
}

/** Arched (Quonset) hangar with a south-facing door. */
export function quonset(parent, {x, z, w, d, h, color = 0x7d8670, door = 0x2a2f2c}) {
  const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
  const r = w / 2;
  const shell = mesh(g, new T.CylinderGeometry(r, r, d, 28, 1, true, Math.PI / 2, Math.PI), new T.MeshStandardMaterial({color, roughness: .6, metalness: .35, side: T.DoubleSide}), [0, 0, 0], [1, 1, h / r]);
  shell.rotation.x = Math.PI / 2;
  for (let i = -d / 2 + 2; i < d / 2; i += 3) { const rib = mesh(g, new T.TorusGeometry(r + 0.05, 0.06, 4, 28, Math.PI), mat(0x646c58, .6, .4), [0, 0, i], [1, h / r, 1]); }
  for (const s of [-1, 1]) {
    const end = mesh(g, new T.CircleGeometry(r, 28, 0, Math.PI), mat(0xa8a28e, .85), [0, 0, s * d / 2], [1, h / r, 1]);
    if (s < 0) end.rotation.y = Math.PI;
  }
  box(g, mat(door, .9), [0, h * 0.36, d / 2 + 0.06], [w * 0.62, h * 0.72, 0.08]);
  for (let i = -2; i <= 2; i++) box(g, mat(0x5a5f55), [i * w * 0.124, h * 0.36, d / 2 + 0.1], [0.08, h * 0.72, 0.04]);
  return g;
}

export function crate(parent, pos, size = [1, 1, 1], color = 0xa88a5a) {
  const c = box(parent, mat(color, .85), pos, size);
  for (const dy of [-0.38, 0.38]) box(parent, mat(0x7a6240, .85), [pos[0], pos[1] + dy * size[1], pos[2]], [size[0] + 0.03, 0.08 * size[1], size[2] + 0.03]);
  return c;
}

/** Curved wall of sandbags. */
export function sandbags(parent, cx, cz, r, a0, a1, rows = 3) {
  const m = [mat(0xb9a777, .95), mat(0xa8996a, .95)];
  for (let row = 0; row < rows; row++) {
    const n = Math.max(2, Math.round(Math.abs(a1 - a0) * r / 0.8));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * (i + (row % 2) * 0.5) / n; if ((row % 2) && i === n) continue;
      const b = ball(parent, m[(i + row) % 2], [cx + Math.cos(a) * r, 0.18 + row * 0.3, cz + Math.sin(a) * r], [0.42, 0.17, 0.26]);
      b.rotation.y = -a + Math.PI / 2;
    }
  }
}

export function barrel(parent, pos, color = 0x4e6a53) {
  mesh(parent, new T.CylinderGeometry(0.3, 0.3, 0.9, 12), mat(color, .6, .3), [pos[0], pos[1] + 0.45, pos[2]]);
  for (const dy of [0.15, 0.75]) mesh(parent, new T.TorusGeometry(0.3, 0.02, 4, 16), mat(0x3a3f38, .5, .5), [pos[0], pos[1] + dy, pos[2]]).rotation.x = Math.PI / 2;
}

/** Hanging work lamp with an emissive bulb. */
export function lamp(parent, pos, drop = 2) {
  rod(parent, mat(0x2a2e30), [pos[0], pos[1], pos[2]], [pos[0], pos[1] - drop, pos[2]], 0.012);
  const shade = mesh(parent, new T.ConeGeometry(0.32, 0.25, 14, 1, true), new T.MeshStandardMaterial({color: 0x3f5a4a, roughness: .5, side: T.DoubleSide}), [pos[0], pos[1] - drop - 0.1, pos[2]]);
  ball(parent, new T.MeshBasicMaterial({color: 0xfff1c8}), [pos[0], pos[1] - drop - 0.2, pos[2]], 0.09);
  return shade;
}

/** Chair (wooden, faces +z of yaw). */
export function chair(parent, x, z, yaw = 0, y = 0) {
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = yaw; parent.add(g);
  const w = mat(0x7a5a3a, .8);
  box(g, w, [0, 0.45, 0], [0.45, 0.05, 0.45]);
  box(g, w, [0, 0.75, -0.21], [0.45, 0.55, 0.04]);
  for (const sx of [-0.2, 0.2]) for (const sz of [-0.2, 0.2]) box(g, w, [sx, 0.22, sz], [0.04, 0.45, 0.04]);
  return g;
}

/** Simple table (top at height h). */
export function table(parent, x, z, w, d, h = 0.78, color = 0x7a5a3a, yaw = 0) {
  const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; parent.add(g);
  box(g, mat(color, .7), [0, h - 0.03, 0], [w, 0.06, d]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, mat(color, .7), [sx * (w / 2 - 0.08), (h - 0.06) / 2, sz * (d / 2 - 0.08)], [0.06, h - 0.06, 0.06]);
  return g;
}

/** Ring of stones / scatter helper. */
export function scatter(n, seed, f) { for (let i = 0; i < n; i++) f(hash(i, seed), hash(i, seed + 1), hash(i, seed + 2), i); }
