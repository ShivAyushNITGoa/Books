import {T,group,box,ball,tube,segment,batch,material} from '../../engine/geometry.js';
import {terrain,water,flowParticles,dust} from '../common.js';
import {handwheel,gear} from '../details/machinery.js';
import {Actor} from '../../cast/actor.js';
export function buildLock(parent){
 const root=group(parent);terrain(root);const fixed=group(root);
 // A real canal lock chamber: two retaining walls, miter gates, floor sill and
 // a service walkway along the top. Water sits inside the chamber.
 for(const side of [-1,1]){
  box(fixed,0x9a957c,[side*7,0.6,0],[1.6,2.4,42]);
  box(fixed,0xb3ad91,[side*7,1.9,0],[1.8,.3,42]);
  for(let i=-18;i<=18;i++)box(fixed,0x6f6c52,[side*6.2,1.2,i*2.2],[.5,2,1.2]);
 }
 box(fixed,0x7d7a60,[0,-.35,0],[12.4,.7,40]);
 const chamber=water(root,11,38,0,0);chamber.position.y=.55;
 // Miter gates: angled leaves that meet at the chamber center.
 for(const side of [-1,1]){
  const g=group(root,[side*2.4,0,0]);box(g,0x5b6f63,[0,1.4,0],[2.6,2.8,.28]);
  box(g,0x6e8175,[0,.9,0],[2.6,.2,.4]);for(const x of [-1,1])box(g,0x4a5b51,[x*1.1,.4,0],[.12,2.4,.2]);
  for(let i=0;i<7;i++)segment(g,0x8b9988,[-1.2,2.6-i*.28,0],[1.2,2.6-i*.28,0],.04);
  root.add(g);
 }
 // Gate operating machinery on the land side.
 const wheel=handwheel(root,[-7.5,3.2,0],.55),wheel2=handwheel(root,[7.5,3.2,0],.5);
 const drive=gear(root,[-7.5,2.1,0],.4);
 for(const x of [-7.5,7.5]){segment(fixed,0x6a7b68,[x,0,0],[x,2.1,0],.08);box(fixed,0x7d7f72,[x,.4,0],[1.4,.8,1.6]);}
 segment(fixed,0x777f72,[-7.5,4.6,0],[7.5,4.6,0],.07);
 for(const x of [-6,-3,0,3,6])box(fixed,0x85826b,[x,4.5,-18],[.5,.4,1.4]);
 const paths=[];for(let i=0;i<14;i++)paths.push([[-4+i*.5,1.0,-14],[-4+i*.5,.9,0],[-4+i*.5,.7,14]]);
 const flow=flowParticles(root,paths,120),grit=dust(root,260,41);
 batch(fixed);
 const keeper=new Actor(root,{id:'lock-keeper',color:0x8a8a55,hat:'police',hair:0x4d3c2c,
  route:[[0,3,16,.8],[246,3,16,.8],[257,3,10,.8],[311,3,10,.8]],facing:Math.PI,actions:[{start:257,end:311,kind:'work'}]});
 return {root,actors:[keeper],update(t){keeper.update(t);wheel.rotation.z=t*.4;wheel2.rotation.z=-t*.4;drive.rotation.z=-t*.55;flow.update(t);grit.update(t,.08);return {lockChamber:true,gates:2,gearTeeth:12,flowParticles:120};}};
}
