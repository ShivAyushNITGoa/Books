// Rounded postal character and exact analytic IK. Construction lessons follow the
// Carrington Actor (round head/bean torso, face attached to head, grounded shoes),
// with project-specific task contacts. No source changes to the legacy production.
import {THREE,C,group,ball,box,segment,poseSegment,batch,contactShadow} from './three-kit.js';
import {solveTwoBone} from '../../engine/dimensional/math.js';
export class PostalClerk{
 constructor(parent,id='postal-clerk'){
  this.id=id;this.root=group(parent,[0,0,0],true);this.root.name='actor:'+id;this.scale=1;
  const fixed=group(this.root);ball(fixed,C.teal,[0,1.16,0],[.33,.48,.265]);for(const y of [.99,1.16,1.34])ball(fixed,C.brass,[0,y,.263],.022);for(const side of [-1,1]){const collar=box(fixed,C.cream,[side*.082,1.5,.21],[.13,.15,.03]);collar.rotation.z=side*-.3;}
  this.head=group(this.root,[0,1.98,0]);const headFixed=group(this.head);ball(headFixed,C.cream,[0,0,0],[.45,.5,.43]);
  const hair=0x49382d;ball(headFixed,hair,[0,.28,-.02],[.46,.29,.43]);for(let i=0;i<9;i++){const a=i/9*Math.PI*2;ball(headFixed,hair,[Math.sin(a)*.37,.27,Math.cos(a)*.35],[.12,.13,.11]);}
  for(const s of [-1,1])ball(headFixed,C.cream,[s*.44,-.02,0],[.065,.09,.05]);ball(headFixed,C.cream,[0,-.02,.435],[.045,.065,.05]);
  box(headFixed,C.ink,[0,.45,.01],[.8,.1,.62],true);box(headFixed,C.teal,[0,.54,-.02],[.62,.13,.49],true);ball(headFixed,C.brass,[0,.5,.32],[.047,.035,.014]);
  this.eyes=[];for(const s of [-1,1])this.eyes.push(ball(this.head,C.ink,[s*.14,.025,.407],[.025,.046,.016]));segment(headFixed,C.wood,[-.07,-.16,.405],[.07,-.16,.405],.012);batch(headFixed);batch(fixed);
  this.arms=[-1,1].map(s=>({side:s,upper:segment(this.root,C.ink,[0,0,0],[0,1,0],.043),lower:segment(this.root,C.ink,[0,0,0],[0,1,0],.039),hand:ball(this.root,C.cream,[0,0,0],[.08,.09,.073]),elbow:ball(this.root,C.ink,[0,0,0],.046)}));
  for(const s of [-1,1]){segment(this.root,C.ink,[s*.145,.88,0],[s*.16,.12,0],.052);ball(this.root,C.wood,[s*.16,.085,.065],[.12,.085,.2]);}
  this.shadow=contactShadow(this.root,0,0,.51,.2);this.contactErrors=[];this.update(0);
 }
 update(t,{root=[-.68,0,-.9],targets=[[-1.05,1.14,-.35],[-.35,1.18,-.3]],look=.02}={}){
  this.root.position.fromArray(root);this.root.rotation.set(0,0,0);this.head.rotation.set(.06,look,0);const blink=(t+this.id.length*.13)%4.1<.12;for(const e of this.eyes)e.scale.y=blink?.004:.046;
  this.contactErrors=[];this.requestedTargets=targets.map(x=>[...x]);this.actualTargets=[];
  for(let i=0;i<2;i++){const arm=this.arms[i],a=[arm.side*.3,1.43,0],b=targets[i].map((v,j)=>v-root[j]),distance=Math.hypot(...b.map((v,j)=>v-a[j]));if(distance>.689)this.contactErrors.push({hand:arm.side,distance});const ik=solveTwoBone(a,b,.34,.35,[arm.side*.7,0,.4]);poseSegment(arm.upper,a,ik.joint,.043);poseSegment(arm.lower,ik.joint,ik.end,.039);arm.elbow.position.fromArray(ik.joint);arm.hand.position.fromArray(ik.end);this.actualTargets.push(ik.end.map((v,j)=>v+root[j]));}
  this.root.updateMatrixWorld(true);return this;
 }
 hand(side=1){return this.arms[side>0?1:0].hand.getWorldPosition(new THREE.Vector3());}
 inspect(){const torso=[this.root.position.x,1.16+this.root.position.y,this.root.position.z],desk=this.deskBounds||{min:[-1.55,.98,-.56],max:[1.55,1.1,.56]};const ds=torso.map((v,i)=>v-Math.max(desk.min[i],Math.min(desk.max[i],v)));const q=(ds[0]/.34)**2+(ds[1]/.49)**2+(ds[2]/.27)**2;return {handReachErrors:this.contactErrors,handErrors:this.actualTargets.map((p,i)=>Math.hypot(...p.map((v,j)=>v-this.requestedTargets[i][j]))),feetY:this.root.position.y-(this.supportY||0),worldFeetY:this.root.position.y,footSupportHeight:this.supportY||0,torsoDeskClearanceMetric:q,bodyIntersectsDesk:q<.999};}
}
