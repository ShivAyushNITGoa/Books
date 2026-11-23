import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import {compileCoverage} from './cinematography.js';import {actingFor} from './acting3d.js';import {STORY} from './story-sequence.js';
const m=JSON.parse(await readFile(new URL('./audio-timing.json',import.meta.url),'utf8')),shots=compileCoverage(m);
assert.equal(STORY.length,26);assert.equal(shots.length,52);
for(let i=0;i<STORY.length;i++){
 const a=shots[2*i],b=shots[2*i+1];assert.equal(a.story,STORY[i]);assert.equal(b.story,STORY[i]);assert.equal(a.insert,null);assert.equal(b.insert,STORY[i].insert);
 assert(a.story.dramatic&&a.story.visual);assert(['hero','office','meeting'].includes(a.story.cast));
 for(const who of ['A','B','C'])for(const p of [.1,.5,.9])assert.equal(actingFor(a,who,p,a.beatStart+p*(a.beatEnd-a.beatStart)).mouth,0);
}
assert(new Set(STORY.map(x=>x.insert)).size>=7);
assert.equal(STORY[0].insert,'papers');assert.equal(STORY.at(-1).insert,'papers');assert.equal(STORY.at(-1).visual,'plan');
assert.equal(STORY[14].insert,'homePhone');assert.equal(STORY[15].insert,'phone');
assert.equal(STORY[15].cast,'hero');assert.equal(STORY[16].cast,'hero');assert.equal(actingFor(shots[30],'B',.4,1).phone,true);
assert.equal(actingFor(shots[32],'B',.9,1).profile,'pausePhone');assert.equal(actingFor(shots[40],'B',.8,1).profile,'boundary');
console.log('26 narrative beats: recurring B, 7+ insert types, no dialogue mouth animation, home-to-boundary continuity verified.');
