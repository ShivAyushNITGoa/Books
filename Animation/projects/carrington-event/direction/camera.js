import {stages,DURATION,FPS} from './timeline.js';
import {spline,monotoneSpline,clamp,distance,mix} from '../engine/math.js';
export {DURATION,FPS,stages};

// Deliberately authored front/three-quarter tracks. No complete orbit, no held
// position, no random camera jitter and no timeline-rate multiplication.
const tracks=[
 [[-20,8,19],[10,4.5,11],[-8,6,13],[18,5,14],[-13,8,18],[8,4.3,10]],
 [[18,8,19],[-12,4.8,11],[9,6.5,14],[-18,5.5,16],[13,7.5,12],[-7,4,10]],
 [[-16,11,22],[13,6,12],[-12,4.8,10],[17,9,20],[-8,5,13],[12,5.8,11]],
 [[14,5,10],[-18,8,21],[11,5.5,13],[-11,9,17],[19,5,12],[-7,4.2,11]],
];
const focuses={cosmos:[0,8,0],telegraph:[0,2,0],city:[0,5,-4],observatory:[-.5,2.7,-.3],
 harbour:[0,7,-9],network:[0,4,-3],gallery:[0,3,0],grid:[0,5,0],orbit:[0,10,0],transformer:[0,3,1],control:[0,4,-1]};
function focus(s,p){
 const f=[...focuses[s.kind]];
 if(s.kind==='gallery')f[0]=mix(-23,23,p);
 if(s.kind==='telegraph')f[0]=mix(-3,3,p);
 if(s.kind==='observatory'){f[0]=p<.4?.2:-.1;f[1]=2.4;}
 if(s.kind==='network'&&p>.4){f[1]=2.5;f[2]=2;}
 if(s.kind==='cosmos')f[0]=mix(-11,11,clamp(p*1.6));
 if(s.kind==='city'&&s.id==='services')f[0]=mix(-18,25,p);
 return f;
}
export const keys=[];
for(const s of stages){
 const n=Math.max(3,Math.round((s.end-s.start)/4.1)+1),pattern=tracks[s.ordinal%tracks.length];
 for(let j=0;j<n;j++){
  const p=j/(n-1),t=mix(s.start+(s.ordinal===0?0:.65),s.end-.65,p);
  const f=focus(s,p),offset=pattern[(j+s.ordinal)%pattern.length];
  // Small, deterministic height variations break identical transfer tangents.
  const k=s.kind==='network'&&p>.4?.78:s.kind==='observatory'&&p>.4&&p<.85?.5:s.scale;
  const position=[s.x+f[0]+offset[0]*k*.70,offset[1]*k+f[1]*.25,offset[2]*k+f[2]*.1];
  keys.push({t,position,target:[s.x+f[0],f[1],f[2]],stage:s.id});
 }
}
// A final travelling tail, rather than an end-frame frozen hold.
const last=keys.at(-1);keys.push({t:DURATION,position:[last.position[0]+2.8,last.position[1]+.25,last.position[2]-.7],target:last.target,stage:last.stage});
export function stageAt(t){return stages.find(s=>t<s.end)||stages.at(-1);}
export function cameraAt(t){return {position:spline(keys,clamp(t,0,DURATION),'position'),target:monotoneSpline(keys,clamp(t,0,DURATION),'target')};}
export function cameraSpeed(t){const a=Math.max(0,t-.01),b=Math.min(DURATION,t+.01);return distance(cameraAt(a).position,cameraAt(b).position)/(b-a||1);}
export function cameraAudit(){
 const speeds=[],issues=[];let closest=Infinity,minHeight=Infinity;
 for(let f=0;f<Math.round(DURATION*FPS);f++){
  const t=f/FPS,c=cameraAt(t),v=cameraSpeed(t);speeds.push(v);
  const d=distance(c.position,c.target);closest=Math.min(closest,d);minHeight=Math.min(minHeight,c.position[1]);
  if(![...c.position,...c.target,v].every(Number.isFinite))issues.push({f,problem:'nonfinite'});
  if(v<.035)issues.push({f,problem:'stopped',speed:v});
  if(c.position[1]<1.5||c.position[2]<3.0)issues.push({f,problem:'camera clearance',position:c.position});
 }
 speeds.sort((a,b)=>a-b);const q=p=>speeds[Math.floor((speeds.length-1)*p)];
 return {samples:speeds.length,issues,settledBounds:[],minimum:speeds[0],median:q(.5),p95:q(.95),maximum:speeds.at(-1),
  previousMedian:2.3869063915,medianRatio:q(.5)/2.3869063915,closestTarget:closest,minHeight,
  notes:'Scene-unit speed; not a guarantee of equal screen-space pace at different scales/aspect ratios.'};
}
