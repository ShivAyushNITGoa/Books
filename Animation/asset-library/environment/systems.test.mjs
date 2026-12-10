import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import { createAtmosphere } from './atmosphere.js';
import { createTreeSpecies, TREE_SPECIES } from '../vegetation/species.js';
import { createCanalNetwork, createGateHandwheel } from '../infrastructure/canal.js';

test('vegetation presets cover all audited tree types',()=>{
 assert.equal(TREE_SPECIES.length,7);
 const scene=new THREE.Scene();
 for(const type of TREE_SPECIES){const asset=createTreeSpecies(type);assert.ok(asset.root.children.length>0);scene.add(asset.root);asset.dispose();}
 assert.equal(scene.children.length,0);
});
test('canal network and handwheel build and dispose cleanly',()=>{
 const scene=new THREE.Scene();
 const canal=createCanalNetwork(scene,{paths:[[[0,0],[4,0],[4,5]],[[4,0],[8,0]]]});
 assert.equal(canal.channels.length,2);canal.setWaterLevel(.3);
 const wheel=createGateHandwheel(scene);assert.ok(wheel.root.children.length>0);
 canal.dispose();wheel.dispose();assert.equal(scene.children.length,0);
});
test('atmosphere creates sky and updates from camera state',()=>{
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera();camera.position.y=10;
 const sky=createAtmosphere(scene,{radius:100});assert.ok(sky.sky.isMesh);
 assert.equal(sky.update(camera,2),0);sky.dispose();assert.equal(scene.children.length,0);
});
