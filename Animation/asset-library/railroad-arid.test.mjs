import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import { createAridLandforms, createMesa, createSaguaro } from './environment/arid-landforms.js';
import { createRailwayTrack } from './infrastructure/railway-track.js';

test('arid landforms build seeded mesa and cactus groups and dispose cleanly', () => {
  const scene = new THREE.Scene();
  const set = createAridLandforms(scene, { seed: 7, mesaCount: 3, cactusCount: 5 });
  assert.equal(set.mesas.length, 3);
  assert.equal(set.cacti.length, 5);
  assert.equal(scene.children.length, 8);
  assert.ok(set.mesas.every(m => m.mesh.geometry.attributes.position.count > 0));
  set.dispose();
  assert.equal(scene.children.length, 0);
  assert.throws(() => createMesa(scene, { width: 0 }));
  assert.throws(() => createSaguaro(scene, { height: -1 }));
  assert.throws(() => createAridLandforms(scene, { mesaCount: -1 }));
});

test('railway track has regular sleepers, paired rails and optional overhead wires', () => {
  const scene = new THREE.Scene();
  const track = createRailwayTrack(scene, { length: 24, sleeperSpacing: 0.6, overhead: true, poleSpacing: 8 });
  assert.equal(track.sleeperCount, 41);
  assert.equal(track.poles.length, 4);
  assert.equal(track.wires.length, 3);
  assert.ok(track.root.children.length > track.sleeperCount);
  track.dispose();
  assert.equal(scene.children.length, 0);
  assert.throws(() => createRailwayTrack(scene, { gauge: 0 }));
});
