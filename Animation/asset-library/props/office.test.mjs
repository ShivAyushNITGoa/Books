import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createMug,createBookStack,createWallClock,createFramedArtwork,createPottedFlower,createRug} from './office.js';
test('office dressing props construct, update and dispose',()=>{const scene=new THREE.Scene(),assets=[createMug(scene),createBookStack(scene),createWallClock(scene),createFramedArtwork(scene),createPottedFlower(scene),createRug(scene)];assets[2].update(20);assert.ok(assets[3].root.children.length>0);for(const a of assets)a.dispose();assert.equal(scene.children.length,0);});
