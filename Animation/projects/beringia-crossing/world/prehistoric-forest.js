import {T,group,box,ball,tube,segment,batch} from '../engine/geometry.js';
import {terrain,boulder,snow,dust,water,fire,mammoth,bison,direWolf,rock} from './common.js';
import {Actor} from '../cast/actor.js';
/**
 * PREHISTORIC-FOREST — A dense conifer forest edge at the boundary of the
 * ice-free lands. Distinct from mammoth-plains (open grassland) and
 * frozen-earth (snow with sparse pines): this is a deep, dark, close-in
 * forest with massive trunks and undergrowth.
 */
export function buildPrehistoricForest(parent,n){
 const root=group(parent);terrain(root,'grass');
 const fixed=group(root);
 // Dense large conifer trunks
 const trees=[];
 for(let i=0;i<40;i++){
  const x=(i%8-3.5)*7+(i%2)*3,z=(Math.floor(i/8)-2)*9-(i%3)*2;
  if(Math.abs(x)<6&&Math.abs(z)<6)continue;
  const tr=group(fixed,[x,0,z]);tube(tr,0x4a3220,[0,1.8,0],.28,4.2);
  for(let l=0;l<4;l++)ball(tr,0x2a4a2a,[0,4.2+l*1.1,0],[1.9-l*.3,1.4,1.9-l*.3]);
  trees.push(tr);
 }
 // Undergrowth and fallen logs
 for(let i=0;i<20;i++){const x=(i%6-2.5)*10,z=(Math.floor(i/6)-1)*12;segment(fixed,0x5a3a22,[x,.4,z],[x+4,.5,z+1],.12);}
 for(let i=0;i<12;i++){const x=(i%5-2)*12,z=(Math.floor(i/5)-1)*14;rock(fixed,x,z,.6+(i%3)*.3);}
 // A small clearing with a fire
 const firePit=fire(fixed,0,0,0);
 const mamm=mammoth(root,-18,-8,.5,1.4);
 const bison1=bison(root,14,-12,.5,-1.0);
 const wolf=direWolf(root,8,10,.7,Math.PI);
 const snowField=snow(root,300,101);
 const dustField=dust(root,250,107,0xc8b890);
 const actors=[
  new Actor(root,{id:'forest-hunter',color:0x5a3a22,hair:0x2a1810,facing:0,route:[[0,0,4,.3],[80,0,4,.3],[160,0,6,.3]],actions:[{start:0,end:160,kind:'walk'}]}),
  new Actor(root,{id:'forest-hunter2',color:0x6a4a2a,hair:0x3a2818,facing:0,route:[[0,0,7,.3],[80,0,7,.3],[160,0,9,.3]],actions:[{start:0,end:160,kind:'walk'}]}),
 ];
 return {root,actors,update(t,shot){
  snowField.update(t,.2);dustField.update(t,.15);firePit.update(t);mamm.update(t);bison1.update(t);wolf.update(t);
  for(const a of actors){a.root.visible=true;a.update(t);}
  return {forest:true,dense:true};
 }};
}
