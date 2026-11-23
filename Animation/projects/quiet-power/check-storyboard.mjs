import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {compileShots,cameraAt} from './storyboard.js';
import {LOCATION_NAMES} from './sets.js';
const manifest=JSON.parse(await readFile(new URL('./audio-timing.json',import.meta.url),'utf8'));
const shots=compileShots(manifest);assert.equal(shots.length,26);assert.equal(shots[0].start,0);
assert(Math.abs(shots.at(-1).endTime-manifest.duration)<1e-8);
const actions=new Set(['hook','overExplain','listen','question','clarity','noise','think','clearAnswer','meeting','interrupt','meetingListen','solution','agree','homeTalk','reply','pause','balance','boundary','choice']);
for(let i=0;i<shots.length;i++){
 const s=shots[i];assert(LOCATION_NAMES.includes(s.place),s.place);assert(actions.has(s.action),s.action);
 assert(s.endTime>s.start);if(i)assert(Math.abs(s.start-shots[i-1].endTime)<1e-8,'gap or overlap');
 for(const t of [s.start,(s.start+s.endTime)/2,s.endTime-1e-7]){
  const camera=cameraAt(s,t);assert(Number.isFinite(camera.x)&&Number.isFinite(camera.y)&&camera.z>=1&&Math.abs(camera.yaw)<=.15);
 }
}
assert.equal(new Set(shots.map(s=>s.place)).size,7);
console.log(`${shots.length} contiguous shots, ${manifest.clips.length} narration sections, ${LOCATION_NAMES.length} connected/distinct locations`);
