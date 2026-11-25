import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {capabilities,backend,validateCapabilities} from '../tools/capabilities.mjs';
import {validateIntent,resolveIntent} from '../tools/intent.mjs';
const cwd=fileURLToPath(new URL('..',import.meta.url));
const example=JSON.parse(await fs.readFile(new URL('../docs/universal/example-intent.json',import.meta.url),'utf8'));
const clone=()=>structuredClone(example);
test('capability registry is versioned, strict, copy-safe and links actual evidence',async()=>{
 const c=capabilities();assert.equal(c.schemaVersion,1);assert.equal(c.backends.length,8);
 for(const b of c.backends)for(const e of b.evidence)assert.ok((await fs.stat(new URL('../'+e,import.meta.url))).size>0);
 assert.equal(backend('dimensional-three').status,'available-with-authored-scene');assert.equal(backend('manim').status,'proposed-integration');
 c.backends[0].status='external-workflow';assert.equal(backend('dimensional-three').status,'available-with-authored-scene');
 for(const mutate of [c=>c.schemaVersion=2,c=>c.backends.push(c.backends[0]),c=>c.backends[0].evidence=[],c=>c.backends[0].limits.maxDurationFrames=NaN,c=>c.backends[1].previewAudio=['mix'],c=>c.backends[0].evidence=['../escape.json'],c=>c.backends[0].installed=true]){
  const bad=capabilities();mutate(bad);assert.throws(()=>validateCapabilities(bad));
 }
 assert.throws(()=>backend('not-installed'));
 for(const path of ['C:escape','data/%2e%2e/secret','/absolute','data/../secret']){
  const bad=clone();bad.assets=[{id:'bad',kind:'data',path,rights:'pending',notes:'Unsafe path fixture'}];assert.throws(()=>validateIntent(bad));
 }
});
test('intent validates independent defaults and shot overrides without mutating source',()=>{
 const input=clone(),before=structuredClone(input),r=validateIntent(input);
 assert.deepEqual(input,before);assert.equal(r.schemaVersion,1);assert.equal(r.shots.length,2);
 r.shots[0].acceptance.push('Changed copy');assert.deepEqual(input,before);
 const p=resolveIntent(input);assert.equal(p.shots[0].selectedBackend.id,'dimensional-three');assert.equal(p.shots[1].selectedBackend.id,'manim');
 assert.equal(p.shots[0].selections.dimension,'3d');assert.equal(p.shots[1].selections.dimension,'2d');assert.equal(p.shots[1].selections.tone,'friendly');
 assert.equal(p.readiness.canRenderAutomatically,false);assert.equal(p.readiness.productionApproved,false);
 assert.ok(p.blockers.some(s=>s.includes('explain-cause')&&s.includes('proposed-integration')));
});
test('intent rejects unknown fields, incomplete intervals, invalid overrides and unsafe asset references',()=>{
 for(const mutate of [x=>x.schemaVersion=2,x=>x.project={fps:60},x=>x.answers.fps=60,x=>x.shots=[],x=>x.assets=null,x=>x.shots[0].overrides=null,x=>x.shots[0].overrides.fps=60,x=>x.shots[0].overrides.dimension='4d',x=>x.shots[1].startFrame=901,x=>x.shots[1].endFrame=1799,x=>x.shots[0].endFrame=900.5,x=>x.shots[1].id=x.shots[0].id,x=>x.shots[0].backend='unknown',x=>x.shots[0].assets=['missing'],x=>x.shots[0].acceptance=[],x=>x.assets=[{id:'escape',kind:'data',path:'../secret',rights:'pending',notes:'Not allowed'}]]){
  const bad=clone();mutate(bad);assert.throws(()=>validateIntent(bad));
 }
});
test('explicit backend mismatch is explained without replacing the requested dimension or backend',()=>{
 const input=clone();input.shots[1].backend='dimensional-three';
 const p=resolveIntent(input),s=p.shots[1];
 assert.equal(s.recommendation.id,'manim');assert.equal(s.selectedBackend.id,'dimensional-three');assert.equal(s.selectionSource,'explicit');
 assert.equal(s.selections.dimension,'2d');assert.equal(s.substituted,false);assert.ok(s.blockers.some(s=>s.includes('unsupported')));
 input.shots[0].overrides={visualStyle:'sketch'};assert.ok(resolveIntent(input).shots[0].blockers.some(s=>s.includes('appearance')));
});
test('resolver reports real duration, rights and non-speech audio limits without certifying assets',()=>{
 const input=clone();input.answers.durationSeconds=3600;input.answers.rights='cleared';input.answers.previewAudio='with-audio';input.answers.narration='none';input.shots[1].endFrame=108000;
 input.assets=[{id:'facts',kind:'data',path:'data/facts.json',rights:'pending',notes:'Source and permission review still required; file presence is not checked here.'}];input.shots[0].assets=['facts'];
 const p=resolveIntent(input);assert.ok(p.blockers.some(s=>s.includes('Asset rights pending: facts')));assert.ok(p.blockers.some(s=>s.includes('duration limit')));assert.ok(p.blockers.some(s=>s.includes('non-speech-only')));
 const threeOnly=structuredClone(input);threeOnly.shots=[{...threeOnly.shots[0],endFrame:108000}];
 assert.ok(!resolveIntent(threeOnly).blockers.some(s=>s.includes('non-speech-only')));
 input.assets[0].rights='cleared';input.answers.previewAudio='silent';
 assert.ok(!resolveIntent(input).blockers.some(s=>s.includes('non-speech-only')));
 input.assets.push({...input.assets[0]});assert.throws(()=>validateIntent(input),/asset id/);
});
test('root CLI lists capabilities and resolves fixture without loading an engine project',()=>{
 for(const [args,kind] of [[['capabilities'],'registry'],[['intent','docs/universal/example-intent.json'],'intent']]){
  const r=spawnSync(process.execPath,['tools/animations.mjs',...args],{cwd,encoding:'utf8'});assert.equal(r.status,0,r.stderr);
  const p=JSON.parse(r.stdout);if(kind==='registry')assert.equal(p.backends.length,8);else assert.equal(p.kind,'resolved-production-intent');
 }
 for(const args of [['capabilities','extra'],['intent']]){
  const r=spawnSync(process.execPath,['tools/animations.mjs',...args],{cwd,encoding:'utf8'});assert.equal(r.status,1);
 }
});

test('native 2D availability never silently certifies unsupported styles or languages',()=>{
 const input=clone();input.answers={...input.answers,dimension:'2d',visualStyle:'minimal',presentation:'character',rights:'cleared',previewAudio:'silent'};
 for(const s of input.shots){s.backend='canvas-2d';s.overrides={};}
 let r=resolveIntent(input);assert(r.shots.every(s=>s.selectedBackend.status==='available-with-authored-scene'&&s.blockers.length===0));
 input.answers.visualStyle='sketch';r=resolveIntent(input);assert(r.shots.every(s=>s.selections.visualStyle==='sketch'&&s.blockers.some(b=>b.includes('appearance'))));
 input.answers.visualStyle='technical';input.answers.language='hi-IN';r=resolveIntent(input);assert(r.shots.every(s=>s.blockers.some(b=>b.includes('language'))));
});
