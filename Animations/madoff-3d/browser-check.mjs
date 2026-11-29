// Run from the extracted toolkit root after copying this project to
// projects/madoff-3d/: node tools/restricted-runtime.mjs projects/madoff-3d/browser-check.mjs
import {withBrowser} from '../../tools/production.mjs';
import {loadProject} from '../../tools/projects.mjs';
import assert from 'node:assert/strict';
const {dir,config}=await loadProject('projects/madoff-3d');
await withBrowser(dir,async page=>{
 const warnings=[];let checked=0;
 // Camera-point checks for major opaque room-envelope boxes. Door/window
 // apertures are deliberately absent. This does not test every prop/near plane.
 const envelope=[
  [[-7.5,-.1,-7],[-7.2,6.6,7]],[[7.2,-.1,-7],[7.5,6.6,7]],
  [[-7.5,6.6,-8.45],[7.5,6.84,8.45]],
  [[-7.345,0,8.10],[-6.695,6.6,8.4]],[[6.695,0,8.10],[7.345,6.6,8.4]],
  [[-6.75,5.74,8.10],[6.75,6.6,8.4]],
  [[-7.5,0,-7.4],[-6.6,6.6,-7.1]],[[-4.7,0,-7.4],[-3.8,6.6,-7.1]],
  [[3.8,0,-7.4],[7.5,6.6,-7.1]],[[-3.85,0,-7.4],[3.85,1.7,-7.1]],[[-3.85,5.5,-7.4],[3.85,6.6,-7.1]],
 ];
 // A continuous move can intentionally point between two subjects at a beat
 // boundary; inspect each intended composition within its beat instead of
 // claiming the arriving subject is already framed at the boundary. The city
 // tower is sampled before the camera turns back towards the office, and the
 // crisis queue near the end of the market-to-queue pan.
 for(const shot of config.shots){
  const ratio=shot.id==='city_glide'?.25:shot.id==='crisis'?.82:.5;
  for(const frame of [Math.floor(shot.startFrame+(shot.endFrame-shot.startFrame-1)*ratio)]){
   const r=await page.evaluate(f=>({inspection:window.animations.inspect(f),camera:window.madoffTaskInspect().camera}),frame);
   assert.deepEqual(r.inspection.failures,[],`${shot.id} frame ${frame}: ${r.inspection.failures.join('; ')}`);
   assert.ok(!envelope.some(([lo,hi])=>lo.every((v,j)=>r.camera[j]>v&&r.camera[j]<hi[j])),`${shot.id} frame ${frame}: camera inside opaque room envelope`);
   warnings.push(...r.inspection.warnings.map(w=>`${shot.id} ${frame}: ${w}`));checked++;
  }
 }
 // Test arm centerlines against the actual desktop box; this is a targeted
 // contact regression, not full-mesh collision certification.
 function clearsDesktop(points){
  for(let i=0;i<2;i++)for(let k=0;k<=50;k++){
   const p=points[i].map((x,j)=>x+(points[i+1][j]-x)*k/50);
   if(p[0]>-2.5&&p[0]<2.5&&p[1]>1.66&&p[1]<1.86&&p[2]>-.65&&p[2]<2.05)return false;
  }
  return true;
 }
 const offers=await page.evaluate(()=>[5.3,5.6,6,6.5].map(original=>{
  const s=window.__madoffPace.map.find(x=>x.sourceStart<=original&&original<=x.sourceEnd);if(!s)throw Error('handoff sample was cut');
  const t=s.newStart+(original-s.sourceStart)*(s.newEnd-s.newStart)/(s.sourceEnd-s.sourceStart);window.animations.draw(t);return {original,...window.madoffTaskInspect()};
 }));
 for(const v of offers){assert.ok(v.offerActive,`missing handoff arm at ${v.original}`);assert.ok(v.offerReachError<1e-6&&v.offerGripDistance<1e-4,`handoff misses prop at ${v.original}: ${v.offerReachError}, ${v.offerGripDistance}`);assert.ok(clearsDesktop(v.offerArmPoints),`handoff arm crosses desktop at ${v.original}`);}
 const tasks=await page.evaluate(()=>{
  const results=[];
  for(const original of [6.3,6.8,7.2,7.6,8,8.4,8.9,9.5]){
   const s=window.__madoffPace.map.find(x=>x.sourceStart<=original&&original<=x.sourceEnd);if(!s)throw Error('task sample was cut');
   const t=s.newStart+(original-s.sourceStart)*(s.newEnd-s.newStart)/(s.sourceEnd-s.sourceStart);window.animations.draw(t);
   results.push({original,...window.madoffTaskInspect()});
  }
  return results;
 });
 for(const v of tasks){
  assert.ok(v.handAttached&&v.stampVisible&&v.handActive,`missing hand/prop at ${v.original}`);
  assert.ok(v.reachError<1e-6,`unreachable stamp at ${v.original}`);assert.ok(v.stampBase>=v.paperTop,`stamp penetrates paper at ${v.original}`);
  assert.ok(clearsDesktop(v.stampArmPoints),`stamp arm crosses desktop at ${v.original}`);
  if(v.original>=6.8&&v.original<=8.9)assert.ok(v.gripDistance<1e-4,`hand misses stamp at ${v.original}`);
 }
 // Check approximate center spacing through the escort. This is a horizontal
 // proxy for body separation, not a full swept-mesh collision test.
 const exit=config.shots.find(s=>s.id==='exit');let spacing=Infinity;
 for(let frame=exit.startFrame;frame<exit.endFrame;frame+=2){
  const v=await page.evaluate(t=>{window.animations.draw(t);return window.madoffTaskInspect();},frame/config.fps),actors=[v.boss,...v.agents];
  for(let i=0;i<actors.length;i++)for(let j=i+1;j<actors.length;j++)spacing=Math.min(spacing,Math.hypot(actors[i][0]-actors[j][0],actors[i][2]-actors[j][2]));
 }
 assert.ok(spacing>1.05,`escort bodies too close: ${spacing}`);
 // Revisit nonsequential positions and compare captured pixels, including task.
 for(const t of [7.2,25,52,73,94]){
  const same=await page.evaluate(t=>{const first=window.animations.capture(t);window.animations.draw(1);return first===window.animations.capture(t);},t);
  assert.equal(same,true,`seek nondeterminism at ${t}`);
 }
 console.log(JSON.stringify({shotSamples:checked,stampSamples:tasks.length,handoffSamples:offers.length,minimumEscortSpacing:spacing,deterministicSeeks:5,warnings},null,2));
});
