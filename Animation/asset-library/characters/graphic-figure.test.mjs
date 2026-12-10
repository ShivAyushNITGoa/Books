import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createGraphicFigure,createPhone,poseGraphicFigure,disposeGraphicFigure} from './graphic-figure.js';
test('outlined graphic character styles build and accept neutral poses',()=>{const scene=new THREE.Scene(),figures=['A','B','C'].map(who=>createGraphicFigure(scene,who));figures.forEach((f,i)=>{poseGraphicFigure(f,{time:i*.5,sit:i===1,viewAngle:.2});assert.ok(f.userData.nodes.head.isGroup);assert.equal(f.userData.pose.sit,i===1);disposeGraphicFigure(f);});assert.equal(scene.children.length,0);assert.ok(createPhone().isGroup);});
