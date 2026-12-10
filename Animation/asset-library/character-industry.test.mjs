import test from 'node:test';import assert from 'node:assert/strict';
import {sampleActorRoute,sampleGait,samplePoseKeys,blinkEnvelope} from './characters/motion.js';
import {gearAngle,crankSlider,fourBarPoint,conveyorState} from './industry/linkage-controllers.js';
test('actor route sampling validates and interpolates',()=>{const r=[[0,0,0],[2,2,0]];assert.equal(sampleActorRoute(r,0).speed,0);assert.ok(sampleActorRoute(r,1).x>0);assert.throws(()=>sampleActorRoute([[1,0,0],[0,1,0]],.5));});
test('gait stance and swing',()=>{assert.equal(sampleGait(0,0,1).swing,false);assert.ok(sampleGait(.6,1,1).y>=.095);});
test('pose keys and blink are deterministic',()=>{assert.equal(samplePoseKeys([{time:0,pose:{arm:0}},{time:1,pose:{arm:1}}],.5).arm,.5);assert.ok(blinkEnvelope(.05)<1);});
test('mechanism helpers',()=>{assert.equal(gearAngle(2,3),-6);assert.ok(Number.isFinite(crankSlider(1,.5,2).position));assert.ok(Number.isFinite(fourBarPoint(Math.PI/2).x));assert.throws(()=>fourBarPoint(0));assert.equal(conveyorState(4,{speed:1,length:4}).phase,0);});
