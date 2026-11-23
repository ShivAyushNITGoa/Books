import {BEATS} from './beats.js';
import {lensFor} from './lenses.js';
// Revision 3: every shot is at most 40 frames / 1.666667s at 24 fps.
export const FPS=24,MAX_SHOT_FRAMES=40;
export const MAP_CAMERA={position:[0,46,1.001],target:[0,0,1],fov:43};
export const MAP_YEARS=[1960,1975,1989,2000,2014];
const anchors={'basin-1960':1960,'basin-1975':1975,'basin-1989':1989,'basin-2000':2000,'basin-2014':2014};
const coverage={
 'desert-bow':['harbour','wreck','delta'],
 'ship-graveyard':['harbour','wreck','delta','pan'],
 'no-natural-disaster':['wreck','delta','harbour','pan'],
 'name-the-basin':['map-detail','regional'],
 'basin-1960':['map','regional','map-detail'],
 'working-port':['harbour','factory','fishing','fish-market'],
 'irrigation-plan':['regional','river','irrigation','cotton','canal-tree'],
 'cotton-close':['cotton','irrigation','canal-tree'],
 scarcity:['delta','irrigation','river','pan'],
 'two-rivers':['regional','river','map-detail'],
 'turn-the-gate':['irrigation','river','lock'],
 'cotton-flow':['cotton','irrigation','canal-tree'],
 'water-budget':['map-detail','river','delta','regional','cotton','pan'],
 'basin-1975':['map','delta','pan'],
 'retreating-berth':['harbour','delta','wreck','harbour','pan'],
 'fisheries-collapse':['factory','harbour','wreck','home','fish-market'],
 'afloat-memory':['harbour','fishing'],
 'same-boat-dry':['harbour','wreck','delta'],
 'basin-1989':['map','village','map-detail','delta','reed-bed'],
 'abandoned-port':['harbour','home'],
 'salt-crust':['delta','laboratory','village','pan','reed-bed'],
 'chemical-residue':['laboratory','delta','pan'],
 'dust-storm':['village','home','delta','reed-bed'],
 'climate-extremes':['home','village','regional','pan'],
 'people-in-the-dust':['village','home','laboratory'],
 'orbital-observer':['orbit','laboratory','regional','ground-station'],
 'basin-2000':['map','laboratory','ground-station'],
 'basin-2014':['map','map-detail','delta','regional','wreck','pan','reed-bed'],
 'saving-the-north':['dam','regional','spillway','lock'],
 'kok-aral-works':['spillway','dam','lock'],
 'retained-water':['fishing','dam','reed-bed'],
 'fish-return':['fishing','harbour','factory','fish-market','reed-bed'],
 'partial-not-total':['regional','delta','map-detail','home','pan'],
 'warning-from-space':['orbit','regional','map-detail','ground-station'],
 'not-a-machine':['river','irrigation','delta','cotton','canal-tree'],
 'one-canal-at-a-time':['river','cotton','irrigation','regional','lock','canal-tree'],
 'sea-became-memory':['wreck','delta','harbour','pan'],
};
export function buildShots(n){
 const shots=[],visits={};let lastScene;
 for(let b=0;b<BEATS.length;b++){
  const [beatId,,a,endParagraph]=BEATS[b];
  const first=b===0?0:Math.round(n.segments[a].start*FPS),last=endParagraph>=n.segments.length?n.frames:Math.round(n.segments[endParagraph].start*FPS);
  const count=Math.ceil((last-first)/MAX_SHOT_FRAMES),candidates=coverage[beatId];
  for(let j=0;j<count;j++){
   const startFrame=first+Math.round((last-first)*j/count),endFrame=first+Math.round((last-first)*(j+1)/count);
   let scene=candidates[j%candidates.length];
   const comparison=j===0&&Object.hasOwn(anchors,beatId);
   if(comparison)scene='map';
   if(scene===lastScene)scene=candidates.find(c=>c!==lastScene&&c!=='map')||'map-detail';
   if(scene==='map'&&!comparison)scene='map-detail';
   if(scene===lastScene)scene=candidates.find(c=>c!==lastScene&&c!=='map')||'regional';
   const visit=visits[scene]||0;visits[scene]=visit+1;
   let from,to,aim,endAim,fov;
   if(comparison){from=MAP_CAMERA.position;to=from;aim=MAP_CAMERA.target;endAim=aim;fov=MAP_CAMERA.fov;}
   else{
    [from,to,aim,endAim,fov]=lensFor(scene,visit).map(v=>Array.isArray(v)?[...v]:v);
    // Authored-corridor offsets vary repeated visits without random state,
    // preserving safe room margins and arbitrary-seek determinism.
    const dx=Math.sin(visit*1.71)*.23,dz=Math.cos(visit*2.31)*.22;
    from[0]+=dx;to[0]+=dx;from[2]+=dz;to[2]+=dz;
    fov+=Math.sin(visit*1.3)*.8;
   }
   shots.push({id:`${beatId}--${j+1}-${scene}`,beatId,scene,a,b:endParagraph,index:shots.length,beatIndex:b,
    beatStart:first/FPS,beatEnd:last/FPS,start:startFrame/FPS,end:endFrame/FPS,startFrame,endFrame,
    from,to,aim,endAim,fov,comparison,anchorYear:comparison?anchors[beatId]:null,view:visit});
   lastScene=scene;
  }
 }
 return shots;
}
export function shotAt(shots,t){return shots.find(s=>t>=s.start&&t<s.end)||shots.at(-1);}
export function cameraAt(shot,t){
 // Constant-velocity travel: the eye and aim move at one steady speed through
 // the whole short shot, so there is no slow zoom settle or pendulum reversal.
 const u=Math.max(0,Math.min(1,(t-shot.start)/(shot.end-shot.start)));
 const v=u;
 const lerp=(a,b)=>a.map((x,i)=>x+(b[i]-x)*v);
 return {position:lerp(shot.from,shot.to),target:lerp(shot.aim,shot.endAim),fov:shot.fov};
}
export function mapState(shot,t,n){
 const id=shot.beatId||shot.id,p=n.segments;
 if(['name-the-basin','basin-1960','two-rivers','irrigation-plan'].includes(id))return {year:1960,evaporation:false};
 if(['water-budget','basin-1975','scarcity','turn-the-gate','cotton-flow'].includes(id))return {year:1975,evaporation:t>=p[26].start};
 if(id==='basin-1989')return {year:1989};if(id==='basin-2000')return {year:2000};
 return {year:2014,recovery:t>=p[56].start};
}
export function harbourState(shot,t,n){
 const id=shot.beatId||shot.id,p=n.segments;
 if(['working-port','afloat-memory','fish-return'].includes(id))return {water:1,working:true,recovery:id==='fish-return'};
 if(id==='retreating-berth')return {water:Math.max(0,1-(t-p[31].start)/(p[34].start-p[31].start)),working:false};
 return {water:0,working:false};
}
