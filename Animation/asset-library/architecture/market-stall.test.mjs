import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createMarketStall} from './market-stall.js';
test('market stall assembles canopy, counter, net and fish catch',()=>{const scene=new THREE.Scene(),stall=createMarketStall(scene,{fishCount:7});stall.update(2);assert.equal(stall.fish.length,7);assert.ok(stall.root.children.length>0);stall.dispose();assert.equal(scene.children.length,0);});
