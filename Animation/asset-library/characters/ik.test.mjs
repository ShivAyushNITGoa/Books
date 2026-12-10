import test from 'node:test';
import assert from 'node:assert/strict';
import {solveTwoBone} from './ik.js';
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
test('two-bone IK reaches a target within the chain length',()=>{
 const r=solveTwoBone([0,0,0],[.2,-.5,.1],.4,.4,[0,0,1]);
 assert.ok(Math.abs(distance([0,0,0],r.joint)-.4)<1e-8);
 assert.ok(Math.abs(distance(r.joint,r.end)-.4)<1e-8);
});
test('two-bone IK clamps unreachable targets and reports reach error',()=>{
 const r=solveTwoBone([0,0,0],[4,0,0],.4,.4,[0,0,1]);
 assert.ok(r.reachError>3);
 assert.ok(distance([0,0,0],r.end)<.801);
});
test('two-bone IK remains finite when target equals root',()=>{
 const r=solveTwoBone([1,2,3],[1,2,3],.4,.4,[0,0,1]);
 assert.ok([...r.joint,...r.end].every(Number.isFinite));
});
