// Real browser/codec smoke for the CLI runner; no speech, AI service or human approval.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {ROOT} from '../tools/server.mjs';
import {schema} from '../tools/contracts.mjs';
import {hash} from '../tools/projects.mjs';
const dir=await fs.mkdtemp(path.join(ROOT,'examples','automation-pipeline-'));
const folder=path.relative(ROOT,dir),evidence={schemaVersion:1,kind:'actual-animation-automation-smoke',startedAt:new Date().toISOString(),passed:false};
async function cli(args,expectedCode=0){
 const result=await new Promise((resolve,reject)=>{
  const child=spawn(process.execPath,['tools/animations.mjs','automate',...args],{cwd:ROOT,env:process.env,stdio:['ignore','pipe','pipe']});
  let stdout='',stderr='';const timer=setTimeout(()=>child.kill('SIGKILL'),180000);
  child.stdout.on('data',b=>stdout+=b);child.stderr.on('data',b=>stderr+=b);
  child.once('error',e=>{clearTimeout(timer);reject(e);});child.once('close',code=>{clearTimeout(timer);resolve({code,stdout,stderr});});
 });
 assert.equal(result.code,expectedCode,result.stderr);return JSON.parse(result.stdout);
}
try{
 await fs.cp(path.join(ROOT,'templates/canvas-2d'),dir,{recursive:true});
 const p={...schema(),id:'automation-pipeline',style:'canvas-2d',width:160,height:284,durationFrames:30,shots:[{id:'opening',startFrame:0,endFrame:30,allowStill:false}]};
 await fs.writeFile(path.join(dir,'project.json'),JSON.stringify(p));
 const film=`export const scene={background:'#173f5f',shots:[{id:'opening',startFrame:0,endFrame:30,frame(t){return [{id:'subject',type:'circle',subject:true,x:.2+.55*t,y:.5,r:.14,fill:'#f4c95d'},{id:'track',type:'line',x:.1,y:.7,x2:.9,y2:.7,stroke:'#2f9e9a',lineWidth:.02}];}}],audio:{events:[{t:.15,name:'boing'}],beds:[],music:{on:false}}};\n`;
 await fs.writeFile(path.join(dir,'film.js'),film);
 const silent=await cli(['run',folder,'--preview','--audio','silent']);
 assert(silent.passed);assert.deepEqual(silent.stages.map(r=>r.id),['preflight','inspect','render','qa']);assert.equal(silent.stages[1].result.frames,30);assert(silent.stages[1].result.pixelDeterministic);assert.equal(silent.stages[3].result.decodedFrames,30);
 const video=path.join(dir,'output/preview.mp4'),firstHash=hash(await fs.readFile(video));
 const exists=await cli(['run',folder,'--preview','--audio','silent'],1);assert.match(exists.error,/Output exists/);assert.equal(hash(await fs.readFile(video)),firstHash);
 const soundtrack=await cli(['run',folder,'--preview','--audio','soundtrack','--overwrite']);assert(soundtrack.passed);assert.equal(soundtrack.audioMode,'soundtrack');
 const lastHash=hash(await fs.readFile(video));
 await fs.writeFile(path.join(dir,'film.js'),film.replace('endFrame:30','endFrame:29'));
 const invalid=await cli(['run',folder,'--preview','--audio','silent','--overwrite'],1);assert.equal(invalid.stages.at(-1).id,'inspect');assert.match(invalid.error,/shot differs from manifest/);assert.equal(hash(await fs.readFile(video)),lastHash);
 await fs.writeFile(path.join(dir,'film.js'),film);
 const final=await cli(['run',folder,'--final'],1);assert.match(final.error,/Missing or stale approval/);assert.equal(final.stages.at(-1).id,'preflight');
 await assert.rejects(fs.stat(path.join(dir,'.approvals.json')),/ENOENT/);await assert.rejects(fs.stat(path.join(dir,'review/automation/run.lock')),/ENOENT/);
 const reports=(await fs.readdir(path.join(dir,'review/automation'))).filter(n=>n.endsWith('.json'));assert.equal(reports.length,5);
 const dimensionalDir=await fs.mkdtemp(path.join(ROOT,'examples','automation-dimensional-'));
 try{
  await fs.cp(path.join(ROOT,'templates/dimensional'),dimensionalDir,{recursive:true});
  const dimensional={...p,id:'automation-dimensional',style:'dimensional'};
  await fs.writeFile(path.join(dimensionalDir,'project.json'),JSON.stringify(dimensional));
  const original=await fs.readFile(path.join(dimensionalDir,'film.js'),'utf8');
  assert(original.includes('run({shots:[{start:0,end:5,'));
  await fs.writeFile(path.join(dimensionalDir,'film.js'),original.replace('run({shots:[{start:0,end:5,','run({shots:[{start:0,end:1,'));
  const r=await cli(['run',path.relative(ROOT,dimensionalDir),'--preview','--audio','silent']);
  assert(r.passed);assert.equal(r.stages[1].result.frames,30);assert(r.stages[1].result.pixelDeterministic);assert.equal(r.stages[3].result.decodedFrames,30);
  evidence.dimensional={passed:true,backend:'dimensional',frames:30,geometry:[160,284],audioMode:'silent',allFrameInspection:true,seekPixelsEqual:true,fullDecodeQAPassed:true,authoredUserFilm:false};
 }finally{await fs.rm(dimensionalDir,{recursive:true,force:true});}
 Object.assign(evidence,{passed:true,backend:'canvas-2d',geometry:[160,284],frames:30,actualCLIExecution:true,inspection:'all frames plus sampled pixel/state seek equality',previewModesPassed:['silent','soundtrack'],fullDecodeQAPassed:true,explicitOverwriteRequired:true,failedInspectionStopsBeforeExport:true,priorOutputPreservedOnPreflightAndInspectionFailure:true,finalWithoutHumanGatesRejected:true,approvalsCreated:false,canvasRunJournals:reports.length,totalRunJournals:reports.length+1,lockReleased:true,
  limits:'Technical synthetic vector, dimensional actor and procedural non-speech audio fixtures only. No natural-language scene generation, speech/TTS/ASR, user-media import, listening, visual acceptance, human approval or final delivery. Temporary project/artifacts removed after verification.'});
}finally{await fs.rm(dir,{recursive:true,force:true});}
evidence.finishedAt=new Date().toISOString();
await fs.writeFile(path.join(ROOT,'docs/evidence/automation-pipeline.json'),JSON.stringify(evidence,null,2)+'\n');console.log(JSON.stringify(evidence,null,2));
