import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createSkua} from './skua.js';

test('skua prefab builds articulated wings and updates without drift',()=>{
 const scene=new THREE.Scene(),bird=createSkua(scene,{position:[2,3,-1],scale:1.4});
 assert.equal(scene.children.length,1);
 assert.equal(bird.wings.length,2);
 bird.update(2,.4);
 assert.ok(Number.isFinite(bird.root.position.y));
 const y=bird.root.position.y;bird.update(2,.4);assert.equal(bird.root.position.y,y);
 bird.dispose();assert.equal(scene.children.length,0);
 assert.throws(()=>bird.update(3),/disposed/);
});
test('skua validates parent and scale',()=>{
 assert.throws(()=>createSkua(null),/parent/);
 assert.throws(()=>createSkua(new THREE.Scene(),{scale:0}),/positive/);
});
