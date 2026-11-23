// Deterministic locomotion for the two corridor beats. Distance, foot contacts
// and Foley share this clock. Forward is local +Z; staging turns the rig toward
// world +X while travelling. A planted shoe stays at the same world coordinate
// while the opposite shoe swings along an eased arc.
export const STEP_LENGTH=.30;
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
export function walkSpec(shot){
 if(shot.action==='think'&&shot.place==='corridor')return {start:.08,end:.93,distance:.90,turnStart:0,turnEnd:0};
 if(shot.action==='boundary'&&shot.place==='corridor')return {start:.55,end:.97,distance:1.20,turnStart:.38,turnEnd:.55};
 return null;
}
export function walkAt(shot,p){
 const spec=walkSpec(shot);if(!spec)return null;
 const distance=spec.distance*smooth((p-spec.start)/(spec.end-spec.start));
 const n=Math.floor((distance+1e-9)/STEP_LENGTH),phase=clamp(distance/STEP_LENGTH-n);
 const inMotion=p>=spec.start&&p<spec.end,forward=(-1+2*smooth(phase)-phase)*STEP_LENGTH;
 const stance=-phase*STEP_LENGTH,swingLeft=n%2===0;
 const lift=inMotion?Math.sin(Math.PI*phase)*.13:0;
 if(p<spec.start){const anticipation=smooth((p-(spec.start-.10))/.10);return {distance:0,facing:spec.turnEnd===0?Math.PI/2:Math.PI/2*smooth((p-spec.turnStart)/(spec.turnEnd-spec.turnStart)),leftZ:-STEP_LENGTH*anticipation,rightZ:0,leftLift:Math.sin(Math.PI*anticipation)*.08,rightLift:0,phase:0,inMotion:false}}
 return {distance,facing:spec.turnEnd===0?Math.PI/2:Math.PI/2*smooth((p-spec.turnStart)/(spec.turnEnd-spec.turnStart)),
  leftZ:swingLeft?forward:stance,rightZ:swingLeft?stance:forward,
  leftLift:swingLeft?lift:0,rightLift:swingLeft?0:lift,phase,inMotion};
}
export function walkLandings(shot){
 const spec=walkSpec(shot);if(!spec)return [];
 const out=[];for(let n=1;n*STEP_LENGTH<=spec.distance+1e-8;n++){
  let lo=spec.start,hi=spec.end;for(let i=0;i<36;i++){const mid=(lo+hi)/2;if(walkAt(shot,mid).distance<n*STEP_LENGTH)lo=mid;else hi=mid}
  out.push({progress:(lo+hi)/2,foot:n%2?'left':'right'});
 }
 return out;
}
