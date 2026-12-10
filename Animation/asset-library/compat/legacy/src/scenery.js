import * as THREE from '../../../../engine/vendor/three.module.js';
import { box, sphere, rod, sph, disk, cylinder } from './primitives.js';
import { stoneGeometry, hullGeometry } from './geometry.js';
import { batchStaticMeshes } from './batching.js';

// Larger composed environment assets. Each builder is self-contained: it does
// not import project-specific detail modules, so it can be dropped into any
// scene. Where the original projects used external detail files, the essential
// structure is inlined here; extend these functions for project-specific trim.

/** Material factory local to the scenery module. */
const M = (color, metalness = 0, roughness = 0.7) =>
  new THREE.MeshStandardMaterial({ color, metalness, roughness });

// ---- Stones ------------------------------------------------------------------

/**
 * A weathered stone: a displaced dodecahedron body on a soft contact shadow,
 * with a few angular chip details on the upper face for readable material.
 *
 * @param {THREE.Object3D} parent  Group/scene to attach to.
 * @param {number} x,z  Ground position.
 * @param {number} [scale=1]
 * @returns {THREE.Group}
 */
export function stone(parent, x, z, scale = 1) {
  const rockM = M(0x846f5a, 0, 0.9);
  const chipM = M(0x6b5a4d, 0, 0.9);
  const lightRock = M(0xa08b70, 0, 0.9);

  const root = new THREE.Group();
  root.position.set(x, 0.76 * scale, z);
  root.scale.setScalar(scale);
  parent.add(root);

  // Contact shadow
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1, 24),
    new THREE.MeshBasicMaterial({ color: 0x514e42, transparent: true, opacity: 0.23, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(1.10, 0.74, 1);
  shadow.position.y = -0.76 + 0.025 / scale;
  root.add(shadow);

  // Body
  const m = new THREE.Mesh(stoneGeometry(), rockM);
  m.material.flatShading = true;
  root.add(m);

  // Angular chips
  for (let i = 0; i < 5; i++) {
    const c = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12 + i * 0.018, 0), i % 2 ? chipM : lightRock);
    c.position.set(-0.58 + i * 0.25, 0.53 + Math.sin(i * 2) * 0.08, 0.48 + Math.cos(i) * 0.06);
    c.scale.set(1.1, 0.28, 0.75);
    root.add(c);
  }
  return root;
}

// ---- Ocean -------------------------------------------------------------------

/**
 * A shader-driven ocean plane: a subdivided grid displaced by layered sines in
 * the vertex shader, colored by wave height. Transparent, no textures.
 *
 * @param {THREE.Scene} scene
 * @returns {THREE.Mesh}  With `userData.uniforms.time` for animation.
 */
export function makeOcean(scene) {
  const geometry = new THREE.PlaneGeometry(500, 500, 120, 120);
  const uniforms = { time: { value: 0 }, opacity: { value: 0.78 }, weather: { value: 0 } };
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms,
    vertexShader: `uniform float time; uniform float weather; varying vec2 vUv; varying float vWave; void main(){vUv=uv; vec3 p=position; float w=sin(p.x*.11+time*.42)*.18+sin(p.y*.17-time*.35)*.10+sin((p.x+p.y)*.31+time*.26)*.045; w*=1.0+weather*.8;p.z+=w;vWave=w; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform float opacity; uniform float weather; varying vec2 vUv; varying float vWave; void main(){float light=smoothstep(.10,.25,vWave);vec3 c=mix(vec3(.075,.32,.36),vec3(.30,.57,.56),light*.35);c*=1.0-weather*.16;gl_FragColor=vec4(c,opacity);}`,
  });
  const water = new THREE.Mesh(geometry, material);
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0;
  water.renderOrder = 10;
  scene.add(water);
  water.userData.uniforms = uniforms;
  return water;
}

// ---- Ship + anchor -----------------------------------------------------------

const SHIP_M = {
  hull: M(0x293f4b, 0.42, 0.58),
  hullTop: M(0x40545b, 0.4, 0.5),
  red: M(0x863d34, 0.25, 0.7),
  deck: M(0x65716b, 0.2, 0.8),
  white: M(0xd5d9cc, 0.12, 0.68),
  window: M(0x172e37, 0.2, 0.27),
  metal: M(0xa9b1a8, 0.7, 0.32),
  dark: M(0x14262a, 0.35, 0.58),
  yellow: M(0xe4b860, 0.2, 0.55),
};

/**
 * A cargo ship: lofted hull (topside + antifouling), deck, and a layered
 * stern bridge with glazed frontage and walkways. Self-contained; extend with
 * project-specific deck machinery via the returned group.
 *
 * @returns {THREE.Group}  Named 'giant-cargo-ship'.
 */
export function ship() {
  const g = new THREE.Group();
  g.name = 'giant-cargo-ship';

  // Hull halves
  const topside = new THREE.Mesh(hullGeometry(true), SHIP_M.hull);
  topside.name = 'full-displacement-ship-hull';
  g.add(topside);
  const bottom = new THREE.Mesh(hullGeometry(false), SHIP_M.red);
  bottom.name = 'antifouling-hull';
  g.add(bottom);

  // Deck
  const shape = new THREE.Shape();
  shape.moveTo(-36, 0);
  for (const [x, w] of [[-34, 2.5], [-29, 5.6], [-22, 7.1], [-10, 7.6], [12, 7.6], [25, 6.7], [32, 4], [36, 0]]) shape.lineTo(x, w);
  for (const [x, w] of [[32, 4], [25, 6.7], [12, 7.6], [-10, 7.6], [-22, 7.1], [-29, 5.6], [-34, 2.5], [-36, 0]]) shape.lineTo(x, -w);
  shape.closePath();
  const deck = new THREE.Mesh(new THREE.ShapeGeometry(shape), SHIP_M.deck);
  deck.rotation.x = Math.PI / 2;
  deck.position.y = 4.04;
  g.add(deck);

  // Stern bridge (3 floors) + funnel
  for (let floor = 0; floor < 3; floor++) {
    const y = 6.0 + floor * 2.3;
    box(g, 8.5, 2.25, 9.8, -27, y, 0, SHIP_M.white);
    box(g, 9.1, 0.2, 10.4, -27, y + 1.18, 0, SHIP_M.hullTop);
    for (let z = -4; z <= 4; z += 1.5) {
      box(g, 0.08, 1.25, 1.15, -22.72, y + 0.13, z, SHIP_M.window);
      box(g, 0.08, 1.25, 1.15, -31.28, y + 0.13, z, SHIP_M.window);
    }
    for (let x = -30; x <= -24; x += 1.4) box(g, 1.1, 1.15, 0.07, x, y + 0.14, 4.94, SHIP_M.window);
  }
  box(g, 7.5, 0.3, 10.6, -27, 13.1, 0, SHIP_M.hullTop);
  box(g, 2.4, 3.3, 2.4, -29, 14.7, -0.5, SHIP_M.hullTop);
  box(g, 2.5, 0.4, 2.5, -29, 16.5, -0.5, SHIP_M.yellow);
  rod(g, [-25, 13, 0], [-25, 19, 0], 0.14, SHIP_M.metal);
  rod(g, [-27.3, 17.5, 0], [-22.7, 17.5, 0], 0.09, SHIP_M.metal);
  sphere(g, 0.22, -25, 19, 0, SHIP_M.yellow);

  batchStaticMeshes(g);
  return g;
}

/** Fluke (anchor blade) geometry. */
function flukeGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(-2.3, -0.70);
  shape.lineTo(-2.0, -0.04);
  shape.lineTo(-0.4, 0.4);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.34, bevelEnabled: true, bevelSize: 0.10, bevelThickness: 0.08, bevelSegments: 2 });
  geo.translate(0, 0, -0.17);
  return geo;
}

/**
 * A stockless ship's anchor: a shank with a crown ring, two pivoting flukes
 * (exposed in `group.userData.flukes` for animation), and retaining rings.
 *
 * @returns {THREE.Group}  Named 'ship-anchor'.
 */
export function anchor() {
  const g = new THREE.Group();
  g.name = 'ship-anchor';
  const chain = M(0x716c60, 0.75, 0.38);
  const rust = M(0x765640, 0.7, 0.68);
  const metal = M(0xa9b1a8, 0.7, 0.32);

  // Shank + crown ring
  rod(g, [0, 0, 0], [3.2, 0, 0], 0.28, chain, 14);
  sphere(g, 0.42, 3.2, 0, 0, chain);
  rod(g, [3.2, 0, -1.12], [3.2, 0, 1.12], 0.27, chain);

  // Pivoting flukes
  const fgeo = flukeGeometry();
  const flukes = [];
  for (const side of [-1, 1]) {
    const hinge = new THREE.Group();
    hinge.name = 'pivoting-anchor-fluke';
    hinge.position.set(3.15, 0.06, side * 0.91);
    g.add(hinge);
    hinge.add(new THREE.Mesh(fgeo, chain));
    rod(hinge, [-0.05, 0.04, 0], [-1.35, -0.42, 0], 0.12, rust);
    rod(hinge, [0, -0.02, side * -0.02], [-1.95, -0.63, side * -0.02], 0.065, metal, 8);
    flukes.push(hinge);
  }
  g.userData.flukes = flukes;

  // Eye ring + shank rings
  const eye = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.12, 10, 24), chain);
  eye.rotation.y = Math.PI / 2;
  eye.position.x = -0.16;
  g.add(eye);
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.035, 8, 18), rust);
    ring.rotation.y = Math.PI / 2;
    ring.position.x = 0.8 + i * 0.75;
    g.add(ring);
  }
  // Crown pins + retaining balls
  for (const side of [-1, 1]) {
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.14, 16), metal);
    pin.rotation.x = Math.PI / 2;
    pin.position.set(3.2, 0, side * 1.18);
    g.add(pin);
    sphere(g, 0.11, 2.9, 0.28, side * 0.92, rust);
  }
  return g;
}

// ---- Traffic signal + storefront --------------------------------------------

const TL_M = {
  pole: M(0x40555b, 0.55, 0.45),
  dark: M(0x152830, 0.35, 0.58),
  brightMetal: M(0xa8b8b0, 0.7, 0.32),
};

/**
 * A three-lamp traffic signal on a pole. Bulbs are exposed in
 * `group.userData.bulbs` (red, amber, green) for emissive animation.
 *
 * @param {THREE.Object3D} parent
 * @param {number} x,z  Ground position.
 * @param {number} [rot=0]  Yaw in radians.
 * @returns {THREE.Group}
 */
export function signal(parent, x, z, rot = 0) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rot;
  parent.add(g);

  const flat = (c, opacity = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: opacity < 1, opacity, depthWrite: opacity === 1, side: THREE.DoubleSide });

  // Contact base
  const contact = new THREE.Mesh(new THREE.CircleGeometry(0.50, 20), flat(0x152d2b, 0.18));
  contact.rotation.x = -Math.PI / 2;
  contact.position.set(0.1, 0.24, -0.1);
  g.add(contact);

  // Pole + mast arms
  cylinder(g, [0, 0, 0], [0, 5.5, 0], 0.12, 0.12, TL_M.pole);
  box(g, 0.65, 2.05, 0.48, 0, 5.45, 0, TL_M.dark);
  box(g, 0.78, 0.10, 0.62, 0, 6.50, -0.02, TL_M.dark);
  box(g, 0.84, 0.08, 0.72, 0, 4.4, -0.03, TL_M.dark);
  for (const y of [4.65, 5.22, 5.8, 6.38]) box(g, 0.73, 0.055, 0.38, 0, y, 0.32, TL_M.dark);
  cylinder(g, [0, 0.15, 0], [0, 0.32, 0], 0.22, 0.22, TL_M.brightMetal);
  for (const y of [1.3, 4.0]) cylinder(g, [0, y, 0], [0, y + 0.08, 0], 0.145, 0.145, TL_M.brightMetal);
  for (const y of [4.7, 6.2]) {
    sph(g, -0.30, y, 0.26, 0.025, 0.025, 0.016, TL_M.brightMetal);
    sph(g, 0.30, y, 0.26, 0.025, 0.025, 0.016, TL_M.brightMetal);
  }

  // Three lamps with rims and shades
  const bulbs = [];
  const lampColors = [0xa33937, 0x9d7f3c, 0x366554];
  for (let i = 0; i < 3; i++) {
    const b = disk(g, 0, 6.05 - i * 0.58, 0.255, 0.22, flat(lampColors[i]));
    b.name = ['red-lamp', 'amber-lamp', 'green-lamp'][i];
    bulbs.push(b);
    const rim = new THREE.Mesh(new THREE.RingGeometry(0.23, 0.28, 24), flat(0x52676b));
    rim.position.set(0, 6.05 - i * 0.58, 0.26);
    g.add(rim);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.09, 28, 1, true, Math.PI / 2, Math.PI), TL_M.dark);
    shade.rotation.x = Math.PI / 2;
    shade.position.set(0, 6.05 - i * 0.58, 0.305);
    g.add(shade);
    sph(g, -0.075, 6.13 - i * 0.58, 0.263, 0.042, 0.022, 0.008, flat(0xe4ffff, 0.27));
  }

  batchStaticMeshes(g);
  g.userData.bulbs = bulbs;
  return g;
}

/**
 * A low-rise neighbourhood storefront block with shop windows, a canopy,
 * upper windows and balcony rails. Two variants toggle the palette.
 *
 * @param {THREE.Object3D} parent
 * @param {number} x,z  Ground position.
 * @param {boolean} [variant=false]  Alternate color scheme.
 * @returns {THREE.Group}
 */
export function storefront(parent, x, z, variant = false) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.name = 'neighbourhood-storefront';
  parent.add(g);

  const Mk = (c, metal = 0, rough = 0.75) => new THREE.MeshStandardMaterial({ color: c, metalness: metal, roughness: rough });
  const wall = Mk(variant ? 0xa39c8a : 0xb29a83);
  const trim = Mk(variant ? 0x607d78 : 0x806e60);
  const glass = Mk(0x326f79, 0.30, 0.32);
  const awning = Mk(variant ? 0x58827c : 0xaa765f);
  const cream = Mk(0xd5c9b0);
  const roof = Mk(0x455d5b);
  const metal = Mk(0x708984, 0.65, 0.4);
  const brightMetal = Mk(0xa8b8b0, 0.7, 0.32);
  const curb = Mk(0x7d8a87, 0, 0.95);
  const foliage = Mk(0x537764);

  box(g, 9, 6.7, 6, 0, 3.58, 0, wall);
  box(g, 9.25, 0.25, 6.25, 0, 7.00, 0, roof);
  box(g, 9.05, 0.22, 6.1, 0, 2.95, 0, trim);
  box(g, 9.05, 0.24, 6.1, 0, 0.36, 0, trim);

  for (const cx of [-2.65, 2.65]) {
    box(g, 2.40, 1.95, 0.06, cx, 1.65, 3.03, trim);
    box(g, 2.20, 1.70, 0.03, cx, 1.65, 3.07, glass);
    box(g, 0.055, 1.68, 0.03, cx, 1.65, 3.10, cream);
    box(g, 2.23, 0.06, 0.03, cx, 1.35, 3.10, cream);
    box(g, 2.52, 0.10, 0.19, cx, 0.70, 3.12, cream);
  }
  box(g, 1.25, 2.40, 0.07, 0, 1.48, 3.05, trim);
  box(g, 1.05, 1.55, 0.03, 0, 1.85, 3.10, glass);
  box(g, 1.00, 0.08, 0.03, 0, 1.10, 3.13, cream);
  sph(g, 0.40, 1.35, 3.15, 0.045, 0.045, 0.025, brightMetal);

  box(g, 8.2, 0.12, 1.05, 0, 3.05, 3.50, awning);
  box(g, 8.2, 0.25, 0.10, 0, 2.94, 4.00, awning);
  for (let i = -7; i <= 7; i++) box(g, 0.13, 0.14, 1.05, i * 0.52, 3.07, 3.50, cream);

  for (const cx of [-3, -1, 1, 3]) {
    box(g, 1.24, 1.48, 0.05, cx, 4.95, 3.03, trim);
    box(g, 1.10, 1.30, 0.04, cx, 4.95, 3.08, glass);
    box(g, 0.045, 1.32, 0.03, cx, 4.95, 3.11, cream);
    box(g, 1.36, 0.10, 0.22, cx, 4.20, 3.14, cream);
    box(g, 1.45, 0.07, 0.20, cx, 5.74, 3.13, cream);
  }
  for (const y of [4.45, 4.90]) box(g, 8.5, 0.045, 0.04, 0, y, 3.35, metal);
  for (let i = -8; i <= 8; i++) cylinder(g, [i * 0.48, 4.28, 3.34], [i * 0.48, 4.94, 3.34], 0.018, 0.018, metal);

  cylinder(g, [4.22, 0.26, 3.15], [4.22, 6.95, 3.15], 0.045, 0.045, metal);
  box(g, 2, 0.65, 1.4, -1.4, 7.42, -0.2, trim);
  for (let j = 0; j < 4; j++) box(g, 1.5, 0.035, 0.03, -1.4, 7.18 + j * 0.12, 0.52, roof);
  for (const cz of [-1.8, 0, 1.8]) for (const y of [1.6, 4.9]) {
    box(g, 0.04, 1.40, 1.05, 4.52, y, cz, glass);
    box(g, 0.08, 0.08, 1.18, 4.54, y - 0.72, cz, cream);
  }
  for (let j = 0; j < 4; j++) box(g, 1.0, 0.035, 0.03, 3.8, 0.60 + j * 0.11, 3.08, roof);
  box(g, 1.5, 0.14, 0.65, 0, 0.30, 3.34, curb);
  for (const px of [-3.95, 3.95]) {
    box(g, 0.58, 0.45, 0.58, px, 0.48, 3.67, trim);
    for (let q = -1; q <= 1; q++) sph(g, px + q * 0.17, 0.88, 3.67, 0.20, 0.30, 0.20, foliage);
  }

  batchStaticMeshes(g);
  return g;
}
