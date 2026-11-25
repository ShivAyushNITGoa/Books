import {T,group,box,ball,tube,segment,batch,material} from '../engine/geometry.js';
import {terrain,snow,dust,fire,boulder,water} from './common.js';
import {Actor} from '../cast/actor.js';
import {footprintsState} from '../direction/timeline.js';
export function buildFootprints(parent,n){
 const root=group(parent);terrain(root,'sand');
 const fixed=group(root);
 // White Sands: a bright gypsum desert with a lakebed.
 box(fixed,0xd8c8a0,[0,.1,0],[120,.3,40]);
 // An ancient lake edge — damp ground where prints hold
 const lake=water(root,30,18,-10,-14,0x8a9aa0);lake.position.y=.04;lake.material.opacity=.6;
 // Scattered scrub
 for(let i=0;i<20;i++){const x=(i*8.1%100)-50,z=(i*6.7%36)-18;if(Math.abs(x)<10&&Math.abs(z)<12)continue;const s=.2+(i%3)*.12;ball(fixed,i%2?0x8a7a52:0x7a6a42,[x,s*.4,z],[s*1.4,s,s*1.2]);}
 for(let i=0;i<6;i++)boulder(fixed,(i*11%80)-40,(i*7%30)-15,.5+(i%2)*.2,0x9a8a6a);
 // Footprints in the ground: rows of small depressions (human) and large (animal)
 const trackField=group(root);
 const humanPrints=[];const animalPrints=[];
 for(let i=0;i<40;i++){const x=-40+i*2.2,z=8+(i%2)*1.2-Math.sin(i*.3)*2;const p=group(trackField,[x,.02,z]);ball(p,0x9a8866,[0,-.01,0],[.18,.05,.3]);humanPrints.push(p);}
 for(let i=0;i<18;i++){const x=-30+i*4,z=-6+(i%2)*2;const p=group(trackField,[x,.02,z]);ball(p,0x8a7860,[0,-.01,0],[.4,.1,.6]);animalPrints.push(p);}
 // A few distant megafauna tracks
 for(let i=0;i<10;i++){const x=-20+i*5,z=-12+(i%2)*2;const p=group(trackField,[x,.02,z]);ball(p,0x7a6850,[0,-.01,0],[.45,.1,.7]);}
 const actors=[
  // A young walker leaving fresh prints
  new Actor(root,{id:'walker1',color:0x6a4a2a,hair:0x3a2818,facing:0,route:[[0,0,10,.2],[120,0,10,.2],[240,0,9,.2],[420,0,9,.2]],actions:[{start:0,end:420,kind:'walk'}]}),
  new Actor(root,{id:'walker2',color:0x7a5a3a,hair:0x4a3220,facing:0,route:[[0,0,12,.2],[120,0,12,.2],[240,0,11,.2],[420,0,11,.2]],actions:[{start:0,end:420,kind:'walk'}]}),
 ];
 const sunField=dust(root,250,7,0xe8d8b0);
 return {root,actors,update(t,shot){
  const st=footprintsState(shot,t,n);
  trackField.visible=st.tracks;
  lake.visible=st.tracks;
  sunField.update(t,st.dawn?.4:.2);
  for(const a of actors){a.root.visible=true;a.update(t);}
  return {tracks:st.tracks,dawn:st.dawn,humanPrints:humanPrints.length,animalPrints:animalPrints.length};
 }};
}
