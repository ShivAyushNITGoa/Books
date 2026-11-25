import test from 'node:test';
import assert from 'node:assert/strict';
import {schema,validateProject,validateWords,frameRange,validateInspection} from '../tools/contracts.mjs';
import {pixelChecks} from '../tools/production.mjs';
const copy=()=>structuredClone(schema());
test('one integer timebase; terminal frame included exactly once',()=>{
 const p=validateProject(copy());const t=frameRange(p);assert.equal(t.length,150);assert.equal(t.at(-1),149/30);assert.equal(t[0],0);
});
for(const [label,mutate] of Object.entries({
 'reject 60 fps':p=>p.fps=60,'reject NaN':p=>p.durationFrames=NaN,'reject dimensions':p=>p.width=1079,'reject timeline gap':p=>p.shots[0].startFrame=1,'reject fractional frames':p=>p.shots[0].endFrame=149.5,'reject end mismatch':p=>p.durationFrames=151,'reject invalid style':p=>p.style='automatic','reject voice escape':p=>p.voice='../secret.wav','reject hidden path':p=>p.words='.private/file.json','reject duplicate shots':p=>{p.shots=[{id:'x',startFrame:0,endFrame:60},{id:'x',startFrame:60,endFrame:150}];},'reject studio wrong size':p=>{p.style='studio';p.width=360;}})){
 test(label,()=>{const p=copy();mutate(p);assert.throws(()=>validateProject(p));});
}
test('bounded words and measured timings',()=>{
 assert.equal(validateWords([{w:'Hi',s:0,e:.4},{w:'there',s:.4,e:.8}],1).length,2);
 for(const words of [[],[{w:'x',s:.4,e:.2}],[{w:'x',s:0,e:2}],[{w:'x',s:0,e:.5,estimated:true}],[{w:'x',s:0,e:.5},{w:'y',s:.3,e:.7}],[{w:'x',s:NaN,e:.8}]])assert.throws(()=>validateWords(words,1));
});
test('invalid/reversed/outside QA ranges fail closed',()=>{
 const p=copy();for(const [a,b] of [[3,2],[-1,3],[0,151],[NaN,5],[1.5,4],[3,3]])assert.throws(()=>frameRange(p,a,b));
 assert.throws(()=>validateInspection({frame:0,checks:0,failures:[],warnings:[]},0));
 assert.throws(()=>validateInspection({frame:0,checks:2,failures:['bad contact'],warnings:[]},0));
});
function pixels(p,fn){const b=Buffer.alloc(p.durationFrames*32*56);for(let i=0;i<p.durationFrames;i++)b.fill(fn(i),i*32*56,(i+1)*32*56);return b;}
test('pixel QA detects terminal freeze rather than losing trailing run',()=>{
 const p=copy();p.durationFrames=30;p.shots[0].endFrame=30;
 const r=pixelChecks(pixels(p,i=>i<10?30+i*3:100),p);assert(r.failures.some(s=>s.includes('freeze')));
});
test('intentional stills explicit; blank and truncated decode still fail',()=>{
 const p=copy();p.durationFrames=30;p.shots[0].endFrame=30;p.shots[0].allowStill=true;
 assert.equal(pixelChecks(pixels(p,()=>100),p).failures.length,0);
 assert(pixelChecks(pixels(p,()=>0),p).failures.length>0);
 assert.throws(()=>pixelChecks(Buffer.alloc(1),p));
});
