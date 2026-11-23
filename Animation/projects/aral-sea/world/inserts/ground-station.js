import {T,group,box,ball,tube,segment,batch,material} from '../../engine/geometry.js';
import {terrain,dust,house} from '../common.js';
import {Actor} from '../../cast/actor.js';
export function buildGroundStation(parent){
 const root=group(parent);terrain(root);const fixed=group(root);
 // A satellite ground station: dish antenna on a pedestal, control building,
 // solar panel array and supporting equipment, all physically joined.
 const dishPed=group(root,[0,0,0]);
 box(dishPed,0x6a6a5a,[0,.2,0],[2.2,.4,2.2]);
 for(const x of [-.8,.8])for(const z of [-.8,.8])box(dishPed,0x55554a,[x,.8,z],[.2,1.6,.2]);
 const dish=new T.Mesh(new T.SphereGeometry(1.6,32,16,0,Math.PI*2,0,Math.PI*.42),new T.MeshStandardMaterial({color:0xe2e0d2,side:T.DoubleSide}));
 dish.position.set(0,2.6,0);dish.rotation.x=-.35;dishPed.add(dish);
 const feed=tube(dishPed,0xb8b4a0,[0,2.4,0],.16,.6);feed.rotation.x=-.35;
 segment(dishPed,0x8a8a7a,[0,2.5,0],[0,3.4,0],.05);ball(dishPed,0xd0c8b0,[0,3.5,0],.14);
 // Second smaller tracking dish.
 const dish2=group(root,[6,0,4]);
 box(dish2,0x626254,[0,.2,0],[1.4,.3,1.4]);
 const d2=new T.Mesh(new T.SphereGeometry(.9,24,12,0,Math.PI*2,0,Math.PI*.42),new T.MeshStandardMaterial({color:0xd8d4c2,side:T.DoubleSide}));
 d2.position.set(0,1.7,0);d2.rotation.x=-.4;dish2.add(d2);
 // Control building with real windows and a dish on its roof.
 house(fixed,-9,8,7,0xb8ab8c);
 box(fixed,0x9a9a86,[-9,3.6,8],[7.4,.4,5]);
 const roofDish=new T.Mesh(new T.SphereGeometry(.7,20,10,0,Math.PI*2,0,Math.PI*.42),new T.MeshStandardMaterial({color:0xdcd8c6,side:T.DoubleSide}));
 roofDish.position.set(-9,4.3,8);roofDish.rotation.x=-.4;fixed.add(roofDish);
 // Solar panel array on supports.
 for(let i=0;i<6;i++)for(let j=0;j<3;j++){
  const x=-4+i*1.6,z=14+j*1.4;
  box(fixed,0x244e77,[x,1.7,z],[1.3,.05,.9]);box(fixed,0x9daea4,[x,1.65,z],[1.35,.05,.95]);
  box(fixed,0x5a5a4e,[x,1.2,z],[.1,1.1,.1]);
 }
 segment(fixed,0x777f72,[-5,2.2,13],[6,2.2,17],.05);
 // A perimeter fence, a service truck and a third low dish for station depth.
 for(let i=0;i<20;i++)box(fixed,0x8d896e,[-14+i*1.4,0,-18],[.08,1.6,.08]);
 segment(fixed,0x8d896e,[-14,1.0,-18],[10,1.0,-18],.04);segment(fixed,0x8d896e,[-14,1.5,-18],[10,1.5,-18],.04);
 for(let i=0;i<10;i++)box(fixed,0x8d896e,[-14+i*1.4,0,6],[.08,1.4,.08]);
 box(fixed,0x5a5a4e,[-12,.5,-2],[2.4,1.0,1.4]);box(fixed,0x6a6a5a,[-12,1.0,-2],[2.5,.3,1.5]);
 for(const x of [-13,-11])for(const z of [-2.4,1.4]){const w=new T.Mesh(new T.CylinderGeometry(.2,.2,.12,14),material(0x3a3a2e));w.rotation.z=Math.PI/2;w.position.set(x,.26,z);fixed.add(w);}
 const dish3=group(root,[-6,0,-10]);box(dish3,0x626254,[0,.2,0],[1.2,.3,1.2]);
 const d3=new T.Mesh(new T.SphereGeometry(.7,20,10,0,Math.PI*2,0,Math.PI*.42),new T.MeshStandardMaterial({color:0xdcd8c6,side:T.DoubleSide}));d3.position.set(0,1.5,0);d3.rotation.x=-.4;dish3.add(d3);
 batch(fixed);const grit=dust(root,240,77);
 const tech=new Actor(root,{id:'ground-tech',color:0x7d8a6a,hair:0x4a3b2a,route:[[0,1.4,-6,.7],[246,1.4,-6,.7],[257,1.4,-3,.7],[311,1.4,-3,.7]],facing:Math.PI,actions:[{start:257,end:311,kind:'work'}]});
 return {root,actors:[tech],update(t){tech.update(t);grit.update(t,.06);return {groundStation:true,dishes:4,solarPanels:18};}};
}
