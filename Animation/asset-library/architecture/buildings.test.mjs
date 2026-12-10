import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createBuilding,BUILDING_DESIGNS} from './buildings.js';
import {createUtilityVehicle} from '../vehicles/utility.js';
test('building presets and utility vehicles construct and dispose',()=>{const scene=new THREE.Scene();const assets=[createBuilding(scene),createBuilding(scene,{design:'stone-tower'}),createBuilding(scene,{style:'industrial'}),createBuilding(scene,{style:'warehouse',interior:true,porch:true}),createUtilityVehicle(scene),createUtilityVehicle(scene,{type:'buggy'})];assert.equal(BUILDING_DESIGNS.length,10);for(const a of assets){assert.ok(a.root.children.length>0);a.dispose();}assert.equal(scene.children.length,0);});
