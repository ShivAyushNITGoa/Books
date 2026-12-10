import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createElectromagneticCatapult} from './electromagnetic-catapult.js';

test('electromagnetic catapult assembles modular track and animates shuttle',()=>{
 const scene=new THREE.Scene(),catapult=createElectromagneticCatapult(scene,{length:24,segments:16,energyUnits:3});
 assert.equal(catapult.dimensions.segments,16);
 assert.equal(catapult.motors.children.length>16,true);
 catapult.update(2,{progress:.75,powered:true,hold:false});
 assert.ok(catapult.shuttle.position.x>0);
 assert.equal(catapult.holdback.visible,false);
 catapult.update(3,{progress:1,departed:true,returning:true});
 assert.equal(catapult.brake.visible,true);
 catapult.dispose();assert.equal(scene.children.length,0);
 assert.throws(()=>catapult.update(4),/disposed/);
});
test('electromagnetic catapult rejects invalid dimensions',()=>{
 const scene=new THREE.Scene();
 assert.throws(()=>createElectromagneticCatapult(scene,{length:2}),/Invalid/);
 assert.throws(()=>createElectromagneticCatapult(scene,{segments:1}),/Invalid/);
});
