import {T,group,box,ball,segment,batch,material} from '../../engine/geometry.js';
import {terrain,crate,fish,dust} from '../common.js';
import {Actor} from '../../cast/actor.js';
export function buildFishMarket(parent){
 const root=group(parent);terrain(root);const fixed=group(root);
 // A working fish market: stalls with scaled roofs, wooden tables, crated
 // catch, hanging nets and supported vendors.
 for(let i=0;i<5;i++){
  const x=-8+i*4,z=-6;
  box(fixed,0x7a6a4a,[x,.5,z],[3,.12,2.4]);
  for(const xx of [-1.3,1.3])box(fixed,0x5c4f34,[x+xx,.35,z],[.1,.8,.1]);
  // Stall roof on posts.
  for(const xx of [-1.4,1.4])for(const zz of [-1.1,1.1])box(fixed,0x6a5a3e,[x+xx,2.2,z+zz],[.1,1.4,.1]);
  box(fixed,0x8a7a56,[x,2.9,z],[3.4,.12,2.8]);
  box(fixed,0x6b5b3e,[x,3.0,z],[3.4,.2,2.8]);
 }
 // Tables with catch.
 for(let i=0;i<8;i++){
  const x=-9+(i%4)*6,z=1+Math.floor(i/4)*3;
  box(fixed,0x8c7352,[x,.9,z],[2.4,.1,1.6]);
  for(const xx of [-1,1])for(const zz of [-.6,.6])box(fixed,0x6f6c53,[x+xx,.45,z+zz],[.09,.8,.09]);
  for(let j=0;j<5;j++)fish(fixed,x+(j-2)*.4,1.02,z,.22);
 }
 // Crates of fish stacked at the back.
 for(let i=0;i<10;i++)crate(fixed,-11+(i%3)*1.2,.32*Math.floor(i/3),-9);
 // Hanging nets from a shared overhead beam.
 segment(fixed,0x6e6250,[-12,4.2,-2],[12,4.2,-2],.06);
 for(let i=0;i<6;i++){
  const net=group(fixed,[-10+i*4,3.2,-2]);
  for(let j=0;j<10;j++)segment(net,0x5a6b60,[-.8+j*.16,0,0],[-.8+j*.16,-1.2,.4],.008);
  for(let j=0;j<7;j++)segment(net,0x5a6b60,[-.8,-j*.17,0],[.8,-j*.17,.4],.008);
  batch(net);
 }
 // A scale and barrels.
 box(fixed,0x6a6a5a,[2,.8,-4],[1,.08,1]);box(fixed,0x55554a,[2,.75,-4],[.1,1.4,.1]);
 for(let i=0;i<4;i++){const b=new T.Mesh(new T.CylinderGeometry(.35,.35,.8,18),material(0x7a6a48));b.position.set(-2+i*.8,.4,-8);fixed.add(b);}
 // A sixth stall, hanging scales and a stacked barrel rack for market depth.
 {
  const x=0,z=-6;
  box(fixed,0x7a6a4a,[x,.5,z],[3,.12,2.4]);
  for(const xx of [-1.3,1.3])box(fixed,0x5c4f34,[x+xx,.35,z],[.1,.8,.1]);
  for(const xx of [-1.4,1.4])for(const zz of [-1.1,1.1])box(fixed,0x6a5a3e,[x+xx,2.2,z+zz],[.1,1.4,.1]);
  box(fixed,0x8a7a56,[x,2.9,z],[3.4,.12,2.8]);box(fixed,0x6b5b3e,[x,3.0,z],[3.4,.2,2.8]);
 }
 for(let i=0;i<3;i++){const sc=new T.Mesh(new T.BoxGeometry(.3,.5,.2),material(0x8a8a7a));sc.position.set(-9+i*6,2.0,-6);fixed.add(sc);segment(fixed,0x5a5a4e,[-9+i*6,1.75,-6],[-9+i*6,2.0,-6],.02);}
 for(let i=0;i<9;i++){const b=new T.Mesh(new T.CylinderGeometry(.3,.3,.7,16),material(0x6a5a3e));b.position.set(11,.35+(i%3)*.7,-8+Math.floor(i/3));fixed.add(b);}
 batch(fixed);const grit=dust(root,280,83);
 const vendor=new Actor(root,{id:'market-vendor',color:0x9d6b4a,hair:0x403020,route:[[0,1.4,-2,.8],[246,1.4,-2,.8],[257,1.4,1,.8],[311,1.4,1,.8]],facing:Math.PI,actions:[{start:0,end:311,kind:'work'}]});
 const buyer=new Actor(root,{id:'market-buyer',color:0x5c7a78,hair:0x3a2e20,route:[[0,1.4,3,.8],[311,1.4,3,.8]],facing:-Math.PI/2,actions:[{start:0,end:311,kind:'idle'}]});
 return {root,actors:[vendor,buyer],update(t){vendor.update(t);buyer.update(t);grit.update(t,.08);return {marketStalls:6,hangingNets:6,catchTables:8};}};
}
