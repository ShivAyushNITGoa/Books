/** Shared build kit: cached materials, primitive helpers, arc bands. */
import * as T from '../../../engine/vendor/three.module.js';
export {T};

const materialCache = new Map();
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

/**
 * Annular sector tube along +x (axis 'x') or +y (axis 'y').
 * Angles are in the tube's cross-section plane; the shape is extruded `depth`.
 * 'x': cross-section (z, y) with z = cosφ·r, y = sinφ·r   (φ measured from +z)
 * 'y': cross-section (x, z) with x = sinφ·r, z = −cosφ·r  (φ measured from −z)
 */
export function arcBand(rOut, rIn, a0, a1, depth, material, axis = 'x', steps = 28) {
  const shape = new T.Shape();
  const map = axis === 'x'
    ? (phi, r) => [-Math.cos(phi) * r, Math.sin(phi) * r]     // shape (X, Y) → final (−X→? via rotateY) (z, y)
    : (phi, r) => [Math.sin(phi) * r, -Math.cos(phi) * r];    // shape (X, Y) → final (x, −Y→? via rotateX) (x, z)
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
  // shape (X, Y, extrude Z): for axis x → rotateY(+90°): extrude→+x, X→−z, Y→+y
  //                        for axis y → rotateX(−90°): extrude→+y, X→+x, Y→−z
  if (axis === 'x') geo.rotateY(Math.PI / 2); else geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  const m = new T.Mesh(geo, material);
  m.castShadow = m.receiveShadow = true;
  return m;
}

/** Procedural canvas texture (signs, plaques) — deterministic, sRGB. */
export function canvasTex(key, w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.name = key;
  return tex;
}
export function sign(w, h, draw, {emissive = 0} = {}) {
  const tex = canvasTex(`sign-${w}x${h}-${draw.name || 'x'}`, 512, Math.round(512 * h / w), draw);
  const material = emissive
    ? fresh({map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: emissive, toneMapped: false})
    : fresh({map: tex, roughness: 0.85});
  const m = new T.Mesh(new T.PlaneGeometry(w, h), material);
  return m;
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
