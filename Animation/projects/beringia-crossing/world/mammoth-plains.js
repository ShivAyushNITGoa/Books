import {T,group,box,ball,tube,segment,batch,material} from '../engine/geometry.js';
import {terrain,snow,dust,fire,mammoth,bison,horse,direWolf,sabertooth,boulder,bone} from './common.js';
import {Actor} from '../cast/actor.js';
export function buildMammothPlains(parent,n){
 const root=group(parent);terrain(root,'grass');
 const fixed=group(root);
 // Open plains: low hills and scattered scrub
 for(let i=0;i<30;i++){const x=(i*8.1%100)-50,z=(i*6.7%40)-20;const s=.2+(i%3)*.15;ball(fixed,i%2?0x6a7a3a:0x5a6a2a,[x,s*.4,z],[s*1.5,s,s*1.3]);}
 for(let i=0;i<10;i++)boulder(fixed,(i*11%90)-45,(i*7%36)-18,.5+(i%2)*.3,0x8a7a5a);
 // Bone fragments on the plain
 for(let i=0;i<8;i++)bone(fixed,(i*13%80)-40,(i*9%32)-16,.6+(i%2)*.2);
 // Large herds of megafauna
 const herdA=group(root);
 const mammothsA=[];for(let i=0;i<6;i++){const m=mammoth(herdA,-15+(i%3)*8,-10+Math.floor(i/3)*7,.9+(i%2)*.1,Math.PI/2+(i%2)*.2);mammothsA.push(m);}
 const bisonA=[];for(let i=0;i<8;i++){const b=bison(herdA,20+(i%4)*5,-14+Math.floor(i/4)*6,.75,-Math.PI/2+(i%3)*.2);bisonA.push(b);}
 const horsesA=[];for(let i=0;i<7;i++){const h=horse(herdA,-28+(i%3)*9,-18+Math.floor(i/3)*6,.65,Math.PI/2);horsesA.push(h);}
 // Predators on the periphery
 const predators=group(root);
 const wolves=[];for(let i=0;i<4;i++){const w=direWolf(predators,15+i*3,18,.85,Math.PI);wolves.push(w);}
 const cats=[];for(let i=0;i<2;i++){const c=sabertooth(predators,-18+i*5,20,.9,-Math.PI/2);cats.push(c);}
 // Distant herd
 const herdB=group(root);
 for(let i=0;i<4;i++){const m=mammoth(herdB,40+i*7,24-(i%2)*4,.5,Math.PI);m.group.position.z=24-(i%2)*4;}
 for(let i=0;i<5;i++){const b=bison(herdB,45+(i%3)*6,30,.45,-Math.PI/2);}
 const dustField=dust(root,500,11,0xc8b890);
 const actors=[
  new Actor(root,{id:'plain-hunter',color:0x5a3a22,hair:0x3a2818,facing:0,route:[[0,0,12,.3],[90,0,12,.3],[180,0,14,.3],[360,0,14,.3]],actions:[{start:0,end:360,kind:'walk'}]}),
 ];
 return {root,actors,update(t,shot){
  for(const m of mammothsA)m.update(t);
  for(const b of bisonA)b.update(t);
  for(const h of horsesA)h.update(t);
  for(const w of wolves){w.update(t);w.group.position.x=15+Math.sin(t*.25)*3;}
  for(const c of cats){c.update(t);c.group.position.x=-18+Math.sin(t*.2+1)*3;}
  dustField.update(t,.25);
  for(const a of actors){a.root.visible=true;a.update(t);}
  return {mammoths:mammothsA.length+4,bison:bisonA.length+5,predators:wolves.length+cats.length};
 }};
}
