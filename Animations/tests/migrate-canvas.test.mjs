import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {ROOT} from '../tools/server.mjs';
import {draftPlan,migrateIntent} from '../tools/migrate-intent.mjs';
import {loadProject,readApprovals,voiceEvidence} from '../tools/projects.mjs';
const source=JSON.parse(await fs.readFile(path.join(ROOT,'docs/universal/example-canvas-intent.json'),'utf8'));
function fixture(){return {...structuredClone(source),id:'canvas-migration-'+randomUUID()};}
test('explicit native Canvas migration preserves independent shot requirements and exact boundaries',()=>{
 const i=fixture(),before=structuredClone(i);assert.throws(()=>draftPlan(i),/explicit --draft/);
 const plan=draftPlan(i,{draft:true});assert.deepEqual(i,before);assert.equal(plan.config.style,'canvas-2d');assert.equal(plan.config.width,1080);assert.equal(plan.config.height,1920);
 assert.equal(plan.config.shots[1].startFrame,75);assert.equal(plan.intent.shots[1].overrides.visualStyle,'technical');assert.equal(plan.intent.answers.previewAudio,'ask');
 assert.equal(plan.approvalsCreated,false);assert.equal(plan.assetsCopied,false);assert.equal(plan.productionApproved,false);
});
test('mixed renderers, unsupported Canvas appearance/language/dimension and proposed engines are refused before creation',async()=>{
 for(const mutate of [i=>{i.shots[1].backend='dimensional-three';i.shots[1].overrides={dimension:'3d',visualStyle:'stylized'};},i=>i.answers.visualStyle='sketch',i=>i.answers.language='hi-IN',i=>i.answers.dimension='3d',i=>i.shots[0].backend='manim']){
  const i=fixture();mutate(i);await assert.rejects(migrateIntent(i,{draft:true}),/without substitution/);await assert.rejects(fs.stat(path.join(ROOT,'projects',i.id)),/ENOENT/);
 }
});
test('generated Canvas draft contains no dimensional rig, asset copies, narration or approval evidence',async()=>{
 const i=fixture(),dir=path.join(ROOT,'projects',i.id);i.assets=[{id:'private-voice',kind:'voice',path:'private/voice.wav',rights:'pending',notes:'Declaration only; never import or assign automatically'}];i.shots[0].assets=['private-voice'];
 try{
  const r=await migrateIntent(i,{draft:true}),{config}=await loadProject(r.directory);assert.equal(config.style,'canvas-2d');assert.equal(config.voice,null);assert.equal(config.words,null);
  const film=await fs.readFile(path.join(dir,'film.js'),'utf8');assert.match(film,/DRAFT PLACEHOLDERS/);assert.match(film,/UNAUTHORED DRAFT/);assert.doesNotMatch(film,/THREE|dimensional\/actor/);
  assert.match(await fs.readFile(path.join(dir,'index.html'),'utf8'),/canvas\/adapter/);await assert.rejects(fs.stat(path.join(dir,'sets.js')),/ENOENT/);await assert.rejects(fs.stat(path.join(dir,'private')),/ENOENT/);
  assert.deepEqual(JSON.parse(await fs.readFile(path.join(dir,'production-intent.json'),'utf8')),r.intent);assert.deepEqual(JSON.parse(await fs.readFile(path.join(dir,'script.json'),'utf8')),[]);assert.deepEqual(await readApprovals(dir),{});
  await assert.rejects(voiceEvidence(dir,config),/real voice path/);
 }finally{await fs.rm(dir,{recursive:true,force:true});}
});
test('Canvas CLI migration is explicit, exclusive and refuses to replace an existing project',async()=>{
 const i=fixture(),inputDir=await fs.mkdtemp(path.join(ROOT,'examples','canvas-migration-cli-')),dir=path.join(ROOT,'projects',i.id);
 try{
  const input=path.join(inputDir,'intent.json');await fs.writeFile(input,JSON.stringify(i));
  let r=spawnSync(process.execPath,['tools/animations.mjs','migrate',input,'--draft'],{cwd:ROOT,encoding:'utf8'});assert.equal(r.status,0,r.stderr);assert.equal(JSON.parse(r.stdout).config.style,'canvas-2d');
  const original=await fs.readFile(path.join(dir,'film.js'),'utf8');r=spawnSync(process.execPath,['tools/animations.mjs','migrate',input,'--draft'],{cwd:ROOT,encoding:'utf8'});assert.equal(r.status,1);assert.equal(await fs.readFile(path.join(dir,'film.js'),'utf8'),original);
 }finally{await fs.rm(inputDir,{recursive:true,force:true});await fs.rm(dir,{recursive:true,force:true});}
});
