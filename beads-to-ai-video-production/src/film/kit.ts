import * as THREE from "three";
import { drawTex } from "./tex";
import { M } from "./assets";
import { mat, rng } from "./util";

/** ---------- tiny mesh helpers (parent-first, metric units) ---------- */
export type P3 = [number, number, number];
export function box(parent: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0, shadow = true) {
  const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  me.position.set(x, y, z);
  me.castShadow = me.receiveShadow = shadow;
  parent.add(me);
  return me;
}
export function cyl(parent: THREE.Object3D, rt: number, rb: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0, seg = 28, axis: "x" | "y" | "z" = "y") {
  const me = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
  me.position.set(x, y, z);
  if (axis === "x") me.rotation.z = Math.PI / 2;
  if (axis === "z") me.rotation.x = Math.PI / 2;
  me.castShadow = me.receiveShadow = true;
  parent.add(me);
  return me;
}
export function ball(parent: THREE.Object3D, r: number, m: THREE.Material, x = 0, y = 0, z = 0, seg = 24) {
  const me = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg / 2)), m);
  me.position.set(x, y, z);
  me.castShadow = true;
  parent.add(me);
  return me;
}
export const emis = (color: number, i = 1.5) => new THREE.MeshStandardMaterial({ color: 0x111111, emissive: color, emissiveIntensity: i, roughness: 0.4 });
export const flat = (color: number) => new THREE.MeshBasicMaterial({ color, toneMapped: false });

/** ---------- lights ---------- */
export function sun(scene: THREE.Scene, pos: P3, target: P3, color: number, intensity: number, size = 6, map = 2048) {
  const l = new THREE.DirectionalLight(color, intensity);
  l.position.set(...pos);
  l.target.position.set(...target);
  l.castShadow = true;
  l.shadow.mapSize.set(map, map);
  const c = l.shadow.camera;
  c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 0.5; c.far = 80;
  l.shadow.bias = -0.0004;
  l.shadow.normalBias = 0.02;
  scene.add(l, l.target);
  return l;
}
export function point(scene: THREE.Scene, pos: P3, color: number, intensity: number, dist = 8, decay = 2) {
  const l = new THREE.PointLight(color, intensity, dist, decay);
  l.position.set(...pos);
  scene.add(l);
  return l;
}

/** ---------- canvas screens ---------- */
export class Screen {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  tex: THREE.CanvasTexture;
  constructor(public w: number, public h: number) {
    this.canvas = document.createElement("canvas");
    this.canvas.width = w;
    this.canvas.height = h;
    this.ctx = this.canvas.getContext("2d")!;
    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.anisotropy = 4;
  }
  draw(fn: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
    fn(this.ctx, this.w, this.h);
    this.tex.needsUpdate = true;
  }
  material(emissive = 1.0) {
    return new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: this.tex, emissiveIntensity: emissive, roughness: 0.25 });
  }
}

/** text label plane (signs, plaques, documents) */
export function labelPlane(text: string | string[], w: number, h: number, o: { bg?: string; fg?: string; font?: string; px?: number; align?: CanvasTextAlign; emissive?: boolean; border?: string } = {}) {
  const lines = Array.isArray(text) ? text : [text];
  const px = o.px ?? 48;
  const W = 1024, H = Math.max(96, Math.round(W * (h / w)));
  const tex = drawTex(W, H, (c, ww, hh) => {
    c.fillStyle = o.bg ?? "#e9dcb6";
    c.fillRect(0, 0, ww, hh);
    if (o.border) { c.strokeStyle = o.border; c.lineWidth = 10; c.strokeRect(10, 10, ww - 20, hh - 20); }
    let p2 = px * 2;
    if (!o.font) {
      c.font = `600 ${p2}px Georgia, serif`;
      const mw = Math.max(...lines.map((l) => c.measureText(l).width));
      p2 = Math.min(p2, p2 * ((ww - 70) / Math.max(1, mw)), (hh / lines.length) * 0.8);
    }
    c.fillStyle = o.fg ?? "#2a1c0c";
    c.font = o.font ?? `600 ${p2}px Georgia, serif`;
    c.textAlign = o.align ?? "center";
    c.textBaseline = "middle";
    lines.forEach((l, i) => c.fillText(l, (o.align === "left" ? 40 : ww / 2), hh / 2 + (i - (lines.length - 1) / 2) * p2 * 1.2));
  });
  const m = o.emissive ? new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }) : new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 });
  const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  return me;
}

/** ---------- number wheels (Pascaline, Leibniz, Difference/Analytical Engine) ---------- */
let _dig: THREE.Texture | null = null;
function digitTex() {
  if (_dig) return _dig;
  _dig = drawTex(1024, 128, (c, w, h) => {
    c.fillStyle = "#eadfc2";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#1a1208";
    c.font = "bold 92px Georgia, serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    for (let i = 0; i < 10; i++) {
      c.fillText(String(i), (i + 0.5) * (w / 10), h / 2 + 4);
      c.fillRect(i * (w / 10) - 1.5, 0, 3, h);
    }
  });
  return _dig;
}
export const digitMaterial = () => new THREE.MeshStandardMaterial({ map: digitTex(), roughness: 0.45, metalness: 0.15 });
export function makeNumberWheel(r = 0.02, width = 0.012, axis: "x" | "y" = "x", body: THREE.Material = M.brassClean()) {
  const g = new THREE.Group();
  const spin = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(r, r, width, 40, 1, true), new THREE.MeshStandardMaterial({ map: digitTex(), roughness: 0.45, metalness: 0.15 }));
  rim.castShadow = true;
  spin.add(rim);
  for (const s of [-1, 1]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.02, r * 1.02, width * 0.16, 40), body);
    cap.position.y = s * width * 0.5;
    spin.add(cap);
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.22, r * 0.22, width * 1.4, 16), M.steel());
  spin.add(hub);
  g.add(spin);
  if (axis === "x") g.rotation.z = Math.PI / 2;
  return {
    group: g,
    /** v = continuous digit value (0..10) */
    setValue(v: number) {
      spin.rotation.y = ((v + 0.5) / 10) * Math.PI * 2 * (axis === "x" ? 1 : -1);
    },
  };
}

/** ---------- punch cards ---------- */
let _cardMats: THREE.Material[] | null = null;
export function cardMaterials() {
  if (_cardMats) return _cardMats;
  _cardMats = [];
  for (let s = 0; s < 6; s++) {
    const r = rng(40 + s * 7);
    const tex = drawTex(256, 112, (c, w, h) => {
      c.fillStyle = "#dcc99a";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#cdb985";
      for (let i = 0; i < 90; i++) c.fillRect(r() * w, r() * h, 2, 2);
      c.fillStyle = "#17110a";
      for (let col = 0; col < 20; col++) for (let row = 0; row < 6; row++) if (r() > 0.55) c.fillRect(14 + col * 11.5, 14 + row * 14, 7, 9);
    });
    _cardMats.push(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide }));
  }
  return _cardMats;
}
export function makeCard(i = 0, w = 0.187, h = 0.083) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), cardMaterials()[i % 6]);
  m.castShadow = true;
  return m;
}
/** a looped chain of cards on a path; advance(t) slides them */
export function makeCardChain(n: number, path: THREE.Curve<THREE.Vector3>, size = 0.12) {
  const g = new THREE.Group();
  const cards: THREE.Mesh[] = [];
  for (let i = 0; i < n; i++) {
    const c = makeCard(i, size, size * 0.46);
    g.add(c);
    cards.push(c);
  }
  const p = new THREE.Vector3(), tg = new THREE.Vector3();
  return {
    group: g,
    advance(s: number) {
      cards.forEach((c, i) => {
        const u = (((i / n + s) % 1) + 1) % 1;
        path.getPointAt(u, p);
        path.getTangentAt(u, tg);
        c.position.copy(p);
        c.rotation.set(0, 0, 0);
        c.lookAt(p.clone().add(new THREE.Vector3(0, 0, 1)));
        c.rotation.z = Math.atan2(tg.y, tg.x);
      });
    },
  };
}

/** ---------- cables / pipes ---------- */
export function cable(pts: P3[], r: number, color: number | THREE.Material, parent?: THREE.Object3D, segs = 48, rough = 0.6) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const m = typeof color === "number" ? mat(color, { roughness: rough, metalness: 0.1 }) : color;
  const me = new THREE.Mesh(new THREE.TubeGeometry(curve, segs, r, 8, false), m);
  me.castShadow = true;
  parent?.add(me);
  return { mesh: me, curve };
}

/** ---------- instanced spheres/boxes (LEDs, tubes, dots) ---------- */
export function instanced(geo: THREE.BufferGeometry, m: THREE.Material, mats: THREE.Matrix4[], colors?: THREE.Color[]) {
  const im = new THREE.InstancedMesh(geo, m, mats.length);
  mats.forEach((mm, i) => im.setMatrixAt(i, mm));
  if (colors) colors.forEach((c, i) => im.setColorAt(i, c));
  im.instanceMatrix.needsUpdate = true;
  if (im.instanceColor) im.instanceColor.needsUpdate = true;
  im.frustumCulled = false;
  return im;
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1), _p = new THREE.Vector3();
export const mx = (x: number, y: number, z: number, sx = 1, sy = 1, sz = 1, ry = 0) => {
  _q.setFromEuler(new THREE.Euler(0, ry, 0));
  return _m.compose(_p.set(x, y, z), _q, _s.set(sx, sy, sz)).clone();
};

/** ---------- retro computer pieces ---------- */
export function makeCRT(opts: { w?: number; h?: number; d?: number; color?: number; sw?: number; sh?: number; fg?: string; bg?: string; screen?: Screen } = {}) {
  const w = opts.w ?? 0.36, h = opts.h ?? 0.3, d = opts.d ?? 0.36;
  const sw = opts.sw ?? w * 0.78, sh = opts.sh ?? h * 0.74;
  const g = new THREE.Group();
  const body = mat(opts.color ?? 0xd8cfb4, { roughness: 0.55 });
  box(g, w, h, d * 0.62, body, 0, h / 2, 0.05);
  const back = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.3, w * 0.42, d * 0.55, 4, 1), body);
  back.rotation.set(Math.PI / 2, Math.PI / 4, 0);
  back.position.set(0, h / 2, -d * 0.32);
  back.scale.set(1, 1, 0.8);
  back.castShadow = true;
  g.add(back);
  box(g, w * 0.94, h * 0.12, d * 0.16, body, 0, h * 0.04, d * 0.28);
  const screen = opts.screen ?? new Screen(512, 384);
  const sm = screen.material(1.08);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), sm);
  glass.position.set(0, h * 0.54, 0.05 + d * 0.31 + 0.002);
  g.add(glass);
  // bezel
  box(g, w * 0.96, h * 0.06, 0.012, mat(0x1b1b1d, { roughness: 0.4 }), 0, h * 0.54 + sh / 2 + h * 0.035, 0.05 + d * 0.31);
  box(g, w * 0.96, h * 0.06, 0.012, mat(0x1b1b1d, { roughness: 0.4 }), 0, h * 0.54 - sh / 2 - h * 0.035, 0.05 + d * 0.31);
  return { group: g, screen, glass };
}
export function makeKeyboard(w = 0.4, d = 0.15, color = 0xd0c7ac, rows = 5) {
  const g = new THREE.Group();
  const body = mat(color, { roughness: 0.6 });
  const base = box(g, w, 0.03, d, body, 0, 0.015, 0);
  base.rotation.x = -0.08;
  const keyM = mat(0xe8e0c6, { roughness: 0.5 });
  const geo = new THREE.BoxGeometry(0.0155, 0.01, 0.0155);
  const cols = Math.floor((w - 0.03) / 0.0185);
  const mats: THREE.Matrix4[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) mats.push(mx(-w / 2 + 0.018 + c * 0.0185, 0.034 - r * 0.0013, -d / 2 + 0.016 + r * 0.0245));
  const keys = instanced(geo, keyM, mats);
  keys.castShadow = true;
  g.add(keys);
  return g;
}
export function makeDesk(w = 1.6, d = 0.8, h = 0.74, wood: THREE.Material = M.oak()) {
  const g = new THREE.Group();
  box(g, w, 0.05, d, wood, 0, h - 0.025, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.06, h - 0.05, 0.06, wood, sx * (w / 2 - 0.06), (h - 0.05) / 2, sz * (d / 2 - 0.06));
  box(g, w - 0.12, 0.2, 0.025, wood, 0, h - 0.17, -d / 2 + 0.06);
  return g;
}
export function makeBooks(n: number, seed = 1, h = 0.26, depth = 0.18, colors = [0x5a2a1a, 0x2c3a2a, 0x3a2a4a, 0x6a4a22, 0x20303f, 0x7a3030]) {
  const r = rng(seed);
  const g = new THREE.Group();
  let x = 0;
  for (let i = 0; i < n; i++) {
    const t = 0.02 + r() * 0.035, hh = h * (0.75 + r() * 0.3);
    box(g, t, hh, depth, mat(colors[Math.floor(r() * colors.length)], { roughness: 0.8 }), x + t / 2, hh / 2, 0);
    x += t + 0.002;
  }
  return { group: g, width: x };
}
export function makeStool(h = 0.45, color: THREE.Material = M.oak()) {
  const g = new THREE.Group();
  cyl(g, 0.17, 0.17, 0.04, color, 0, h, 0, 20);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const l = cyl(g, 0.02, 0.016, h, color, Math.cos(a) * 0.12, h / 2, Math.sin(a) * 0.12, 8);
    l.rotation.set(Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12);
  }
  return g;
}
export function makeChair(color = 0x6a4a2a, seat = 0.46) {
  const g = new THREE.Group();
  const m = mat(color, { roughness: 0.7 });
  box(g, 0.44, 0.04, 0.42, m, 0, seat, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.04, seat, 0.04, m, sx * 0.19, seat / 2, sz * 0.18);
  box(g, 0.44, 0.4, 0.035, m, 0, seat + 0.22, -0.2);
  return g;
}
/** window frame with glowing glass; returns group facing +z */
export function makeWindow(w = 1.2, h = 1.8, glass = 0xcfe6ff, frame: THREE.Material = M.walnut(), intensity = 2.2) {
  const g = new THREE.Group();
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(glass).multiplyScalar(intensity), toneMapped: true }));
  g.add(gl);
  const t = 0.05;
  box(g, w + t * 2, t, 0.08, frame, 0, h / 2 + t / 2, 0);
  box(g, w + t * 2, t, 0.08, frame, 0, -h / 2 - t / 2, 0);
  box(g, t, h, 0.08, frame, -w / 2 - t / 2, 0, 0);
  box(g, t, h, 0.08, frame, w / 2 + t / 2, 0, 0);
  box(g, t * 0.6, h, 0.05, frame, 0, 0, 0);
  box(g, w, t * 0.6, 0.05, frame, 0, 0, 0);
  return g;
}
/** simple walled room: returns group; origin at floor centre */
export function makeRoom(w: number, d: number, h: number, wall: THREE.Material, floor: THREE.Material, ceil?: THREE.Material | null) {
  const g = new THREE.Group();
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floor);
  fl.rotation.x = -Math.PI / 2;
  fl.receiveShadow = true;
  g.add(fl);
  const mk = (pw: number, ph: number, x: number, y: number, z: number, ry: number) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), wall);
    p.position.set(x, y, z);
    p.rotation.y = ry;
    p.receiveShadow = true;
    g.add(p);
  };
  mk(w, h, 0, h / 2, -d / 2, 0);
  mk(w, h, 0, h / 2, d / 2, Math.PI);
  mk(d, h, -w / 2, h / 2, 0, Math.PI / 2);
  mk(d, h, w / 2, h / 2, 0, -Math.PI / 2);
  if (ceil !== null) {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(w, d), ceil ?? wall);
    c.rotation.x = Math.PI / 2;
    c.position.y = h;
    g.add(c);
  }
  return g;
}
/** sparkle-free flicker for candles/flames */
export const flicker = (t: number, s = 0) => 0.85 + 0.1 * Math.sin(t * 13 + s) + 0.05 * Math.sin(t * 31 + s * 2.3) + 0.04 * Math.sin(t * 7.7 + s * 5);

export function makeCandle(h = 0.14) {
  const g = new THREE.Group();
  cyl(g, 0.012, 0.013, h, mat(0xf0e6c8, { roughness: 0.8 }), 0, h / 2, 0, 12);
  const f = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd48a, toneMapped: false }));
  f.scale.set(0.7, 1.8, 0.7);
  f.position.y = h + 0.012;
  g.add(f);
  const light = new THREE.PointLight(0xffb060, 1.4, 4, 2);
  light.position.y = h + 0.04;
  g.add(light);
  return { group: g, light, flame: f, flick(t: number, s = 0) { const k = flicker(t, s); light.intensity = 1.5 * k; f.scale.y = 1.6 + 0.4 * k; } };
}
