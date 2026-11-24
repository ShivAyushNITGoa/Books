import {T,group,box,ball,tube,segment,batch,material} from '../engine/geometry.js';
import {terrain,water,snow,dust,fire,kelp,boulder,bone,flowParticles} from './common.js';
import {Actor} from '../cast/actor.js';
import {boat} from './boat.js';
import {coastState} from '../direction/timeline.js';
export function buildCoastline(parent,n){
 const root=group(parent);terrain(root,'sand');
 const fixed=group(root);
 // Ancient Pacific coastline: a shoreline with a wide beach.
 box(fixed,0xb89a64,[0,.1,0],[120,.3,30]);
 // Ocean beyond the beach
 const ocean=water(root,120,60,0,-28,0x2d5a6a);ocean.position.y=.15;
 // Kelp forest just offshore
 const kelpBed=group(root);
 const kelps=[];for(let i=0;i<14;i++){const k=kelp(kelpBed,-30+i*4.5,-24-(i%2)*2,7+(i%3),1);kelps.push(k);}
 // Rocks along the shore
 for(let i=0;i<12;i++){const x=(i*9.7%80)-40,z=-4+(i%3)*2;boulder(fixed,x,z,.5+(i%2)*.3,0x6a6258);}
 // Driftwood and bones on the beach
 for(let i=0;i<6;i++)bone(fixed,(i*11%70)-35,(i%3)*3-2,.6+(i%2)*.2);
 // A small fleet of early watercraft
 const fleet=group(root);
 const boats=[];for(let i=0;i<4;i++){const b=boat(fleet,{scale:.5+(i%2)*.08});b.position.set(-20+i*8,0,-22-(i%2)*3);b.rotation.y=(i%2?-.2:.15);boats.push(b);}
 // A shore camp
 const camp=group(fixed,[8,0,4]);
 const tent=group(camp);for(let i=0;i<5;i++){const a=i/5*6.28;segment(tent,0x6a5a3a,[0,0,0],[Math.cos(a)*2.5,1.3,Math.sin(a)*2.5],.045);}ball(tent,0x7a6a4a,[0,1.3,0],.35);
 const campfire=fire(camp,2,-2,0);
 const actors=[
  new Actor(root,{id:'coast-hunter',color:0x5a3a22,hair:0x3a2818,facing:0,route:[[0,0,8,.3],[120,0,8,.3],[240,0,6,.3],[420,0,6,.3]],actions:[{start:0,end:420,kind:'walk'}]}),
  new Actor(root,{id:'coast-fisher',color:0x6a4a2a,hair:0x4a3220,hat:'sailor',facing:Math.PI,route:[[0,0,10,.3],[120,0,10,.3],[240,0,12,.3],[420,0,12,.3]],actions:[{start:0,end:420,kind:'walk'}]}),
 ];
 const waves=group(root);
 const foam=[];for(let i=0;i<20;i++){const line=new T.Mesh(new T.TorusGeometry(.6+i*.12,.012,4,40),new T.MeshBasicMaterial({color:0xd8ecf0,transparent:true,opacity:.3,depthWrite:false}));line.rotation.x=-Math.PI/2;root.add(line);foam.push(line);}
 return {root,actors,update(t,shot){
  const st=coastState(shot,t,n);
  ocean.visible=st.shore;
  kelpBed.visible=st.kelp;
  for(const k of kelps)k.update(t);
  for(const b of boats){b.position.y=-.2+Math.sin(t*.8+b.position.x)*.06;}
  campfire.update(t);
  for(let i=0;i<foam.length;i++){const f=foam[i],u=(t*.25+i*.17)%1;f.visible=st.shore;f.position.set(-30+(i%5)*12,.18,-26-Math.floor(i/5)*4);f.scale.setScalar(.5+u*2);f.material.opacity=.18*(1-u);}
  for(const a of actors){a.root.visible=true;a.update(t);}
  return {shore:st.shore,kelp:st.kelp,boats:boats.length};
 }};
}
