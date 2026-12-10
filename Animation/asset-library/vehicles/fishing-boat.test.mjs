import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {boat} from './fishing-boat.js';
test('fishing boat prefab supports rusted and working variants',()=>{const scene=new THREE.Scene(),old=boat(scene),working=boat(scene,{rust:false,scale:.8});assert.ok(old.isGroup&&working.isGroup);assert.equal(old.name,'stranded-fishing-boat');assert.equal(working.name,'working-fishing-boat');assert.equal(scene.children.length,2);});
