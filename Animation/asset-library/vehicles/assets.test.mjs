import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../engine/vendor/three.module.js';
import { createAirliner, createNavalFighter } from './vehicles/aircraft.js';
import { createCarrier } from './vehicles/carrier.js';
import { createWoodenBoat } from './vehicles/boat.js';
import { createGlacialSet } from './environment/ice.js';
import { createSpillwayDam } from './infrastructure/dam.js';
import { createRailwayPlatform } from './architecture/railroad-kit.js';

test('new asset builders create disposable Three.js groups',()=>{
 const scene=new THREE.Scene();
 const builders=[
  ()=>createAirliner(scene),
  ()=>createNavalFighter(scene),
  ()=>createCarrier(scene,{skiJump:true}),
  ()=>createWoodenBoat(scene),
  ()=>createGlacialSet(scene,{seed:42}),
  ()=>createSpillwayDam(scene,{bays:3}),
  ()=>createRailwayPlatform(scene)
 ];
 const assets=builders.map(build=>build());
 for(const asset of assets){
  assert.ok(asset.root?.isGroup);
  let meshes=0;asset.root.traverse(o=>{if(o.isMesh)meshes++;});
  assert.ok(meshes>0,'builder should create visible mesh geometry');
 }
 assets.forEach(asset=>asset.dispose());
 assert.equal(scene.children.length,0,'dispose removes the generated root');
});
