import * as THREE from '../../../../engine/vendor/three.module.js';
import { smooth } from './math.js';

// Procedural BufferGeometry generators. No textures, no imports — every shape
// is computed from math so it is fully reproducible and resolution-independent.

const SKY_HORIZON = new THREE.Color(0xe8dcc0);

/**
 * Displaced dodecahedron "rock" geometry. Each vertex is jittered along its
 * normal-ish direction with a positional noise, then stretched anisotropically
 * so the rock reads as a flattened, angular stone rather than a sphere.
 *
 * @returns {THREE.BufferGeometry}  Geometry centered at the origin, ~1 unit.
 */
export function stoneGeometry() {
  const g = new THREE.DodecahedronGeometry(1, 1);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 1 + 0.09 * Math.sin(x * 19 + y * 37 + z * 23);
    p.setXYZ(i, x * k * 1.35, y * k * 0.83, z * k * 1.03);
  }
  g.computeVertexNormals();
  return g;
}

/**
 * Distant ridge silhouette: a flat ribbon of triangles forming a scalloped
 * mountain range at a fixed far-Z plane. The custom shader fades the ridge
 * peak into the sky via atmospheric perspective (alpha + color blend), so it
 * never renders as a hard bright wall.
 *
 * @param {THREE.Scene} scene
 * @param {number} offset  Phase offset for the ridge profile (stacks multiple ridges).
 * @param {number} height  Peak height in world units.
 * @param {number} col  Base hex color.
 * @returns {THREE.Mesh}
 */
export function silhouette(scene, offset, height, col) {
  const verts = [], idx = [];
  for (let i = 0; i <= 90; i++) {
    const x = -270 + i * 6;
    const y = height * (0.35 + 0.31 * Math.sin(i * 0.17 + offset) + 0.18 * Math.sin(i * 0.39 + 1.2) + 0.11 * Math.sin(i * 0.91));
    const yc = Math.max(1, y);
    verts.push(x, 0, -132 - offset * 9, x, yc, -132 - offset * 9);
  }
  for (let i = 0; i < 90; i++) {
    const a = i * 2;
    idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  g.setIndex(idx);
  g.computeVertexNormals();

  const base = new THREE.Color(col);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: {
      uBase: { value: base },
      uSky: { value: new THREE.Color(0x6ea8d8) },
      uHeight: { value: height },
      uNight: { value: 0 },
      uOvercast: { value: 0 },
    },
    vertexShader: `uniform float uHeight;varying float vH;void main(){vH=clamp(position.y/uHeight,0.,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform vec3 uBase,uSky;uniform float uHeight,uNight,uOvercast;varying float vH;void main(){float fade=pow(1.-vH,1.8);vec3 day=mix(uBase,uSky,pow(1.-vH,1.1));vec3 night=mix(uBase*vec3(.30,.40,.55),uSky*vec3(.35,.45,.60),pow(1.-vH,1.1));vec3 c=mix(day,night,uNight);c=mix(c,vec3(.62,.68,.72),uOvercast*.4);gl_FragColor=vec4(c,fade);}`,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    toneMapped: false,
  }));
  scene.add(m);
  return m;
}

/**
 * Irregular organic pool/pond shape as a flat ShapeGeometry lying on the XZ
 * plane. The radius wobbles with two sine harmonics for a natural edge.
 *
 * @param {THREE.Scene} scene
 * @param {THREE.Material} material
 * @param {number} y  Surface height.
 * @returns {THREE.Mesh}
 */
export function poolMesh(scene, material, y) {
  const shape = new THREE.Shape();
  for (let i = 0; i < 100; i++) {
    const a = 2 * Math.PI * i / 100;
    const r = 1 + 0.025 * Math.sin(a * 5) + 0.018 * Math.sin(a * 11);
    const x = r * Math.cos(a), zz = r * Math.sin(a);
    if (i === 0) shape.moveTo(x, zz);
    else shape.lineTo(x, zz);
  }
  shape.closePath();
  const o = new THREE.Mesh(new THREE.ShapeGeometry(shape), material);
  o.rotation.x = -Math.PI / 2;
  o.scale.set(37, 23, 1);
  o.position.set(0, y, 0);
  o.renderOrder = 2;
  scene.add(o);
  return o;
}

/**
 * Hero ice slab: an extruded irregular polygon (hull-shaped) with a translucent
 * top surface, a bright edge loop, and a few crack lines. Lying flat on the XZ
 * plane. Used for the sailing-stones hero ice.
 *
 * @param {THREE.Scene} scene
 * @param {THREE.Material} material
 * @returns {{mesh:THREE.Mesh, edge:THREE.LineLoop}}
 */
export function heroIce(scene, material) {
  const shape = new THREE.Shape();
  shape.moveTo(-7.2, -3.6);
  shape.lineTo(-4.8, -4.1);
  shape.lineTo(-2.2, -3.2);
  shape.lineTo(-0.15, -1.1);
  shape.lineTo(-0.15, 1.1);
  shape.lineTo(-2.2, 3.2);
  shape.lineTo(-4.8, 4.1);
  shape.lineTo(-7.2, 3.4);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.06, bevelEnabled: false });
  const m = new THREE.Mesh(geo, material);
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.13;
  m.renderOrder = 4;
  scene.add(m);

  const edgeMaterial = new THREE.LineBasicMaterial({ color: 0xe3ece3, transparent: true, opacity: 0.6 });
  const edge = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(shape.getPoints().map(v => new THREE.Vector3(v.x, v.y, 0.075))),
    edgeMaterial
  );
  m.add(edge);

  for (const pts of [
    [[-5.5, -2.9], [-4.8, -1.9], [-3.6, -1.5]],
    [[-5.7, 2.7], [-4.5, 1.9], [-3.2, 2.1]],
    [[-2.7, -3.0], [-3.1, -2.0], [-2.8, -1.2]],
  ]) {
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts.map(p => new THREE.Vector3(p[0], p[1], 0.077))),
      edgeMaterial
    );
    m.add(line);
  }
  return { mesh: m, edge };
}

/**
 * Cargo-ship hull geometry built from lofted stations. Produces a watertight
 * strip with a shared waterline between the upper (topside) and lower
 * (antifouling) halves so there are no coincident duplicate surfaces to flicker
 * while the camera moves.
 *
 * @param {boolean} upper  True = topside (dark), false = hull bottom (red).
 * @returns {THREE.BufferGeometry}
 */
export function hullGeometry(upper) {
  const stations = [[-36, 0], [-34, 2.5], [-29, 5.6], [-22, 7.1], [-10, 7.6], [12, 7.6], [25, 6.7], [32, 4], [36, 0]];
  const verts = [], idx = [];
  for (const [x, w] of stations) {
    const topY = upper ? 4 : -0.15, lowerY = upper ? -0.15 : -5.2;
    const topW = w, lowerW = upper ? w : w * 0.69;
    verts.push(x, topY, -topW, x, topY, topW, x, lowerY, -lowerW, x, lowerY, lowerW);
  }
  for (let i = 0; i < stations.length - 1; i++) {
    const a = i * 4, b = (i + 1) * 4;
    for (const [u, v] of [[0, 2], [3, 1], ...(upper ? [] : [[2, 3]])]) {
      idx.push(a + u, b + u, b + v, a + u, b + v, a + v);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
