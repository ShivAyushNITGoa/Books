import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createParticleField,createPathParticles,createCampfire} from './particles.js';
test('seeded particle effects and campfire update/dispose',()=>{const scene=new THREE.Scene();const a=createParticleField(scene,{count:20,seed:17}),b=createParticleField(scene,{count:20,seed:17});a.update(2);b.update(2);assert.deepEqual(Array.from(a.points.geometry.attributes.position.array),Array.from(b.points.geometry.attributes.position.array));const path=createPathParticles(scene,{paths:[[[0,0,0],[5,0,0]]]});path.update(2);const fire=createCampfire(scene);fire.update(2);for(const x of[a,b,path,fire])x.dispose();assert.equal(scene.children.length,0);});
