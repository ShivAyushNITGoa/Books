import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createPowerPylon,createTransformer} from './electrical-grid.js';
test('power pylon exposes three phase terminals and transformer HV/LV bushings',()=>{const scene=new THREE.Scene(),pylon=createPowerPylon(scene,{position:[10,0,20],height:16}),transformer=createTransformer(scene,{position:[4,0,8],cutaway:true});assert.equal(pylon.userData.terminals.length,3);assert.equal(pylon.userData.terminals[0][0],10);assert.equal(transformer.userData.terminals.hv.length,3);assert.equal(transformer.userData.terminals.lv.length,3);assert.ok(transformer.children.length>0);assert.equal(scene.children.length,2);});
