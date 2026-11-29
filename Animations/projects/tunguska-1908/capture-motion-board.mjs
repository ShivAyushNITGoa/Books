// Actual 28-shot Canvas runtime captures; not the proposed SVG boards or a video.
import fs from 'node:fs/promises';
import path from 'node:path';
import {ROOT} from '../../tools/server.mjs';
import {loadProject} from '../../tools/projects.mjs';
import {withBrowser} from '../../tools/production.mjs';
const {dir,config}=await loadProject('projects/tunguska-1908');
const dest=path.join(ROOT,'deliveries/tunguska-1908/implemented-28-shot');await fs.mkdir(dest,{recursive:true});
const rows=await withBrowser(dir,async page=>{
 const result=[];
 for(const s of config.shots){
  const frames=[s.startFrame,Math.round(s.startFrame+(s.endFrame-s.startFrame-1)*.58),s.endFrame-1];
  for(const [i,frame] of frames.entries()){
   const r=await page.evaluate(({frame,fps})=>{const inspection=window.animations.inspect(frame);window.animations.draw(frame/fps);return {inspection,png:document.getElementById('out').toDataURL('image/png')};},{frame,fps:config.fps});
   if(r.inspection.failures.length)throw Error(JSON.stringify(r.inspection));
   const file=s.id+'-'+['start','key','end'][i]+'.png';await fs.writeFile(path.join(dest,file),Buffer.from(r.png.split(',')[1],'base64'));
   result.push({shot:s.id,frame,file,warnings:r.inspection.warnings});
  }
 }
 // Each shot's midpoint must seek identically after visiting the opposite end of the film.
 for(const s of config.shots){const frame=Math.floor((s.startFrame+s.endFrame)/2);const r=await page.evaluate(({frame,fps,last})=>{const a=window.animations.capture(frame/fps);window.animations.draw(last/fps);const b=window.animations.capture(frame/fps);return a===b;},{frame,fps:30,last:config.durationFrames-1});if(!r)throw Error('Seek-pixel mismatch '+s.id);}
 return result;
});
const report={kind:'actual-canvas-28-shot-look-and-motion-boundary-captures',estimatedTiming:true,measuredWordAligned:false,voiceModified:false,humanApproved:false,all28MidpointSeekPixelsEqual:true,captures:rows};
await fs.writeFile(path.join(dest,'capture-report.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({passed:true,shots:28,captures:rows.length,all28MidpointSeekPixelsEqual:true},null,2));
