import {monotoneSpline} from '../../engine/dimensional/math.js';
import {ease,mix} from './world.js';
export function makeDirection(timeline,frames){
 const frame=p=>p>71?frames-1:timeline[p-1].startFrame;
 const phase=(f,a,b)=>ease((f-frame(a))/(frame(b)-frame(a)));
 const shipKeys=[[1,0,0],[7,0,0],[8,8,63],[11,4,77],[14,3,66],[17,0,0],[72,0,0]].map(([p,x,z])=>({t:frame(p),point:[x,0,z]}));
 const cam=[];const key=(p,eye,aim)=>cam.push({t:frame(p),eye,aim});
 // Hook: waterline -> surviving ribs -> deposition -> island -> matching bow.
 key(1,[13,6,17],[0,1,0]);key(2,[8,-1,11],[0,-3,0]);key(4,[10,1,17],[1,-2,0]);key(5,[22,15,28],[5,0,1]);key(7,[16,8,21],[0,1,0]);
 // Match onto the living hull in a new historical era, then deck and cargo.
 key(8,[21,11,80],[8,2,63]);key(9,[15,5,72],[8,2,63]);key(10,[8.4,3.4,69],[8,2,65]);key(11,[20,12,93],[7,1,76]);key(12,[13,6,84],[3,2,72]);key(14,[16,8,80],[4,1.5,66]);key(15,[18,14,42],[1,2,12]);
 key(17,[32,20,103],[0,2,71]);key(18,[17,9,71],[0,2,67]);key(19,[13,9,21],[-2,1,0]);key(20,[15,6,15],[0,1.5,0]);key(22,[33,17,87],[0,2,66]);key(23,[2,11,24],[-12,2,0]);key(24,[-12,6,12],[-23,2,-1]);key(25,[17,15,39],[-8,1,0]);key(26,[-12,7,13],[-23,2,-1]);key(27,[-8,7,15],[-9,2,0]);
 key(28,[8,5,12],[0,2,0]);key(29,[4,3.2,-.5],[.2,1.8,-2.6]);key(32,[8,5,14],[0,1,0]);key(33,[10,3,16],[0,-1,0]);key(34,[7,-1,12],[0,-3,0]);key(36,[14,5,22],[0,0,10]);
 key(38,[12,5,24],[0,.5,18]);key(39,[-12,5,38],[-1,.6,29]);key(40,[-12,5,57],[-1,.6,45]);key(41,[-9,5,74],[-1,.6,64]);key(42,[-7,8,80],[-12,1,65]);key(43,[-5,7,80],[-15,1,65]);key(44,[-6,6,77],[-15,1,65]);key(45,[11,7,93],[1,1.5,79]);key(47,[30,16,101],[9,1,71]);
 key(48,[15,5,23],[0,-2,0]);key(49,[8,-1.4,11],[0,-3.5,0]);key(50,[6,-2,10],[0,-3.7,0]);key(51,[12,1,18],[0,-2,0]);key(52,[18,9,23],[4,-.5,1]);key(54,[24,17,30],[6,1,1]);key(56,[25,15,28],[6,1,1]);key(58,[-10,5,13],[-1,-1,0]);key(59,[-9,5,12],[-1,-1,0]);key(60,[0,9,18],[1,-1,0]);key(61,[24,15,34],[3,3,1]);key(62,[25,14,32],[6,3,1]);key(63,[18,9,19],[6,2,1]);key(64,[9,6,12],[6,2,1]);key(65,[12,7,15],[6,2,1]);key(68,[20,11,24],[6,2,1]);key(69,[28,18,35],[6,1,1]);key(71,[35,24,46],[6,1,1]);key(72,[39,28,51],[6,1,1]);
 function state(f){
  const p=timeline.find(s=>f>=s.startFrame&&f<s.endFrame)?.paragraph??71;
  const pos=monotoneSpline(shipKeys,f,'point');let burn=0,sink=0,deposit=0,recovery=0;
  if(p<=7){const rewind=1-phase(f,6,8);burn=(.6+.4*phase(f,1,2))*rewind;sink=phase(f,1,2)*rewind;deposit=phase(f,3,6)*rewind;}
  else if(p>=27){burn=phase(f,27,33);sink=phase(f,32,35);deposit=phase(f,50,55);recovery=phase(f,61,62);}
  const hook=p<=7;
  // The temporal rewind is an editorial transition, not a claim that the wreck
  // regrew its masts. Physical material states otherwise evolve continuously.
  const traverse=ease((recovery-.45)/.4);
  const x=mix(pos[0],6,traverse),z=mix(pos[2],1,traverse);
  // Lift clear of the excavated water-edge trench first, then move over land,
  // finally lower into the prepared display cradle. Never drag through terrain.
  let y=-3.8*sink;
  if(recovery>0)y=recovery<.45?mix(-3.8,6,ease(recovery/.45)):recovery<.85?6:mix(6,3.35,ease((recovery-.85)/.15));
  return {paragraph:p,position:[x,y,z],burn,sink,deposit,recovery,hook,night:p>=43&&p<=47,rigIntact:burn<.68,construction:p===8,camera:{eye:monotoneSpline(cam,f,'eye'),aim:monotoneSpline(cam,f,'aim'),fov:46}};
 }
 return{state,phase,frame,keys:cam};
}
