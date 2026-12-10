import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createWaterwheel} from './waterwheel.js';
test('waterwheel rotates around its axle and disposes',()=>{const scene=new THREE.Scene(),wheel=createWaterwheel(scene);wheel.update(2,.5);assert.equal(wheel.wheel.rotation.z,1);wheel.dispose();assert.equal(scene.children.length,0);});
