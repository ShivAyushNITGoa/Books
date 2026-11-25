import {T,group,box,ball,tube,segment,batch,material,contactShadow} from '../engine/geometry.js';
import {terrain,boulder,snow,dust,water,fire,mammoth} from './common.js';
import {Actor} from '../cast/actor.js';
import {iceState} from '../direction/timeline.js';
export function buildFrozenEarth(parent,n){
 const root=group(parent);terrain(root,'snow');
 const fixed=group(root);
 // Distant ice walls framing the frozen tundra
 for(let i=0;i<6;i++){const a=-2.4+i*.96;const x=Math.cos(a)*58,z=Math.sin(a)*42;const wall=group(fixed,[x,0,z]);box(wall,0xb8d0d8,[0,14+Math.sin(i)*6,0],[16,28+Math.sin(i*1.3)*8,10]);box(wall,0x9ab8c4,[0,14,0],[16,28,2]);wall.rotation.y=a;}
 for(let i=0;i<14;i++){const a=i/14*6.28,d=30+(i%3)*12;boulder(fixed,Math.cos(a)*d,Math.sin(a)*d,.8+(i%3)*.4,0x9aa0a4);}
 // Frozen lake
 const lake=water(root,40,28,-6,-30,0x6a9aa8);lake.position.y=.05;lake.material.opacity=.7;
 // Hardy pine trees surviving the cold
 for(let i=0;i<22;i++){const x=(i%7-3)*9+(i%2)*3,z=(Math.floor(i/7)-1)*11-(i%3)*2;if(Math.abs(x)<12&&Math.abs(z)<10)continue;const tr=group(fixed,[x,0,z]);tube(tr,0x4a3828,[0,1.4,0],.18,2.8);for(let l=0;l<3;l++)ball(tr,0x2a4a32,[0,3.0+l*1.0,0],[1.6-l*.3,1.2,1.6-l*.3]);}
 const snowField=snow(root,650,23);
 const firePit=fire(fixed,8,14,0);
 // A mammoth silhouette crossing the distant snow
 const mamm=mammoth(root,-20,28,.7,1.2);
 const actors=[
  new Actor(root,{id:'hunter1',color:0x6a4a32,hair:0x3a2818,facing:Math.PI,route:[[0,0,10,.3],[180,0,10,.3],[240,0,8,.3],[420,0,8,.3]],actions:[{start:0,end:420,kind:'walk'}]}),
  new Actor(root,{id:'hunter2',color:0x7a5a3a,hair:0x4a3220,facing:Math.PI,route:[[0,0,12,.3],[180,0,12,.3],[240,0,10,.3],[420,0,10,.3]],actions:[{start:0,end:420,kind:'walk'}]}),
 ];
 return {root,actors,update(t,shot){
  const st=iceState(shot,t,n);
  snowField.update(t,.3);
  firePit.update(t);
  mamm.update(t);
  for(const a of actors){a.root.visible=true;a.update(t);}
  return {ice:st.ice,melt:st.melt,snow:true};
 }};
}
