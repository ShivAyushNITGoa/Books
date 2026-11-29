// Run in the extracted toolkit: node tools/restricted-runtime.mjs projects/madoff-3d/camera-check.mjs
// Checks the analytic camera route without rendering a video. Camera point
// clearance is only against selected architecture/desk bounds, not every prop
// or the camera near plane; the live pictures still need visual review.
import {withBrowser} from '../../tools/production.mjs';
import {loadProject} from '../../tools/projects.mjs';
import assert from 'node:assert/strict';
const {dir,config}=await loadProject('projects/madoff-3d');
const fps=config.fps, bounds=config.shots.map(s=>[s.startFrame/fps,s.endFrame/fps]);
const boxes=[
 ['left wall',[-7.5,-.1,-7],[-7.2,6.6,7]],['right wall',[7.2,-.1,-7],[7.5,6.6,7]],
 ['ceiling',[-7.5,6.6,-8.45],[7.5,6.84,8.45]],
 ['front left',[-7.345,0,8.10],[-6.695,6.6,8.4]],['front right',[6.695,0,8.10],[7.345,6.6,8.4]],
 ['front lintel',[-6.75,5.74,8.10],[6.75,6.6,8.4]],
 ['back left',[-7.5,0,-7.4],[-6.6,6.6,-7.1]],['door right',[-4.7,0,-7.4],[-3.8,6.6,-7.1]],
 ['back right',[3.8,0,-7.4],[7.5,6.6,-7.1]],['window base',[-3.85,0,-7.4],[3.85,1.7,-7.1]],
 ['window lintel',[-3.85,5.5,-7.4],[3.85,6.6,-7.1]],['desk',[-2.5,0,-.65],[2.5,1.86,2.05]],
 ['city tower',[-5.3,0,-23],[-3.1,10,-21]],
 ['hall left',[-6.915,0,-15.15],[-6.745,6,-7.05]],['hall right',[-4.555,0,-15.15],[-4.385,6,-7.05]],
];
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const degrees=(a,b)=>2*Math.acos(Math.min(1,Math.abs(a.reduce((sum,v,i)=>sum+v*b[i],0))))*180/Math.PI;
await withBrowser(dir,async page=>{
 const data=await page.evaluate(({frames,fps,bounds})=>{
  const all=Array.from({length:frames},(_,i)=>window.madoffCameraAt(i/fps));
  const transitions=[];
  for(let i=1;i<bounds.length;i++){
   const b=bounds[i][0],half=Math.min(.7,(bounds[i-1][1]-bounds[i-1][0])*.42,(bounds[i][1]-bounds[i][0])*.42);
   for(const t of [b-half,b,b+half])transitions.push([t,window.madoffCameraAt(t-1e-5),window.madoffCameraAt(t+1e-5)]);
  }
  return {all,transitions};
 },{frames:config.durationFrames,fps,bounds});
 let maxStep=0,maxTurn=0;
 for(let i=0;i<data.all.length;i++){
  const p=data.all[i];assert.ok([...p.position,...p.rotation,p.fov].every(Number.isFinite),`non-finite pose at frame ${i}`);
  assert.ok(Math.abs(Math.hypot(...p.rotation)-1)<1e-6,`invalid camera quaternion at frame ${i}`);
  for(const [name,lo,hi] of boxes)assert.ok(!lo.every((v,j)=>p.position[j]>v&&p.position[j]<hi[j]),`camera point in ${name} at frame ${i}`);
  if(i){maxStep=Math.max(maxStep,distance(p.position,data.all[i-1].position));maxTurn=Math.max(maxTurn,degrees(p.rotation,data.all[i-1].rotation));}
 }
 assert.ok(maxStep<.45,`camera moves ${maxStep}m in one frame`);
 assert.ok(maxTurn<7,`camera turns ${maxTurn} degrees in one frame`);
 for(const [t,a,b] of data.transitions){
  assert.ok(distance(a.position,b.position)<.002,`position discontinuity at ${t}`);
  assert.ok(degrees(a.rotation,b.rotation)<.03,`rotation discontinuity at ${t}`);
  assert.ok(Math.abs(a.fov-b.fov)<.01,`lens discontinuity at ${t}`);
 }
 console.log(JSON.stringify({frames:data.all.length,boundaries:bounds.length-1,transitionEdges:data.transitions.length,maxMetersPerFrame:maxStep,maxDegreesPerFrame:maxTurn,selectedEnvelopeCollisions:0},null,2));
});
