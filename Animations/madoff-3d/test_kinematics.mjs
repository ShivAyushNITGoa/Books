import test from 'node:test';
import assert from 'node:assert/strict';
import {solveTwoBone,gaitAt} from './kinematics.mjs';
const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
test('reachable task grip keeps both rigid arm links connected',()=>{
 for(const target of [[.1,1.75,.9],[.25,1.8,.85],[.2,1.9,1.0]]){
  const root=[.42,1.48,0],ik=solveTwoBone(root,target,.59,.59,[.5,-1,0]);
  assert.ok(ik.reachError<1e-9);assert.ok(distance(ik.end,target)<1e-5);
  assert.ok(Math.abs(distance(root,ik.joint)-.59)<1e-5);assert.ok(Math.abs(distance(ik.joint,ik.end)-.59)<1e-5);
 }
});
test('unreachable and degenerate targets are finite and do not stretch',()=>{
 for(const target of [[10,2,0],[0,0,0]]){
  const ik=solveTwoBone([0,0,0],target,.59,.59,[0,0,1]);
  assert.ok([...ik.joint,...ik.end,ik.reachError].every(Number.isFinite));
  assert.ok(distance([0,0,0],ik.end)<=1.18);assert.ok(Math.abs(distance(ik.joint,ik.end)-.59)<1e-5);
 }
});
test('stance feet compensate root travel and never pass below the floor',()=>{
 for(const side of [-1,1])for(let d=0;d<8;d+=.003){
  const a=gaitAt(d,true,side),b=gaitAt(d+.0001,true,side);
  assert.ok(a.y>=.08-1e-9);
  if(a.stance&&b.stance)assert.ok(Math.abs((d+a.z)-(d+.0001+b.z))<1e-8);
 }
 for(const side of [-1,1])assert.deepEqual(gaitAt(9,false,side),{z:0,y:.08,stance:true});
});
