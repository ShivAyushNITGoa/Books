import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {scene,shotState,regionalTracerState} from './film.js';import {shots} from './shot-plan.js';
import {validateShapes,validateCanvasTimeline} from '../../engine/canvas/contract.js';
const p=JSON.parse(fs.readFileSync(new URL('./project.json',import.meta.url)));
const audio=JSON.parse(fs.readFileSync(new URL('./audio-settings.json',import.meta.url)));
test('30 designed shots completely cover measured audio duration at 30 fps',()=>{validateCanvasTimeline(scene,p);assert.equal(shots.length,30);assert.equal(p.durationFrames,Math.ceil(audio.durationSeconds*30));assert.equal(p.voice,null);assert.equal(p.words,null);});
test('every actual frame satisfies native primitive bounds, shape budget and subject contract',()=>{let count=0,max=0;for(const s of scene.shots)for(let frame=s.startFrame;frame<s.endFrame;frame++){const a=validateShapes(s.frame(frame/30,{frame}));max=Math.max(max,a.length);assert.ok(a.some(v=>v.subject&&(v.opacity??1)>.002));count++;}assert.equal(count,p.durationFrames);console.log('Maximum shapes per frame:',max);assert.ok(max<=500);});
test('authored camera endpoints are reached without accumulated state',()=>{for(const s of shots)for(const frame of [s.startFrame,s.endFrame-1]){const state=shotState(s,frame),key=frame===s.startFrame?s.camera.keys[0]:s.camera.keys.at(-1);assert.equal(state.u,frame===s.startFrame?0:1);for(const k of ['cx','cy','zoom','rollDeg'])assert.ok(Math.abs(state.camera[k]-key[k])<1e-12);}});
test('all shot midpoint geometry is identical after out-of-order seeks',()=>{for(const s of scene.shots){const frame=Math.floor((s.startFrame+s.endFrame)/2),a=s.frame(frame/30,{frame});scene.shots.at(-1).frame((p.durationFrames-1)/30,{frame:p.durationFrames-1});scene.shots[0].frame(0,{frame:0});assert.deepEqual(a,s.frame(frame/30,{frame}));}});
test('reported dose remains qualified at every frame and final transport is schematic',()=>{for(const s of scene.shots.filter(s=>s.id==='06b'))for(let frame=s.startFrame;frame<s.endFrame;frame++){const a=s.frame(frame/30,{frame});assert.ok(a.some(v=>v.text==='REPORTED'));assert.ok(a.some(v=>v.text==='1990s · reported, localized'));assert.ok(a.some(v=>v.text==='REPORTED EXTREME, NOT LAKE-WIDE'));}const s=scene.shots.at(-1),a=s.frame((s.endFrame-1)/30,{frame:s.endFrame-1});assert.ok(a.some(v=>v.text==='SCHEMATIC / LONG-TERM STEWARDSHIP'));});
test('supplied stage directions do not occur in the spoken script',()=>{const script=JSON.parse(fs.readFileSync(new URL('./script.json',import.meta.url)));assert.equal(script.length,25);assert.ok(script.every(s=>typeof s==='string'&&!/[\[\]]/.test(s)));assert.equal(audio.voiceId,'voice-03');assert.equal(audio.effectiveRateFactor,1.1);});

test('transport arrives at stable deposits and does not erase them after covering',()=>{
 const first=regionalTracerState(0),mid=regionalTracerState(.4),last=regionalTracerState(1);
 assert.equal(last.length,38);assert.ok(first.every(p=>p.x===203&&p.y===503&&p.arrive===0));
 assert.ok(mid.some((p,i)=>p.x!==first[i].x));assert.ok(last.every(p=>p.arrive===1));
 assert.deepEqual(last,regionalTracerState(2));assert.deepEqual(last,regionalTracerState(1));
 assert.ok(last.some(p=>p.x>400));
});
test('detail views remain close while sharing their absolute-frame camera tracks',()=>{
 const sediment=shots.find(s=>s.id==='06a');assert.equal(shotState(sediment,sediment.endFrame-1).camera.zoom,1.5);
 const dust=shots.find(s=>s.id==='08b');assert.equal(shotState(dust,dust.endFrame-1).camera.zoom,1.22);
 const blocks=shots.find(s=>s.id==='10a'),buried=shots.find(s=>s.id==='11c');
 assert.equal(blocks.camera.sharedTrack.id,'containment-to-stewardship');
 assert.equal(buried.camera.sharedTrack.id,'containment-to-stewardship');
 assert.ok(shotState(blocks,blocks.endFrame-1).camera.zoom>1.1);
 assert.ok(shotState(buried,buried.endFrame-1).camera.zoom>1.3);
});
test('all 30 shots have explicit detail direction without claiming new audio or measured timing',()=>{
 const plan=JSON.parse(fs.readFileSync(new URL('./detail-direction.json',import.meta.url)));
 assert.deepEqual(plan.shots.map(s=>s.id),shots.map(s=>s.id));assert.equal(plan.audioUnchanged,true);assert.equal(plan.timingUnchanged,true);
 assert.ok(plan.shots.every(s=>s.detailDirection.length>60));assert.equal(plan.rateFromOriginal,1.1);
});
