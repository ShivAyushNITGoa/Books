import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {solveTwoBone,distance} from '../engine/dimensional/math.js';
import {gaitAt,routeSample,actorState} from '../engine/dimensional/motion.js';
import {roundedRoute} from '../engine/rounded-route.js';
import {originalsFirstTiming,retimeCuesFromOriginal,chapterRelativeCues} from '../engine/timing.js';
test('IK is finite at zero distance, aligned pole and normal target',()=>{
 for(const target of [[0,0,0],[0,0,1],[.2,-.6,.1],[0,0,10]]){
  const r=solveTwoBone([0,0,0],target,.4,.45,[0,0,1]);
  assert([...r.joint,...r.end,r.reachError].every(Number.isFinite));
  assert(Math.abs(distance([0,0,0],r.joint)-.4)<1e-8);assert(Math.abs(distance(r.joint,r.end)-.45)<1e-8);
 }
});
test('distance-driven stance preserves straight-line foot contact',()=>{
 const a=.03,b=.08;for(const side of [-1,1]){
  const x=gaitAt(a,1,side),y=gaitAt(b,1,side);assert.equal(x.swing,false);assert.equal(y.swing,false);assert(Math.abs(a+x.z-b-y.z)<1e-10);
 }
});
test('route distance and action state seek independently of previous call',()=>{
 const def={route:[[0,0,0],[2,2,0],[4,2,0]],actions:[{start:2,end:4,kind:'work'}]};
 assert.equal(routeSample(def.route,4).distance,2);assert.equal(actorState(def,3).action,'work');assert.equal(actorState(def,1).walking,true);
 const r=actorState(def,1);actorState(def,3);assert.deepEqual(actorState(def,1),r);
});
test('rounded routes retain exact endpoints and reject degenerate input',()=>{
 const route=roundedRoute(THREE,[[0,0,0],[1,0,0],[1,1,0]]);assert(route.getPoint(0).distanceTo(new THREE.Vector3())<1e-10);assert(route.getPoint(1).distanceTo(new THREE.Vector3(1,1,0))<1e-10);
 assert.throws(()=>roundedRoute(THREE,[[0,0,0],[0,0,0]]));
});
test('originals-first timing and chapter events preserve provenance of time',()=>{
 assert.equal(originalsFirstTiming(10,1.25,30).frames,240);assert.equal(retimeCuesFromOriginal([{start:1,end:2}],2)[0].end,1);
 assert.equal(chapterRelativeCues([{id:'a',start:2,end:4}],[{chapter:'a',fraction:.5,duration:.2,gain:.5}])[0].start,3);
 assert.throws(()=>chapterRelativeCues([{id:'a',start:2,end:4}],[{chapter:'a',fraction:.9,duration:1,gain:.5}]));
});
