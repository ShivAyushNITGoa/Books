import {T,group,box,ball,tube,segment,batch} from '../engine/geometry.js';
import {terrain,boulder,snow,dust,water,fire,mammoth,bison,rock} from './common.js';
import {Actor} from '../cast/actor.js';
/**
 * GLACIAL-VALLEY — A deep ice-carved valley with steep blue-ice walls, a
 * meltwater river running through the floor, and hanging glaciers. Distinct
 * from ice-sheets (flat glacier face) and ice-corridor (ice-free gap).
 */
export function buildGlacialValley(parent,n){
 const root=group(parent);terrain(root,'ice');
 const fixed=group(root);
 // Steep ice walls on both sides framing the valley
 for(const side of [-1,1]){
  for(let i=0;i<5;i++){const z=-30+i*14;const wall=group(fixed,[side*32,0,z]);box(wall,0x8ab4c4,[0,16,0],[8,32,10]);box(wall,0x6a9aba,[0,16,0],[8,32,2]);wall.rotation.y=side*0.12;}
 }
 // Hanging glacier slabs
 for(let i=0;i<4;i++){const z=-24+i*16;for(const side of [-1,1]){const slab=group(fixed,[side*26,8,z]);box(slab,0x9ac8d8,[0,6,0],[7,12,4]);slab.rotation.z=side*0.18;}}
 // Meltwater river down the valley floor
 const river=water(root,20,120,0,0,0x3a7aaa);river.position.y=.08;river.material.opacity=.7;
 // Ice chunks along the river
 for(let i=0;i<12;i++){const z=-48+i*9;const chunk=group(root,[(i%2?6:-6),.3,z]);ball(chunk,0xb8d8e8,[0,0,0],[1.5+(i%3)*.5,1+(i%3)*.3,1.5+(i%3)*.5]);}
 // Boulders and rocks on the valley floor
 for(let i=0;i<18;i++){const z=-48+i*6;boulder(fixed,(i%2?6:-6)+(i%3)*1.5,z,.8+(i%3)*.4,0x8a8a8a);}
 for(let i=0;i<8;i++)rock(fixed,(i%2?-10:10),-40+i*12,1+(i%3)*.5);
 const snowField=snow(root,400,61);
 const dustField=dust(root,250,71,0xc0e0e8);
 const mamm=mammoth(root,-14,8,.6,0.8);
 const bison1=bison(root,12,-10,.6,-0.5);
 const actors=[
  new Actor(root,{id:'valley-hunter',color:0x6a4a32,hair:0x3a2818,facing:0,route:[[0,0,6,.3],[120,0,6,.3],[240,0,8,.3]],actions:[{start:0,end:240,kind:'walk'}]}),
 ];
 return {root,actors,update(t,shot){
  snowField.update(t,.3);dustField.update(t,.2);mamm.update(t);bison1.update(t);
  for(const a of actors){a.root.visible=true;a.update(t);}
  return {valley:true,glacier:true};
 }};
}
