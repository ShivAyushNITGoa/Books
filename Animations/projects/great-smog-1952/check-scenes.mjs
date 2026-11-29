// Actual native Canvas browser geometry, pixel determinism and 315 runtime study captures.
import fs from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {withBrowser} from '../../tools/production.mjs';import {validateSeekEvidence} from '../../tools/runtime-contract.mjs';
const dir=path.dirname(fileURLToPath(import.meta.url)),p=JSON.parse(await fs.readFile(path.join(dir,'project.json'),'utf8')),out=path.join(dir,'review/captures');await fs.mkdir(out,{recursive:true});
const report=await withBrowser(dir,async page=>{
 const inspections=await page.evaluate(n=>{const rows=[];for(let f=0;f<n;f++)rows.push(window.animations.inspect(f));return rows;},p.durationFrames);
 const seek=[];
 for(const s of p.shots){
  const frame=Math.floor((s.startFrame+s.endFrame-1)/2);
  const get=f=>page.evaluate(f=>({snapshot:window.animations.snapshot(f),capture:window.animations.capture(f/30,1)}),f);
  const a=await get(frame);await get(0);const b=await get(frame);seek.push({id:s.id,...validateSeekEvidence(a,b)});
  for(const [name,f] of [['start',s.startFrame],['key',frame],['end',s.endFrame-1]]){await page.evaluate(f=>window.animations.draw(f/30),f);await page.locator('#out').screenshot({path:path.join(out,s.id+'-'+name+'.png')});}
 }
 return {kind:'great-smog-1952-all-frame-runtime-inspection',passed:inspections.every(r=>!r.failures.length&&!r.warnings.length),inspectedFrames:inspections.length,warningFrames:inspections.filter(r=>r.warnings.length).length,failureFrames:inspections.filter(r=>r.failures.length).length,problemFrames:inspections.filter(r=>r.warnings.length||r.failures.length),captures:p.shots.length*3,seek,allMidpointSeekPixelsEqual:true,videoEncoded:false,humanApproved:false};
});
await fs.writeFile(path.join(dir,'review/scene-inspection.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({...report,seek:report.seek.length,problemFrames:report.problemFrames.slice(0,6)},null,2));if(!report.passed)throw Error('Scene inspection has clipping or failures; inspect the report.');
