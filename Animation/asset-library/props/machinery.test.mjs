import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {handwheel,pump,gear,basket} from './machinery.js';
test('mechanical workshop props build as independent groups',()=>{const scene=new THREE.Scene();for(const asset of[handwheel(scene,[0,0,0]),pump(scene,3,0),gear(scene,[6,0,0]),basket(scene,[9,0,0])])assert.ok(asset.isGroup);assert.equal(scene.children.length,4);});
