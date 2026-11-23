import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {buildShots,shotAt,cameraAt,MAP_CAMERA,mapState,harbourState,MAP_YEARS} from '../projects/aral-sea/direction/timeline.js';
import {BASINS,COAST_1960} from '../projects/aral-sea/world/basin.js';
import {CANAL_PATHS} from '../projects/aral-sea/world/irrigation.js';
const root=new URL('../projects/aral-sea/',import.meta.url);
const read=p=>fs.readFileSync(new URL(p,root),'utf8'),json=p=>JSON.parse(read(p));
const n=json('narration.json'),shots=buildShots(n);

test('Aral film shots cover the whole delivered narration without gaps',()=>{
 assert.equal(shots.length,37);assert.equal(shots[0].start,0);assert.equal(shots.at(-1).end,n.duration);
 for(let i=0;i<shots.length;i++){const s=shots[i];assert.ok(s.end>s.start);if(i)assert.equal(s.start,shots[i-1].end);}
 for(const s of n.segments){const t=(s.start+s.end)/2;assert.ok(shotAt(shots,t));}
});
test('Aral all authored camera samples are finite, outside ground and have a nonzero aim',()=>{
 for(const s of shots)for(let i=0;i<=24;i++){
  const c=cameraAt(s,s.start+(s.end-s.start)*i/24);
  assert.ok([...c.position,...c.target].every(Number.isFinite));assert.ok(c.position[1]>2);
  assert.ok(Math.hypot(...c.position.map((v,j)=>v-c.target[j]))>2);
 }
});
test('Aral map dates share EXACT registered north-up camera and reference outline',()=>{
 const years=new Set();
 for(const s of shots.filter(s=>s.scene==='map')){
  const t=(s.start+s.end)/2,c=cameraAt(s,t);years.add(mapState(s,t,n).year);
  assert.deepEqual(c.position,MAP_CAMERA.position);assert.deepEqual(c.target,MAP_CAMERA.target);
 }
 assert.deepEqual([...years].sort(),MAP_YEARS);
 assert.ok(COAST_1960.length>=30);assert.deepEqual(COAST_1960[0],COAST_1960.at(-1));
});
test('Aral non-map camera shots travel one direction without repeating pendulum offsets',()=>{
 const vectors=[];
 for(const s of shots.filter(s=>s.scene!=='map')){
  const vector=s.to.map((v,i)=>v-s.from[i]);assert.ok(Math.hypot(...vector)>.5);vectors.push(JSON.stringify(vector));
  for(let j=0;j<3;j++)if(vector[j]){
   let prev=s.from[j];for(let k=1;k<=40;k++){
    const now=cameraAt(s,s.start+(s.end-s.start)*k/40).position[j];
    assert.ok((now-prev)*Math.sign(vector[j])>=-1e-9);prev=now;
   }
  }
 }
 assert.ok(new Set(vectors).size>vectors.length*.65);
});
test('Aral water contours shrink and preserve separate North and western South in 2014',()=>{
 const area=points=>Math.abs(points.reduce((sum,p,i)=>{const q=points[(i+1)%points.length];return sum+p[0]*q[1]-q[0]*p[1];},0))/2;
 const areas=MAP_YEARS.map(y=>BASINS[y].reduce((s,p)=>s+area(p),0));
 for(let i=1;i<areas.length;i++)assert.ok(areas[i]<areas[i-1]);
 assert.equal(BASINS[1989].length,2);assert.equal(BASINS[2014].length,2);
 assert.ok(BASINS[2014][0].every(p=>p[1]<-4));assert.ok(BASINS[2014][1].every(p=>p[0]<0));
});
test('Aral memory and recovery scenes intentionally select correct harbour water states',()=>{
 for(const s of shots.filter(s=>s.scene==='harbour')){
  const state=harbourState(s,(s.start+s.end)/2,n);assert.ok(state.water>=0&&state.water<=1);
  if(['desert-bow','ship-graveyard','same-boat-dry','sea-became-memory'].includes(s.id))assert.equal(state.water,0);
  if(['working-port','afloat-memory','fish-return'].includes(s.id))assert.equal(state.water,1);
 }
});
test('Aral irrigation branch endpoints really intersect the main canal',()=>{
 for(const branch of CANAL_PATHS.slice(1)){assert.equal(branch[0][0],CANAL_PATHS[0][0][0]);assert.ok(branch[0][2]>=-32&&branch[0][2]<=21);}
});
test('Aral external audio sources retain pinned provenance, local licenses and hashes',()=>{
 const sources=json('audio/external/sources.json');assert.equal(sources.length,16);
 for(const s of sources){
  const b=fs.readFileSync(new URL('audio/external/'+s.file,root));assert.equal(b.length,s.bytes);
  assert.equal(createHash('sha256').update(b).digest('hex'),s.sha256);
  assert.match(s.source,/^https:\/\/github\.com\//);assert.match(s.gitBlobSha,/^[a-f0-9]{40}$/);
  assert.ok(['CC0-1.0','CC-BY-4.0'].includes(s.license));
 }
 assert.match(read('audio/external/CREDITS.md'),/Oculus VR, LLC/);
});
test('Aral SFX cue bounds, narration provenance, and no stacked retime',()=>{
 const s=json('delivery/sfx-cues.json');assert.equal(s.externalCueCount,s.cues.length);assert.ok(s.cues.length>=65);
 assert.equal(s.narrationSha256,n.voiceoverSha256);assert.equal(s.narrationTempoChangedByMix,false);assert.equal(s.music,false);
 const sources=new Set(json('audio/external/sources.json').map(s=>s.file));
 for(const c of s.cues){assert.ok(sources.has(c.source));assert.ok(c.start>=0&&c.end>c.start&&c.end<=n.duration);assert.ok(c.rmsTargetDbBeforeDucking<=-30);assert.ok(c.reason);}
});
test('Aral current visual imports remain project local or reuse explicit shared production code',()=>{
 for(const file of ['film.js','world/harbour.js','world/irrigation.js','world/village.js','world/dam.js','world/basin.js','world/orbit.js']){
  assert.doesNotMatch(read(file),/carrington-event/);
  for(const match of read(file).matchAll(/from ['"]([^'"]+)['"]/g)){
   if(match[1].startsWith('.'))assert.ok(fs.existsSync(new URL(match[1],new URL(file,root))),`${file}: ${match[1]}`);
  }
 }
});
