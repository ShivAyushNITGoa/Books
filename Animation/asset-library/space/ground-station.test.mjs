import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createGroundStation} from './ground-station.js';
test('ground station builds two steerable dishes and solar array',()=>{const scene=new THREE.Scene(),station=createGroundStation(scene,{panelRows:2,panelColumns:3});station.update(4,{azimuth:.5,elevation:.3});assert.equal(station.dishes.length,2);assert.equal(station.dishes[0].rotation.y,.5+Math.sin(.6)*.025);assert.ok(station.solar.children.length>0);station.dispose();assert.equal(scene.children.length,0);});
