import assert from 'node:assert/strict';
import { SHOTS, shotFor } from './direction.js';

// Lengths of the 24 original editorial scenes, before the 1.2× retime.
const durations={taken:8.1,message:8.5,absence:7.5,scarcity:3.9,constant:8,
 cafe:4,initiate:5,habit:4.4,busy:3.8,empty:1.9,difference:2.6,valuing:4.1,
 convenience:4,needs:7.3,behaviour:5.4,boundaries:3.2,pattern:7.6,nogames:6.7,
 time:6,life:4.5,mutual:5.3,worth:5.8,question:9.5,loop:6.9};
assert.deepEqual(Object.keys(SHOTS),Object.keys(durations));
let count=0;
for (const [scene,shots] of Object.entries(SHOTS)) {
 assert.equal(shots[0].start,0,`${scene} starts late`);
 for (let i=0;i<shots.length;i++) {
  const s=shots[i]; assert(s.end>s.start,`${scene}: invalid duration`);
  if(i) assert(Math.abs(s.start-shots[i-1].end)<1e-8,`${scene}: gap or overlap`);
  for(const t of [s.start,(s.start+s.end)/2,s.end-1e-6]) {
   const camera=shotFor(scene,t);
   assert(camera.z>=1 && Number.isFinite(camera.x) && Number.isFinite(camera.y));
   assert(Number.isFinite(camera.yaw) && Math.abs(camera.yaw)<=.15,`${scene}: unsafe yaw`);
   assert(camera.x*camera.z>=270-1e-6 && (540-camera.x)*camera.z>=270-1e-6);
   assert(camera.y*camera.z>=480-1e-6 && (960-camera.y)*camera.z>=480-1e-6);
  }
  count++;
 }
 assert(Math.abs(shots.at(-1).end-durations[scene])<1e-8,`${scene}: uncovered end`);
}
console.log(`${Object.keys(SHOTS).length} scenes, ${count} contiguous camera setups validated`);
