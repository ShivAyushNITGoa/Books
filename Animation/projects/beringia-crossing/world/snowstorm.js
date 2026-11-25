import {T,group,box,ball,tube,segment,batch} from '../engine/geometry.js';
import {terrain,boulder,snow,dust,water,fire,mammoth,bone,rock} from './common.js';
import {Actor} from '../cast/actor.js';
/**
 * SNOWSTORM — A swirling blizzard with near-zero visibility, wind-scoured
 * snow drifts, and a faint fire glow. Distinct from frozen-earth (clear
 * daytime tundra) and tundra-dusk (twilight aurora): this is a whiteout
 * with heavy swirling snow and harsh wind-blown atmosphere.
 */
export function buildSnowstorm(parent,n){
 const root=group(parent);terrain(root,'snow');
 const fixed=group(root);
 // Wind-scoured snow drifts (smooth mounds)
 for(let i=0;i<18;i++){const a=i/18*6.28,d=28+(i%3)*10;const m=ball(fixed,0xd0dce0,[Math.cos(a)*d,-.5,Math.sin(a)*d],[6+(i%3)*2,2.5,5+(i%3)*2]);m.material.roughness=1;}
 // A lone surviving pine bent by wind
 for(let i=0;i<5;i++){const x=(i%3-1)*14,z=(Math.floor(i/3)-1)*16;if(Math.abs(x)<4&&Math.abs(z)<4)continue;const tr=group(fixed,[x,0,z]);tr.rotation.z=.15;tube(tr,0x3a2818,[0,1.4,0],.18,2.6);for(let l=0;l<3;l++)ball(tr,0x2a4a32,[0,3.0+l*.8,0],[1.3-l*.25,1.0,1.3-l*.25]);}
 // Faint fire glow in the storm
 const firePit=fire(fixed,0,0,0);
 const fireGlow=ball(root,0xff8a3a,[0,1.5,0],[4,4,4]);fireGlow.material.transparent=true;fireGlow.material.opacity=.2;fireGlow.material.depthWrite=false;
 // Scattered bones and debris half-buried
 for(let i=0;i<6;i++){const x=(i%4-1.5)*12,z=(Math.floor(i/4)-1)*14;bone(fixed,x,z,.7+(i%2)*.3);}
 // Heavy swirling snow — high count, strong drift
 const snowField=snow(root,1200,113);
 const dustField=dust(root,400,119,0xf0f4f8);
 const actors=[
  new Actor(root,{id:'storm-hunter',color:0x5a3a28,hair:0x2a1810,facing:Math.PI,route:[[0,0,4,.3],[100,0,4,.3],[200,0,5,.3]],actions:[{start:0,end:200,kind:'walk'}]}),
 ];
 return {root,actors,update(t,shot){
  // Strong drift and visibility variation in the storm
  snowField.update(t,.8);dustField.update(t,.6);firePit.update(t);
  fireGlow.position.y=1.5+Math.sin(t*9)*.1;
  for(const a of actors){a.root.visible=true;a.update(t);}
  return {storm:true,blizzard:true};
 }};
}
