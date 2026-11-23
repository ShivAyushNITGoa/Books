// Test deterministic travel, planted-foot world positions and cue timing.
import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import {compileCoverage} from './cinematography.js';import {walkAt,walkSpec,walkLandings,STEP_LENGTH} from './walking3d.js';import {buildCues} from './effects.js';
const m=JSON.parse(await readFile(new URL('./audio-timing.json',import.meta.url),'utf8')),shots=compileCoverage(m),walks=shots.filter(s=>!s.angle&&walkSpec(s));
assert.equal(walks.length,2);
for(const shot of walks){
 const spec=walkSpec(shot),times=walkLandings(shot);assert.equal(times.length,Math.round(spec.distance/STEP_LENGTH));
 let previous=-1;for(const cue of times){assert(cue.progress>previous);previous=cue.progress;
  const g=walkAt(shot,cue.progress),target=Math.round(g.distance/STEP_LENGTH)*STEP_LENGTH;assert(Math.abs(g.distance-target)<1e-7);
  assert(buildCues(shots).some(c=>c.beat===shot.beatIndex&&c.type.startsWith('foot')&&Math.abs(c.time-(shot.beatStart+cue.progress*(shot.beatEnd-shot.beatStart)))<1e-8));
 }
 for(let k=0;k<times.length;k++){
  const p0=k?times[k-1].progress:spec.start,p1=times[k].progress;
  const a=walkAt(shot,p0+(p1-p0)*.25),b=walkAt(shot,p0+(p1-p0)*.75),leftSwing=k%2===0;
  const foot=leftSwing?'rightZ':'leftZ',lift=leftSwing?'rightLift':'leftLift';
  assert.equal(a[lift],0);assert.equal(b[lift],0);
  assert(Math.abs((a.distance+a[foot])-(b.distance+b[foot]))<1e-8,'supporting foot slides');
  assert(Math.abs(a.facing-Math.PI/2)<1e-9&&Math.abs(b.facing-Math.PI/2)<1e-9);
 }
}
console.log('Two corridor walks: deterministic planted feet, alternating landings and matched Foley verified.');
