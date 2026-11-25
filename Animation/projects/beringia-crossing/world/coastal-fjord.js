import {T,group,box,ball,tube,segment,batch} from '../engine/geometry.js';
import {terrain,boulder,snow,dust,water,fire,rock,bone} from './common.js';
import {Actor} from '../cast/actor.js';
/**
 * COASTAL-FJORD — A deep glacial fjord with steep stone walls, calm dark
 * water, and hanging pine forests on the cliffs. Distinct from coastline
 * (open shoreline), coastal-cliffs (high cliffs + crashing surf), and
 * kelp-forest (underwater): this is a sheltered fjord with still water.
 */
export function buildCoastalFjord(parent,n){
 const root=group(parent);terrain(root,'sand');
 const fixed=group(root);
 // Steep fjord walls on both sides
 for(const side of [-1,1]){
  for(let i=0;i<6;i++){const z=-24+i*10;const wall=group(fixed,[side*28,0,z]);box(wall,0x4a4a48,[0,16,0],[10,32,10]);box(wall,0x3a3a38,[0,16,0],[10,32,2]);box(wall,0x5a5a58,[0,16,0],[10,4,10]);}
 }
 // Hanging pine forests on the cliff tops
 for(const side of [-1,1]){
  for(let i=0;i<10;i++){const z=-22+i*9;const x=side*26+(i%2)*2;const tr=group(fixed,[x,14,z]);tube(tr,0x3a2818,[0,2,0],.2,4);for(let l=0;l<3;l++)ball(tr,0x2a4a28,[0,5+l*1.2,0],[1.6-l*.3,1.2,1.6-l*.3]);}
 }
 // The fjord water — calm and dark
 const fjord=water(root,30,60,0,0,0x1a3a4a);fjord.position.y=.1;fjord.material.opacity=.85;
 // Rocky shore at the fjord mouth
 for(let i=0;i<14;i++){const z=-20+i*6;rock(fixed,(i%2?8:-8),z,1+(i%3)*.5);}
 // Driftwood on the shore
 for(let i=0;i<6;i++){segment(fixed,0x6a4a2a,[(i%2?10:-10),.3,-20+i*6],[(i%2?14:-6),.4,-20+i*6+2],.08);}
 // Bones and debris
 for(let i=0;i<4;i++)bone(fixed,(i%2?8:-8),-14+i*4,.6+(i%2)*.2);
 // A small boat on the still water
 const boat=group(root);boat.position.set(0,.15,0);boat.rotation.y=.3;
 segment(boat,0x6a4a2a,[-2,0,0],[2,0,0],.12);segment(boat,0x6a4a2a,[0,0,-1.5],[0,1.5,0],.08);
 const snowField=snow(root,300,157);
 const dustField=dust(root,200,159,0xc0c8d0);
 const firePit=fire(fixed,-8,14,0);
 const actors=[
  new Actor(root,{id:'fjord-hunter',color:0x5a3a22,hair:0x2a1810,facing:0,route:[[0,0,10,.3],[80,0,10,.3],[160,0,12,.3]],actions:[{start:0,end:160,kind:'walk'}]}),
 ];
 return {root,actors,update(t,shot){
  snowField.update(t,.2);dustField.update(t,.15);firePit.update(t);
  boat.position.y=.15+Math.sin(t*.6)*.05;boat.rotation.z=Math.sin(t*.4)*.03;
  for(const a of actors){a.root.visible=true;a.update(t);}
  return {fjord:true,calmWater:true};
 }};
}
