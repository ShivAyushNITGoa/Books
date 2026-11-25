import {T,group,box,ball,tube,segment,batch} from '../engine/geometry.js';
import {terrain,snow,dust,water,fire,mammoth,boulder,bone,rock} from './common.js';
import {Actor} from '../cast/actor.js';
/**
 * GLACIAL-CAVE — An ice cave carved into a glacier, with translucent blue
 * ice walls, hanging icicles, and a fire glow inside. Distinct from
 * ice-sheets (open glacier face), glacial-valley (valley floor), and
 * ice-corridor (ice-free gap): this is an interior cave space.
 */
export function buildGlacialCave(parent,n){
 const root=group(parent);terrain(root,'ice');
 const fixed=group(parent);
 // The cave interior: a rocky floor with ice walls
 box(fixed,0x4a4a4a,[0,-.5,0],[60,1,30]);
 // Translucent blue ice walls forming the cave
 for(const side of [-1,1]){
  for(let i=0;i<5;i++){const z=-14+i*7;const wall=group(fixed,[side*14,0,z]);box(wall,0x6aaaca,[0,12,0],[3,24,6]);box(wall,0x4a8aaa,[0,12,0],[3,24,1.5]);wall.material=new T.MeshStandardMaterial({color:0x6aaaca,transparent:true,opacity:.55,roughness:.3,metalness:.1});}
 }
 // Ice ceiling with hanging icicles
 const ceiling=group(fixed,[0,16,0]);
 for(let i=0;i<20;i++){const x=-20+i*2,z=-12+(i%4)*8;const ic=ball(ceiling,0x8ac8e0,[x,0,z],[.3,1.5+(i%3)*.8,.3]);ic.position.y=-ic.scale.y;}
 batch(ceiling);
 // Ice floor patches and pressure ridges
 for(let i=0;i<8;i++){const x=-18+i*5,z=(i%3-1)*8;const patch=group(fixed,[x,.05,z]);box(patch,0x8ab8d0,[0,.1,0],[4,.2,3]);}
 // A pool of meltwater inside the cave
 const pool=water(root,10,6,0,4,0x4a8aaa);pool.position.y=.1;pool.material.opacity=.6;
 // Scattered rocks and bones
 for(let i=0;i<6;i++)rock(fixed,(i%3-1)*10,(Math.floor(i/3)-1)*8,.8+(i%2)*.3);
 for(let i=0;i<4;i++)bone(fixed,(i%2?6:-6),-8+i*4,.6+(i%2)*.2);
 // A fire glow inside the cave
 const firePit=fire(fixed,0,-2,0);
 const fireGlow=ball(root,0xff8a40,[0,2,-2],[8,8,8]);fireGlow.material.transparent=true;fireGlow.material.opacity=.15;fireGlow.material.depthWrite=false;
 // A mammoth skull on the cave floor
 const skull=group(fixed,[-8,.3,2]);ball(skull,0xd8c8a0,[0,0,0],[1,.8,.9]);ball(skull,0xc8b890,[-.4,.2,.3],.3);ball(skull,0xc8b890,[.4,.2,.3],.3);
 const snowField=snow(root,200,173);
 const dustField=dust(root,150,175,0xa8c8d8);
 const actors=[
  new Actor(root,{id:'cave-hunter',color:0x5a4a3a,hair:0x2a1a10,facing:0,route:[[0,0,-4,.3],[60,0,-4,.3],[120,0,-2,.3]],actions:[{start:0,end:120,kind:'walk'}]}),
  new Actor(root,{id:'cave-hunter2',color:0x6a5a4a,hair:0x3a2a1a,facing:0,route:[[0,0,-2,.3],[60,0,-2,.3],[120,0,0,.3]],actions:[{start:0,end:120,kind:'walk'}]}),
 ];
 return {root,actors,update(t,shot){
  snowField.update(t,.2);dustField.update(t,.15);firePit.update(t);
  fireGlow.position.y=2+Math.sin(t*9)*.1;
  for(const a of actors){a.root.visible=true;a.update(t);}
  return {cave:true,iceInterior:true};
 }};
}
