import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createLandmark} from './landmarks.js';
test('all landmark families construct and dispose',()=>{const scene=new THREE.Scene();for(const type of['windmill','water-tower','watchtower','solar-array','shipping-container','supply-shelter']){const a=createLandmark(scene,{type});a.update(2);assert.ok(a.root.children.length);a.dispose();}assert.equal(scene.children.length,0);});
