import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createMicroscope,createSampleJar,createTestTubeRack,createSampleTray} from './laboratory.js';
test('laboratory instruments and sampleware build and dispose',()=>{const scene=new THREE.Scene(),assets=[createMicroscope(scene),createSampleJar(scene),createTestTubeRack(scene,{count:5}),createSampleTray(scene,{rows:2,columns:4})];assert.equal(assets[2].root.children.length>0,true);assert.equal(assets[3].root.children.length,9);for(const a of assets)a.dispose();assert.equal(scene.children.length,0);});
