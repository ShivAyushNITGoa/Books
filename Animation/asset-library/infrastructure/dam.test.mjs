import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createSpillwayDam} from './dam.js';
import {createCanalNetwork,createGateHandwheel} from './canal.js';
test('spillway dam updates water level and disposes',()=>{const scene=new THREE.Scene(),dam=createSpillwayDam(scene,{width:48,bays:4});assert.equal(dam.flowMeshes.length,4);dam.setWaterLevel(2.5);assert.ok(dam.flowMeshes.every(x=>x.position.y===2.5));dam.dispose();assert.equal(scene.children.length,0);});
test('canal network and gate handwheel build from caller paths',()=>{const scene=new THREE.Scene(),canal=createCanalNetwork(scene,{paths:[[[0,0],[10,0],[10,8]],[[10,0],[18,-4]]],width:1.8});assert.equal(canal.channels.length,2);canal.setWaterLevel(.4);const wheel=createGateHandwheel(scene);canal.dispose();wheel.dispose();assert.equal(scene.children.length,0);});
