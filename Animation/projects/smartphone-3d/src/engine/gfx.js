import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// Convenience chainable position helpers used by the world modules.
if (!THREE.Object3D.prototype.translateX) {
  THREE.Object3D.prototype.translateX = function (d) { this.position.x += d; return this; };
  THREE.Object3D.prototype.translateY = function (d) { this.position.y += d; return this; };
  THREE.Object3D.prototype.translateZ = function (d) { this.position.z += d; return this; };
}

export const TAU = Math.PI * 2;
export const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
// Wrap a phase into [0, 1) — a bare `% 1` keeps the sign for negative inputs,
// which feeds a negative curve parameter into CatmullRomCurve3 and throws.
export const wrap01 = n => ((n % 1) + 1) % 1;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export const easeInOut = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
export const mulberry32 = seed => () => {
  seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.55,
    metalness: opts.metalness ?? 0.05,
    ...opts,
  });
}
export const metal = (color = '#9aa7b8', roughness = 0.28) => new THREE.MeshStandardMaterial({color, roughness, metalness: 0.92});
export const glass = (color = '#bfe9ff', opacity = 0.28) => new THREE.MeshPhysicalMaterial({
  color, transparent: true, opacity, roughness: 0.06, metalness: 0, ior: 1.48,
  clearcoat: 1, clearcoatRoughness: 0.04, side: THREE.DoubleSide,
});
export const emissive = (color = '#ffd9a0', intensity = 1) => new THREE.MeshStandardMaterial({
  color, emissive: new THREE.Color(color), emissiveIntensity: intensity, roughness: 0.4,
});

export function roundedBox(w, h, d, r = 0.02, segments = 2) {
  return new RoundedBoxGeometry(w, h, d, r, segments);
}
export function box(w, h, d, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(roundedBox(w, h, d), material);
  m.position.set(x, y, z); return m;
}
export function cyl(rTop, rBottom, h, seg = 24, material = mat(), x = 0, y = 0, z = 0, open = false) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, h, seg, 1, open), material);
  m.position.set(x, y, z); return m;
}
export function cone(r, h, seg = 24, material = mat(), x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), material);
  m.position.set(x, y, z); return m;
}
export function plane(w, h, material, x = 0, y = 0, z = 0, rx = 0, ry = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  m.position.set(x, y, z); m.rotation.set(rx, ry, 0); return m;
}
export function sphere(r, material, x = 0, y = 0, z = 0, seg = 32) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg >> 1)), material);
  m.position.set(x, y, z); return m;
}
export function torus(r, tube, material, x = 0, y = 0, z = 0, rotX = 0, rotY = 0) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 12, 48), material);
  m.position.set(x, y, z); m.rotation.set(rotX, rotY, 0); return m;
}
export function tubeCurve(points, radius, material, tubularSegments = 64) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const geo = new THREE.TubeGeometry(curve, tubularSegments, radius, 8, false);
  return new THREE.Mesh(geo, material);
}
export function curvePoints(points, count = 120) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  return curve.getPoints(count);
}

let labelUid = 0;
export function makeLabel(text, opts = {}) {
  const {
    width = 1.15, height = 0.26, fontSize = 46, color = '#eaf4ff',
    bg = 'rgba(4,9,16,.55)', border = 'rgba(160,200,255,.25)',
    weight = 600, align = 'center', uppercase = false, padding = 18, radius = 14,
  } = opts;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const dpr = 2;
  canvas.width = Math.ceil(width * 400 * dpr);
  canvas.height = Math.ceil(height * 400 * dpr);
  const w = canvas.width, h = canvas.height;
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w / dpr, h / dpr);
  ctx.font = `${weight} ${fontSize * (h / (height * 400))}px Inter, system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  const label = uppercase ? text.toUpperCase() : text;
  const padX = padding * (w / (width * 400));
  const padY = padding * (h / (height * 400));
  if (bg !== 'transparent') {
    ctx.fillStyle = bg;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(padX, padY, w / dpr - padX * 2, h / dpr - padY * 2, radius * (w / (width * 400)));
    else ctx.rect(padX, padY, w / dpr - padX * 2, h / dpr - padY * 2);
    ctx.fill();
    if (border !== 'transparent') {
      ctx.strokeStyle = border; ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }
  ctx.fillStyle = color;
  ctx.fillText(label, align === 'center' ? w / dpr / 2 : padX * 1.2, h / dpr / 2 + 1);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const geo = new THREE.PlaneGeometry(width, height);
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
    map: tex, transparent: bg !== 'transparent', depthWrite: false,
    side: THREE.DoubleSide,
  }));
  mesh.renderOrder = 2;
  mesh.name = `label-${labelUid++}`;
  return mesh;
}

export function makeScreen(width, height, draw, opts = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(2, Math.round(width * opts.dpr || 2));
  canvas.height = Math.max(2, Math.round(height * opts.dpr || 2));
  const ctx = canvas.getContext('2d');
  ctx.scale(opts.dpr || 2, opts.dpr || 2);
  draw(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({
    map: tex, transparent: true, depthWrite: false,
  }));
  mesh.userData.screen = { canvas, ctx, draw, width, height, texture: tex };
  return mesh;
}

export function updateScreen(mesh, t) {
  const s = mesh.userData.screen;
  if (!s || !s.draw) return;
  s.ctx.clearRect(0, 0, s.width, s.height);
  s.draw(s.ctx, s.width, s.height, t);
  s.texture.needsUpdate = true;
}

export function contactShadow(radius = 1.2, opacity = 0.55) {
  const size = Math.max(2, Math.ceil(radius * 2 * 256));
  const canvas = document.createElement('canvas');
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size/2, size/2, 0, size/2, size/2, size/2);
  g.addColorStop(0, `rgba(0,0,0,${opacity})`);
  g.addColorStop(0.55, `rgba(0,0,0,${opacity * 0.45})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), new THREE.MeshBasicMaterial({
    map: tex, transparent: true, depthWrite: false, opacity: 0.9,
  }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.004;
  return mesh;
}

export function dustField(count = 160, bounds = [8, 5, 8], seed = 7, color = '#9fc7ff', size = 0.035) {
  const rnd = mulberry32(seed);
  const pos = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  const speeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i*3] = (rnd() - 0.5) * bounds[0];
    pos[i*3+1] = rnd() * bounds[1];
    pos[i*3+2] = (rnd() - 0.5) * bounds[2];
    phases[i] = rnd() * TAU;
    speeds[i] = 0.08 + rnd() * 0.22;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
  const mat = new THREE.PointsMaterial({
    color, size, transparent: true, opacity: 0.35, depthWrite: false,
    blending: THREE.AdditiveBlending, sizeAttenuation: true,
  });
  const pts = new THREE.Points(geo, mat);
  pts.userData.update = (t, amp = 0.18) => {
    const p = geo.attributes.position.array;
    for (let i = 0; i < count; i++) {
      const ph = phases[i], sp = speeds[i];
      p[i*3] = (p[i*3] * 1) + Math.sin(t * sp + ph) * amp * 0.35;
      p[i*3+1] = p[i*3+1] + Math.cos(t * sp * 0.8 + ph * 1.3) * amp;
      p[i*3+2] = p[i*3+2] + Math.sin(t * sp * 0.6 + ph * 0.7) * amp * 0.35;
    }
    geo.attributes.position.needsUpdate = true;
  };
  return pts;
}

export function glowSprite(color = '#ffd9a0', size = 0.5, opacity = 0.7) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, color);
  g.addColorStop(0.25, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false});
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
  mesh.renderOrder = 1;
  return mesh;
}

export function lamp(pos, color = '#ffd9a0', intensity = 1.2, distance = 8) {
  const g = new THREE.Group();
  const bulb = sphere(0.08, emissive(color, 2.5), 0, 0, 0, 16);
  const halo = glowSprite(color, 0.55, 0.55);
  g.add(bulb, halo);
  const light = new THREE.PointLight(color, intensity, distance, 2);
  light.position.set(...pos);
  g.add(light);
  g.position.set(...pos);
  return g;
}

export function makeChip({ w = 0.3, h = 0.3, d = 0.025, body = '#1b2430', die = '#2c3e52', pins = 12, label = '' }) {
  const g = new THREE.Group();
  const bodyMat = mat(body, {roughness: 0.35, metalness: 0.25});
  g.add(box(w, d, h, bodyMat));
  const dieMat = mat(die, {roughness: 0.18, metalness: 0.5});
  g.add(box(w * 0.72, d * 0.25, h * 0.72, dieMat, 0, d * 0.5, 0));
  for (let i = 0; i < pins; i++) {
    const side = i % 2 === 0;
    const p = box(0.012, 0.06, 0.012, metal('#c8d3df', 0.2), side ? -w / 2 - 0.006 : w / 2 + 0.006, 0.02, (i / (pins - 1) - 0.5) * h * 0.8);
    g.add(p);
  }
  if (label) g.add(makeLabel(label, {width: w * 1.25, height: 0.18, fontSize: 22, bg: 'transparent'}));
  return g;
}

export function screw(r = 0.025, h = 0.012) {
  const g = new THREE.Group();
  g.add(cyl(r, r, h, 12, metal('#aeb9c7', 0.25), 0, 0, 0));
  const slot = box(r * 1.6, 0.003, r * 0.35, mat('#1a2028', {roughness: 0.6}), 0, h * 0.55, 0);
  g.add(slot);
  return g;
}

export function knob(r = 0.05, h = 0.025, material = metal('#c7d0dc', 0.25)) {
  const g = new THREE.Group();
  g.add(cyl(r, r, h, 32, material));
  const mark = box(0.004, h * 0.9, r * 0.7, emissive('#ffd9a0', 1.5), 0, h * 0.45, r * 0.82);
  g.add(mark);
  return g;
}

export function spring(points, radius = 0.008, material = metal('#c7d0dc', 0.3), coils = 10) {
  const out = [];
  for (let i = 0; i < coils; i++) {
    const t0 = i / coils, t1 = (i + 1) / coils;
    const a = new THREE.Vector3().lerpVectors(new THREE.Vector3(...points[0]), new THREE.Vector3(...points[1]), t0);
    const b = new THREE.Vector3().lerpVectors(new THREE.Vector3(...points[0]), new THREE.Vector3(...points[1]), t1);
    const mid = a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, Math.sin(i * Math.PI) * radius * 3, 0));
    out.push(a, mid, b);
  }
  return tubeCurve(out, radius, material, out.length * 4);
}

export function arcLine(radius, a0, a1, tube = 0.004, color = '#ffd9a0', opacity = 0.9) {
  const arc = a1 - a0;
  const geo = new THREE.TorusGeometry(radius, tube, 12, Math.max(4, Math.round(Math.abs(arc) * 32)), Math.abs(arc));
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
    color, transparent: opacity < 1, opacity,
    blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  mesh.rotation.z = a0;
  return mesh;
}
export function gridTexture(lines = 40, size = 1024, color = 'rgba(120,170,255,.08)') {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.strokeStyle = color; ctx.lineWidth = 1;
  for (let i = 1; i < lines; i++) {
    const p = (i / lines) * size;
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, size); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(size, p); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function softGradientTexture(stops, w = 512, h = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, h);
  for (const [pos, color] of stops) g.addColorStop(pos, color);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function addSpotGobo() {
  // not used directly; kept for world authors
  return null;
}
