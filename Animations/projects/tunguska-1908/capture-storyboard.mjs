// Capture original authored concept artwork; not an encoded/narrated film or approval.
import fs from 'node:fs/promises';
import path from 'node:path';
import {ROOT} from '../../tools/server.mjs';
import {loadProject} from '../../tools/projects.mjs';
import {withBrowser} from '../../tools/production.mjs';
const {dir,config}=await loadProject('projects/tunguska-1908');
const dest=path.join(ROOT,'deliveries/tunguska-1908/storyboard-frames');await fs.mkdir(dest,{recursive:true});
const cards=await withBrowser(dir,async page=>{
 const result=[];
 for(const s of config.shots){
  const frame=Math.floor(s.startFrame+(s.endFrame-s.startFrame)*.56);
  const evidence=await page.evaluate(({frame,fps})=>{const r=window.animations.inspect(frame);window.animations.draw(frame/fps);return {inspection:r,png:document.getElementById('out').toDataURL('image/png')};},{frame,fps:config.fps});
  if(evidence.inspection.failures.length)throw Error(evidence.inspection.failures.join('; '));
  const file=s.id+'.png';await fs.writeFile(path.join(dest,file),Buffer.from(evidence.png.split(',')[1],'base64'));
  result.push({shot:s.id,conceptFrame:frame,estimatedTimelineSeconds:frame/config.fps,file,warningCount:evidence.inspection.warnings.length});
 }
 return result;
});
await fs.writeFile(path.join(ROOT,'deliveries/tunguska-1908/storyboard-capture.json'),JSON.stringify({kind:'concept-keyframes-not-a-film',cards,wordAligned:false,humanApproved:false},null,2)+'\n');console.log(JSON.stringify({passed:true,cards:cards.length,wordAligned:false},null,2));
