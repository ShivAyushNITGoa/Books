import {T,group,box,ball,tube,segment,batch,material} from '../engine/geometry.js';
import {terrain,snow,dust,water,fire,mammoth,boulder} from './common.js';
import {Actor} from '../cast/actor.js';
import {iceState} from '../direction/timeline.js';
export function buildIceCorridor(parent,n){
 const root=group(parent);terrain(root,'grass');
 const fixed=group(root);
 // The ice-free corridor: a green passage between two ice walls.
 // Ice walls flanking north and south.
 const northWall=group(fixed,[0,0,-16]);
 for(let band=0;band<7;band++){const y=2+band*4.2;box(northWall,band%2?0xb8d8e4:0x94b8c8,[0,y,0],[50,3.8+(band%2),10]);box(northWall,0x7ea4b4,[0,y,-5],[50,3.8+(band%2),1.5]);}
 const southWall=group(fixed,[0,0,16]);
 for(let band=0;band<7;band++){const y=2+band*4.2;box(southWall,band%2?0xa8c8d4:0x84a8b8,[0,y,0],[50,3.8+(band%2),10]);box(southWall,0x6e94a4,[0,y,5],[50,3.8+(band%2),1.5]);}
 // A winding river through the corridor
 const river=water(root,10,40,0,0,0x3a6a7a);river.position.y=.06;
 // Grassy corridor floor with scrub
 for(let i=0;i<30;i++){const x=(i*8.3%44)-22,z=(i*6.9%28)-14;if(Math.abs(z)<3)continue;const s=.2+(i%3)*.12;ball(fixed,i%2?0x5a6a32:0x4a5a26,[x,s*.4,z],[s*1.4,s,s*1.2]);}
 for(let i=0;i<8;i++)boulder(fixed,(i*10%40)-20,(i*7%24)-12,.5+(i%2)*.2,0x7a6a52);
 // A few mammoths using the corridor
 const herd=group(root);
 const mammoths=[];for(let i=0;i<3;i++){const m=mammoth(herd,-12+i*8,4,.75,Math.PI/2);mammoths.push(m);}
 const snowField=snow(root,300,13);
 const actors=[
  new Actor(root,{id:'corridor-hunter',color:0x6a4a2a,hair:0x3a2818,facing:0,route:[[0,0,6,.3],[120,0,6,.3],[240,0,8,.3],[420,0,8,.3]],actions:[{start:0,end:420,kind:'walk'}]}),
 ];
 return {root,actors,update(t,shot){
  const st=iceState(shot,t,n);
  northWall.visible=st.corridor;
  southWall.visible=st.corridor;
  for(const m of mammoths)m.update(t);
  snowField.update(t,.18);
  for(const a of actors){a.root.visible=true;a.update(t);}
  return {corridor:st.corridor,iceWallsVisible:northWall.visible,mammoths:mammoths.length};
 }};
}
