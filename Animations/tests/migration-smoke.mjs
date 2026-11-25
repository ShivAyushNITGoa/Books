// Real browser readiness/seek checks of explicitly generated draft placeholders, not creative acceptance.
import fs from 'node:fs/promises';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import {ROOT} from '../tools/server.mjs';
import {migrateIntent} from '../tools/migrate-intent.mjs';
import {loadProject} from '../tools/projects.mjs';
import {inspectProject,withBrowser,render} from '../tools/production.mjs';
const value=JSON.parse(await fs.readFile(path.join(ROOT,'docs/universal/example-intent.json'),'utf8'));
value.id='migration-smoke-'+randomUUID();value.answers.durationSeconds=5;value.answers.visualStyle='stylized';
value.shots=[{id:'opening',startFrame:0,endFrame:75,acceptance:['Replace draft with authored opening']},{id:'payoff',startFrame:75,endFrame:150,acceptance:['Replace draft with authored payoff']}];
const dir=path.join(ROOT,'projects',value.id);let result;
try{
 const draft=await migrateIntent(value,{draft:true});let {config}=await loadProject(draft.directory);
 // Downsample this diagnostic only; original migration obeyed the requested 1080x1920 geometry.
 assert.equal(config.width,1080);assert.equal(config.height,1920);
 config={...config,width:160,height:284};await fs.writeFile(path.join(dir,'project.json'),JSON.stringify(config));
 const report=await inspectProject(dir,config);assert(report.passed);assert(report.deterministic);
 const browser=await withBrowser(dir,async page=>{
  const a=await page.evaluate(()=>window.animations.capture(2.5));
  await page.evaluate(()=>window.animations.draw(0));
  const b=await page.evaluate(()=>window.animations.capture(2.5));assert.equal(a,b,'Out-of-order seek must preserve actual pixels');
  return {jpegBytes:Buffer.from(a.split(',')[1],'base64').length};
 });
 assert(browser.jpegBytes>1000);
 await assert.rejects(render(dir,config,{final:true}),/Missing or stale approval: topic/);
 await assert.rejects(fs.stat(path.join(dir,'.approvals.json')),/ENOENT/);
 result={passed:true,kind:'Actual browser test of unapproved draft placeholders, not scene authorship or human acceptance',sourceRequestedGeometry:[1080,1920],diagnosticGeometry:[160,284],shots:2,sampledFrames:report.frames.map(r=>r.frame),actualSeekPixelsEqual:true,jpegBytes:browser.jpegBytes,finalGateRequired:true,approvalsCreated:false,warnings:report.frames.flatMap(r=>r.warnings)};
}finally{await fs.rm(dir,{recursive:true,force:true});}
await fs.writeFile(path.join(ROOT,'docs/evidence/migration-smoke.json'),JSON.stringify({at:new Date().toISOString(),...result},null,2)+'\n');console.log(JSON.stringify(result,null,2));
