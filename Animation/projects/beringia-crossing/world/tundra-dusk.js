import {T,group,box,ball,tube,segment,batch} from '../engine/geometry.js';
import {terrain,boulder,snow,dust,water,fire,mammoth,bone} from './common.js';
import {Actor} from '../cast/actor.js';
/**
 * TUNDRA-DUSK — A twilight frozen tundra under a violet-aurora sky with low
 * golden sun. Distinct from frozen-earth (daytime, blue): this is dusk with
 * auroral glow, long shadows, and a cold blue-violet atmosphere.
 */
export function buildTundraDusk(parent,n){
 const root=group(parent);terrain(root,'snow');
 const fixed=group(root);
 // Low golden sun glow disc
 const sunGlow=ball(root,0xf4a850,[0,18,-80],[22,22,22]);
 sunGlow.material.transparent=true;sunGlow.material.opacity=.35;sunGlow.material.depthWrite=false;
 // Distant aurora band
 const aurora=group(root);
 for(let i=0;i<8;i++){const x=-60+i*16;const band=ball(aurora,i%2?0x4a8a6a:0x5a7aba,[x,22,-90],[8,14,4]);band.material.transparent=true;band.material.opacity=.18;band.material.depthWrite=false;}
 batch(aurora);
 // Low ridge of snow-covered hills
 for(let i=0;i<10;i++){const a=i/10*6.28,d=48+(i%2)*10;boulder(fixed,Math.cos(a)*d,Math.sin(a)*d,3+(i%2)*1.5,0xc8d4d8);}
 // Frozen stream with ice crust
 const stream=water(root,30,8,10,-18,0x5a7a8a);stream.position.y=.04;stream.material.opacity=.5;
 // Scattered frozen pines
 for(let i=0;i<16;i++){const x=(i%5-2)*12+(i%2)*4,z=(Math.floor(i/5)-1)*14-(i%3)*3;if(Math.abs(x)<10&&Math.abs(z)<10)continue;const tr=group(fixed,[x,0,z]);tube(tr,0x3a2818,[0,1.2,0],.16,2.4);for(let l=0;l<3;l++)ball(tr,0x2a4a32,[0,2.8+l*.8,0],[1.3-l*.25,1.0,1.3-l*.25]);}
 const snowField=snow(root,550,41);
 const dustField=dust(root,300,53,0xb8a8c0);
 const firePit=fire(fixed,-8,12,0);
 const mamm=mammoth(root,24,-20,.7,-0.6);
 const actors=[
  new Actor(root,{id:'dusk-hunter',color:0x5a3a28,hair:0x2a1810,facing:Math.PI,route:[[0,0,8,.3],[150,0,8,.3],[300,0,7,.3]],actions:[{start:0,end:300,kind:'walk'}]}),
 ];
 return {root,actors,update(t,shot){
  const id=shot.beatId||shot.id;
  snowField.update(t,.35);dustField.update(t,.25);firePit.update(t);mamm.update(t);
  for(const a of actors){a.root.visible=true;a.update(t);}
  return {dusk:true,aurora:true};
 }};
}
