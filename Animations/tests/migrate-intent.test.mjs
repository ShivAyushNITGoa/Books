import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {draftPlan,migrateIntent} from '../tools/migrate-intent.mjs';
import {ROOT} from '../tools/server.mjs';
import {loadProject,voiceEvidence,readApprovals} from '../tools/projects.mjs';
const source=JSON.parse(await fs.readFile(path.join(ROOT,'docs/universal/example-intent.json'),'utf8'));
function draftFixture(){
 const i=structuredClone(source);i.id='draft-test-'+randomUUID();i.answers.durationSeconds=5;i.answers.visualStyle='stylized';
 i.shots=[{id:'opening',startFrame:0,endFrame:75,acceptance:['Replace placeholder with authored action']},{id:'payoff',startFrame:75,endFrame:150,acceptance:['Review the intended payoff']}];return i;
}
test('migration requires explicit draft consent and retains all timeline/intent selections',()=>{
 const i=draftFixture();assert.throws(()=>draftPlan(i),/explicit --draft/);
 const before=structuredClone(i),p=draftPlan(i,{draft:true});assert.deepEqual(i,before);
 assert.equal(p.config.id,i.id);assert.equal(p.config.durationFrames,150);assert.equal(p.config.shots[1].startFrame,75);
 assert.equal(p.intent.answers.previewAudio,'ask');assert.equal(p.productionApproved,false);assert.equal(p.approvalsCreated,false);assert.equal(p.assetsCopied,false);
});
test('migration refuses unsupported backend, appearance, language and duration instead of substitution',()=>{
 for(const mutate of [i=>i.shots[1].overrides={dimension:'2d'},i=>i.answers.visualStyle='technical',i=>i.answers.language='hi-IN',i=>{i.answers.durationSeconds=601;i.shots[1].endFrame=18030;}]){
  const i=draftFixture();mutate(i);assert.throws(()=>draftPlan(i,{draft:true}),/without substitution/);
 }
});
test('created draft loads through root contract without assets, voice, approvals or fabricated words',async()=>{
 const i=draftFixture(),dir=path.join(ROOT,'projects',i.id);
 i.assets=[{id:'private-voice',kind:'voice',path:'private/voice.wav',rights:'pending',notes:'Declared only; must not copy or assign this recording.'}];
 try{
  const r=await migrateIntent(i,{draft:true});const {config}=await loadProject(r.directory);
  assert.equal(config.voice,null);assert.equal(config.words,null);assert.deepEqual(await readApprovals(dir),{});
  assert.deepEqual(JSON.parse(await fs.readFile(path.join(dir,'script.json'),'utf8')),[]);
  assert.deepEqual(JSON.parse(await fs.readFile(path.join(dir,'production-intent.json'),'utf8')),r.intent);
  assert.match(await fs.readFile(path.join(dir,'film.js'),'utf8'),/DRAFT PLACEHOLDERS/);
  assert.equal((await fs.readdir(dir)).some(s=>s.endsWith('.wav')),false);
  await assert.rejects(voiceEvidence(dir,config),/real voice path/);
 }finally{await fs.rm(dir,{recursive:true,force:true});}
});
test('existing project or symlink is never overwritten or cleaned on failed creation',async()=>{
 const i=draftFixture(),dir=path.join(ROOT,'projects',i.id),outside=await fs.mkdtemp(path.join(ROOT,'examples','migration-owner-test-'));
 await fs.mkdir(path.join(ROOT,'projects'),{recursive:true});
 try{
  await fs.mkdir(dir);await fs.writeFile(path.join(dir,'sentinel'),'Keep existing user work');
  await assert.rejects(migrateIntent(i,{draft:true}),/EEXIST/);assert.equal(await fs.readFile(path.join(dir,'sentinel'),'utf8'),'Keep existing user work');
  await fs.rm(dir,{recursive:true});await fs.symlink(outside,dir,'dir');
  await assert.rejects(migrateIntent(i,{draft:true}),/EEXIST/);assert.deepEqual(await fs.readdir(outside),[]);
 }finally{await fs.rm(dir,{force:true,recursive:true});await fs.rm(outside,{force:true,recursive:true});}
});
test('unsupported migration fails before making a destination',async()=>{
 const i=draftFixture();i.shots[1].backend='blender';
 await assert.rejects(migrateIntent(i,{draft:true}),/without substitution/);
 await assert.rejects(fs.stat(path.join(ROOT,'projects',i.id)),/ENOENT/);
});
test('root migration CLI requires draft flag and creates valid unapproved project',async()=>{
 const i=draftFixture(),fixture=await fs.mkdtemp(path.join(ROOT,'examples','migration-cli-test-')),dir=path.join(ROOT,'projects',i.id);
 try{
  const input=path.join(fixture,'intent.json');await fs.writeFile(input,JSON.stringify(i));
  const bad=spawnSync(process.execPath,['tools/animations.mjs','migrate',input],{cwd:ROOT,encoding:'utf8'});assert.equal(bad.status,1);assert.match(bad.stderr,/--draft/);
  const good=spawnSync(process.execPath,['tools/animations.mjs','migrate',input,'--draft'],{cwd:ROOT,encoding:'utf8'});assert.equal(good.status,0,good.stderr);assert.equal(JSON.parse(good.stdout).productionApproved,false);
  const validate=spawnSync(process.execPath,['tools/animations.mjs','validate','projects/'+i.id],{cwd:ROOT,encoding:'utf8'});assert.equal(validate.status,0,validate.stderr);
 }finally{await fs.rm(fixture,{recursive:true,force:true});await fs.rm(dir,{recursive:true,force:true});}
});
