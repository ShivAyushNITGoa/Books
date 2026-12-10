import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {fitCameraToBounds, worldBounds} from './framing.js';

const camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 1000);
camera.position.set(0, 0, 10);
camera.lookAt(0, 0, 0);
const box = new THREE.Box3(new THREE.Vector3(-2, -1, -1), new THREE.Vector3(2, 1, 1));
const result = fitCameraToBounds(camera, box);
assert.equal(result.points, 8);
assert.ok(result.distance > 0);
assert.ok(Math.abs(camera.position.x) < 1e-9);
assert.ok(Math.abs(camera.position.y) < 1e-9);
assert.ok(camera.position.z > 0);
camera.updateMatrixWorld(true);
for (const x of [box.min.x, box.max.x]) {
  for (const y of [box.min.y, box.max.y]) {
    for (const z of [box.min.z, box.max.z]) {
      const ndc = new THREE.Vector3(x, y, z).project(camera);
      assert.ok(Math.abs(ndc.x) <= 1);
      assert.ok(Math.abs(ndc.y) <= 1);
    }
  }
}
const parent = new THREE.Group();
parent.position.set(3, 2, -4);
const mesh = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.MeshBasicMaterial());
mesh.position.x = 1;
parent.add(mesh);
const world = worldBounds(parent);
assert.ok(Math.abs(world.getCenter(new THREE.Vector3()).x - 4) < 1e-9);
assert.throws(() => fitCameraToBounds(new THREE.OrthographicCamera(), box), /PerspectiveCamera/);
assert.throws(() => fitCameraToBounds(camera, []), /finite/);
console.log('camera/framing: bounds fit and world bounds passed');
