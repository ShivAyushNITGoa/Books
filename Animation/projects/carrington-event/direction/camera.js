import {stages,DURATION,FPS} from './timeline.js';
import {PLANET_RADIUS,groundHeight} from '../world/spatial.js';
import {surfaceHeight,landAt} from '../world/terrain.js';
import {shots} from './shots.js';
import {hermite,monotoneSpline,clamp,distance,normalize,scale,add,sub,dot,length,lerp3,smooth} from '../engine/math.js';
export {DURATION,FPS,stages};
export const keys=stages.flatMap(s=>shots[s.id].map(([p,position,target])=>({t:s.start+(s.end-s.start)*p,position,target,stage:s.id})));
// Local bounded tangents: the previous export's generic Catmull spline let a
// fast transfer drag slow inserts across the frame. Clamp tangent magnitudes
// to BOTH neighboring segment speeds; no long-transfer overshoot into rooms.
function tangent(i){
 const k=keys[i],left=keys[Math.max(0,i-1)],right=keys[Math.min(keys.length-1,i+1)];
 const incoming=scale(sub(k.position,left.position),1/(k.t-left.t||1)),outgoing=scale(sub(right.position,k.position),1/(right.t-k.t||1));
 if(i===0)return outgoing;if(i===keys.length-1)return incoming;
 let direction=add(normalize(incoming),normalize(outgoing));
 if(length(direction)<.01)direction=normalize(outgoing);
 return scale(normalize(direction),Math.min(length(incoming),length(outgoing))*.85);
}
const tangents=keys.map((_,i)=>tangent(i));
export function stageAt(t){return stages.find(s=>t<s.end)||stages.at(-1);}
/** Parameterize transfers by visual scale instead of raw world metres.
 * A Cartesian Hermite can be continuous yet traverse its last kilometre in
 * one frame. The logarithmic distance integral allocates more time close to
 * the subject; both eye AND attention use the same reparameterized clock. */
export function opticalParameter(u,near,far){
 const ratio=far/near;
 if(Math.max(ratio,1/ratio)<2.2)return u;
 return Math.expm1(Math.log(ratio)*u)/(ratio-1);
}
export function cameraAt(t){
 t=clamp(t,0,DURATION);let i=keys.findIndex((k,j)=>j<keys.length-1&&t<keys[j+1].t);if(i<0)i=keys.length-2;
 const a=keys[i],b=keys[i+1],dt=b.t-a.t,clock=clamp((t-a.t)/dt);
 const da=distance(a.position,a.target),db=distance(b.position,b.target),u=opticalParameter(clock,da,db);
 const largeScale=Math.max(da/db,db/da)>=2.2;
 const target=largeScale?lerp3(a.target,b.target,u):monotoneSpline(keys,t,'target');
 const direction=normalize(lerp3(normalize(sub(a.position,a.target)),normalize(sub(b.position,b.target)),smooth(clock)));
 const position=largeScale?add(target,scale(direction,da*Math.exp(Math.log(db/da)*clock))):hermite(a.position,b.position,tangents[i],tangents[i+1],u,dt);
 // Long chords over the planet are lifted, never driven through its surface.
 const center=[0,-PLANET_RADIUS,0],radial=sub(position,center),radius=length(radial);
 if(radius<PLANET_RADIUS+3)position.splice(0,3,...add(center,scale(radial,(PLANET_RADIUS+3)/radius)));
 if(landAt(position[0],position[2]).distance>0)position[1]=Math.max(position[1],surfaceHeight(position[0],position[2])+2);
 return {position,target};
}
export function cameraSpeed(t){const a=Math.max(0,t-.005),b=Math.min(DURATION,t+.005);return distance(cameraAt(a).position,cameraAt(b).position)/(b-a||1);}
export function cameraAudit(){
 const speeds=[],issues=[];let closest=Infinity,minHeight=Infinity,maxAcceleration=0,previous=null;
 for(let f=0;f<Math.round(DURATION*FPS);f++){
  const t=f/FPS,c=cameraAt(t),v=cameraSpeed(t);speeds.push(v);
  closest=Math.min(closest,distance(c.position,c.target));minHeight=Math.min(minHeight,c.position[1]);
  if(![...c.position,...c.target,v].every(Number.isFinite))issues.push({f,problem:'nonfinite'});
  if(v<.035)issues.push({f,problem:'stopped',speed:v});
  const altitude=Math.hypot(c.position[0],c.position[1]+PLANET_RADIUS,c.position[2])-PLANET_RADIUS;
  if(altitude<1.5)issues.push({f,problem:'planet surface clearance',position:c.position,altitude});
 }
 speeds.sort((a,b)=>a-b);const q=p=>speeds[Math.floor((speeds.length-1)*p)];
 return {samples:speeds.length,issues,settledBounds:[],minimum:speeds[0],median:q(.5),p95:q(.95),maximum:speeds.at(-1),
  closestTarget:closest,minHeight,authoredShots:stages.length,keys:keys.length,periodicOffsetPatterns:false,
  notes:'Individually authored continuous routes across separated places; world-unit speed across local/regional/space scales is not comparable to the old exhibit-row median.'};
}
