import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createTradeLedger,createTradeCoin,createCargoCrate,createCargoBarrel} from './props/trade-goods.js';
import {createSmartphone} from './props/smartphone.js';
import {createEffervescentVessel} from './props/effervescent-vessel.js';
import {createStormInteraction} from './space/storm-interaction.js';

test('trade goods build and dispose independently',()=>{const scene=new THREE.Scene();const assets=[createTradeLedger(scene),createTradeCoin(scene),createCargoCrate(scene),createCargoBarrel(scene)];for(const a of assets){assert.ok(a.root.children.length>0);a.dispose();}assert.equal(scene.children.length,0);});
test('smartphone status indicators update and dispose',()=>{const scene=new THREE.Scene(),a=createSmartphone(scene);a.setStatus({signal:2,gpsEnabled:false,dataEnabled:true});assert.equal(a.root.parent,scene);assert.throws(()=>a.setStatus({signal:8}));a.dispose();assert.equal(scene.children.length,0);});
test('effervescent vessel animates bubbles and cap with absolute time',()=>{const scene=new THREE.Scene(),a=createEffervescentVessel(scene,{release:true,bubbleCount:16,releaseTime:2});a.update(3);assert.ok(a.cap.position.x>0);assert.equal(a.bubbles.count,16);a.dispose();assert.equal(scene.children.length,0);});
test('storm interaction produces deterministic schematic streams',()=>{const scene=new THREE.Scene(),a=createStormInteraction(scene,{flowCount:12});const result=a.update(4,.8);assert.equal(result.schematicNotMHD,true);assert.equal(a.markers.length,12);a.dispose();assert.equal(scene.children.length,0);});
