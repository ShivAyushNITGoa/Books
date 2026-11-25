import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {ROOT} from '../tools/server.mjs';
import {schema,validateProject} from '../tools/contracts.mjs';
import {validateShapes,validateCanvasTimeline} from '../engine/canvas/contract.js';
import {scene} from '../templates/canvas-2d/film.js';
test('native Canvas timeline matches the exact project, distinct from 3D/studio styles',()=>{
 const p={...schema(),style:'canvas-2d'};assert.equal(validateProject(p).style,'canvas-2d');assert.equal(validateCanvasTimeline(scene,p),scene);
 for(const mutate of [x=>x.background='transparent',x=>x.shots=[],x=>x.shots[0].id='different',x=>x.shots[0].startFrame=1,x=>x.shots[0].endFrame=149,x=>x.shots[0].frame=null]){
  const bad={...scene,shots:scene.shots.map(s=>({...s}))};mutate(bad);assert.throws(()=>validateCanvasTimeline(bad,p));
 }
});
test('Canvas vector primitives have bounded finite geometry, IDs, text and explicit colors',()=>{
 const valid=scene.shots[0].frame(1).filter(s=>s.id!=='title-card');assert.equal(validateShapes(valid).length,4);assert.deepEqual(validateShapes([]),[]);
 for(const mutate of [x=>x.push(x[0]),x=>x[2].x=NaN,x=>x[2].r=-.1,x=>x[0].text='',x=>x[0].size=3,x=>x[2].fill='url(secret)',x=>x[2].type='brush',x=>x[2].opacity=2,x=>x[2].subject='yes',x=>x[2].foo=1,x=>delete x[1].stroke,x=>x[0].text='a'.repeat(121)]){
  const bad=structuredClone(valid);mutate(bad);assert.throws(()=>validateShapes(bad));
 }
 assert.throws(()=>validateShapes(Array.from({length:501},(_,i)=>({...valid[2],id:String(i)}))));
 const rect={id:'r',type:'rect',x:.1,y:.2,w:.3,h:.4,fill:'#112233'};assert.equal(validateShapes([rect])[0].w,.3);
});
test('Canvas starter is pure-time state, not a flattened character or incremental simulation',()=>{
 const shot=scene.shots[0],first=shot.frame(2);shot.frame(0);assert.deepEqual(shot.frame(2),first);
 assert(first.some(s=>s.subject));assert(!first.some(s=>s.type==='actor'));
});
test('CLI explicitly initializes a Canvas project without voice, estimated words or approvals',async()=>{
 const id='canvas-unit-'+randomUUID(),dir=path.join(ROOT,'projects',id);
 try{
  const r=spawnSync(process.execPath,['tools/animations.mjs','init',id,'--style','canvas-2d'],{cwd:ROOT,encoding:'utf8'});assert.equal(r.status,0,r.stderr);
  const p=validateProject(JSON.parse(await fs.readFile(path.join(dir,'project.json'),'utf8')));assert.equal(p.style,'canvas-2d');assert.equal(p.voice,null);assert.equal(p.words,null);
  assert.deepEqual(JSON.parse(await fs.readFile(path.join(dir,'script.json'),'utf8')),[]);
  await assert.rejects(fs.stat(path.join(dir,'.approvals.json')),/ENOENT/);
  assert.match(await fs.readFile(path.join(dir,'index.html'),'utf8'),/canvas\/adapter/);
  const before=await fs.readFile(path.join(dir,'film.js'),'utf8');
  const again=spawnSync(process.execPath,['tools/animations.mjs','init',id,'--style','canvas-2d'],{cwd:ROOT,encoding:'utf8'});assert.equal(again.status,1);assert.equal(await fs.readFile(path.join(dir,'film.js'),'utf8'),before);
 }finally{await fs.rm(dir,{recursive:true,force:true});}
});
