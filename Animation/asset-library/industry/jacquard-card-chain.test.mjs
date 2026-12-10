import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createJacquardCardChain} from './jacquard-card-chain.js';

test('Jacquard card chain builds a continuous loop and advances cards',()=>{
  const scene=new THREE.Scene();
  const materials=Array.from({length:5},(_,i)=>new THREE.MeshStandardMaterial({color:0x665544+i*0x111111}));
  const chain=createJacquardCardChain(scene,{count:17,cardLength:.2,width:.56,materialFor:i=>materials[((i%materials.length)+materials.length)%materials.length]});
  assert.equal(chain.cards.length,17);
  assert.ok(chain.dimensions.straight>0);
  assert.equal(chain.cards[0].userData.absoluteCardIndex,0);
  chain.update(3.5);
  assert.equal(chain.cards.length,17);
  assert.ok(chain.cards.some(c=>c.userData.absoluteCardIndex>=3));
  chain.update(-2.25);
  assert.ok(chain.cards.every(c=>Number.isFinite(c.position.x)&&Number.isFinite(c.position.y)));
  chain.dispose();
  assert.equal(scene.children.length,0);
  assert.throws(()=>chain.update(1),/disposed/);
  materials.forEach(m=>m.dispose());
});

test('Jacquard card chain validates its dimensions and parent',()=>{
  const scene=new THREE.Scene();
  assert.throws(()=>createJacquardCardChain(scene,{count:2}),/count/);
  assert.throws(()=>createJacquardCardChain(scene,{cardLength:0}),/positive/);
  assert.throws(()=>createJacquardCardChain(null),/parent/);
});
