import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {room,table,shelf,framedMap} from './interiors.js';
test('interior room shell and furniture helpers construct',()=>{const scene=new THREE.Scene();assert.ok(room(scene,{width:12,depth:10}).isGroup);assert.ok(table(scene,0,0).isGroup);assert.ok(shelf(scene,4,2).isGroup);const tex=new THREE.Texture();assert.ok(framedMap(scene,tex,[0,2,0]).isGroup);assert.equal(scene.children.length,4);});
