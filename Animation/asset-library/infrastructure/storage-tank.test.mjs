import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createSegmentedStorageTank} from './storage-tank.js';
test('segmented storage tank exposes hinged shell panels and roof collapse',()=>{const scene=new THREE.Scene(),tank=createSegmentedStorageTank(scene,{segments:12,radius:8,height:10});assert.equal(tank.panels.length,12);const before=tank.roof.position.y;const result=tank.setCollapse(.8);assert.equal(result.panels,12);assert.ok(tank.roof.position.y<before);assert.ok(tank.panels.some(p=>Math.abs(p.pivot.quaternion.w)<.999));tank.dispose();assert.equal(scene.children.length,0);});
