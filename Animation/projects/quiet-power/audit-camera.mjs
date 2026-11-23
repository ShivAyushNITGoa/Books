import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {compileCoverage,cameraPose} from './cinematography.js';
const manifest=JSON.parse(await readFile(new URL('./audio-timing.json',import.meta.url),'utf8'));
const shots=compileCoverage(manifest),finite=p=>[...p.position,...p.target,p.angle,p.distance].every(Number.isFinite);
for(const shot of shots){
 const start=cameraPose(shot,shot.start),middle=cameraPose(shot,(shot.start+shot.endTime)/2),end=cameraPose(shot,shot.endTime);
 assert(finite(start)&&finite(middle)&&finite(end));assert(start.distance>2&&end.distance>2);
 const same=cameraPose(shot,shot.start,{yaw:0,distance:1,height:0});assert.deepEqual(start,same);
 const override=cameraPose(shot,shot.start,{yaw:15,distance:.85,height:.5});
 assert(Math.abs(override.angle-start.angle-Math.PI/12)<1e-9);assert(Math.abs(override.distance-start.distance*.85)<1e-9);assert(Math.abs(override.position[1]-start.position[1]-.5)<1e-9);
 const eps=.001*(shot.endTime-shot.start),near=cameraPose(shot,shot.start+eps);
 // Static targets for non-travel shots; travel tracking legitimately moves target.
 if(!['think','boundary'].includes(shot.action))assert(Math.abs(near.angle-start.angle)<.00001);
}
console.log(`${shots.length} camera paths: finite poses, eased opening, default identity and bounded review offsets verified.`);
