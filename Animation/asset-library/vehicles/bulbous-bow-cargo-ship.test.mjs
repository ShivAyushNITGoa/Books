import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createBulbousBowCargoShip} from './bulbous-bow-cargo-ship.js';
test('full bulbous-bow cargo ship assembles hull, deck, containers and propeller',()=>{const scene=new THREE.Scene(),vessel=createBulbousBowCargoShip(scene,{scale:.1,containerRows:3,containerColumns:2});assert.equal(vessel.root.userData.vessel.integratedBulb,true);assert.equal(vessel.containers.length,18);vessel.update(2,.5);assert.ok(vessel.hull.isMesh);vessel.dispose();assert.equal(scene.children.length,0);});
