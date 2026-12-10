import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {merchantShip,hullGeometry} from './merchant-sailboat.js';
import {makeHeavyHaul,HAUL} from './heavy-haul.js';
test('merchant sailboat hull and rigging build with configurable mast count',()=>{const scene=new THREE.Scene(),one=merchantShip(scene,{masts:1}),two=merchantShip(scene,{position:[20,0,0],masts:2,length:14,beam:3.8});assert.ok(one.isGroup&&two.isGroup);assert.ok(hullGeometry(12,3.2).isBufferGeometry);assert.equal(two.userData.ship.masts,2);assert.equal(scene.children.length,2);});
test('heavy-haul tractor and low-loader remain coupled while wheels animate',()=>{const scene=new THREE.Scene(),haul=makeHeavyHaul(scene);assert.equal(haul.root.userData.haul.coupled,true);assert.equal(haul.wheels.length,18);const result=haul.update(.8);assert.equal(result.connected,true);assert.ok(result.traveled>0);assert.equal(haul.root.userData.haul.trailerAxles,4);});
