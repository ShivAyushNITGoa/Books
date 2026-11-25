import {BEATS} from './beats.js';
import {lensFor} from './lenses.js';
// "HOW HUMANS CROSSED INTO AN UNKNOWN WORLD" — medium pace, smooth & professional.
// Medium pace: longer shots (56 frames ≈ 2.33 s) with calmer camera travel
// (SPEED_SCALE .55), so each shot breathes and the camera movement is smooth
// and filmic rather than rapid. The monotonic smoothstep easing keeps every
// move smooth — no rolling (the render loop uses lookAt, roll is always zero)
// and no pendulum (each corridor is a one-way linear move that never reverses
// and never revolves around a point).
export const FPS=24,MAX_SHOT_FRAMES=56,SPEED_SCALE=.55;
export const MAP_CAMERA={position:[0,40,1.001],target:[0,0,1],fov:43};
// Map scenes use a fixed aim so the camera never rotates over the map.
// 21 unique scenes distributed across all beats so no scene repeats in a
// clustered way — each beat opens with its thematic primary scene, and the
// remaining shots cycle through the broader pool for variety.
const coverage={
 'frozen-opening':['frozen-earth','tundra-fog','tundra-night'],
 'the-land-between':['beringia','glacial-valley','prehistoric-forest'],
 'following-food':['mammoth-plains','river-crossing','volcanic-steppe'],
 'back-to-ice-age':['frozen-earth','ice-sheets','tundra-fog'],
 'glaciers-and-seas':['ice-sheets','glacial-valley','glacial-cave'],
 'beringia-emerges':['beringia','coastline','prehistoric-forest'],
 'giant-land-bridge':['beringia','mammoth-plains','river-crossing'],
 'not-empty-desert':['mammoth-plains','coastal-cliffs','snowstorm'],
 'hunter-gatherers':['beringia','prehistoric-forest','glacial-cave'],
 'understanding-land':['beringia','frozen-earth','river-crossing'],
 'the-migration':['mammoth-plains','coastal-cliffs','tundra-dusk'],
 'two-obstacles':['ice-sheets','ice-corridor','glacial-valley'],
 'ice-free-corridor':['ice-corridor','ice-sheets','frozen-earth'],
 'pacific-coast':['coastline','coastal-fjord','kelp-forest'],
 'underwater-secrets':['kelp-forest','coastline','glacial-valley'],
 'land-of-giants':['mammoth-plains','prehistoric-forest','snowstorm'],
 'landscape-and-spread':['americas-spread','coastal-cliffs','tundra-dusk'],
 'white-sands':['footprints','river-crossing','frozen-earth'],
 'older-than-believed':['footprints','americas-spread','coastal-cliffs'],
 'world-they-built':['americas-spread','prehistoric-forest','snowstorm'],
 'climate-shifts':['ice-sheets','tundra-dusk','glacial-valley'],
 'bering-strait-today':['bering-strait','coastline','coastal-fjord'],
 'one-small-step':['bering-strait','frozen-earth','tundra-night'],
};
export function buildShots(n){
 const shots=[],visits={};let lastScene;
 for(let b=0;b<BEATS.length;b++){
  const [beatId,scene,a,endParagraph]=BEATS[b];
  const first=b===0?0:Math.round(n.segments[a].start*FPS),last=endParagraph>=n.segments.length?n.frames:Math.round(n.segments[endParagraph].start*FPS);
  const count=Math.ceil((last-first)/MAX_SHOT_FRAMES),candidates=coverage[beatId];
  for(let j=0;j<count;j++){
   const startFrame=first+Math.round((last-first)*j/count),endFrame=first+Math.round((last-first)*(j+1)/count);
   let shotScene=candidates[j%candidates.length];
   const comparison=false;
   if(shotScene===lastScene)shotScene=candidates.find(c=>c!==lastScene)||'frozen-earth';
   if(shotScene==='americas-spread'&&shotScene===lastScene)shotScene='coastline';
   const visit=visits[shotScene]||0;visits[shotScene]=visit+1;
   let from,to,aim,endAim,fov;
   if(comparison){from=MAP_CAMERA.position;to=from;aim=MAP_CAMERA.target;endAim=aim;fov=MAP_CAMERA.fov;}
   else{
    [from,to,aim,endAim,fov]=lensFor(shotScene,visit).map(v=>Array.isArray(v)?[...v]:v);
    const dx=Math.sin(visit*1.71)*.23,dz=Math.cos(visit*2.31)*.22;
    from[0]+=dx;to[0]+=dx;from[2]+=dz;to[2]+=dz;
    fov+=Math.sin(visit*1.3)*.8;
    const mx=(from[0]+to[0])/2,my=(from[1]+to[1])/2,mz=(from[2]+to[2])/2;
    from=[mx+(from[0]-mx)*SPEED_SCALE,my+(from[1]-my)*SPEED_SCALE,mz+(from[2]-mz)*SPEED_SCALE];
    to=[mx+(to[0]-mx)*SPEED_SCALE,my+(to[1]-my)*SPEED_SCALE,mz+(to[2]-mz)*SPEED_SCALE];
    const ax=(aim[0]+endAim[0])/2,ay=(aim[1]+endAim[1])/2,az=(aim[2]+endAim[2])/2;
    aim=[ax+(aim[0]-ax)*SPEED_SCALE,ay+(aim[1]-ay)*SPEED_SCALE,az+(aim[2]-az)*SPEED_SCALE];
    endAim=[ax+(endAim[0]-ax)*SPEED_SCALE,ay+(endAim[1]-ay)*SPEED_SCALE,az+(endAim[2]-az)*SPEED_SCALE];
   }
   shots.push({id:`${beatId}--${j+1}-${shotScene}`,beatId,scene:shotScene,a,b:endParagraph,index:shots.length,beatIndex:b,
    beatStart:first/FPS,beatEnd:last/FPS,start:startFrame/FPS,end:endFrame/FPS,startFrame,endFrame,
    from,to,aim,endAim,fov,comparison,view:visit});
   lastScene=shotScene;
  }
 }
 return shots;
}
export function shotAt(shots,t){return shots.find(s=>t>=s.start&&t<s.end)||shots.at(-1);}
export function cameraAt(shot,t){
 // Monotonic smoothstep: natural acceleration/deceleration, never abrupt.
 // Each corridor is one-way (no reversal), so no pendulum; lookAt gives zero roll.
 const u=Math.max(0,Math.min(1,(t-shot.start)/(shot.end-shot.start)));
 const v=u*u*(3-2*u);
 const lerp=(a,b)=>a.map((x,i)=>x+(b[i]-x)*v);
 return {position:lerp(shot.from,shot.to),target:lerp(shot.aim,shot.endAim),fov:shot.fov};
}
// --- Per-scene state drivers ----------------------------------------------------
// Each returns the animated parameters a scene builder consumes in update(t,shot).
export function mapState(shot,t,n){
 const id=shot.beatId||shot.id;
 // Americas spread: show the continents filling over the beat's timeline.
 if(['landscape-and-spread','world-they-built','older-than-believed'].includes(id))return {spread:t,reveal:true};
 return {spread:0,reveal:false};
}
export function iceState(shot,t,n){
 const id=shot.beatId||shot.id;
 if(['glaciers-and-seas','two-obstacles','ice-free-corridor','climate-shifts','back-to-ice-age'].includes(id))return {melt:0,corridor:id==='ice-free-corridor',ice:1};
 return {melt:1,corridor:false,ice:0};
}
export function beringiaState(shot,t,n){
 const id=shot.beatId||shot.id;
 if(['beringia-emerges','giant-land-bridge','the-land-between','understanding-land','hunter-gatherers'].includes(id))return {bridge:1,herd:id==='the-land-between'||id==='giant-land-bridge'};
 if(['bering-strait-today','one-small-step','climate-shifts'].includes(id))return {bridge:0,herd:false};
 return {bridge:1,herd:false};
}
export function footprintsState(shot,t,n){
 const id=shot.beatId||shot.id;
 if(['white-sands','older-than-believed','one-small-step'].includes(id))return {tracks:1,dawn:id==='one-small-step'};
 return {tracks:0,dawn:false};
}
export function coastState(shot,t,n){
 const id=shot.beatId||shot.id;
 if(['pacific-coast','underwater-secrets','land-of-giants','following-food'].includes(id))return {shore:1,kelp:id==='underwater-secrets'||id==='pacific-coast'};
 return {shore:0,kelp:false};
}
