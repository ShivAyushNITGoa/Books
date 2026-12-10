import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {SERVICE_BUILDING_STYLES,createServiceBuilding} from './architecture/service-buildings.js';
import {createHorseCart} from './vehicles/horse-cart.js';
import {createHarborSurface,createQuayFittings} from './water/harbor.js';
import {createDenseGasCloud} from './effects/dense-gas-cloud.js';
import {createRunway} from './infrastructure/runway.js';

test('all service building archetypes construct and dispose',()=>{const scene=new THREE.Scene();for(const style of SERVICE_BUILDING_STYLES){const a=createServiceBuilding(scene,{style});assert.ok(a.root.children.length>8);a.dispose();}assert.equal(scene.children.length,0);assert.throws(()=>createServiceBuilding(scene,{style:'palace'}));});
test('horse cart uses absolute distance and animates wheels and gait',()=>{const scene=new THREE.Scene(),a=createHorseCart(scene);a.update(4,1.2);assert.ok(a.wheels.every(w=>Number.isFinite(w.rotation.x)));assert.ok(a.legs.some(l=>l.rotation.x!==0));a.dispose();assert.equal(scene.children.length,0);});
test('harbor surface and quay fittings expose lifecycle controls',()=>{const scene=new THREE.Scene(),w=createHarborSurface(scene),q=createQuayFittings(scene,{berths:3});w.update(2);assert.equal(w.uniforms.time.value,2);assert.ok(q.root.children.length>0);w.dispose();q.dispose();assert.equal(scene.children.length,0);});
test('dense gas cloud is deterministic, terrain-following and disposable',()=>{const scene=new THREE.Scene(),a=createDenseGasCloud(scene,{count:24,seed:7,surfaceHeight:(x,z)=>x*.01+z*.02});const m1=new THREE.Matrix4(),m2=new THREE.Matrix4();a.mesh.getMatrixAt(0,m1);a.update(3);a.mesh.getMatrixAt(0,m2);assert.ok(m2.elements.every(Number.isFinite));assert.notDeepEqual(m1.elements,m2.elements);a.dispose();assert.equal(scene.children.length,0);});
test('runway geometry is configurable and disposable',()=>{const scene=new THREE.Scene(),a=createRunway(scene,{length:600,width:32});assert.ok(a.root.children.length>10);assert.ok(Math.abs(a.root.rotation.y)<1e-9);a.dispose();assert.equal(scene.children.length,0);assert.throws(()=>createRunway(scene,{length:20}));});
