/* 3D coverage plan. Every story beat receives two deliberately distinct
 * camera setups; cuts alternate wide/close and side/reverse positions. Camera
 * positions and targets are world coordinates, not transformations of a 2D image.
 */
import {compileShots} from './storyboard.js';
export const LOCATIONS={office:[-15,0],meeting:[0,0],studio:[15,0],corridor:[0,11],atrium:[-15,21],courtyard:[0,24],home:[20,24]};
export function compileCoverage(manifest){
 const beats=compileShots(manifest),out=[];
 beats.forEach((beat,index)=>{
  const split=beat.start+(beat.endTime-beat.start)*.48;
  for(let angle=0;angle<2;angle++){
   const start=angle?split:beat.start,endTime=angle?beat.endTime:split;
   out.push({...beat,beatStart:beat.start,beatEnd:beat.endTime,start,endTime,beatIndex:index,angle,
     title:`${beat.title} · ${angle?'reverse / detail':'establish / track'}`});
  }
 });
 return out;
}
export function findCoverage(shots,t){return shots.find(s=>t>=s.start&&t<s.endTime)||shots.at(-1)}
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export function cameraPose(shot,time,controls={}){
 const [cx,cz]=LOCATIONS[shot.place],p=smooth((time-shot.start)/(shot.endTime-shot.start));
 const action=shot.action;
 const solo=['question','clearAnswer','pause','choice','think','boundary'].includes(action);
 const groupFocus=Math.abs(shot.focus[0]-270)<50&&!solo;
 let targetOffset=solo?0:Math.max(-1.75,Math.min(1.75,(shot.focus[0]-270)/60));
 if(groupFocus&&shot.angle)targetOffset=['solution','agree','clarity','balance'].includes(action)?1.75:-1.75;
 const beatProgress=Math.max(0,Math.min(1,(time-shot.beatStart)/(shot.beatEnd-shot.beatStart)));
 if(action==='think'&&shot.clip!==7)targetOffset+=beatProgress*.9;
 if(action==='boundary')targetOffset+=smooth((beatProgress-.55)/.45)*1.4;
 const sign=(shot.beatIndex%2===0?1:-1),baseAngles=[-.48,.52,-.72,.63,-.34,.75];
 let a=shot.angle?sign*1.12:baseAngles[shot.beatIndex%baseAngles.length];
 // A straighter meeting master gives the three seated heads visual separation.
 if(!shot.angle&&groupFocus&&shot.place==='meeting')a*=.35;
 // Longer, slower push-ins for listening and reflection; more lateral energy
 // for interruption. Both ends ease to rest rather than jerking at the cut.
 const reflective=['listen','meetingListen','pause','think','question'].includes(action);
 const energetic=['overExplain','noise','interrupt'].includes(action);
 const arc=(shot.angle?-.15:.18)*(reflective?.55:energetic?1.1:.8)*(!shot.angle&&groupFocus&&shot.place==='meeting'?.35:1);
 const angle=a+arc*sign*p+(controls.yaw||0)*Math.PI/180;
 // Wide group coverage and tighter singles, with intentional lateral tracking.
 const originalZoom=shot.focus[2];
 let baseDist=13/Math.max(1.05,originalZoom);
 if(groupFocus&&!shot.angle)baseDist=16;
 if(groupFocus&&shot.angle)baseDist=8.8;
 const distance=baseDist*(shot.angle?.94:1.04)*(1-(reflective?.035:.06)*p)*(controls.distance??1);
 const seated=['hook','overExplain','listen','noise','meeting','interrupt','meetingListen','solution','agree','homeTalk','reply'].includes(action);
 const targetX=cx+targetOffset,targetY=1.75+(shot.beatIndex%5===0?.15:0),targetZ=cz+(seated?(shot.place==='home'?-2.1:-1.95):.15);
 const elevation=(shot.angle?(shot.beatIndex%4===0?3.35:2.25):(2.55+(shot.beatIndex%3)*.25))+(controls.height||0);
 return {position:[targetX+Math.sin(angle)*distance,elevation,targetZ+Math.cos(angle)*distance],
  target:[targetX,targetY,targetZ],angle,distance,progress:p};
}
