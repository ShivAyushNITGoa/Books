// Local CPU draw benchmark, not audio synchronization, device certification or final QA.
import fs from 'node:fs/promises';
import path from 'node:path';
import {withBrowser} from '../../tools/production.mjs';
import {loadProject} from '../../tools/projects.mjs';
const {dir,config}=await loadProject('projects/tunguska-1908');
const label=process.argv[2]||'current';if(!/^[a-z0-9-]+$/.test(label))throw Error('Bad label');
const data=await withBrowser(dir,async page=>page.evaluate(durationFrames=>{
 const ms=[];for(let i=0;i<196;i++){
  const f=(i*977)%durationFrames,t=performance.now();window.animations.draw(f/30);if(i>=28)ms.push(performance.now()-t);
 }
 const a=[...ms].sort((a,b)=>a-b);return {samples:ms.length,meanMs:ms.reduce((a,b)=>a+b,0)/ms.length,p50Ms:a[Math.floor(a.length*.5)],p95Ms:a[Math.floor(a.length*.95)],maxMs:a.at(-1)};
},config.durationFrames));
const target=path.join(dir,'review/timing/draw-benchmark-'+label+'.json');await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,JSON.stringify({kind:'same-environment-native-canvas-CPU-draw-benchmark',label,...data,limits:'Synchronous CPU draw timings only, not audio/phrase alignment or displayed FPS.'},null,2)+'\n');console.log(JSON.stringify({label,...data},null,2));
