import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createCoastalHouse,createTimberPier,createLowPolyCar} from './coastal-kit.js';
test('coastal house, pier and utility car build and dispose',()=>{
 const scene=new THREE.Scene();
 const assets=[createCoastalHouse(scene),createTimberPier(scene),createLowPolyCar(scene)];
 for(const a of assets){assert.ok(a.root.isGroup);let meshes=0;a.root.traverse(o=>{if(o.isMesh)meshes++;});assert.ok(meshes>0);}
 assets.forEach(a=>a.dispose());assert.equal(scene.children.length,0);
});
