import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {randomUUID} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {ROOT} from '../tools/server.mjs';
import {schema} from '../tools/contracts.mjs';
import {fingerprint,hash} from '../tools/projects.mjs';
import {automationPlan,automationStatus,parseAutomationOptions,executeAutomation,runAutomation} from '../tools/automation.mjs';
const source=JSON.parse(await fs.readFile(path.join(ROOT,'docs/universal/example-canvas-intent.json'),'utf8'));
const options={final:false,overwrite:false,previewAudio:'silent'};
async function fixture(fn){
 const dir=await fs.mkdtemp(path.join(ROOT,'examples','automation-unit-'));
 try{
  await fs.cp(path.join(ROOT,'templates/canvas-2d'),dir,{recursive:true});
  const config={...schema(),id:'automation-unit',style:'canvas-2d',width:160,height:284};
  await fs.writeFile(path.join(dir,'project.json'),JSON.stringify(config));
  const calls=[],state={};
  // Deliberate test doubles: no browser/codec/voice evidence is claimed here.
  const production={
   async inspectProject(d,p,o){calls.push('inspect');assert.equal(o.all,true);return {passed:true,scope:'all-frames',frames:Array.from({length:p.durationFrames},(_,i)=>i),deterministic:true,pixelDeterministic:true};},
   async render(d,p,o){calls.push('render');assert.deepEqual(o,{...options,overwrite:o.overwrite});await fs.writeFile(path.join(d,'output/preview.mp4'),'UNIT TEST NOT VIDEO');state.hash=hash(Buffer.from('UNIT TEST NOT VIDEO'));return {passed:true,fingerprint:await fingerprint(d,p),mode:'preview',audioMode:'silent',video:'output/preview.mp4',videoHash:state.hash,frames:p.durationFrames};},
   async qa(d,p,o){calls.push('qa');assert.deepEqual(o,{mode:'preview',expectedAudio:'silent'});return {passed:true,fingerprint:await fingerprint(d,p),mode:'preview',audioMode:'silent',videoHash:state.hash,decodedFrames:p.durationFrames,warnings:['simulated test only']};}
  };
  await fn({dir,config,folder:path.relative(ROOT,dir),calls,production,state});
 }finally{await fs.rm(dir,{recursive:true,force:true});}
}
test('automation plan preserves independent intent, shot overrides and explicit unknown audio without execution',()=>{
 const before=structuredClone(source),plan=automationPlan(source);
 assert.deepEqual(source,before);assert.equal(plan.draft.supported,true);assert.equal(plan.resolution.intent.answers.previewAudio,'ask');
 assert.match(plan.tasks.find(t=>t.id==='preview').action,/Ask/);assert.equal(plan.tasks.find(t=>t.id==='preview').command.at(-1),'<confirmed-audio-mode>');
 assert.equal(plan.requirements.shots[1].overrides.visualStyle,'technical');assert.equal(plan.productionApproved,false);assert.equal(plan.canRenderAutomatically,false);
});
test('mixed/unsupported draft is a blocker, not silent backend substitution',()=>{
 const i=structuredClone(source);i.shots[1].backend='dimensional-three';i.shots[1].overrides={dimension:'3d',visualStyle:'stylized'};
 const plan=automationPlan(i);assert.equal(plan.draft.supported,false);assert.equal(plan.draft.command,null);assert.match(plan.draft.reason,/Mixed renderer/);
});
test('script-only narration handoff is retained, not executed or treated as measured',()=>{
 const i=structuredClone(source);Object.assign(i.answers,{audioInput:'script-only',voiceSource:'generate',narration:'synthetic',previewAudio:'with-audio'});
 const p=automationPlan(i),audio=p.resolution.audio.scriptToAudio;
 assert.equal(audio.audioGenerated,false);assert.equal(audio.alignmentMeasured,false);assert.equal(audio.executionSupported,false);
 assert.notEqual(p.tasks.find(t=>t.id==='preview').command.at(-1),'silent');
});
test('automation requires explicit mode/audio and rejects duplicate/unknown flags',()=>{
 for(const args of [[],['--preview'],['--final','--preview'],['--audio','silent'],['--preview','--audio','wrong'],['--final','--audio','silent'],['--final','--overwrite','--overwrite'],['--final','--exec','anything']])assert.throws(()=>parseAutomationOptions(args));
 assert.deepEqual(parseAutomationOptions(['--preview','--audio','silent']),options);
 assert.deepEqual(parseAutomationOptions(['--final']),{final:true,overwrite:false,previewAudio:'silent'});
});
test('mocked sequential execution journals each stage and never creates approvals',async()=>fixture(async({dir,folder,calls,production})=>{
 const r=await executeAutomation(folder,options,{production});assert.deepEqual(calls,['inspect','render','qa']);assert.equal(r.passed,true);assert.equal(r.productionApproved,false);
 assert.deepEqual(r.stages.map(s=>s.status),['passed','passed','passed','passed']);assert.deepEqual(JSON.parse(await fs.readFile(path.join(dir,r.report),'utf8')),r);
 await assert.rejects(fs.stat(path.join(dir,'.approvals.json')),/ENOENT/);await assert.rejects(fs.stat(path.join(dir,'review/automation/run.lock')),/ENOENT/);
}));
test('failed inspection stops render/QA, records failure and releases lock',async()=>fixture(async({dir,folder,calls,production})=>{
 production.inspectProject=async()=>{calls.push('inspect');throw Error('bad geometry');};
 await assert.rejects(executeAutomation(folder,options,{production}),e=>{assert.equal(e.report.stages.at(-1).id,'inspect');assert.equal(e.report.passed,false);return /bad geometry/.test(e.message);});
 assert.deepEqual(calls,['inspect']);await assert.rejects(fs.stat(path.join(dir,'review/automation/run.lock')),/ENOENT/);
}));
test('false QA and artifact mutation cannot become successful automation',async()=>{
 for(const mutate of ['failed','changed-artifact','wrong-mode'])await fixture(async({dir,folder,production})=>{
  const original=production.qa;production.qa=async(...args)=>{const r=await original(...args);if(mutate==='failed')r.passed=false;if(mutate==='changed-artifact')await fs.writeFile(path.join(dir,'output/preview.mp4'),'changed');if(mutate==='wrong-mode')r.audioMode='mix';return r;};
  await assert.rejects(executeAutomation(folder,options,{production}),e=>{assert.equal(e.report.stages.at(-1).status,'failed');return /QA failed|Artifact changed/.test(e.message);});
 });
});
test('changing sources during inspection prevents export',async()=>fixture(async({dir,folder,calls,production})=>{
 const original=production.inspectProject;production.inspectProject=async(...args)=>{const r=await original(...args);await fs.appendFile(path.join(dir,'film.js'),'\n// changed');return r;};
 await assert.rejects(executeAutomation(folder,options,{production}),/Sources changed/);assert.deepEqual(calls,['inspect']);
}));
test('final and narrated preview fail preflight before invoking production without actual evidence',async()=>fixture(async({folder,calls,production})=>{
 await assert.rejects(executeAutomation(folder,{final:true,overwrite:false,previewAudio:'silent'},{production}),/Missing or stale approval/);
 await assert.rejects(executeAutomation(folder,{...options,previewAudio:'narration'},{production}),/real voice/);assert.deepEqual(calls,[]);
 const status=await automationStatus(folder);assert.equal(status.finalPreflightPassed,false);assert.equal(status.productionApproved,false);assert(status.finalPreflightBlockers.length>=2);
}));
test('runner refuses existing exports before inspection unless overwrite is explicit',async()=>fixture(async({dir,folder,production,calls})=>{
 await fs.mkdir(path.join(dir,'output'));await fs.writeFile(path.join(dir,'output/preview.mp4'),'old');
 await assert.rejects(executeAutomation(folder,options,{production}),/Output exists/);assert.deepEqual(calls,[]);assert.equal(await fs.readFile(path.join(dir,'output/preview.mp4'),'utf8'),'old');
}));
test('runner refuses source/output/report symlinks and concurrent automation lock',async()=>{
 for(const target of ['review','output','source','qa','lock'])await fixture(async({dir,folder,production,calls})=>{
  const elsewhere=await fs.mkdtemp(path.join(os.tmpdir(),'animation-safety-'));
  try{
   if(target==='source')await fs.symlink(path.join(ROOT,'agent.json'),path.join(dir,'unsafe.json'));
   else if(target==='lock'){await fs.mkdir(path.join(dir,'review/automation/run.lock'),{recursive:true});}
   else if(target==='qa'){await fs.mkdir(path.join(dir,'review'));await fs.symlink(path.join(elsewhere,'qa.json'),path.join(dir,'review/qa.json'));}
   else await fs.symlink(elsewhere,path.join(dir,target));
   await assert.rejects(executeAutomation(folder,options,{production}),/real directory|Symlink|locked|non-regular/);assert.deepEqual(calls,[]);assert.deepEqual(await fs.readdir(elsewhere),[]);
  }finally{await fs.rm(elsewhere,{recursive:true,force:true});}
 });
});
test('new draft command remains explicit, exclusive and source-only',async()=>{
 const inputDir=await fs.mkdtemp(path.join(ROOT,'examples','automation-input-')),i=structuredClone(source);i.id='automation-'+randomUUID();const dir=path.join(ROOT,'projects',i.id);
 try{
  const file=path.join(inputDir,'intent.json');await fs.writeFile(file,JSON.stringify(i));
  await assert.rejects(runAutomation(['draft',file]),/--draft/);
  const r=await runAutomation(['draft',file,'--draft']);assert.equal(r.approvalsCreated,false);assert.equal(r.plan.requirements.id,i.id);
  assert.deepEqual(JSON.parse(await fs.readFile(path.join(dir,'script.json'),'utf8')),[]);await assert.rejects(fs.stat(path.join(dir,'.approvals.json')),/ENOENT/);
  await assert.rejects(runAutomation(['draft',file,'--draft']),/EEXIST/);
 }finally{await fs.rm(inputDir,{recursive:true,force:true});await fs.rm(dir,{recursive:true,force:true});}
});
test('CLI and skill wrapper expose same JSON contract and failed runs exit nonzero',async()=>fixture(async({folder})=>{
 for(const script of ['tools/animations.mjs','skills/animation-automation/scripts/animations.mjs']){
  const r=spawnSync(process.execPath,[script,'automate','describe'],{cwd:ROOT,encoding:'utf8'});assert.equal(r.status,0,r.stderr);assert.equal(JSON.parse(r.stdout).provider,null);
 }
 const r=spawnSync(process.execPath,['tools/animations.mjs','automate','run',folder,'--final'],{cwd:ROOT,encoding:'utf8'});assert.equal(r.status,1);const report=JSON.parse(r.stdout);assert.equal(report.passed,false);assert.equal(report.stages[0].status,'failed');
}));
test('discovery/plan are Node-only, offline and do not leak provider environment values',async()=>{
 const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'automation-discovery-'));
 try{
  for(const name of ['tools','capabilities','agent.json'])await fs.cp(path.join(ROOT,name),path.join(tmp,name),{recursive:true});
  await fs.writeFile(path.join(tmp,'intent.json'),JSON.stringify(source));
  for(const args of [['describe'],['plan','intent.json']]){
   const r=spawnSync(process.execPath,['tools/animations.mjs','automate',...args],{cwd:tmp,encoding:'utf8',env:{PATH:process.env.PATH,OPENAI_API_KEY:'PRIVATE_TEST_VALUE'}});
   assert.equal(r.status,0,r.stderr);JSON.parse(r.stdout);assert(!r.stdout.includes('PRIVATE_TEST_VALUE'));
  }
  for(const args of [['plan','intent.json','--run'],['run','anything'],['describe','extra'],['status'],['bogus']]){
   const r=spawnSync(process.execPath,['tools/animations.mjs','automate',...args],{cwd:tmp,encoding:'utf8'});assert.equal(r.status,1);
  }
 }finally{await fs.rm(tmp,{recursive:true,force:true});}
});
test('partial inspection evidence is rejected even if it claims passed',async()=>{
 for(const change of [r=>r.frames.pop(),r=>r.pixelDeterministic=false,r=>r.scope='sampled'])await fixture(async({folder,production,calls})=>{
  const original=production.inspectProject;production.inspectProject=async(...args)=>{const r=await original(...args);change(r);return r;};
  await assert.rejects(executeAutomation(folder,options,{production}),/complete all-frame\/seek/);assert.deepEqual(calls,['inspect']);
 });
});
test('explicit overwrite reruns every stage and preserves distinct journals rather than skipping old passes',async()=>fixture(async({dir,folder,production,calls})=>{
 const a=await executeAutomation(folder,options,{production});
 const b=await executeAutomation(folder,{...options,overwrite:true},{production});
 assert.deepEqual(calls,['inspect','render','qa','inspect','render','qa']);assert.notEqual(a.id,b.id);
 assert.equal((await fs.readdir(path.join(dir,'review/automation'))).filter(n=>n.endsWith('.json')).length,2);
}));
test('skill entrypoint and agent manifest remain discoverable and reference the actual implementation',async()=>{
 const manifest=JSON.parse(await fs.readFile(path.join(ROOT,'agent.json'),'utf8'));
 assert.equal(manifest.automaticExecution,false);assert.equal(manifest.automaticHumanApproval,false);
 const skill=manifest.skills.find(s=>s.name==='animation-automation');assert(skill);
 const text=await fs.readFile(path.join(ROOT,skill.entrypoint),'utf8');assert.match(text,/^---\nname: animation-automation\ndescription:/);assert.match(text,/script-only/);assert.match(text,/per-request/);
 assert.equal(skill.automaticProviderExecution,false);assert((await fs.stat(path.join(ROOT,skill.reference))).isFile());
});
