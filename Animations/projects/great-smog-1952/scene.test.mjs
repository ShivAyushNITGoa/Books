import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {shots} from './shot-plan.js';
import {scene,shotState} from './film.js';
import {implementedModes} from './story-scenes.js';
import {cameraAt,cameraForShot,projectPoint} from './direction-math.js';
import {validateShapes} from '../../engine/canvas/contract.js';
import {effectSchedule} from './review-sfx.js';
const load=name=>JSON.parse(fs.readFileSync(new URL(name,import.meta.url),'utf8'));
const p=load('project.json'),script=load('script.json'),audio=load('audio-settings.json'),sfx=load('sfx-plan.json'),inputs=load('review/inputs.json');
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
test('65 paragraphs preserve exact supplied spoken script, with no title or performance cues',()=>{
 const blocks=fs.readFileSync(new URL('script-source.txt',import.meta.url),'utf8').trim().split('\n\n');
 assert.equal(blocks.shift(),'THE FOG THAT KILLED 12,000 PEOPLE');
 assert.deepEqual(script,blocks.filter(b=>!b.startsWith('[')));assert.equal(script.length,65);
 const cues=load('performance-cues.json');assert(cues.every(c=>c.spoken===false));assert(!script.some(s=>s.includes('[PAUSE]')));
 const parts=load('voice-parts.json');assert.equal(parts.map(x=>x.text).join('\n\n'),script.join('\n\n'));
});
test('105 shots cover the full measured VO once in 1280x720 landscape at 30fps',()=>{
 assert.equal(p.width,1280);assert.equal(p.height,720);assert.equal(p.width/p.height,16/9);assert.equal(p.fps,30);assert.equal(shots.length,105);assert.equal(shots[0].startFrame,0);
 assert.equal(shots.at(-1).endFrame,p.durationFrames);assert.equal(p.durationFrames,Math.ceil(audio.durationSeconds*30));
 for(let i=0;i<shots.length;i++){assert(shots[i].endFrame>shots[i].startFrame);if(i)assert.equal(shots[i-1].endFrame,shots[i].startFrame);}
 assert.equal(audio.effectiveRateFactor,1.1);assert.equal(audio.playerRate,1);assert.equal(audio.voiceId,'voice-03');
});
test('all 7401 native frames pass shape contracts with visible subjects and remain within budget',()=>{
 let max=0;for(const s of scene.shots)for(let f=s.startFrame;f<s.endFrame;f++){const a=validateShapes(s.frame(f/30,{frame:f}));assert(a.some(s=>s.subject));max=Math.max(max,a.length);}
 assert(max<=500);console.log('Maximum native shapes',max);
});
test('render is deterministic after arbitrary out-of-order seeks',()=>{
 const at=(s,f)=>s.frame(f/30,{frame:f});for(const s of scene.shots){const f=Math.floor((s.startFrame+s.endFrame)/2),a=at(s,f);at(scene.shots[0],0);at(scene.shots.at(-1),p.durationFrames-1);assert.deepEqual(at(s,f),a);}
});
test('50 connected same-plate joins use exactly one camera at the shared boundary',()=>{
 let n=0;for(let i=1;i<shots.length;i++){const a=shots[i-1],b=shots[i];if(a.kind!==b.kind)continue;n++;const f=b.startFrame;assert.deepEqual(cameraForShot(a,f),cameraForShot(b,f));assert.deepEqual(projectPoint([640,450],cameraForShot(a,f)),projectPoint([640,450],cameraForShot(b,f)));}assert.equal(n,50);
});
test('every track has nonzero continuous log-zoom speed at its interior key and across shot boundaries',()=>{
 const near=(a,b)=>assert(Math.abs(a-b)<1e-7,`${a} != ${b}`);
 for(const s of shots){const tr=s.camera.sharedTrack,fn=u=>Math.log(cameraAt(tr.keys,u).zoom),u=.62,h=1e-5,left=(fn(u)-fn(u-h))/h,right=(fn(u+h)-fn(u))/h;assert(Math.abs(left)>.001);near(left,right);
  for(let f=s.startFrame+1;f<s.endFrame-1;f+=13){const c=shotState(s,f).camera;assert(Number.isFinite(c.zoom));assert(c.zoom>=1.02&&c.zoom<=1.15);}
 }
 for(let i=1;i<shots.length;i++)if(shots[i].kind===shots[i-1].kind){const s=shots[i],f=s.startFrame,fn=f=>Math.log(cameraForShot(s,f).zoom);near(fn(f)-fn(f-1),fn(f+1)-fn(f));}
});
test('25 sound events are hash-bound to seven original local assets and relevant shot ranges',()=>{
 assert.equal(sfx.events.length,25);assert.equal(Object.keys(sfx.assets).length,7);assert(sfx.noMusic);assert.equal(sfx.historicalRecording,false);
 for(const a of Object.values(sfx.assets))assert.equal(sha(fs.readFileSync(new URL(a.url,import.meta.url))),a.sha256);
 const schedule=effectSchedule(sfx,p.shots.map(s=>({id:s.id,startSeconds:s.startFrame/30})),audio.durationSeconds);
 for(const e of schedule){assert(sfx.assets[e.asset]);assert(e.start>=0&&e.start<e.stopAt);assert(e.stopAt<=audio.durationSeconds+.04);assert(e.gainDb<=-30);}
});
test('input binding matches all current runtime sources, active voice file and script',()=>{
 for(const [file,h] of Object.entries(inputs.sourceSHA256))assert.equal(sha(fs.readFileSync(new URL(file,import.meta.url))),h,file);
 assert.equal(sha(fs.readFileSync(new URL(inputs.audioURL,import.meta.url))),audio.preview?.sha256??audio.audioSHA256);
});
test('scientific and historical direction carries explicit qualifications',()=>{
 const text=JSON.stringify(load('storyboard.json'));assert(text.includes('NOT 12,000 deaths within five days'));assert(text.includes('aqueous oxidation'));assert(text.includes('not a later Routemaster'));assert(text.includes('no four-stack 1955'));assert(text.includes('not every coal fire was banned everywhere overnight'));
 assert(shots.every(s=>s.factualCaution&&s.visualAction&&s.framing&&s.camera.sharedTrack));assert.equal(p.words,null);assert.equal(p.voice,null);
});

test('all 65 paragraphs partition into 84 exact-text beats and all beats map to implemented visible scenes',()=>{
 const inventory=load('story-beats.json'),coverage=load('story-coverage.json');assert.equal(inventory.beats.length,84);assert.equal(coverage.missingStoryBeats.length,0);
 assert.equal(new Set(inventory.beats.map(b=>b.mode)).size,84);
 for(let i=0;i<script.length;i++){
  const bs=inventory.beats.filter(b=>b.paragraphIndex===i);assert.equal(bs.map(b=>b.quote).join(' '),script[i]);
  for(const b of bs){assert.equal(script[i].slice(b.charStart,b.charEnd),b.quote);assert(implementedModes.includes(b.mode),b.mode);const mapped=shots.filter(s=>s.beatId===b.beatId);assert(mapped.length);assert(mapped.every(s=>s.visualAction&&s.mode===b.mode));}
 }
 assert.equal(new Set(shots.map(s=>s.beatId)).size,84);
});
test('requested fast pace comes only from visual editing, not a VO or player speed change',()=>{
 const old=load('review/revision-01/audio-settings.json.txt');for(const k of ['voiceId','effectiveRateFactor','durationSeconds','samples','sampleRate','channels','durationFrames','playerRate'])assert.equal(audio[k],old[k],k);
 const audit=load('story-coverage.json');assert.equal(audit.pacing.oldShotCount,50);assert.equal(audit.pacing.newShotCount,105);
 assert(audit.pacing.newMeanShotSeconds<2.4);assert(audit.pacing.longestShotSeconds<=3.6);assert(audit.pacing.shortestShotSeconds>=1);
 assert.equal(audio.comparison?.sha256??audio.audioSHA256,'0adc187e8aab28aa74613d5131ca66a9aa172cbf54de1064cd565c41bcc20d18');assert.equal(audio.effectiveRateFactor,1.1);
});
test('missing literal story elements now have distinct actual geometry, not only different headings',()=>{
 const get=mode=>{const i=shots.findIndex(s=>s.mode===mode),s=scene.shots[i],f=Math.floor((s.startFrame+s.endFrame)/2);return s.frame(f/30,{frame:f}).filter(s=>s.type!=='text');};
 for(const [a,b] of [['train','stalled-cars'],['theatre','home-smog'],['heart-risk','lung-risk'],['cough','breath-difficulty'],['respiratory-loss','cardiovascular-loss'],['cleaner-homes','cleaner-industry']])assert.notDeepEqual(get(a),get(b),a+' must not be a generic substitute for '+b);
});
