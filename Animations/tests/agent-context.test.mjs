import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {ROOT} from '../tools/server.mjs';
import {agentContext} from '../tools/agent-context.mjs';

test('provider-neutral context reports actual capabilities/coverage without granting approval',async()=>{
 const a=await agentContext();assert.equal(a.kind,'coding-agent-context');assert.equal(a.manifest.requiredProvider,null);assert.deepEqual(a.manifest.requiredAPIKeys,[]);
 assert.equal(a.manifest.automaticExecution,false);assert.equal(a.manifest.automaticHumanApproval,false);
 assert.equal(a.questions.find(q=>q.key==='previewAudio').choices.at(-1),'ask');
 assert.equal(a.audit.allSourceReviewed,false);assert.equal(a.capabilities.backends.find(b=>b.id==='canvas-2d').status,'available-with-authored-scene');
 a.questions[0].question='Changed copy';assert.notEqual((await agentContext()).questions[0].question,'Changed copy');
 const p=await agentContext('examples/dimensional-demo');assert.equal(p.project.config.style,'dimensional');assert(p.project.sourceFiles.includes('film.js'));
 assert(p.project.gates.every(g=>g.state==='pending'));assert(!JSON.stringify(p.project).includes('reviewer'));
 // The parent exists in both a full checkout and a portable extraction; no legacy sibling dependency.
 await assert.rejects(agentContext('..'),/Outside allowed mount/);
});
test('agent manifest and provider entrypoints point to existing shared instructions',async()=>{
 const manifest=JSON.parse(await fs.readFile(path.join(ROOT,'agent.json'),'utf8'));
 for(const p of [...manifest.instructions,manifest.roadmap,manifest.mediaPolicy,manifest.handoffTemplate])assert((await fs.stat(path.join(ROOT,p))).isFile(),p);
 for(const p of ['../AGENTS.md','../CLAUDE.md','../GEMINI.md','../.github/copilot-instructions.md','CLAUDE.md','GEMINI.md'])assert.match(await fs.readFile(path.join(ROOT,p),'utf8'),/AGENTS.md/);
});
test('discovery CLI works without npm packages or AI provider keys and never prints env secrets',async()=>{
 const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'animations-agent-discovery-'));
 try{
  for(const p of ['tools','capabilities','agent.json','research/audit/progress.json'])await fs.cp(path.join(ROOT,p),path.join(tmp,p),{recursive:true});
  // Deliberately do not copy package.json, node_modules, browser, fonts or models.
  for(const args of [['context'],['capabilities'],['plan','--questions']]){
   const r=spawnSync(process.execPath,['tools/animations.mjs',...args],{cwd:tmp,encoding:'utf8',env:{PATH:process.env.PATH,OPENAI_API_KEY:'DO_NOT_PRINT_SECRET_FIXTURE',ANTHROPIC_API_KEY:'DO_NOT_PRINT_SECRET_FIXTURE',GEMINI_API_KEY:'DO_NOT_PRINT_SECRET_FIXTURE'}});
   assert.equal(r.status,0,r.stderr);JSON.parse(r.stdout);assert(!r.stdout.includes('DO_NOT_PRINT_SECRET_FIXTURE'));
  }
  for(const args of [['context','--unknown'],['context','one','two'],['assets'],['assets','--verify','extra'],['init','bad','--style'],['init','bad','--unsupported']]){
   const r=spawnSync(process.execPath,['tools/animations.mjs',...args],{cwd:tmp,encoding:'utf8'});assert.equal(r.status,1);
  }
 }finally{await fs.rm(tmp,{recursive:true,force:true});}
});
