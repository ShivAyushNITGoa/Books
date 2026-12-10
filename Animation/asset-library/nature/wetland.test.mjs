import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createReedCluster,createFish} from './wetland.js';
test('reed cluster and fish prefab build, animate and dispose',()=>{const scene=new THREE.Scene(),reeds=createReedCluster(scene,{count:12,seed:5}),fish=createFish(scene);reeds.update(1,.7);fish.update(1,.2);assert.equal(reeds.pivots.length,12);assert.ok(fish.tailPivot.isGroup);reeds.dispose();fish.dispose();assert.equal(scene.children.length,0);});
