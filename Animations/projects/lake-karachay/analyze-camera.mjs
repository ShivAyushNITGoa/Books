// Sample real authored camera state, not displayed-device FPS or a word-sync measurement.
import fs from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {shots} from './shot-plan.js';import {shotState} from './film.js';
const dir=path.dirname(fileURLToPath(import.meta.url)),phase=process.argv[2];if(!['before','after'].includes(phase))throw Error('Use before or after');
const policy=JSON.parse(await fs.readFile(path.join(dir,'camera-continuity.json'),'utf8'));
const median=a=>[...a].sort((a,b)=>a-b)[Math.floor(a.length/2)];
const rows=shots.map(s=>{
 const speed=[];for(let f=s.startFrame+1;f<s.endFrame;f++)speed.push(Math.abs(Math.log(shotState(s,f).camera.zoom/shotState(s,f-1).camera.zoom))*30);
 const key=Math.round((s.endFrame-s.startFrame-1)*.62),near=speed.slice(Math.max(1,key-2),Math.min(speed.length-1,key+2));
 const ratio=Math.min(...near)/Math.max(1e-12,median(speed));
 return {id:s.id,startFrame:s.startFrame,endFrame:s.endFrame,medianLogZoomSpeedPerSecond:median(speed),internal62PercentMinimumToMedianRatio:ratio,internalNearPause:ratio<.15};
});
const joins=[];
for(const track of policy.sharedTracks)for(let j=1;j<track.shots.length;j++){
 const a=shots.find(s=>s.id===track.shots[j-1]),b=shots.find(s=>s.id===track.shots[j]),f=b.startFrame;
 const c0=shotState(a,f-2).camera,c1=shotState(a,f-1).camera,c2=shotState(b,f).camera,c3=shotState(b,f+1).camera;
 const left=Math.log(c1.zoom/c0.zoom),join=Math.log(c2.zoom/c1.zoom),right=Math.log(c3.zoom/c2.zoom);
 joins.push({track:track.id,from:a.id,to:b.id,frame:f,logZoomStepBefore:left,logZoomStepAtJoin:join,logZoomStepAfter:right,joinToNeighbourSpeedRatio:Math.abs(join)/Math.max(1e-12,(Math.abs(left)+Math.abs(right))/2),directionReversesAtJoin:Math.sign(left)!==Math.sign(join)||Math.sign(right)!==Math.sign(join)});
}
const report={kind:'camera-motion-continuity-analysis',phase,shots:rows,internalPauseShots:rows.filter(r=>r.internalNearPause).length,sharedPlateJoins:joins,sharedJoinCount:joins.length,maximumSharedJoinSpeedRatio:Math.max(...joins.map(j=>j.joinToNeighbourSpeedRatio)),limits:'Camera-state finite differences at the 30 fps source cadence only. Hard cuts between different plates are intentional; browser load can still skip displayed frames.'};
await fs.mkdir(path.join(dir,'review'),{recursive:true});await fs.writeFile(path.join(dir,'review/camera-'+phase+'.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({phase,shots:rows.length,internalPauseShots:report.internalPauseShots,sharedJoins:joins.length,maximumSharedJoinSpeedRatio:report.maximumSharedJoinSpeedRatio},null,2));
