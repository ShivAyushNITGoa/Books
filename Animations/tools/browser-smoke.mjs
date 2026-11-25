// Real browser smoke test; no fabricated visual approval, voice or delivery.
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs/promises';
import {ROOT} from './server.mjs';
import {loadProject} from './projects.mjs';
import {withBrowser} from './production.mjs';
const {dir,config}=await loadProject('examples/dimensional-demo');
const result=await withBrowser(dir,async page=>{
 const stats=await page.evaluate(async()=>{
  const core=await import('engine/core.js');
  const report={version:window.animations.version,style:window.animations.style,shots:window.__shots.length,dimensions:[core.W,core.H],actors:[],badGeometry:0,inspection:[]};
  for(const stage of new Set(window.__shots.map(s=>s.stage)))stage.scene.traverse(o=>{
   if(o.name.startsWith('actor:'))report.actors.push(o.name);
   const a=o.geometry?.attributes.position?.array;if(a&&!Array.from(a).every(Number.isFinite))report.badGeometry++;
  });
  for(const f of [0,74,149])report.inspection.push(window.animations.inspect(f));
  const a=window.animations.snapshot(90);window.animations.snapshot(5);const b=window.animations.snapshot(90);report.seekDeterministic=JSON.stringify(a)===JSON.stringify(b);
  try{window.check(2,1,0);}catch{report.invalidRangeRejected=true;}
  const url=window.animations.capture(2);report.jpegBytes=atob(url.split(',')[1]).length;
  return report;
 });
 assert.equal(stats.version,1);assert.equal(stats.style,'dimensional');assert.deepEqual(stats.dimensions,[360,640]);assert.deepEqual(stats.actors,['actor:engineer']);assert.equal(stats.badGeometry,0);assert(stats.seekDeterministic);assert(stats.invalidRangeRejected);assert(stats.jpegBytes>1000);
 for(const r of stats.inspection){assert.equal(r.failures.length,0);assert(r.checks>0);assert(r.marks>0);}
 return {passed:true,kind:'actual headless browser; no human aesthetic approval',...stats};
});
const report=path.join(ROOT,'docs/evidence/browser-smoke.json');await fs.mkdir(path.dirname(report),{recursive:true});await fs.writeFile(report,JSON.stringify({at:new Date().toISOString(),...result},null,2)+'\n');
console.log(JSON.stringify(result,null,2));
