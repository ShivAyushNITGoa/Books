import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createMotorboat} from './motorboat.js';
import {createFieldWaystation,FIELD_WAYSTATION_TYPES} from '../architecture/waystation.js';

test('motorboat builds a configurable low-poly launch and updates its propeller',()=>{
 const scene=new THREE.Scene(),boat=createMotorboat(scene,{length:8,beam:3});
 assert.equal(scene.children[0],boat.root);assert.ok(boat.hull.isMesh);assert.ok(boat.root.children.length>12);
 boat.update(1.25);assert.ok(Number.isFinite(boat.propeller.rotation.z));boat.dispose();assert.equal(scene.children.length,0);
});
test('motorboat rejects invalid dimensions and non-finite update times',()=>{
 const scene=new THREE.Scene();assert.throws(()=>createMotorboat(scene,{length:1}),/dimensions/);
 const boat=createMotorboat(scene);assert.throws(()=>boat.update(NaN),/finite/);boat.dispose();
});
test('field waystation builds all four standalone landmark families',()=>{
 const scene=new THREE.Scene();for(const type of FIELD_WAYSTATION_TYPES){const item=createFieldWaystation(scene,{type});assert.equal(item.type,type);assert.ok(item.root.children.length>=10);item.dispose();}
 assert.equal(scene.children.length,0);
});
test('field waystation validates type and scale',()=>{
 const scene=new THREE.Scene();assert.throws(()=>createFieldWaystation(scene,{type:'airport'}),/Unknown/);assert.throws(()=>createFieldWaystation(scene,{scale:0}),/scale/);
});
