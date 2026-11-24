import {T,group,box,ball,tube,segment,batch,material} from '../engine/geometry.js';
import {terrain,water,snow,dust,fire,kelp,boulder} from './common.js';
import {Actor} from '../cast/actor.js';
import {boat} from './boat.js';
import {beringiaState} from '../direction/timeline.js';
export function buildBeringStrait(parent,n){
 const root=group(parent);terrain(root,'snow');
 const fixed=group(root);
 // Modern Bering Strait: cold ocean between two landmasses (Russia left, Alaska right).
 // Two shorelines with cliffs.
 const leftLand=group(fixed,[-45,0,0]);
 for(let band=0;band<5;band++){box(leftLand,band%2?0x9aa0a4:0x7a8088,[0,1+band*3,0],[30,2.5,20]);}
 box(leftLand,0xb0b8bc,[0,.1,0],[30,.4,20]);
 const rightLand=group(fixed,[45,0,0]);
 for(let band=0;band<5;band++){box(rightLand,band%2?0x9aa0a4:0x7a8088,[0,1+band*3,0],[30,2.5,20]);}
 box(rightLand,0xb0b8bc,[0,.1,0],[30,.4,20]);
 // The strait ocean between them
 const strait=water(root,90,44,0,0,0x2d5a6a);strait.position.y=.2;
 // Ice floes drifting
 const floes=group(root);
 const floeMeshes=[];for(let i=0;i<12;i++){const f=group(floes,[-30+(i%6)*10,0,-15+Math.floor(i/6)*12]);ball(f,0xc0d0d8,[0,.3,0],[1.5+(i%3)*.5,.4,1.2+(i%3)*.4]);floeMeshes.push(f);}
 // A modern ship crossing
 const ship=group(root);
 const hull=box(ship,0x4a5a6a,[0,1,0],[8,2,3]);box(ship,0x3a4a5a,[0,2.5,0],[7,1.5,2.5]);
 const smoke=ball(ship,0x888888,[0,4,0],.4);
 // A few small boats
 const boats=group(root);
 const smallBoats=[];for(let i=0;i<3;i++){const b=boat(boats,{scale:.4});b.position.set(-20+i*10,0,8);smallBoats.push(b);}
 const snowField=snow(root,500,31);
 // A shore camp echoing the past (a lone figure looking across)
 const actors=[
  new Actor(root,{id:'strait-watcher',color:0x5a4a3a,hair:0x2a1a0a,hat:'sailor',facing:Math.PI,route:[[0,0,10,.2],[120,0,10,.2],[240,0,10,.2],[420,0,10,.2]],actions:[{start:0,end:420,kind:'walk'}]}),
 ];
 return {root,actors,update(t,shot){
  const st=beringiaState(shot,t,n);
  // The land bridge is gone — just ocean between the shores
  strait.visible=true;
  for(let i=0;i<floeMeshes.length;i++){const f=floeMeshes[i];f.position.x=-30+((i%6)*10+t*.5+i)%90-45;f.position.y=Math.sin(t*.6+i)*.05;f.rotation.z=Math.sin(t*.3+i)*.05;}
  ship.position.x=-30+Math.sin(t*.05)*40;
  smoke.scale.setScalar(.8+Math.sin(t*3)*.2);
  for(const b of smallBoats){b.position.y=-.1+Math.sin(t*.7+b.position.x)*.05;}
  snowField.update(t,.2);
  for(const a of actors){a.root.visible=true;a.update(t);}
  return {bridge:st.bridge,strait:true,ships:1+smallBoats.length};
 }};
}
