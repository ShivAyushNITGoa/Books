/**
 * Shared build kit — procedural material library + primitives.
 * Everything is cached and shared; nothing mutates at runtime.
 * Art direction: warm dimensional day — textured asphalt/concrete, brushed
 * metals, painted machinery, real rubber/glass, saturated brand accents.
 */
import * as T from '../../../engine/vendor/three.module.js';
export {T};

const materialCache = new Map();
const texCache = new Map();

/** Cached, shared, NEVER mutated at runtime. */
export function mat(color, roughness = 0.8, metalness = 0.05) {
  const key = `${color}|${roughness}|${metalness}`;
  if (!materialCache.has(key)) {
    materialCache.set(key, new T.MeshStandardMaterial({color, roughness, metalness}));
  }
  return materialCache.get(key);
}
/** Fresh material for anything animated (glows, fluids, needles). */
export function fresh(opts) { return new T.MeshStandardMaterial(opts); }
export function emissive(color, intensity = 1.3, opts = {}) {
  return fresh({color, emissive: color, emissiveIntensity: intensity, toneMapped: false, ...opts});
}

/** Deterministic PRNG (LCG) for all procedural art. */
export function rng(seed) {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}

/** Procedural canvas texture — deterministic, sRGB, cached by key. */
export function canvasTex(key, w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.name = key;
  return tex;
}
export function procTex(key, w, h, draw) {
  if (!texCache.has(key)) texCache.set(key, canvasTex(key, w, h, draw));
  return texCache.get(key);
}
export function sign(w, h, draw, {emissive = 0} = {}) {
  const tex = canvasTex(`sign-${w}x${h}-${draw.name || 'x'}`, 512, Math.round(512 * h / w), draw);
  const material = emissive
    ? fresh({map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: emissive, toneMapped: false})
    : fresh({map: tex, roughness: 0.85});
  return new T.Mesh(new T.PlaneGeometry(w, h), material);
}
export function haloSprite(color, size = 0.5) {
  const tex = canvasTex(`halo-${color}`, 128, 128, (g, W, H) => {
    const gr = g.createRadialGradient(W / 2, H / 2, 2, W / 2, H / 2, 62);
    gr.addColorStop(0, 'rgba(255,255,255,0.95)');
    gr.addColorStop(0.3, 'rgba(255,255,255,0.38)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  });
  const sp = new T.Sprite(new T.SpriteMaterial({
    map: tex, color, transparent: true, blending: T.AdditiveBlending, depthWrite: false,
  }));
  sp.scale.setScalar(size);
  return sp;
}

/* ── procedural surface textures ─────────────────────────────────────── */

function speckle(g, W, H, seed, n, lo, hi, alpha = 1) {
  const rnd = rng(seed);
  for (let i = 0; i < n; i++) {
    const v = lo + rnd() * (hi - lo);
    g.fillStyle = `rgba(${v | 0},${v | 0},${(v * 1.03) | 0},${alpha})`;
    g.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 2, 1 + rnd() * 2);
  }
}
function mottle(g, W, H, seed, n, r0, r1, col, alpha) {
  const rnd = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = rnd() * W, y = rnd() * H, r = r0 + rnd() * (r1 - r0);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${col},${alpha})`);
    gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
}

/** Worn asphalt: aggregate speckle, patches, hairline cracks. */
export function asphaltTex(repeat = 1) {
  const tex = procTex('asphalt-v3', 512, 512, (g, W, H) => {
    g.fillStyle = '#33363d'; g.fillRect(0, 0, W, H);
    mottle(g, W, H, 11, 60, 30, 90, '52,55,62', 0.6);
    mottle(g, W, H, 12, 40, 20, 70, '22,23,27', 0.65);
    speckle(g, W, H, 13, 11000, 58, 132, 0.6);
    speckle(g, W, H, 14, 3200, 18, 34, 0.7);
    // tar seams + hairline cracks
    const rnd = rng(15);
    g.strokeStyle = 'rgba(24,25,28,0.7)'; g.lineWidth = 1.4;
    for (let i = 0; i < 7; i++) {
      g.beginPath();
      let x = rnd() * W, y = rnd() * H;
      g.moveTo(x, y);
      for (let s = 0; s < 6; s++) { x += (rnd() - 0.5) * 90; y += (rnd() - 0.5) * 90; g.lineTo(x, y); }
      g.stroke();
    }
    // faint tyre polish lanes
    const lane = g.createLinearGradient(0, 0, W, 0);
    lane.addColorStop(0, 'rgba(255,255,255,0)');
    lane.addColorStop(0.5, 'rgba(255,255,255,0.05)');
    lane.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = lane; g.fillRect(0, H * 0.3, W, H * 0.16); g.fillRect(0, H * 0.7, W, H * 0.16);
  });
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  return tex;
}

/** Poured concrete: warm grey with mottling and control joints. */
export function concreteTex(repeat = 1, seed = 21) {
  const tex = procTex(`concrete-${seed}-v2`, 512, 512, (g, W, H) => {
    g.fillStyle = '#aca595'; g.fillRect(0, 0, W, H);
    mottle(g, W, H, seed, 70, 26, 80, '136,130,118', 0.6);
    mottle(g, W, H, seed + 1, 50, 20, 60, '198,192,178', 0.6);
    speckle(g, W, H, seed + 2, 7500, 118, 182, 0.5);
    speckle(g, W, H, seed + 3, 2000, 78, 102, 0.6);
    g.strokeStyle = 'rgba(74,70,62,0.7)'; g.lineWidth = 2.5;
    g.strokeRect(0.5, 0.5, W - 1, H - 1);
    g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke();
    g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke();
  });
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  return tex;
}

/** Brushed metal streaks (h = horizontal). */
export function brushedTex(dir = 'h', seed = 31) {
  const tex = procTex(`brushed-${dir}-${seed}`, 256, 256, (g, W, H) => {
    g.fillStyle = '#c9ccd2'; g.fillRect(0, 0, W, H);
    const rnd = rng(seed);
    for (let i = 0; i < 900; i++) {
      const v = 150 + rnd() * 90;
      g.strokeStyle = `rgba(${v},${v},${v + 6},${0.25 + rnd() * 0.4})`;
      g.lineWidth = rnd() < 0.85 ? 1 : 2;
      g.beginPath();
      if (dir === 'h') { const y = rnd() * H; g.moveTo(0, y); g.lineTo(W, y); }
      else { const x = rnd() * W; g.moveTo(x, 0); g.lineTo(x, H); }
      g.stroke();
    }
  });
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  return tex;
}

/** Painted metal: subtle orange-peel so colour reads as coated steel. */
export function paintTex(base, seed = 41) {
  const tex = procTex(`paint-${base}-${seed}`, 256, 256, (g, W, H) => {
    g.fillStyle = base; g.fillRect(0, 0, W, H);
    const rnd = rng(seed);
    for (let i = 0; i < 2600; i++) {
      const a = rnd() * 0.10;
      g.fillStyle = rnd() < 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
      g.fillRect(rnd() * W, rnd() * H, 2.2, 2.2);
    }
    // faint roller texture
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(255,255,255,${rnd() * 0.05})`;
      g.fillRect(0, rnd() * H, W, 1 + rnd() * 3);
    }
  });
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  return tex;
}

/** Tyre rubber: dark, fine grain + tread hint. */
export function rubberTex() {
  const tex = procTex('rubber', 256, 256, (g, W, H) => {
    g.fillStyle = '#17181b'; g.fillRect(0, 0, W, H);
    speckle(g, W, H, 51, 4200, 26, 46, 0.5);
    const rnd = rng(52);
    g.strokeStyle = 'rgba(8,8,10,0.8)'; g.lineWidth = 5;
    for (let x = 0; x < W; x += 26) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 8, H); g.stroke(); }
    for (let i = 0; i < 30; i++) {
      g.strokeStyle = `rgba(60,62,66,${0.2 + rnd() * 0.2})`; g.lineWidth = 1;
      const y = rnd() * H; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
    }
  });
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  return tex;
}

/** Foliage: layered leafy blobs for tree canopies. */
export function foliageTex(seed = 61) {
  const tex = procTex(`foliage-${seed}`, 256, 256, (g, W, H) => {
    g.fillStyle = '#3f7a35'; g.fillRect(0, 0, W, H);
    const rnd = rng(seed);
    for (let i = 0; i < 700; i++) {
      const x = rnd() * W, y = rnd() * H, r = 3 + rnd() * 9;
      const hi = rnd();
      g.fillStyle = hi < 0.5 ? `rgba(96,158,72,${0.35 + rnd() * 0.4})`
        : hi < 0.85 ? `rgba(46,102,44,${0.4 + rnd() * 0.4})`
        : `rgba(150,196,96,${0.25 + rnd() * 0.3})`;
      g.beginPath(); g.ellipse(x, y, r, r * 0.7, rnd() * 3, 0, Math.PI * 2); g.fill();
    }
  });
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  return tex;
}

/** Brick / block wall for backdrop buildings. */
export function brickTex(hue = 'warm', seed = 71) {
  const base = hue === 'warm' ? '#9a6a52' : '#7d8288';
  const tex = procTex(`brick-${hue}`, 256, 256, (g, W, H) => {
    g.fillStyle = '#cfc8ba'; g.fillRect(0, 0, W, H);
    const bw = 32, bh = 14, rnd = rng(seed);
    for (let row = 0; row * bh < H + bh; row++) {
      const off = (row % 2) * bw / 2;
      for (let col = -1; col * bw < W + bw; col++) {
        const x = col * bw + off, y = row * bh;
        const v = 0.85 + rnd() * 0.3;
        const c = new T.Color(base).multiplyScalar(v);
        g.fillStyle = `#${c.getHexString()}`;
        g.fillRect(x + 1.5, y + 1.5, bw - 3, bh - 3);
      }
    }
  });
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  return tex;
}

/* ── shared material library ─────────────────────────────────────────── */

const _M = {};
function lazy(key, make) {
  Object.defineProperty(_M, key, {get() { if (!this['_' + key]) this['_' + key] = make(); return this['_' + key]; }, configurable: true});
}
lazy('asphalt', () => fresh({map: asphaltTex(7), roughness: 0.97}));
lazy('asphaltFine', () => fresh({map: asphaltTex(3), roughness: 0.96}));
lazy('concrete', () => fresh({map: concreteTex(4), roughness: 0.93}));
lazy('concreteFine', () => fresh({map: concreteTex(2, 23), roughness: 0.9}));
lazy('kerb', () => fresh({map: concreteTex(1, 27), color: 0xd9d4c6, roughness: 0.88}));
lazy('steel', () => fresh({map: brushedTex('h'), color: 0xb9bec6, roughness: 0.42, metalness: 0.85}));
lazy('steelV', () => fresh({map: brushedTex('v', 33), color: 0xb2b7bf, roughness: 0.45, metalness: 0.85}));
lazy('steelVDark', () => fresh({map: brushedTex('v', 34), color: 0x79818c, roughness: 0.44, metalness: 0.88}));
lazy('deckDark', () => fresh({map: concreteTex(2, 23), color: 0x8d887c, roughness: 0.92}));
lazy('steelDark', () => fresh({map: brushedTex('h', 35), color: 0x565b63, roughness: 0.5, metalness: 0.8}));
lazy('gunmetal', () => fresh({map: brushedTex('h', 39), color: 0x69727d, roughness: 0.36, metalness: 0.92}));
lazy('chrome', () => fresh({color: 0xdfe3e8, roughness: 0.16, metalness: 1.0}));
lazy('alu', () => fresh({map: brushedTex('h', 37), color: 0xd4d8dd, roughness: 0.34, metalness: 0.9}));
lazy('brass', () => fresh({color: 0xc9a24a, roughness: 0.3, metalness: 0.95}));
lazy('rubber', () => fresh({map: rubberTex(), color: 0x2a2b2f, roughness: 0.95}));
lazy('tyre', () => fresh({map: rubberTex(), roughness: 0.92}));
lazy('glass', () => fresh({color: 0x9fc4dd, roughness: 0.08, metalness: 0.55, transparent: true, opacity: 0.42}));
lazy('glassDark', () => fresh({color: 0x18222e, roughness: 0.12, metalness: 0.6, transparent: true, opacity: 0.85}));
lazy('foliage', () => fresh({map: foliageTex(), roughness: 0.95}));
lazy('trunk', () => fresh({color: 0x6b5340, roughness: 0.95}));
lazy('brick', () => fresh({map: brickTex('warm'), roughness: 0.95}));
lazy('brickCool', () => fresh({map: brickTex('cool', 73), roughness: 0.95}));
/* ── from-scratch brand palette: graphite · emerald · amber · bone ── */
lazy('graphite', () => fresh({map: brushedTex('h', 41), color: 0x33383e, roughness: 0.5, metalness: 0.7}));
lazy('graphitePaint', () => fresh({map: paintTex('#31363c'), color: 0xffffff, roughness: 0.5, metalness: 0.3}));
lazy('emerald', () => fresh({map: paintTex('#117a56'), color: 0xffffff, roughness: 0.36, metalness: 0.4}));
lazy('emeraldDeep', () => fresh({map: paintTex('#0a5540'), color: 0xffffff, roughness: 0.4, metalness: 0.35}));
lazy('amber', () => fresh({map: paintTex('#f0a11d'), color: 0xffffff, roughness: 0.48, metalness: 0.2}));
lazy('amberDeep', () => fresh({map: paintTex('#c97f0e'), color: 0xffffff, roughness: 0.55, metalness: 0.2}));
lazy('bone', () => fresh({map: paintTex('#ece7db'), color: 0xffffff, roughness: 0.6}));
lazy('navy', () => fresh({map: paintTex('#1d2b3a'), color: 0xffffff, roughness: 0.5, metalness: 0.25}));
lazy('paintYellow', () => fresh({map: paintTex('#e5c33a'), color: 0xffffff, roughness: 0.6}));
lazy('paintWhite', () => fresh({map: paintTex('#e9e7e0'), color: 0xffffff, roughness: 0.6}));
export const M = _M;

/* ── primitives ──────────────────────────────────────────────────────── */

export function box(w, h, d, material, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(new T.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m;
}
export function cyl(rt, rb, h, material, seg = 20) {
  const m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), material);
  m.castShadow = m.receiveShadow = true; return m;
}
export function ball(r, material, seg = 16) {
  const m = new T.Mesh(new T.SphereGeometry(r, seg, Math.max(8, seg / 2)), material);
  m.castShadow = m.receiveShadow = true; return m;
}
export function at(m, x, y, z) { m.position.set(x, y, z); return m; }
/** Thin rod between two points. */
export function rod(a, b, radius, material) {
  const va = new T.Vector3(...a), vb = new T.Vector3(...b);
  const dir = vb.clone().sub(va), len = dir.length();
  const m = new T.Mesh(new T.CylinderGeometry(radius, radius, len, 10), material);
  m.position.copy(va).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
  m.castShadow = m.receiveShadow = true;
  return m;
}
/** Smooth tube through points — hoses, cables, spring wire. */
export function tube(points, radius, material, tubular = 40, radial = 10, closed = false) {
  const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)), closed);
  const m = new T.Mesh(new T.TubeGeometry(curve, tubular, radius, radial, closed), material);
  m.castShadow = m.receiveShadow = true;
  return m;
}
/** Revolved profile: [[radius, y], …] around +y. */
export function lathe(profile, material, seg = 28) {
  const m = new T.Mesh(
    new T.LatheGeometry(profile.map(([r, y]) => new T.Vector2(r, y)), seg), material);
  m.castShadow = m.receiveShadow = true;
  return m;
}
/** Ground paint / stain decal: transparent plane just above the floor. */
export function decal(w, h, draw, key = 'decal', y = 0.012) {
  const tex = canvasTex(key, 256, Math.max(32, Math.round(256 * h / w)), draw);
  const m = new T.Mesh(new T.PlaneGeometry(w, h), fresh({
    map: tex, transparent: true, roughness: 0.9, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -2,
  }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = y;
  m.receiveShadow = false; m.castShadow = false;
  return m;
}

/**
 * Annular sector tube along +x (axis 'x') or +y (axis 'y').
 * Angles are in the tube's cross-section plane; the shape is extruded `depth`.
 * 'x': cross-section (z, y) with z = cosφ·r, y = sinφ·r   (φ measured from +z)
 * 'y': cross-section (x, z) with x = sinφ·r, z = −cosφ·r  (φ measured from −z)
 */
export function arcBand(rOut, rIn, a0, a1, depth, material, axis = 'x', steps = 28) {
  const shape = new T.Shape();
  const map = axis === 'x'
    ? (phi, r) => [-Math.cos(phi) * r, Math.sin(phi) * r]
    : (phi, r) => [Math.sin(phi) * r, -Math.cos(phi) * r];
  for (let i = 0; i <= steps; i++) {
    const phi = a0 + (a1 - a0) * i / steps;
    const [u, v] = map(phi, rOut);
    i ? shape.lineTo(u, v) : shape.moveTo(u, v);
  }
  for (let i = steps; i >= 0; i--) {
    const phi = a0 + (a1 - a0) * i / steps;
    const [u, v] = map(phi, rIn);
    shape.lineTo(u, v);
  }
  shape.closePath();
  const geo = new T.ExtrudeGeometry(shape, {depth, bevelEnabled: false, curveSegments: 6});
  if (axis === 'x') geo.rotateY(Math.PI / 2); else geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  const m = new T.Mesh(geo, material);
  m.castShadow = m.receiveShadow = true;
  return m;
}
