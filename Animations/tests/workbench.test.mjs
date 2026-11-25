import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {ROOT} from '../tools/server.mjs';
import {servePlanner} from '../tools/planner-server.mjs';
import {resolveIntent} from '../tools/intent.mjs';
import {frameCount,fitShots,splitLastShot,editBoundary,removeShot,newIntent,handoff} from '../ui/model.js';
const answers=JSON.parse(await fs.readFile(path.join(ROOT,'docs/universal/example-answers.json'),'utf8'));
test('workbench splits/fits exact integer shot intervals without silently retiming requirements',()=>{
 const a=newIntent(answers),before=structuredClone(a),split=splitLastShot(a.shots);assert.deepEqual(a,before);assert.equal(split.length,2);assert.equal(split[1].startFrame,split[0].endFrame);assert.equal(split[1].endFrame,frameCount(answers));
 split[0].overrides={dimension:'2d',visualStyle:'technical'};const fit=fitShots(split,151);assert.equal(fit[0].endFrame,75);assert.equal(fit[1].endFrame,151);assert.equal(fit[0].overrides.dimension,'2d');
 assert.throws(()=>fitShots(split,1));assert.throws(()=>splitLastShot([{id:'x',startFrame:0,endFrame:1}]));
 const linked=editBoundary(fit,0,60);assert.equal(linked[1].startFrame,60);assert.equal(fit[1].startFrame,75);
 const invalid=editBoundary(fit,0,200);assert.equal(invalid[0].endFrame,200,'Do not silently clamp a creative edit');
});
test('workbench removal preserves coverage and retained shot-specific intent',()=>{
 const shots=fitShots(splitLastShot(newIntent(answers).shots),150);shots[1].backend='canvas-2d';shots[1].assets=['facts'];
 const first=removeShot(shots,0);assert.equal(first[0].startFrame,0);assert.equal(first[0].endFrame,150);assert.equal(first[0].backend,'canvas-2d');assert.deepEqual(first[0].assets,['facts']);
 const last=removeShot(shots,1);assert.equal(last[0].endFrame,150);assert.throws(()=>removeShot(last,0));
});
test('portable workbench handoff preserves preview decisions without approving or claiming privacy review',()=>{
 const intent=newIntent({...answers,previewAudio:'ask'}),resolved=resolveIntent(intent),out=handoff(intent,resolved);
 assert.equal(out.requirements.previewAudio,'ask');assert.equal(out.humanApprovalGranted,false);assert.equal(out.privacyReviewRequired,true);assert.deepEqual(out.blockers,resolved.blockers);assert(out.approvalsStillRequired.includes('delivery'));
});
test('actual workbench HTTP endpoints share strict planning/resolver semantics and expose only UI routes',async()=>{
 const server=await servePlanner();const base='http://127.0.0.1:'+server.port;
 const post=(route,value,extra={})=>fetch(base+route,{method:'POST',headers:{Origin:base,'Content-Type':'application/json','X-Animations-UI':'1',...extra},body:JSON.stringify(value)});
 try{
  const home=await fetch(base+'/');assert.equal(home.status,200);assert.match(await home.text(),/Planning workbench/);assert(!home.headers.get('x-frame-options'));assert.match(home.headers.get('content-security-policy'),/script-src 'self'/);
  const schema=await (await fetch(base+'/api/schema')).json();assert.equal(schema.questions.length,21);assert.equal(schema.defaults.previewAudio,'ask');assert.equal(schema.defaults.rights,'pending');
  for(const p of ['/app.js','/model.js','/style.css'])assert.equal((await fetch(base+p)).status,200);
  for(const p of ['/project.json','/projects/private/project.json','/tools/animations.mjs','/.git/config','/api/execute','/api/render','/api/approve'])assert([400,404].includes((await fetch(base+p)).status),p);
  assert.equal((await fetch(base+'/app.js',{method:'HEAD'})).headers.get('content-type'),'text/javascript; charset=utf-8');
  const intent=newIntent(answers),r=await post('/api/intent',intent);assert.equal(r.status,200);assert.deepEqual(await r.json(),resolveIntent(intent));
  assert.equal((await post('/api/plan',answers)).status,200);
  assert.equal((await post('/api/intent',{...intent,unknown:true})).status,400);
  assert.equal((await post('/api/plan',{...answers,dimension:'4d'})).status,400);
  assert.equal((await post('/api/intent',intent,{Origin:'https://evil.example'})).status,403);
  assert.equal((await post('/api/plan',answers,{'X-Animations-UI':''})).status,403);
  assert.equal((await post('/api/plan',answers,{'Content-Type':'text/plain'})).status,415);
  assert.equal((await fetch(base+'/api/plan',{method:'OPTIONS'})).status,405);
  assert.equal((await post('/api/render',intent)).status,404);
  const headers={Origin:base,'Content-Type':'application/json','X-Animations-UI':'1'};
  assert.equal((await fetch(base+'/api/plan',{method:'POST',headers,body:'{broken'})).status,400);
  assert.equal((await fetch(base+'/api/plan',{method:'POST',headers,body:' '.repeat(270000)})).status,413);
  const chunked=await new Promise((resolve,reject)=>{const req=http.request(base+'/api/plan',{method:'POST',headers},res=>{res.resume();res.on('end',()=>resolve(res.statusCode));});req.on('error',reject);req.write(' '.repeat(150000));req.end(' '.repeat(150000));});assert.equal(chunked,413);
 }finally{await server.close();}
});
