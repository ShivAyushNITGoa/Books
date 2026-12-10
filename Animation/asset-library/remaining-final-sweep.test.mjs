import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createWaterPhaseDisplay} from './effects/phase-change.js';
import {createAnalogThermometer,createAnalogHygrometer} from './props/scientific-instruments.js';
test('water phase display validates configuration and interpolates reusable phases',()=>{const scene=new THREE.Scene(),a=createWaterPhaseDisplay(scene,{moleculeCount:16,crystalCount:32,seed:4});assert.equal(a.update('freezing',.5,2).solidFraction,.5);assert.equal(a.update('vapor',1,3).vaporFraction,1);assert.equal(a.update('solid',1,4).crystalCount,32);assert.throws(()=>a.update('unknown',0,0));a.dispose();assert.equal(scene.children.length,0);assert.throws(()=>createWaterPhaseDisplay(scene,{moleculeCount:0}));});
test('scientific instruments expose bounded readings and dispose cleanly',()=>{const scene=new THREE.Scene(),thermo=createAnalogThermometer(scene,{height:2,min:-10,max:40,value:15}),hygro=createAnalogHygrometer(scene,{value:65});assert.equal(thermo.setValue(80),80);assert.ok(thermo.column.scale.y>0);assert.throws(()=>thermo.setValue(Number.NaN));assert.equal(hygro.setValue(120),120);assert.ok(Number.isFinite(hygro.pivot.rotation.z));thermo.dispose();hygro.dispose();assert.equal(scene.children.length,0);});
