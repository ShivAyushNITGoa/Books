import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createTrussRailBridge,createRailwayCrane} from './railway-structures.js';
test('truss bridge and gantry crane construct and animate',()=>{const scene=new THREE.Scene(),bridge=createTrussRailBridge(scene,{length:60,panels:12}),crane=createRailwayCrane(scene);crane.update(.75);assert.ok(bridge.root.children.length>0);assert.ok(crane.trolley.position.x>0);bridge.dispose();crane.dispose();assert.equal(scene.children.length,0);});
