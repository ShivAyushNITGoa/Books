import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {insulator,switchBay,yardDetail,transmissionDetail} from './substation.js';
test('electrical insulator, switch bay, yard and bundled conductors build',()=>{const scene=new THREE.Scene();const terminal=insulator(scene,[0,0,0],{height:2,radius:.2});assert.equal(terminal[1],2.04);const bay=switchBay(scene,4,4);assert.equal(bay.userData.terminals.length,3);const yard=yardDetail(scene,{compact:true});assert.equal(yard.bays.length,2);const conductors=transmissionDetail(scene);assert.ok(conductors.children.length>0);assert.equal(scene.children.length,4);});
