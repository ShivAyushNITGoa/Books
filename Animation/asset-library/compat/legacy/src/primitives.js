import * as THREE from '../../../../engine/vendor/three.module.js';

// Thin primitive wrappers. Each creates a geometry, positions/orients the
// mesh, and attaches it to a parent group. All return the created mesh so the
// caller can keep a reference for animation or naming.

/**
 * Axis-aligned box.
 * @param {THREE.Object3D} parent  Group to attach to.
 * @param {number} w,h,d  Box dimensions.
 * @param {number} x,y,z  Local position.
 * @param {THREE.Material} material
 */
export function box(parent, w, h, d, x, y, z, material) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  o.position.set(x, y, z);
  parent.add(o);
  return o;
}

/**
 * UV sphere.
 * @param {THREE.Object3D} parent
 * @param {number} r  Radius.
 * @param {number} x,y,z  Local position.
 * @param {THREE.Material} material
 */
export function sphere(parent, r, x, y, z, material) {
  const o = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), material);
  o.position.set(x, y, z);
  parent.add(o);
  return o;
}

/**
 * Sphere scaled per-axis (ellipsoid). Useful for stylized details.
 * @param {THREE.Object3D} parent
 * @param {number} x,y,z  Local position.
 * @param {number} sx,sy,sz  Per-axis scale (radius = 1 before scaling).
 * @param {THREE.Material} material
 */
export function sph(parent, x, y, z, sx, sy, sz, material) {
  const o = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), material);
  o.position.set(x, y, z);
  o.scale.set(sx, sy, sz);
  parent.add(o);
  return o;
}

/**
 * Cylinder oriented from point `a` to point `b` (a "rod" between two world-ish
 * local coordinates). Radius is constant along the length.
 * @param {THREE.Object3D} parent
 * @param {[number,number,number]} a  Start point.
 * @param {[number,number,number]} b  End point.
 * @param {number} r  Radius.
 * @param {THREE.Material} material
 * @param {number} [segments=8]  Radial segments.
 */
export function rod(parent, a, b, r, material, segments = 8) {
  const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b);
  const delta = q.clone().sub(p);
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, delta.length(), segments), material);
  o.position.copy(p).add(q).multiplyScalar(0.5);
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
  parent.add(o);
  return o;
}

/**
 * Cylinder with distinct top/bottom radii, oriented from `a` to `b`.
 * @param {THREE.Object3D} parent
 * @param {[number,number,number]} a  Start point.
 * @param {[number,number,number]} b  End point.
 * @param {number} r1  Top radius.
 * @param {number} r2  Bottom radius.
 * @param {THREE.Material} material
 * @param {number} [segments=14]
 */
export function cylinder(parent, a, b, r1, r2, material, segments = 14) {
  const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b);
  const v = q.clone().sub(p);
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, v.length(), segments), material);
  o.position.copy(p).add(q).multiplyScalar(0.5);
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize());
  parent.add(o);
  return o;
}

/**
 * Flat disk (circle) facing +Z by default; rotate to orient.
 * @param {THREE.Object3D} parent
 * @param {number} x,y,z  Local position.
 * @param {number} r  Radius.
 * @param {THREE.Material} material
 * @param {number} [segments=24]
 */
export function disk(parent, x, y, z, r, material, segments = 24) {
  const o = new THREE.Mesh(new THREE.CircleGeometry(r, segments), material);
  o.position.set(x, y, z);
  parent.add(o);
  return o;
}

/**
 * Arbitrary quad (4 corner points) as a double-sided triangle pair.
 * @param {THREE.Object3D} parent
 * @param {Array<[number,number,number]>} points  Four corners.
 * @param {THREE.Material} material  Cloned and forced DoubleSide.
 */
export function quad(parent, points, material) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([
    ...points[0], ...points[1], ...points[2],
    ...points[0], ...points[2], ...points[3],
  ], 3));
  g.computeVertexNormals();
  const m = material.clone();
  m.side = THREE.DoubleSide;
  const o = new THREE.Mesh(g, m);
  parent.add(o);
  return o;
}

/**
 * Tube along a Catmull-Rom spline through `points`.
 * @param {THREE.Object3D} parent
 * @param {Array<[number,number,number]>} points  Control points.
 * @param {number} r  Tube radius.
 * @param {THREE.Material} material
 * @param {string} [name]  Optional name for the mesh.
 */
export function path(parent, points, r, material, name) {
  const curve = new THREE.CatmullRomCurve3(points.map(a => new THREE.Vector3(...a)));
  const o = new THREE.Mesh(
    new THREE.TubeGeometry(curve, points.length * 8, r, 6, false),
    material
  );
  if (name) o.name = name;
  parent.add(o);
  return o;
}
