import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createSteamLocomotive,createPassengerCarriage} from './steam-train.js';
test('steam locomotive and passenger carriages assemble and animate',()=>{const scene=new THREE.Scene(),engine=createSteamLocomotive(scene),coach=createPassengerCarriage(scene,{position:[0,0,-15]}),luxury=createPassengerCarriage(scene,{position:[0,0,-25],luxury:true});engine.update(2);coach.update(2);luxury.update(2);assert.equal(engine.root.userData.train.wheelCount,8);assert.equal(coach.root.userData.carriage.luxury,false);assert.equal(luxury.root.userData.carriage.luxury,true);for(const x of[engine,coach,luxury])x.dispose();assert.equal(scene.children.length,0);});
