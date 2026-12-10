// Verifies the 3D asset library imports cleanly, every builder returns a valid
// THREE.Object3D, and batching reduces draw calls without touching ineligible
// meshes. Runs in plain Node — no WebGL required because the builders only
// create geometries, materials and scene-graph objects.
import * as THREE from '../../engine/vendor/three.module.js';
import {
  clamp, smooth, mix, ramp,
  box, sphere, rod, cylinder, disk, quad, sph, path,
  standardMat, flatMat, grain, sandMaterial,
  stoneGeometry, silhouette, poolMesh, heroIce, hullGeometry,
  researcher, tripodCamera,
  stone, makeOcean, ship, anchor, signal, storefront,
  batchStaticMeshes, createSky,
} from '../index.js';

let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass++; console.log('  ok  ' + name); }
  else { fail++; console.log('  FAIL ' + name); }
}

// Math helpers
check('clamp', clamp(5) === 1 && clamp(-3) === 0);
check('smooth endpoints', smooth(0) === 0 && smooth(1) === 1);
check('smooth midpoint', Math.abs(smooth(0.5) - 0.5) < 1e-9);
check('mix', Math.abs(mix(0, 10, 0.25) - 2.5) < 1e-9);
check('ramp', ramp(0, 0, 1) === 0 && ramp(1, 0, 1) === 1);

// Materials
check('standardMat', standardMat(0xff0000).isMeshStandardMaterial);
check('flatMat', flatMat(0x00ff00).isMeshBasicMaterial);
check('grain patches material', grain(standardMat(0xffffff), 0.1, 24).onBeforeCompile !== THREE.Material.prototype.onBeforeCompile);
check('sandMaterial', sandMaterial().isMeshStandardMaterial);

// Geometry generators
check('stoneGeometry', stoneGeometry().isBufferGeometry);
check('hullGeometry upper', hullGeometry(true).isBufferGeometry);
check('hullGeometry lower', hullGeometry(false).isBufferGeometry);

// Primitives attach to parent and return meshes
const g = new THREE.Group();
check('box', box(g, 1, 1, 1, 0, 0, 0, standardMat(0xffffff)).isMesh && g.children.length === 1);
check('sphere', sphere(g, 0.5, 0, 1, 0, standardMat(0xffffff)).isMesh);
check('rod', rod(g, [0, 0, 0], [1, 1, 0], 0.1, standardMat(0xffffff)).isMesh);
check('cylinder', cylinder(g, [0, 0, 0], [1, 1, 0], 0.1, 0.1, standardMat(0xffffff)).isMesh);
check('disk', disk(g, 0, 0, 0, 0.5, standardMat(0xffffff)).isMesh);
check('quad', quad(g, [[0,0,0],[1,0,0],[1,1,0],[0,1,0]], standardMat(0xffffff)).isMesh);
check('sph', sph(g, 0, 0, 0, 1, 1, 1, standardMat(0xffffff)).isMesh);
check('path', path(g, [[0,0,0],[1,0,0],[2,1,0]], 0.1, standardMat(0xffffff)).isMesh);

// Scene-level assets
const scene = new THREE.Scene();
check('silhouette', silhouette(scene, 3, 32, 0xa58e7c).isMesh);
check('poolMesh', poolMesh(scene, standardMat(0x739ca1, 0.3), 0).isMesh);
check('heroIce', heroIce(scene, standardMat(0xc5d9d2, 0.5)).mesh.isMesh);
check('researcher', researcher(scene, 0, 0).isGroup && Array.isArray(researcher(scene, 1, 1).userData.arms));
check('tripodCamera', tripodCamera(scene, 0, 0).isGroup);
check('stone', stone(scene, 0, 0).isGroup);
check('makeOcean', makeOcean(scene).isMesh);
check('ship', ship().isGroup);
check('anchor', anchor().isGroup && Array.isArray(anchor().userData.flukes));
check('signal', signal(scene, 0, 0).isGroup && Array.isArray(signal(scene, 1, 1).userData.bulbs));
check('storefront', storefront(scene, 0, 0).isGroup);
check('createSky', createSky(scene).mesh.isMesh && !!createSky(scene).uniforms);

// Batching: build a group of identical anonymous boxes sharing one material,
// batch them, and confirm draw-call reduction while a named mesh is preserved.
const batchRoot = new THREE.Group();
const bm = standardMat(0x888888);
for (let i = 0; i < 6; i++) box(batchRoot, 1, 1, 1, i, 0, 0, bm);
const named = box(batchRoot, 1, 1, 1, 0, 2, 0, standardMat(0xff0000));
named.name = 'keep-me';
const before = batchRoot.children.length;
const removed = batchStaticMeshes(batchRoot);
check('batchStaticMeshes removes merged meshes', removed === 5);
check('batchStaticMeshes keeps named mesh', batchRoot.children.some(c => c.name === 'keep-me'));
check('batchStaticMeshes adds batched mesh', batchRoot.children.some(c => c.name === 'batched-static-detail'));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
