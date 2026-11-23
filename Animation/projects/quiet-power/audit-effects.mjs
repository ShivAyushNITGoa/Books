// Editorial cue-map regression checks, not a subjective mix review.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {compileCoverage} from './cinematography.js';
import {buildCues,samples} from './effects.js';import {walkLandings} from './walking3d.js';
const manifest=JSON.parse(await readFile(new URL('./audio-timing.json',import.meta.url),'utf8'));
const shots=compileCoverage(manifest),cues=buildCues(shots),newFoley=['foot1','foot2','foot3','cloth','clothAlt','paper','book','creak','click','tick','scratch'];
assert(cues.length>40);assert(new Set(cues.map(c=>c.type)).size>=20);
for(const type of newFoley)assert(cues.some(c=>c.type===type),`unused new effect ${type}`);
for(const [i,c] of cues.entries()){
 const beat=shots[c.beat*2];assert(c.time>=beat.beatStart&&c.time<beat.beatEnd);assert(samples[c.type]);
 if(i)assert(c.time>=cues[i-1].time);
 if(c.type.startsWith('foot')){assert(c.action==='boundary'||(c.action==='think'&&beat.clip!==7));assert(walkLandings(beat).some(l=>Math.abs(c.time-(beat.beatStart+l.progress*(beat.beatEnd-beat.beatStart)))<1e-8))}
}
const angleCuts=shots.filter(s=>s.angle).map(s=>s.start);
assert(!cues.some(c=>c.type.startsWith('swish')&&angleCuts.some(t=>Math.abs(c.time-t)<.02)));
console.log(`${cues.length} cues, ${new Set(cues.map(c=>c.type)).size} distinct sounds; new Foley used, footfall timing and quiet reverse cuts verified.`);
