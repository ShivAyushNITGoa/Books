import {monotoneSpline} from '../../engine/dimensional/math.js';
import {ease,mix} from './world.js';
export function makeDirection(timeline,frames){
 // Fractional paragraph keys author holds and reveals inside the same exact VO timing.
 const frame=p=>{if(p>=72)return frames-1;const i=Math.floor(p)-1,s=timeline[i];return Math.min(frames-1,s.startFrame+(p-Math.floor(p))*(s.endFrame-s.startFrame));};
 const phase=(f,a,b)=>ease((f-frame(a))/(frame(b)-frame(a)));
 const shipKeys=[[1,0,0],[7,0,0],[8,8,63],[10.7,8,63],[11.8,4,77],[12.2,4,77],[14,8,63],[15,8,63],[16,0,35],[17,0,0],[72,0,0]].map(([p,x,z])=>({t:frame(p),point:[x,0,z]}));
 const cam=[];const key=(p,eye,aim)=>cam.push({t:frame(p),eye,aim});
 key(1,[13,6,17],[0,1,0]);key(2,[8,-1,11],[0,-3,0]);key(4,[10,1,17],[1,-2,0]);key(5,[22,15,28],[5,0,1]);key(7,[16,8,21],[0,1,0]);
 // Work before spectacle: shipwright -> loading hands/cargo -> voyage -> supply run.
 key(8,[24,10,82],[10,1.5,63]);key(9,[17,6,75],[8,1.6,63]);key(10,[14,4.5,69],[10.5,1.9,64]);key(10.6,[13,4.3,70],[9.5,1.7,64]);
 key(11,[21,11,87],[7,2,70]);key(11.75,[18,10,94],[4,2,77]);key(12,[18,9,92],[4,2,77]);key(14,[17,6,75],[10,2,64]);key(15,[20,9,83],[8,2,63]);key(16,[35,27,98],[3,1,57]);
 // Establish fleet once, then reveal the wood party and the concealed anchorage.
 key(17,[45,34,128],[1,2,80]);key(17.45,[45,34,128],[1,2,80]);key(18,[22,22,75],[-13,1,24]);key(19,[-6,10,33],[-26,2.7,13]);key(20,[-15,5,21],[-26,2.7,11]);key(20.55,[-15,5,21],[-26,2.7,11]);key(21,[6,12,26],[-6,1,4]);
 key(22,[20,25,47],[-5,1,27]);key(23,[-7,11,22],[-22,2,3]);key(24,[-13,6,13],[-23,2,3]);key(24.8,[-13.5,6.1,13.5],[-23,2,2.7]);key(25,[-12,8,18],[-22,2,0]);key(26,[-13,7,14],[-23,2,-1]);key(27,[-8,8,17],[-11,2,0]);
 // Human choice is a held officer portrait, not an accidental mast close-up.
 key(28,[9,5,0],[.4,1.8,-2.85]);key(29,[4.7,3.4,-3.8],[.72,1.8,-2.85]);key(31,[4.7,3.2,-3.8],[.72,1.8,-2.85]);key(32,[12,6,0],[0,1,0]);key(33,[15,4,10],[0,-1,0]);key(34,[8,-1,12],[0,-3.2,0]);
 // Escape has three different actions: forest retreat, rowing, then fort arrival.
 key(35,[-10,7,20],[-21,1.2,11]);key(36,[-14,6,25],[-25,2.6,14]);key(37,[-13,5,27],[-23,1.6,18]);key(38,[12,8,45],[-8,.5,29.5]);key(39,[16,12,62],[0,.6,40.7]);key(40,[5,24,66],[-5,.7,51]);key(40.5,[-3,20,38],[-10,.7,52]);
 key(41,[-12,16,50],[-24,2,65]);key(41.8,[-13,12,52],[-24,2,65]);key(42,[-12,13,55],[-21,1,66]);
 key(43,[0,13,52],[-15,2,63]);key(44,[1,10,69],[-12,1,62.5]);key(44.4,[1,9.5,69],[-12,1,62.5]);key(45,[16,10,86],[3,1,78]);key(46,[16,11,88],[3,1,79]);key(47,[26,14,100],[8,2,72]);
 // Match back to the known hull, then linger through continuous deposition.
 key(48,[15,7,24],[0,-2,0]);key(49,[8,-1.4,11],[0,-3.5,0]);key(50,[7,-1.6,11],[1,-3.7,0]);key(51,[11,1.5,18],[2,-2,0]);key(52,[18,9,24],[4,-.5,1]);key(53,[21,13,29],[5,.5,1]);key(54,[24,17,31],[6,1,1]);key(56,[25,16,30],[6,1,1]);key(57,[10,8,22],[1,0,3]);
 // Discovery is a pole/hull interaction, excavation a brush/frame interaction.
 key(58,[-13,4.5,14],[-6.5,.5,4]);key(58.7,[-12,3.7,12],[-6.5,.4,4]);key(59,[-9,6,16],[1,0,6]);key(60,[8,7,18],[2,2,7]);
 key(61,[24,15,34],[3,3,1]);key(62,[25,14,32],[7,3,3]);key(62.6,[23,12,29],[8,2.8,4]);key(63,[18,9,19],[6,3,1]);key(64,[15,6.5,14],[8,2.7,3]);key(64.7,[14,6,13],[8,2.7,3]);
 // Recap stays with the real conserved timbers; no magically restored ship.
 key(65,[17,8,18],[6,3,1]);key(66,[12,5.5,12],[6,3,2]);key(67,[11,4.7,11],[6,2.5,2]);key(68,[21,12,26],[6,2,1]);key(69,[28,18,35],[6,1,1]);key(70,[32,22,42],[6,1,1]);key(71,[35,24,46],[6,1,1]);key(72,[39,28,51],[6,1,1]);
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
