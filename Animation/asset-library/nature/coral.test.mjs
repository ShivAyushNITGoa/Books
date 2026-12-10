import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createCoralColony,createSeagrass} from './coral.js';
test('coral and seagrass clusters build and dispose',()=>{const scene=new THREE.Scene(),coral=createCoralColony(scene,{branches:9,seed:17}),grass=createSeagrass(scene,{blades:24,seed:17});grass.update(2,.8);assert.ok(coral.root.children.length>0);assert.equal(grass.items.length,24);coral.dispose();grass.dispose();assert.equal(scene.children.length,0);});
