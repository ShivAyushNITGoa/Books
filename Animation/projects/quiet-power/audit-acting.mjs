// Test the authored beat performances without a final video render.
import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import {compileCoverage} from './cinematography.js';import {actingFor,actingPlan,replyTap,REPLY_TAPS} from './acting3d.js';
const manifest=JSON.parse(await readFile(new URL('./audio-timing.json',import.meta.url),'utf8')),shots=compileCoverage(manifest);
assert.equal(actingPlan.length,26);assert(actingPlan.every(row=>row.length===3));
const unique=new Set(actingPlan.flat());assert(unique.size>=15);
function gap(a,b){return Math.max(...['left','right'].flatMap(k=>a[k].map((v,i)=>Math.abs(v-b[k][i]))),...['tilt','nod','turn','phoneLower','walk'].map(k=>Math.abs(a[k]-b[k])))}
for(let i=0;i<26;i++){
 const first=shots[i*2],second=shots[i*2+1],cut=second.start,p=(cut-first.beatStart)/(first.beatEnd-first.beatStart);
 for(const who of ['A','B','C']){
  const a=actingFor(first,who,p,cut),b=actingFor(second,who,p,cut);
  assert.equal(a.profile,b.profile);assert.equal(a.phone,b.phone);assert.equal(a.mouth,0,'narration is not character dialogue');assert(gap(a,b)<1e-9,`action jumps at angle cut ${i+1} ${who}`);
  const profile=actingFor(first,who,.1,first.beatStart).profile;
  if(profile!=='idle'){
   const poses=[.05,.30,.55,.80,.98].map(q=>actingFor(first,who,q,first.beatStart+q*(first.beatEnd-first.beatStart)));
   assert(poses.some(pose=>gap(poses[0],pose)>.025),`no authored motion: beat ${i+1} ${who} ${profile}`);
  }
 }
}
const reply=shots[30],pause=shots[32],boundary=shots[40];
assert(actingFor(reply,'B',.5,1).phone);
for(const [i,t] of REPLY_TAPS.entries()){
 assert(replyTap(t-.09).pulse===0&&replyTap(t).pulse===1&&replyTap(t+.11).pulse===0);
 assert.equal(replyTap(t-.001).visibleMessages,i+1);assert.equal(replyTap(t).visibleMessages,i+2);
 const d=reply.beatEnd-reply.beatStart, before=actingFor(reply,'B',t,reply.beatStart+t*d),after=actingFor(shots[31],'B',t,reply.beatStart+t*d);
 assert.deepEqual(before.tap,after.tap);
}
assert(actingFor(pause,'B',.9,1).phoneLower>actingFor(pause,'B',.1,1).phoneLower);
assert(actingFor(boundary,'B',.8,1).walk>actingFor(boundary,'B',.1,1).walk);
console.log(`26 authored beats, ${unique.size} acting profiles: changing gestures, three screen taps and continuous angle cuts verified.`);
