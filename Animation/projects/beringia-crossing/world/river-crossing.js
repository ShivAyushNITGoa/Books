import {T,group,box,ball,tube,segment,batch} from '../engine/geometry.js';
import {terrain,boulder,snow,dust,water,fire,mammoth,bison,horse,rock,bone} from './common.js';
import {Actor} from '../cast/actor.js';
/**
 * RIVER-CROSSING — An ancient braided river with stepping stones, turbulent
 * water, and a crossing point. Distinct from coastline (open shoreline),
 * coastal-cliffs (high cliffs), and glacial-valley (meltwater river in a
 * valley): this is a wide shallow river with visible stones and a crossing.
 */
export function buildRiverCrossing(parent,n){
 const root=group(parent);terrain(root,'grass');
 const fixed=group(root);
 // Wide braided river running diagonally
 const river=water(root,70,24,0,0,0x4a7a8a);river.position.y=.06;river.material.opacity=.8;
 const river2=water(root,40,18,8,-14,0x5a8aaa);river2.position.y=.05;river2.material.opacity=.7;
 // Riverbanks
 for(const side of [-1,1]){const bank=group(fixed,[0,0,0]);for(let i=0;i<8;i++){box(bank,side<0?0x6a5a38:0x5a6a38,[side*(18+i*4),.06,-20+i*6],[4,.5,8]);}}
 // Stepping stones across the river
 const stones=[];
 for(let i=0;i<9;i++){const x=-20+i*5;const z=(i%2?3:-3)+Math.sin(i*.7)*1.5;const s=group(root,[x,.2,z]);ball(s,0x8a8070,[0,0,0],[1.2,.6,1.2]);stones.push(s);}
 // Turbulent foam at the crossing
 for(let i=0;i<14;i++){const x=-22+i*5;ball(root,0xd8e8f0,[x,.15,(i%2?4:-4)],[.8,.4,1.5]);}
 // Grassy bank with scrub
 for(let i=0;i<20;i++){const x=(i%5-2)*14,z=(Math.floor(i/5)-1)*16;if(Math.abs(x)<8&&Math.abs(z)<8)continue;ball(fixed,i%2?0x5a6a38:0x4a5a2a,[x,.2,z],[.4,.4,.4]);}
 for(let i=0;i<8;i++)boulder(fixed,(i%2?-1:1)*22,-18+i*5,.8+(i%3)*.4,0x7a6a58);
 // Megafauna at the river edge
 const mamm=mammoth(root,-24,14,.6,0.8);
 const bison1=bison(root,22,-16,.6,-1.0);
 const horse1=horse(root,18,14,.5,-0.6);
 const snowField=snow(root,350,127);
 const dustField=dust(root,250,131,0xd0c8b0);
 const firePit=fire(fixed,-8,18,0);
 const actors=[
  new Actor(root,{id:'river-hunter',color:0x6a4a2a,hair:0x3a2818,facing:0,route:[[0,0,10,.3],[80,0,10,.3],[160,0,12,.3]],actions:[{start:0,end:160,kind:'walk'}]}),
  new Actor(root,{id:'river-hunter2',color:0x7a5a3a,hair:0x4a3220,facing:0,route:[[0,0,12,.3],[80,0,12,.3],[160,0,14,.3]],actions:[{start:0,end:160,kind:'walk'}]}),
 ];
 return {root,actors,update(t,shot){
  snowField.update(t,.2);dustField.update(t,.15);firePit.update(t);mamm.update(t);bison1.update(t);horse1.update(t);
  for(const a of actors){a.root.visible=true;a.update(t);}
  return {river:true,crossing:true};
 }};
}
