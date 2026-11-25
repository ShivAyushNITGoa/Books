import {T,group,box,tube,ball,segment,material,C} from './common.js';
/** Dressing stays on the existing reserved plots/verges; no new colliding
 * building rows or road geometry behind the traffic contract. */
export function cityDressing(parent,lots){
 const r=group(parent);r.name='urban-street-and-roof-detail';
 for(const [i,p] of lots.entries()){
  const f=p.z+p.d/2+.10;
  // At ground level, shop windows, recessed doors and supported canopies.
  if(i%3!==0){
   for(const side of [-1,1]){
    const x=p.x+side*p.w*.28;
    box(r,0x304d58,[x,1.0,f],[p.w*.28,1.48,.06]);
    box(r,0x8eaeaa,[x,1.0,f+.035],[p.w*.25,1.25,.025]);
    for(const xx of [-1,1])box(r,0xc0c8ad,[x+xx*p.w*.13,1,f+.06],[.035,1.4,.035]);
    box(r,[0x7b6655,0x526f71,0x8b7857][i%3],[x,1.86,f+.26],[p.w*.32,.12,.55]);
   }
  }
  // Roof hatches, water storage, access guardrail and parapet coping.
  box(r,0x50666c,[p.x-p.w*.24,p.h+.20,p.z+p.d*.13],[.85,.22,1.05]);
  if(i%4===0){tube(r,0x879a93,[p.x-p.w*.2,p.h+1.0,p.z-p.d*.18],.55,1.3);for(const dx of [-.4,.4])segment(r,C.iron,[p.x-p.w*.2+dx,p.h,p.z-p.d*.18],[p.x-p.w*.2+dx,p.h+.5,p.z-p.d*.18],.025);}
  for(const z of [p.z-p.d*.36,p.z+p.d*.36])box(r,0xb9b8a3,[p.x,p.h+.70,z],[p.w*.84,.06,.18]);
  // Cycle stands, bollards, litter bins, hydrants on lot-side pavement.
  if(i%5===0){
   const x=p.x+p.w*.35,z=f+.55;
   box(r,0x486b69,[x,.42,z],[.42,.84,.40]);box(r,0x293f46,[x,.88,z],[.47,.10,.45]);
   for(const dx of [-.55,.55]){tube(r,0x667b79,[x+dx,.4,z],.055,.8);ball(r,0xb0b5a0,[x+dx,.81,z],.06);}
  }
 }
 // Protected promenade furniture, kept beyond the full traffic-loop bounds.
 for(const x of [-100,-76,80,106,132,158]){
  const z=7.2;
  for(const dx of [-1,1]){segment(r,0x5e7274,[x+dx,0,z],[x+dx,.8,z],.035);segment(r,0x5e7274,[x+dx,.8,z],[x+dx,.8,z+.8],.035);segment(r,0x5e7274,[x+dx,.8,z+.8],[x+dx,0,z+.8],.035);}
 }
 // Traffic lights occupy corners outside the 8-unit road, not live lanes.
 for(const x of [-40,48]){
  tube(r,C.iron,[x,1.7,5.1],.07,3.4);box(r,0x253d45,[x,3.1,5.1],[.38,1.0,.32]);
  for(let k=0;k<3;k++)ball(r,k===2?0x8db489:0x65554a,[x,3.4-k*.3,5.28],[.11,.11,.035]);
 }
 return r;
}
