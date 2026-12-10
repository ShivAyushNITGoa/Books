import * as THREE from '../../../../engine/vendor/three.module.js';

// Merge only stationary, anonymous, opaque direct-child meshes sharing the
// *same material object*. Animated pivots, transparent surfaces, named parts,
// instanced meshes and custom shader materials are deliberately left alone.
// This reduces draw calls without altering seek behavior or scene hierarchy.

function eligible(mesh) {
  if (!mesh.isMesh || mesh.isInstancedMesh || mesh.name || !mesh.visible) return false;
  if (Array.isArray(mesh.material) || mesh.material.transparent || mesh.material.map) return false;
  if (mesh.material.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile) return false;
  if (mesh.geometry.morphAttributes && Object.keys(mesh.geometry.morphAttributes).length) return false;
  if (mesh.geometry.attributes.color || !mesh.geometry.attributes.position) return false;
  if (mesh.children.length || mesh.renderOrder !== 0) return false;
  return true;
}

function transformedGeometry(mesh) {
  const source = mesh.geometry;
  let geometry = source.index ? source.toNonIndexed() : source.clone();
  mesh.updateMatrix();
  geometry.applyMatrix4(mesh.matrix);
  if (!geometry.attributes.normal) geometry.computeVertexNormals();
  return geometry;
}

function concatenate(geometries) {
  let vertices = 0;
  let allHaveUv = true;
  for (const geometry of geometries) {
    vertices += geometry.attributes.position.count;
    allHaveUv = allHaveUv && !!geometry.attributes.uv;
  }
  const position = new Float32Array(vertices * 3);
  const normal = new Float32Array(vertices * 3);
  const uv = allHaveUv ? new Float32Array(vertices * 2) : null;
  let offset = 0;
  for (const geometry of geometries) {
    const count = geometry.attributes.position.count;
    position.set(geometry.attributes.position.array, offset * 3);
    normal.set(geometry.attributes.normal.array, offset * 3);
    if (uv) uv.set(geometry.attributes.uv.array, offset * 2);
    offset += count;
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(position, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  if (uv) merged.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  merged.computeBoundingSphere();
  return merged;
}

/**
 * Batch eligible static meshes under `parent` into merged meshes (one per
 * shared material). Returns the number of meshes removed.
 *
 * @param {THREE.Object3D} parent  The group whose direct children are scanned.
 * @returns {number}  Count of source meshes removed (merged away).
 */
export function batchStaticMeshes(parent) {
  const groups = new Map();
  for (const child of [...parent.children]) {
    if (!eligible(child)) continue;
    const list = groups.get(child.material) || [];
    list.push(child);
    groups.set(child.material, list);
  }
  let removed = 0;
  for (const [material, meshes] of groups) {
    if (meshes.length < 3) continue;
    const geometries = meshes.map(transformedGeometry);
    const merged = new THREE.Mesh(concatenate(geometries), material);
    merged.name = 'batched-static-detail';
    merged.castShadow = meshes.some(mesh => mesh.castShadow);
    merged.receiveShadow = meshes.some(mesh => mesh.receiveShadow);
    for (const mesh of meshes) parent.remove(mesh);
    for (const geometry of geometries) geometry.dispose();
    parent.add(merged);
    removed += meshes.length - 1;
  }
  return removed;
}
