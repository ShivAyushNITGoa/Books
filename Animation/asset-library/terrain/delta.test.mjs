import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createDryDelta} from './delta.js';
test('dry delta builds a caller-defined branching channel network',()=>{const scene=new THREE.Scene(),delta=createDryDelta(scene,{branches:4,pointsPerBranch:8,crystals:12});assert.equal(delta.channels.length,4);assert.ok(delta.root.children.length>0);delta.dispose();assert.equal(scene.children.length,0);});
