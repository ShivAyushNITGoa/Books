import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {buildShots,shotAt,cameraAt,MAP_CAMERA,mapState,harbourState,MAP_YEARS,FPS,MAX_SHOT_FRAMES} from '../projects/aral-sea/direction/timeline.js';
import {LENSES} from '../projects/aral-sea/direction/lenses.js';
import {projectGeo,unprojectGeo} from '../projects/aral-sea/maps/geography.js';
import {CANAL_PATHS} from '../projects/aral-sea/world/irrigation.js';
const root=new URL('../projects/aral-sea/',import.meta.url);
const read=p=>fs.readFileSync(new URL(p,root),'utf8'),json=p=>JSON.parse(read(p));
const n=json('narration.json'),shots=buildShots(n),data=json('assets/maps/geography.json');

test('Aral revision 4 covers every narration frame with <=2.33-second shots',()=>{
 assert.equal(shots.length,151);assert.equal(shots[0].startFrame,0);assert.equal(shots.at(-1).endFrame,n.frames);
 for(let i=0;i<shots.length;i++){
  const s=shots[i];assert.ok(s.endFrame>s.startFrame);assert.ok(s.endFrame-s.startFrame<=MAX_SHOT_FRAMES);
  assert.ok(s.end-s.start<=MAX_SHOT_FRAMES/FPS+1e-9);assert.equal(s.start,s.startFrame/FPS);if(i)assert.equal(s.startFrame,shots[i-1].endFrame);
 }
 for(const s of n.segments)assert.ok(shotAt(shots,(s.start+s.end)/2));
});
test('Aral revision 4 alternates real scene setups, not merely shot names',()=>{
 assert.equal(new Set(shots.map(s=>s.scene)).size,23);
 for(let i=1;i<shots.length;i++)assert.notEqual(shots[i].scene,shots[i-1].scene);
 for(const scene of ['wreck','factory','river','cotton','delta','laboratory','home','fishing','spillway','regional','map-detail','lock','pan','ground-station','fish-market','reed-bed','canal-tree'])assert.ok(shots.some(s=>s.scene===scene));
});
test('Aral camera corridors stay finite, cover many viewpoints and move with smooth, slow pacing',()=>{
 const poses=new Set(),speeds=[];
 for(const s of shots){
  for(let i=0;i<=24;i++){
   const c=cameraAt(s,s.start+(s.end-s.start)*i/24);assert.ok([...c.position,...c.target].every(Number.isFinite));assert.ok(c.position[1]>2);
   assert.ok(Math.hypot(...c.position.map((v,j)=>v-c.target[j]))>2);
  }
  if(!s.comparison){poses.add(JSON.stringify(s.from));speeds.push(Math.hypot(...s.to.map((v,i)=>v-s.from[i]))/(s.end-s.start));}
 }
 assert.ok(poses.size>=140);speeds.sort((a,b)=>a-b);assert.ok(speeds[0]>0.5);assert.ok(speeds[Math.floor(speeds.length/2)]>1.2);
});
test('Aral five brief comparison anchors retain exact camera registration; other maps move',()=>{
 const anchors=shots.filter(s=>s.comparison);assert.deepEqual(anchors.map(s=>s.anchorYear),MAP_YEARS);
 for(const s of anchors){const c=cameraAt(s,(s.start+s.end)/2);assert.deepEqual(c.position,MAP_CAMERA.position);assert.deepEqual(c.target,MAP_CAMERA.target);assert.equal(mapState(s,s.start,n).year,s.anchorYear);}
 for(const s of shots.filter(s=>['map-detail','regional'].includes(s.scene)))assert.notDeepEqual(s.from,s.to);
});
test('Aral smooth camera tracks never reverse into a pendulum',()=>{
 for(const s of shots.filter(s=>!s.comparison))for(let axis=0;axis<3;axis++){
  const delta=s.to[axis]-s.from[axis];if(!delta)continue;let previous=s.from[axis];
  for(let i=1;i<=40;i++){const v=cameraAt(s,s.start+(s.end-s.start)*i/40).position[axis];assert.ok((v-previous)*Math.sign(delta)>=-1e-8);previous=v;}
 }
});
test('Aral maps use real high-detail historic geography, rivers and explicit dating limits',()=>{
 assert.equal(data.historicSourceDate,'late 1950s');assert.ok(data.historic[0].outer.length>=570);
 assert.ok(data.rivers.length>=13);assert.ok(data.countries.length>=10);
 assert.ok(data.rivers.some(r=>r.name.includes('Syr Darya')));assert.ok(data.rivers.some(r=>r.name.includes('Amu')));
 assert.deepEqual(Object.keys(data.states).map(Number),MAP_YEARS);
 assert.match(data.caveat,/Not exact satellite-derived dated measurements/);
 assert.ok(data.places.some(p=>p.name==='Aralsk'));assert.ok(data.places.some(p=>p.name==='Muynak'));
});
test('Aral geographic projection is invertible and north points toward negative z',()=>{
 for(const p of [[60,45.2],[61.67,46.8],[59.03,43.77],[69.24,41.3]]){
  const q=unprojectGeo(projectGeo(p));assert.ok(Math.abs(p[0]-q[0])<1e-10&&Math.abs(p[1]-q[1])<1e-10);
 }
 assert.ok(projectGeo([60,47])[2]<projectGeo([60,44])[2]);
});
test('Aral map asset hashes match the pinned acquisition/build provenance',()=>{
 const p=json('assets/maps/provenance.json');assert.equal(p.license,'Natural Earth public domain');assert.deepEqual(p.atlas,[3072,2048]);
 assert.equal(p.sourceGitBlobs.historic,'778a7bc53d05a6fb17c013489ff71f4ca10d60b3');
 for(const [file,meta] of Object.entries(p.outputs)){const b=fs.readFileSync(new URL('assets/maps/'+file,root));assert.equal(createHash('sha256').update(b).digest('hex'),meta.sha256);assert.equal(b.length,meta.bytes);}
});
test('Aral harbour states are driven by semantic beat, not short-shot name',()=>{
 for(const s of shots.filter(s=>s.scene==='harbour')){
  const state=harbourState(s,(s.start+s.end)/2,n);assert.ok(state.water>=0&&state.water<=1);
  if(['desert-bow','ship-graveyard','same-boat-dry','sea-became-memory'].includes(s.beatId))assert.equal(state.water,0);
  if(['working-port','afloat-memory','fish-return'].includes(s.beatId))assert.equal(state.water,1);
 }
});
test('Aral irrigation branch endpoints physically intersect the main canal',()=>{
 for(const branch of CANAL_PATHS.slice(1)){assert.equal(branch[0][0],CANAL_PATHS[0][0][0]);assert.ok(branch[0][2]>=-32&&branch[0][2]<=21);}
});
test('Aral external audio assets retain source-pinned licenses and hashes',()=>{
 const sources=json('audio/external/sources.json');assert.equal(sources.length,16);
 for(const s of sources){const b=fs.readFileSync(new URL('audio/external/'+s.file,root));assert.equal(b.length,s.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),s.sha256);assert.match(s.source,/^https:\/\/github\.com\//);assert.match(s.gitBlobSha,/^[a-f0-9]{40}$/);assert.ok(['CC0-1.0','CC-BY-4.0'].includes(s.license));}
 assert.match(read('audio/external/CREDITS.md'),/Oculus VR, LLC/);
});
test('Aral narration and SFX track remain unchanged by the visual revision',()=>{
 const a=json('delivery/audio-report.json');for(const f of a.outputs){const b=fs.readFileSync(new URL(f.file,root));assert.equal(createHash('sha256').update(b).digest('hex'),f.sha256);}
 const q=json('delivery/preview-qa.json'),mix=fs.readFileSync(new URL('delivery/narration-with-external-sfx.mp3',root));assert.equal(createHash('sha256').update(mix).digest('hex'),q.audio.mixedSha256);
 const s=json('delivery/sfx-cues.json');assert.equal(s.externalCueCount,70);assert.equal(s.narrationSha256,n.voiceoverSha256);assert.equal(s.narrationTempoChangedByMix,false);
});
test('Aral every new camera scene has a real imported builder and resolvable source modules',()=>{
 const registry=read('world/index.js');
 for(const scene of new Set(shots.map(s=>s.scene)))if(scene!=='map')assert.ok(LENSES[scene]);
 const visit=directory=>{for(const f of fs.readdirSync(new URL(directory,root),{withFileTypes:true})){const file=directory+'/'+f.name;if(f.isDirectory())visit(file);else if(file.endsWith('.js')){
  assert.doesNotMatch(read(file),/carrington-event/);
  for(const m of read(file).matchAll(/from ['"]([^'"]+)['"]/g))if(m[1].startsWith('.'))assert.ok(fs.existsSync(new URL(m[1],new URL(file,root))),`${file}: ${m[1]}`);
 }}};
 visit('world');visit('maps');visit('direction');assert.match(registry,/buildResidentHome/);assert.match(registry,/buildLaboratory/);
});

test('Aral scene-scoped QA never mistakes a new remote insert for a broken harbour',async()=>{
 const {frameIssues}=await import('../projects/aral-sea/tools/validate-preview-report.mjs');
 for(const scene of ['wreck','delta'])assert.deepEqual(frameIssues({scene,beatId:'desert-bow',t:1,shotDuration:1.5,issues:[]}),[]);
 assert.equal(frameIssues({scene:'harbour',beatId:'desert-bow',remoteDesert:false,t:1,shotDuration:1.5,issues:[]})[0].error,'opening/ending not remote desert');
});
test('Aral QA still rejects real long shots, dry swimming fish and geometry failures',async()=>{
 const {frameIssues}=await import('../projects/aral-sea/tools/validate-preview-report.mjs');
 const q=frameIssues({scene:'harbour',beatId:'same-boat-dry',water:0,swimmingFishVisible:3,shotDuration:4,issues:[{error:'camera inside mesh'}],t:1});
 assert.ok(q.some(i=>i.error==='shot longer than 2.33 seconds'));assert.ok(q.some(i=>i.error==='swimming fish visible on dry seabed'));assert.ok(q.some(i=>i.issues?.length));
});
