import assert from'node:assert/strict';
import{readFile}from'node:fs/promises';
import{createPicture}from'../ui/picture.js';
const n=JSON.parse(await readFile(new URL('../narration.json',import.meta.url))),calls=[];
const ctx=new Proxy({measureText:s=>({width:s.length*(Number(/(\d+)px/.exec(ctx.font||'39px')?.[1])||39)*.43}),fillText:(text,x,y)=>calls.push({text,x,y,color:ctx.fillStyle}),strokeText(){},save(){},restore(){},scale(){}},{get:(o,k)=>k in o?o[k]:(()=>{throw Error('Unexpected drawing operation '+String(k));}),set:(o,k,v)=>(o[k]=v,true)});
const paint=createPicture(ctx,n);paint(0,{cue:null},540,960,false);assert.deepEqual(calls,[],'no persistent branding/shot number/progress/footer');
for(const c of n.captions){for(let i=0;i<c.words.length;i++){calls.length=0;const w=c.words[i];paint((w.start+w.end)/2,{cue:null},540,960,true);assert.deepEqual(calls.map(a=>a.text),c.text.split(' '));assert.equal(calls[i].color,'#8ee1dd','active highlight follows acoustic word span');}}
calls.length=0;paint(1,{start:1,cue:'1602'},540,960,false);assert.deepEqual(calls.map(a=>a.text),['1602']);calls.length=0;paint(3,{start:1,cue:'1602'},540,960,false);assert.deepEqual(calls,[]);
calls.length=0;paint(1,{start:1,cueAt:1.5,cue:'1602'},540,960,false);assert.deepEqual(calls,[],'date cue must wait for spoken date');paint(1.5,{start:1,cueAt:1.5,cue:'1602'},540,960,false);assert.deepEqual(calls.map(a=>a.text),['1602']);
console.log('PASS: all caption word highlights follow aligned timestamps; no backing, branding, counter, progress or footer; essential cues expire.');
