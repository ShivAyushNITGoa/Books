import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createRescueBoat} from './rescue-boat.js';
import {createTrafficCone} from '../props/traffic-cone.js';
test('rescue launch and traffic cone build and dispose',()=>{const scene=new THREE.Scene(),boat=createRescueBoat(scene,{position:[1,0,2],yaw:.4}),cone=createTrafficCone(scene,{position:[4,0,2]});assert.ok(boat.root.isGroup&&cone.root.isGroup);boat.dispose();cone.dispose();assert.equal(scene.children.length,0);});
