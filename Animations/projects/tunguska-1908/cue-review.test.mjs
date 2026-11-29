import test from 'node:test';
import assert from 'node:assert/strict';
import {initialCues,validateCueList,editCue,cuePose,exportDraft,importDraft} from './cue-review-model.js';
const shots=[{id:'a',startFrame:0,endFrame:30},{id:'b',startFrame:30,endFrame:60},{id:'c',startFrame:60,endFrame:90}];
const inputs={shots,durationSeconds:3,audioSHA256:'fixture-audio',renderBinding:'fixture-scene'};
const start=()=>initialCues(shots,30);
test('initial cues retain explicit estimated origin',()=>{const a=start();assert.deepEqual(a.map(x=>x.startSeconds),[0,1,2]);assert.ok(a.every(x=>x.origin==='estimated-blocking'));assert.deepEqual(validateCueList(a,shots,3),a);});
test('audio time maps to bounded original frames, including exact shot boundaries and final sample',()=>{
 for(const [time,id,frame] of [[0,'a',0],[.5,'a',15],[1,'b',30],[2,'c',60],[3,'c',89],[4,'c',89],[-1,'a',0]]){const p=cuePose(time,start(),shots,3);assert.equal(p.id,id);assert.equal(p.frame,frame);}
 assert.throws(()=>cuePose(NaN,start(),shots,3),/finite/);
});
test('cue edit is immutable and becomes only a listening draft',()=>{const a=start(),b=editCue(a,1,1.3,shots,3);assert.equal(a[1].startSeconds,1);assert.equal(b[1].startSeconds,1.3);assert.equal(b[1].origin,'listening-draft');assert.equal(b[0].origin,'estimated-blocking');});
test('rejects moving opening, crossed neighbours, out of range, nonfinite and zero-length intervals',()=>{
 for(const [i,t] of [[0,.1],[1,2],[1,0],[2,3],[1,-1],[1,NaN],[1,Infinity],[1,'1.2']])assert.throws(()=>editCue(start(),i,t,shots,3));
});
test('rejects missing, reordered or falsely measured cues',()=>{
 assert.throws(()=>validateCueList(start().slice(1),shots,3));
 const a=start();[a[0],a[1]]=[a[1],a[0]];assert.throws(()=>validateCueList(a,shots,3));
 const b=start();b[1].origin='measured';assert.throws(()=>validateCueList(b,shots,3));
});
test('retimed review does not mutate production frames',()=>{
 const edited=editCue(start(),1,1.5,shots,3);assert.equal(cuePose(1.25,edited,shots,3).id,'a');assert.equal(cuePose(1.5,edited,shots,3).frame,30);assert.equal(shots[1].startFrame,30);
});
test('export/import round trip retains exact source binding and explicit non-approval',()=>{
 const a=editCue(start(),1,1.2,shots,3),d=exportDraft(a,inputs);assert.equal(d.kind,'shot-cue-listening-draft');assert.equal(d.measuredWordAligned,false);assert.equal(d.renderAuthorized,false);assert.equal(d.humanApproved,false);assert.equal(d.estimatedCuesRemain,true);assert.deepEqual(importDraft(JSON.parse(JSON.stringify(d)),inputs),a);
 assert.ok(d.shots.every(s=>!Object.hasOwn(s,'w')&&!Object.hasOwn(s,'s')&&!Object.hasOwn(s,'e')));
});
test('rejects drafts for another audio/scene/clock and fabricated approval flags',()=>{
 const d=exportDraft(start(),inputs);
 for(const [key,value] of [['audioSHA256','wrong'],['renderBinding','wrong'],['fps',60],['durationSeconds',4],['kind','words'],['humanApproved',true],['measuredWordAligned',true],['renderAuthorized',true]])assert.throws(()=>importDraft({...d,[key]:value},inputs));
});

test('pause-fitted cues remain estimates, never measured word evidence',()=>{
 const a=initialCues(shots,30,'pause-fitted-estimate');assert.deepEqual(validateCueList(a,shots,3),a);
 const d=exportDraft(a,inputs);assert.equal(d.estimatedCuesRemain,true);assert.equal(d.measuredWordAligned,false);assert.equal(d.renderAuthorized,false);
});
