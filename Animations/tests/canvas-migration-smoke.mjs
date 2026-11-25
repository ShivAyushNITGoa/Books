// Actual browser + full diagnostic encode of explicitly generated 2D placeholders.
import fs from 'node:fs/promises';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import {ROOT} from '../tools/server.mjs';
import {migrateIntent} from '../tools/migrate-intent.mjs';
import {loadProject} from '../tools/projects.mjs';
import {inspectProject,render,qa} from '../tools/production.mjs';
const intent=JSON.parse(await fs.readFile(path.join(ROOT,'docs/universal/example-canvas-intent.json'),'utf8'));intent.id='canvas-draft-smoke-'+randomUUID();
const dir=path.join(ROOT,'projects',intent.id);let result;
try{
 const draft=await migrateIntent(intent,{draft:true});const {config:requested}=await loadProject(draft.directory);assert.equal(requested.style,'canvas-2d');assert.deepEqual([requested.width,requested.height],[1080,1920]);
 const p={...requested,width:160,height:284};await fs.writeFile(path.join(dir,'project.json'),JSON.stringify(p));
 const inspect=await inspectProject(dir,p);assert(inspect.passed&&inspect.pixelDeterministic);assert(inspect.frames.every(r=>r.marks>0));
 const rendered=await render(dir,p,{previewAudio:'silent'});assert.equal(rendered.frames,150);assert.equal(rendered.audioMode,'silent');
 const checked=await qa(dir,p,{mode:'preview',expectedAudio:'silent'});assert(checked.passed);
 await assert.rejects(render(dir,p,{final:true}),/Missing or stale approval: topic/);await assert.rejects(fs.stat(path.join(dir,'.approvals.json')),/ENOENT/);
 const preserved=JSON.parse(await fs.readFile(path.join(dir,'production-intent.json'),'utf8'));assert.equal(preserved.answers.previewAudio,'ask');assert.equal(preserved.shots[1].overrides.visualStyle,'technical');
 result={passed:true,kind:'Actual generated native 2D draft browser/encode/QA diagnostic; no semantic scene authorship or human approval',requestedGeometry:[1080,1920],diagnosticGeometry:[160,284],shots:2,framesEncoded:rendered.frames,sampledFrames:inspect.frames.map(r=>r.frame),actualSeekPixelsEqual:inspect.pixelDeterministic,allFrameInspections:true,fullDecodeQAPassed:true,previewMode:'silent (explicit diagnostic only; intent remains ask)',sourceIntentPreserved:true,voiceAndWordsAssigned:false,assetsCopied:false,approvalsCreated:false,finalGateRequired:true,warnings:[...inspect.frames.flatMap(r=>r.warnings),...rendered.warnings],videoHash:rendered.videoHash};
}finally{await fs.rm(dir,{recursive:true,force:true});}
await fs.writeFile(path.join(ROOT,'docs/evidence/canvas-migration-smoke.json'),JSON.stringify({at:new Date().toISOString(),...result},null,2)+'\n');console.log(JSON.stringify(result,null,2));
