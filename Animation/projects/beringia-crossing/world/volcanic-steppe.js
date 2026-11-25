import {T,group,box,ball,tube,segment,batch} from '../engine/geometry.js';
import {terrain,boulder,snow,dust,water,fire,mammoth,bison,rock,bone} from './common.js';
import {Actor} from '../cast/actor.js';
/**
 * VOLCANIC-STEPPE — A dark volcanic steppe with steam vents, lava glow
 * cracks, and black volcanic rock. Distinct from all others: this is a
 * geothermal landscape with orange-red glow beneath black terrain.
 */
export function buildVolcanicSteppe(parent,n){
 const root=group(parent);terrain(root,'sand');
 const fixed=group(root);
 // Dark volcanic rock ground patches
 for(let i=0;i<20;i++){const x=(i%5-2)*16,z=(Math.floor(i/5)-1)*18;const r=rock(fixed,x,z,1.5+(i%3)*.8);r.children.forEach(c=>{if(c.material)c.material.color=0x2a2a2e;});}
 // Steam vents with rising particles
 const vents=[];
 for(let i=0;i<6;i++){const x=(i%3-1)*20,z=(Math.floor(i/3)-1)*22;const v=group(fixed,[x,0,z]);box(v,0x3a3a3e,[0,.5,0],[2,1,2]);const smoke=ball(v,0xc8c8c8,[0,1.5,0],[1.5,1.5,1.5]);smoke.material.transparent=true;smoke.material.opacity=.3;smoke.material.depthWrite=false;vents.push({smoke,x,z});}
 // Lava glow cracks in the ground
 for(let i=0;i<10;i++){const x=(i%4-1.5)*18,z=(Math.floor(i/4)-1)*20;const crack=group(fixed,[x,.05,z]);box(crack,0xff5a1a,[0,.05,0],[3+(i%3),.1,.8]);box(crack,0xff8a30,[0,.06,0],[3+(i%3),.05,.4]);}
 // Distant volcano silhouette
 for(let i=0;i<3;i++){const x=-40+i*30;const vol=group(fixed,[x,0,-50]);box(vol,0x2a2a2e,[0,20,0],[14,40,20]);box(vol,0x3a3a3e,[0,20,0],[14,40,2]);const crater=ball(vol,0xff4a1a,[0,22,0],[3,3,3]);crater.material.transparent=true;crater.material.opacity=.6;crater.material.depthWrite=false;}
 // Scattered boulders and bones
 for(let i=0;i<12;i++)boulder(fixed,(i%6-2.5)*14,(Math.floor(i/6)-1)*16,1+(i%3)*.5,0x1a1a1e);
 for(let i=0;i<5;i++)bone(fixed,(i%3-1)*18,(Math.floor(i/3)-1)*14,.7+(i%2)*.3);
 // A grazing mammoth and bison near the vents
 const mamm=mammoth(root,-12,8,.6,0.8);
 const bison1=bison(root,12,-10,.55,-1.0);
 const dustField=dust(root,300,151,0x6a5a4a);
 const actors=[
  new Actor(root,{id:'steppe-hunter',color:0x3a2a1a,hair:0x1a0a08,facing:0,route:[[0,0,6,.3],[100,0,6,.3],[200,0,8,.3]],actions:[{start:0,end:200,kind:'walk'}]}),
 ];
 return {root,actors,update(t,shot){
  dustField.update(t,.3);mamm.update(t);bison1.update(t);
  for(const v of vents){v.smoke.scale.setScalar(1+Math.sin(t*2+v.x)*.2);v.smoke.position.y=1.5+Math.sin(t*1.5+v.z)*.3;}
  for(const a of actors){a.root.visible=true;a.update(t);}
  return {volcanic:true,vents:vents.length};
 }};
}
