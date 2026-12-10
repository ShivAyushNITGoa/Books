import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createSun,createMagnetosphere,createAuroraCurtains} from './solar-effects.js';
test('sun, dipole field and aurora shader assets update and dispose',()=>{const scene=new THREE.Scene(),sun=createSun(scene,{radius:5}),field=createMagnetosphere(scene,{radius:5,levels:[2,3],linesPerLevel:4}),aurora=createAuroraCurtains(scene,{layers:2});sun.update(2,.7);field.update(.8);aurora.update(2);assert.equal(field.lines.length,8);assert.equal(aurora.materials.length,2);for(const a of[sun,field,aurora])a.dispose();assert.equal(scene.children.length,0);});
