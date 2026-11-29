// Verify the actual rendered native geometry uses the new continuous camera,
// not merely that the direction table contains smooth numbers.
import fs from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {withBrowser} from '../../tools/production.mjs';
const dir=path.dirname(fileURLToPath(import.meta.url));
const result=await withBrowser(dir,async page=>page.evaluate(async()=>{
 const {shots}=await import('./shot-plan.js'),{shotState}=await import('./film.js'),{projectPoint}=await import('./direction-math.js');
 const policy=await(await fetch('./camera-continuity.json')).json();
 const probes={
  'shore-approach':{point:[300,563],plane:.65,fill:'#27434b'},
  'mayak-truck':{point:[140,510],plane:.3,fill:'#19323d'},
  'into-sediment':{point:[140,576],plane:.65,fill:'#574b3c'},
  'regional-spread':{point:[200+153*1.05*.53,510],plane:.65,fill:'#27434b'},
  'containment-to-stewardship':{point:[140,576],plane:.65,fill:'#574b3c'},
  'final-pullback':{point:[200+153*1.05*.53,510],plane:.65,fill:'#27434b'}
 };
 const checks=[];let maximumVertexError=0;
 for(const track of policy.sharedTracks)for(let i=1;i<track.shots.length;i++){
  const a=shots.find(s=>s.id===track.shots[i-1]),b=shots.find(s=>s.id===track.shots[i]),probe=probes[track.id],samples=[];
  for(const frame of [b.startFrame-2,b.startFrame-1,b.startFrame,b.startFrame+1]){
   const s=frame<b.startFrame?a:b,c=shotState(s,frame).camera,expected=projectPoint(probe.point,c,probe.plane).map((v,i)=>v/(i?960:540));
   const shapes=window.animations.snapshot(frame).map(entries=>Object.fromEntries(entries));
   const candidates=shapes.filter(s=>s.type==='path'&&s.fill===probe.fill).flatMap(s=>s.points);
   const error=Math.min(...candidates.map(v=>Math.hypot(v[0]-expected[0],v[1]-expected[1])));
   maximumVertexError=Math.max(maximumVertexError,error);if(error>1e-8)throw Error('Rendered camera differs from the continuous track: '+track.id+' frame '+frame+' error '+error);
   samples.push({frame,zoom:c.zoom,expectedVertex:expected,nearestRenderedVertexError:error});
  }
  checks.push({track:track.id,from:a.id,to:b.id,samples});
 }
 return {passed:true,kind:'actual-rendered-camera-continuity-browser-check',sharedJoins:checks.length,renderedFrameProbes:checks.length*4,maximumVertexError,checks,limits:'Native scene geometry at source-frame cadence; does not remove editorial cuts between different plates or guarantee browser display FPS.'};
}));
await fs.writeFile(path.join(dir,'review/camera-browser-check.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({...result,checks:result.checks.length},null,2));
