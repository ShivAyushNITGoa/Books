import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createBird,createDolphin} from './wildlife.js';
import {chunkVegetation,visibleVegetationChunks} from '../vegetation/chunks.js';
test('wildlife prefabs build, update and dispose',()=>{const scene=new THREE.Scene(),bird=createBird(scene),dolphin=createDolphin(scene);bird.update(1,.2);dolphin.update(1,.2);assert.ok(bird.wings.length===2);bird.dispose();dolphin.dispose();assert.equal(scene.children.length,0);});
test('vegetation chunks are stable and visibility includes cell bounds',()=>{const cells=chunkVegetation([{x:1,z:1},{x:130,z:1},{x:-1,z:-1}],100);assert.equal(cells.length,3);assert.deepEqual(cells.map(c=>c.id),['-1:-1','0:0','1:0']);assert.ok(visibleVegetationChunks(cells,50,50,0).some(c=>c.id==='0:0'));});
