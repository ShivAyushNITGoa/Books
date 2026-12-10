import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createClassicalColumn,createPediment,createAncientTemple,createPharaonicBust,createAmphora,createDatePalm,createAncientSailboat,createClothBanner} from './ancient.js';
test('ancient architecture and harbor props build, animate and dispose',()=>{const scene=new THREE.Scene();const assets=[createClassicalColumn(scene),createPediment(scene),createAncientTemple(scene),createPharaonicBust(scene),createAmphora(scene),createDatePalm(scene),createAncientSailboat(scene),createClothBanner(scene)];assets[6].update(1,.8);assets[7].update(1,.8);assert.equal(assets[2].columns.length,6);assert.ok(assets[3].root.children.length>0);for(const a of assets)a.dispose();assert.equal(scene.children.length,0);});
