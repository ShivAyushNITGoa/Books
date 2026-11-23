import assert from 'node:assert/strict';
import {openingA,openingB,noticingB,texting,handoff,boundaryA,listeningB} from './acting.js';

// Sample deterministic acting cues at video-frame intervals. Hand coordinates
// must remain finite and bounded, including at transitions and scene ends.
function inspect(value,label) {
  if(typeof value==='number') assert(Number.isFinite(value),label);
  if(Array.isArray(value)) {
    assert.equal(value.length,2,label);
    for(const n of value) assert(Number.isFinite(n)&&Math.abs(n)<1000,label);
  } else if(value && typeof value==='object') {
    for(const [k,v] of Object.entries(value)) inspect(v,`${label}.${k}`);
  }
}
for(const [name,fn,end] of [
 ['openingA',openingA,8.1],['openingB',openingB,8.1],
 ['noticingB',noticingB,7.5],['texting',texting,2.5],
 ['handoff',handoff,4.4],['boundaryA',boundaryA,3.2],['listeningB',listeningB,3.2]
]) {
  for(let frame=0;frame<=Math.ceil(end*30);frame++) {
    const t=Math.min(end,frame/30), pose=fn(t);
    assert.deepEqual(pose,fn(t),`${name} must be deterministic`);
    inspect(pose,`${name}@${t}`);
  }
}
assert(openingA(1.5).R[0]>openingA(0).R[0],'A should reach out');
assert(openingA(5).R[0]<openingA(1.5).R[0],'A should withdraw');
assert(noticingB(7).R[1]>noticingB(4).R[1],'B should lower the phone');
assert(noticingB(7).look<noticingB(4).look,'B should look toward the empty place');
assert(handoff(4).bx>handoff(0).bx,'B should leave the handoff');
assert(!handoff(3.5).showFile,'handed-over file should not follow B out');
assert(boundaryA(1).R[1]<boundaryA(0).R[1],'boundary gesture should rise');
console.log('Seven acting cues passed deterministic and pose-transition checks');
