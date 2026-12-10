import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createGlacialCave} from './glacial-cave.js';
import {createIceSheetBarrier} from './ice-sheets.js';
import {createFootprintTrail} from '../nature/footprints.js';
test('glacial cave, ice sheet barrier and footprint trail construct and dispose',()=>{const scene=new THREE.Scene(),cave=createGlacialCave(scene,{icicles:8}),ice=createIceSheetBarrier(scene,{ridges:7}),prints=createFootprintTrail(scene,{count:12});cave.update(2);assert.equal(cave.hanging.length,8);assert.equal(prints.items.length,12);assert.ok(ice.root.children.length>0);for(const a of[cave,ice,prints])a.dispose();assert.equal(scene.children.length,0);});
