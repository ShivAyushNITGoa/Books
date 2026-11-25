// Real Chromium fixtures for the adapter seam, NOT an available Canvas production backend.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {ROOT} from '../tools/server.mjs';
import {schema} from '../tools/contracts.mjs';
import {inspectProject,withBrowser} from '../tools/production.mjs';
await fs.mkdir(path.join(ROOT,'projects'),{recursive:true});
const dir=await fs.mkdtemp(path.join(ROOT,'projects','runtime-contract-smoke-'));
const config={...schema(),id:'runtime-contract-fixture',width:160,height:284,durationFrames:30,shots:[{id:'fixture',startFrame:0,endFrame:30}]};
function html(mode){return `<!doctype html><canvas id="out" width="160" height="284"></canvas><script>
const c=document.getElementById('out'),ctx=c.getContext('2d');let calls=0;
function draw(t){calls++;ctx.fillStyle='#173f5f';ctx.fillRect(0,0,160,284);ctx.fillStyle='#f4c95d';ctx.fillRect(20+t*40,60,70,90);${mode==='stateful'?"ctx.fillStyle='rgb('+((calls*19)%255)+',90,130)';ctx.fillRect(10,10,100,30);":''}}
window.animations={version:${mode==='version'?'2':'1'},style:'dimensional',duration:1,draw,
 capture(t){draw(t);return c.toDataURL('image/jpeg',.94)},
 inspect(frame){draw(frame/30);return {frame,checks:1,marks:1,failures:[],warnings:[]}},
 cues(){return {dur:1,events:[],beds:[],music:{on:false}}},snapshot(frame){draw(frame/30);return []}};
${mode==='methods'?"delete window.animations.capture;":''}
window.animationsReady=true;</script>`;}
let accepted=false;
try{
 await fs.writeFile(path.join(dir,'project.json'),JSON.stringify(config));
 for(const [mode,pattern] of [['version',/adapter version/],['methods',/adapter methods/]]){
  await fs.writeFile(path.join(dir,'index.html'),html(mode));
  await assert.rejects(withBrowser(dir,async()=>{accepted=true;}),pattern);
 }
 assert.equal(accepted,false,'Malformed adapter must fail before a production callback');
 await fs.writeFile(path.join(dir,'index.html'),html('stateful'));
 await assert.rejects(inspectProject(dir,config),/pixels are not seek deterministic/);
 await fs.writeFile(path.join(dir,'index.html'),html('deterministic'));
 const report=await inspectProject(dir,config);assert(report.pixelDeterministic);assert.equal(report.frames.length,3);
 await fs.writeFile(path.join(ROOT,'docs/evidence/runtime-contract-smoke.json'),JSON.stringify({at:new Date().toISOString(),passed:true,kind:'Actual browser protocol fixtures, not a new production renderer',diagnosticGeometry:[160,284],wrongVersionRejected:true,missingMethodRejected:true,productionCallbackNotInvokedForMalformedAdapter:!accepted,emptySnapshotsWithStatefulPixelsRejected:true,pureTimePixelsAccepted:true,sampledFrames:report.frames.map(r=>r.frame),seekCaptureBytes:report.seekCaptureBytes},null,2)+'\n');
 console.log('PASS: malformed browser adapters and hidden pixel state rejected; pure-time fixture accepted');
}finally{await fs.rm(dir,{recursive:true,force:true});}
