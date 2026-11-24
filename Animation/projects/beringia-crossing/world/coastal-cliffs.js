import {T,group,box,ball,tube,segment,batch} from '../engine/geometry.js';
import {terrain,boulder,snow,dust,water,fire,rock,bone} from './common.js';
import {Actor} from '../cast/actor.js';
/**
 * COASTAL-CLIFFS — Dramatic sea cliffs where the ancient coastline meets the
 * ocean. Distinct from coastline (shallow shoreline) and kelp-forest
 * (underwater): this is a high-angle cliff view with crashing surf below.
 */
export function buildCoastalCliffs(parent,n){
 const root=group(parent);terrain(root,'sand');
 const fixed=group(root);
 // The cliff edge: a tall rocky face
 for(let i=0;i<8;i++){const x=-32+i*9;const cliff=group(fixed,[x,0,-22]);box(cliff,0x7a6a58,[0,14,0],[10,28,8]);box(cliff,0x5a4a38,[0,14,0],[10,28,2]);box(cliff,0x8a7a68,[0,14,0],[10,4,8]);}
 // Rocky outcrops
 for(let i=0;i<10;i++){const x=-30+i*7;rock(fixed,x,-24+(i%2)*2,1.5+(i%3)*.5);}
 // The ocean below the cliff
 const ocean=water(root,80,50,0,30,0x2a6a8a);ocean.position.y=.15;ocean.material.opacity=.85;
 // Surf foam line at the cliff base
 for(let i=0;i<16;i++){const x=-32+i*4.5;ball(root,0xd8f0f0,[x,.25,-12],[1.2,.6,2]);}
 // Scattered driftwood and bones on the cliff top
 for(let i=0;i<8;i++){const x=-28+i*8;bone(fixed,x,-20,.8+(i%2)*.3);}
 for(let i=0;i<6;i++){const x=-26+i*10;segment(fixed,0x8a6a4a,[x,.3,-18],[x+3,.4,-16],.08);}
 // Pines on the cliff top
 for(let i=0;i<10;i++){const x=-28+i*6;if(Math.abs(x)<4)continue;const tr=group(fixed,[x,0,-18]);tube(tr,0x4a3828,[0,1.6,0],.2,3.2);for(let l=0;l<3;l++)ball(tr,0x2a4a32,[0,3.4+l*1.0,0],[1.5-l*.3,1.1,1.5-l*.3]);}
 const snowField=snow(root,350,83);
 const dustField=dust(root,200,91,0xd0d8e0);
 const firePit=fire(fixed,0,-8,0);
 const actors=[
  new Actor(root,{id:'cliff-hunter',color:0x6a4a2a,hair:0x3a2818,facing:Math.PI,route:[[0,0,-10,.3],[100,0,-10,.3],[200,0,-12,.3]],actions:[{start:0,end:200,kind:'walk'}]}),
 ];
 return {root,actors,update(t,shot){
  snowField.update(t,.25);dustField.update(t,.2);firePit.update(t);
  for(const a of actors){a.root.visible=true;a.update(t);}
  return {cliffs:true,ocean:true};
 }};
}
