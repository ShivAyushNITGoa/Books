import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createEvaporationPan,createEvaporationPanField} from './evaporation-pans.js';
test('salt pan and repeated evaporation field build and dispose',()=>{const scene=new THREE.Scene(),one=createEvaporationPan(scene),field=createEvaporationPanField(scene,{rows:2,columns:3});assert.equal(field.pans.length,6);assert.ok(one.root.children.length>0);one.dispose();field.dispose();assert.equal(scene.children.length,0);});
