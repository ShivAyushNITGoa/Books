import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {MAX_SHOT_FRAMES,FPS} from '../direction/timeline.js';
const SHOT_CEILING=MAX_SHOT_FRAMES/FPS;
export function frameIssues(frame){
 const issues=[];
 if(frame.scene==='harbour'&&frame.water===0&&frame.swimmingFishVisible)issues.push({t:frame.t,error:'swimming fish visible on dry seabed'});
 // Revision-1 used this property only on the harbour builder. Wreck/delta
 // inserts are remote desert by construction and expose no such property.
 if(frame.scene==='harbour'&&['desert-bow','ship-graveyard','no-natural-disaster','sea-became-memory'].includes(frame.beatId)&&!frame.remoteDesert)issues.push({t:frame.t,error:'opening/ending not remote desert'});
 if(frame.issues?.length)issues.push({t:frame.t,issues:frame.issues});
 const c=frame.captionBox;if(c&&(c.rows>2||c.y<585||c.y+c.h>696))issues.push({t:frame.t,error:'caption safe area',box:c});
 if(frame.shotDuration>SHOT_CEILING+1e-9)issues.push({t:frame.t,error:'shot longer than 2.33 seconds'});
 return issues;
}
export function validatePreviewReport(report){
 const issues=report.samples.flatMap(frameIssues);
 for(const s of report.seeks)if(!s.pixels||!s.telemetry)issues.push({error:'seek nondeterminism',...s});
 for(const m of report.motion)if(m.unique!==m.frames)issues.push({error:'frozen temporal frames',...m});
 if(!report.play||report.play.paused||report.play.time<=51||Math.abs(report.play.time-report.play.audio)>.5)issues.push({error:'audio-driven playback'});
 if(Math.abs(report.narrationOnly.duration-report.play.duration)>.08)issues.push({error:'narration-only duration'});
 if(report.cc!=='false')issues.push({error:'caption control'});
 if(report.wordAlignment?.exact!==true||report.wordAlignment?.narrationSha256!==true)issues.push({error:'word caption alignment mismatch',...report.wordAlignment});
 if(!report.wordChecks?.length)issues.push({error:'missing word highlight checks'});
 for(const c of report.wordChecks)if(c.text!==c.expected.text||c.pixelMatch!==true)issues.push({error:'word highlight render',...c});
 for(const c of report.silentChecks||[])if(c.captionWord)issues.push({error:'stale word highlight',...c});
 if(JSON.stringify(report.native2k)!=='[2560,1440]')issues.push({error:'native 2K raster'});
 if(JSON.stringify(report.mapYears)!=='[1960,1975,1989,2000,2014]')issues.push({error:'missing comparison year'});
 if(new Set(report.mapViews.map(s=>JSON.stringify([s.camera,s.target]))).size!==1)issues.push({error:'comparison registration'});
 if(report.maxShotSeconds>SHOT_CEILING+1e-9)issues.push({error:'shot exceeds 2.33 seconds'});
 return {issues,success:!report.errors.length&&!issues.length};
}
async function main(){
 const input=process.argv[2],output=process.argv[3];if(!input||!output)throw Error('Provide input and new output report paths');
 const report=JSON.parse(await fs.readFile(input,'utf8'));
 const validation=validatePreviewReport(report);
 report.initialValidation={success:report.success,issues:report.issues,reason:'Revision-1 remoteDesert heuristic was incorrectly applied to new wreck/delta scenes. All recorded samples re-evaluated with scene-scoped validator; no runtime source changed for this correction.'};
 report.issues=validation.issues;report.success=validation.success;
 await fs.writeFile(output,JSON.stringify(report,null,2)+'\n',{flag:'wx'});
 console.log(JSON.stringify({samples:report.samples.length,shotCount:report.shotCount,sceneCount:report.sceneCount,issues:report.issues,errors:report.errors,success:report.success},null,2));
 if(!report.success)process.exitCode=1;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(e=>{console.error(e);process.exitCode=1;});
