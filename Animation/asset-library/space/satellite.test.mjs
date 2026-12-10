import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createSatellite} from './satellite.js';
test('satellite prefab exposes articulated dish and deterministic update',()=>{const scene=new THREE.Scene(),sat=createSatellite(scene,{position:[2,4,6]});sat.update(2);assert.ok(sat.root.isGroup);assert.ok(sat.dishPivot.isGroup);assert.equal(sat.root.position.x,2);sat.dispose();assert.equal(scene.children.length,0);});
