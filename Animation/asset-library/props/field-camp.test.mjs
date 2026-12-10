import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createFieldCamp} from './field-camp.js';

test('field camp assembles configurable shelters and instruments',()=>{
 const scene=new THREE.Scene(),camp=createFieldCamp(scene,{tentCount:3,crates:4,seed:9});
 assert.equal(camp.tents.length,3);assert.equal(camp.supplies.length,4);
 assert.ok(camp.mast&&camp.tripod&&camp.anemometer);
 camp.update(2);assert.ok(Number.isFinite(camp.anemometer.rotation.y));
 camp.dispose();assert.equal(scene.children.length,0);
 assert.throws(()=>camp.update(3),/disposed/);
});
test('field camp allows a prop-free zero-tent setup and validates counts',()=>{
 const scene=new THREE.Scene();const camp=createFieldCamp(scene,{tentCount:0,crates:0,includeWeatherMast:false,includeTripod:false});
 assert.equal(camp.tents.length,0);assert.equal(camp.supplies.length,0);camp.dispose();
 assert.throws(()=>createFieldCamp(scene,{tentCount:-1}),/Invalid/);
});
