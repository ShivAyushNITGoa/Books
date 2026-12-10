import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createShipwreck} from './shipwreck.js';
test('shipwreck skeleton supports configurable damage and anchor detail',()=>{const scene=new THREE.Scene(),wreck=createShipwreck(scene,{damage:.9,scale:.8});assert.ok(wreck.anchor.isGroup);assert.ok(wreck.root.children.length>20);wreck.dispose();assert.equal(scene.children.length,0);});
