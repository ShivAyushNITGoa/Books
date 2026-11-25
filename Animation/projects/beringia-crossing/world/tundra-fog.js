import {T,group,box,ball,tube,segment,batch} from '../engine/geometry.js';
import {terrain,boulder,snow,dust,water,fire,mammoth,bison,horse,boulder,bone} from './common.js';
import {Actor} from '../cast/actor.js';
/**
 * TUNDRA-FOG — A misty morning tundra with low fog drifting across the
 * landscape and soft diffuse light. Distinct from frozen-earth (clear
 * daytime), tundra-dusk (twilight aurora), and tundra-night (starry):
 * this is a soft, hazy dawn with fog layers and muted light.
 */
export function buildTundraFog(parent,n){
 const root=group(parent);terrain(root,'snow');
 const fixed=group(root);
 // Low fog layer — large semi-transparent planes
 const fogGroup=group(root);
 for(let i=0;i<12;i++){const x=-50+i*10,z=-30+(i%3)*15;const fog=ball(fogGroup,0xd8d8d8,[x,1.5,z],[12,2,8]);fog.material.transparent=true;fog.material.opacity=.12;fog.material.depthWrite=false;}
 // Distant hills half-buried in fog
 for(let i=0;i<8;i++){const a=i/8*6.28,d=40+(i%2)*10;boulder(fixed,Math.cos(a)*d,Math.sin(a)*d,2.5+(i%2)*1.5,0xb8c0c8);}
 // Frozen pines emerging from the fog
 for(let i=0;i<16;i++){const x=(i%4-1.5)*12,z=(Math.floor(i/4)-1)*14;if(Math.abs(x)<5&&Math.abs(z)<5)continue;const tr=group(fixed,[x,0,z]);tube(tr,0x3a2818,[0,1.4,0],.18,2.8);for(let l=0;l<3;l++)ball(tr,0x2a4a32,[0,3.2+l*.9,0],[1.4-l*.25,1.1,1.4-l*.25]);}
 // A frozen stream
 const stream=water(root,28,7,6,-14,0x6a8a9a);stream.position.y=.04;stream.material.opacity=.55;
 // Scattered scrub and boulders
 for(let i=0;i<12;i++){const x=(i%5-2)*10,z=(Math.floor(i/5)-1)*12;ball(fixed,i%2?0x7a7a6a:0x6a6a5a,[x,.2,z],[.3,.3,.3]);}
 for(let i=0;i<6;i++)boulder(fixed,(i%3-1)*16,(Math.floor(i/3)-1)*14,.8+(i%2)*.4,0x9a9a98);
 // A mammoth silhouette emerging from fog
 const mamm=mammoth(root,-18,12,.55,0.6);
 const bison1=bison(root,14,-12,.5,-0.8);
 const horse1=horse(root,10,14,.45,0.4);
 const snowField=snow(root,350,163);
 const dustField=dust(root,250,167,0xe0e0e0);
 const firePit=fire(fixed,-6,8,0);
 const actors=[
  new Actor(root,{id:'fog-hunter',color:0x5a4a3a,hair:0x2a1a10,facing:Math.PI,route:[[0,0,5,.3],[100,0,5,.3],[200,0,6,.3]],actions:[{start:0,end:200,kind:'walk'}]}),
 ];
 return {root,actors,update(t,shot){
  snowField.update(t,.25);dustField.update(t,.18);firePit.update(t);mamm.update(t);bison1.update(t);horse1.update(t);
  // Fog drifts slowly
  fogGroup.children.forEach((f,i)=>{f.position.x=-50+((i*10+t*1.5+100)%120)-10;});
  for(const a of actors){a.root.visible=true;a.update(t);}
  return {fog:true,misty:true};
 }};
}
