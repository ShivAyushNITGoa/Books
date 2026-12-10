import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createCottonPlant,createCottonField} from './cotton.js';
test('cotton plant and field construct with deterministic population',()=>{const scene=new THREE.Scene(),plant=createCottonPlant(scene),field=createCottonField(scene,{rows:2,columns:3});assert.equal(field.plants.length,6);assert.ok(plant.root.children.length>0);plant.dispose();field.dispose();assert.equal(scene.children.length,0);});
