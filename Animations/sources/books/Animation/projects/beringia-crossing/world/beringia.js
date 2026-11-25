import {T,group,box,ball,tube,segment,batch,material} from '../engine/geometry.js';
import {terrain,water,snow,dust,fire,mammoth,bison,horse,direWolf,boulder,bone,flowParticles} from './common.js';
import {Actor} from '../cast/actor.js';
import {beringiaState} from '../direction/timeline.js';
export function buildBeringia(parent,n){
 const root=group(parent);terrain(root,'grass');
 const fixed=group(root);
 // The land bridge: a wide grassy plain bridging two landmasses.
 box(fixed,0x8a7a52,[0,.1,0],[120,.3,44]);
 // Rivers crossing the bridge
 for(const [rx,rz,rw,rl] of [[-18,8,4,30],[14,-10,3,26],[-6,-18,3.5,28]]){
  const river=water(root,rw+4,rl+4,rx,rz,0x3a6a7a);river.position.y=.06;
  const banks=group(fixed,[rx,0,rz]);for(const s of [-1,1])box(banks,0x6a5a38,[0,.06,s*(rl/2+1.5)],[rw+1.5,.4,3]);
 }
 // Scrub and boulders for detail
 for(let i=0;i<40;i++){const x=(i*7.3%90)-45,z=(i*5.1%30)-15;if(Math.abs(x)<8&&Math.abs(z)<8)continue;const s=.3+(i%3)*.2;ball(fixed,i%2?0x5a6a38:0x4a5a2a,[x,s*.4,z],[s*1.4,s,s*1.2]);}
 for(let i=0;i<12;i++)boulder(fixed,(i*9.7%80)-40,(i*6.1%28)-14,.6+(i%2)*.3,0x7a6a52);
 // Grazing megafauna herds
 const herd=group(root);
 const mammoths=[];for(let i=0;i<5;i++){const m=mammoth(herd,-20+i*9,6-(i%2)*4,.8+(i%2)*.1,Math.PI/2+(i%2)*.3);mammoths.push(m);}
 const bisonHerd=[];for(let i=0;i<7;i++){const b=bison(herd,20+(i%4)*5,-8+Math.floor(i/4)*5,.7,-Math.PI/2+(i%3)*.2);bisonHerd.push(b);}
 const horses=[];for(let i=0;i<6;i++){const h=horse(herd,-25+(i%3)*8,-14+Math.floor(i/3)*6,.6,Math.PI/2);horses.push(h);}
 // Predators stalking the herd
 const wolves=[];for(let i=0;i<3;i++){const w=direWolf(herd,10+i*4,14,.8,Math.PI);wolves.push(w);}
 // Hunter-gatherer camp with a fire
 const camp=group(fixed,[-4,0,4]);
 const tent=group(camp,[0,0,0]);for(let i=0;i<6;i++){const a=i/6*6.28;segment(tent,0x7a6a4a,[0,0,0],[Math.cos(a)*3,1.5,Math.sin(a)*3],.05);}ball(tent,0x8a7a5a,[0,1.5,0],.4);
 const campfire=fire(camp,3,-2,0);
 const actors=[
  new Actor(root,{id:'hunter-b1',color:0x6a4a2a,hair:0x3a2818,facing:0,route:[[0,0,6,.3],[60,0,6,.3],[120,0,8,.3],[300,0,8,.3]],actions:[{start:0,end:300,kind:'walk'}]}),
  new Actor(root,{id:'hunter-b2',color:0x7a5a3a,hair:0x4a3220,hat:'sailor',facing:0,route:[[0,0,8,.3],[60,0,8,.3],[120,0,10,.3],[300,0,10,.3]],actions:[{start:0,end:300,kind:'walk'}]}),
 ];
 const snowField=snow(root,400,19);
 return {root,actors,update(t,shot){
  const st=beringiaState(shot,t,n);
  herd.visible=st.herd;
  for(const m of mammoths)m.update(t);
  for(const b of bisonHerd)b.update(t);
  for(const h of horses)h.update(t);
  for(const w of wolves){w.update(t);w.group.position.x=10+Math.sin(t*.3+w.group.position.x*.1)*2;}
  campfire.update(t);
  snowField.update(t,.15);
  for(const a of actors){a.root.visible=true;a.update(t);}
  return {bridge:st.bridge,herd:st.herd,mammoths:mammoths.length,bison:bisonHerd.length};
 }};
}
