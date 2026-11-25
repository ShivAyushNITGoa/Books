import {T,group,box,ball,tube,segment,batch} from '../engine/geometry.js';
import {terrain,boulder,snow,dust,water,fire,mammoth,bone} from './common.js';
import {Actor} from '../cast/actor.js';
/**
 * TUNDRA-NIGHT — A deep-night frozen tundra under a starry sky with a
 * moon and faint aurora. Distinct from tundra-dusk (twilight) and
 * frozen-earth (daytime): this is full night with star field, moon glow,
 * and a warm campfire as the only light source on the ground.
 */
export function buildTundraNight(parent,n){
 const root=group(parent);terrain(root,'snow');
 const fixed=group(root);
 // Moon disc high in the sky
 const moon=ball(root,0xf0f0e8,[-30,28,-90],[10,10,10]);
 moon.material.transparent=true;moon.material.opacity=.9;moon.material.depthWrite=false;
 const moonGlow=ball(root,0xd8d8e0,[-30,28,-90],[16,16,16]);
 moonGlow.material.transparent=true;moonGlow.material.opacity=.2;moonGlow.material.depthWrite=false;
 // Star field
 const stars=group(root);
 const starGeo=new T.BufferGeometry();
 const starPos=new Float32Array(400*3);
 for(let i=0;i<400;i++){starPos[i*3]=(Math.random()-.5)*200;starPos[i*3+1]=15+Math.random()*40;starPos[i*3+2]=-80-Math.random()*20;}
 starGeo.setAttribute('position',new T.BufferAttribute(starPos,3));
 const starsMat=new T.PointsMaterial({color:0xffffff,size:.15,transparent:true,opacity:.8,depthWrite:false});
 const starField=new T.Points(starGeo,starsMat);root.add(starField);
 // Faint aurora band
 const aurora=group(root);
 for(let i=0;i<10;i++){const x=-60+i*12;const band=ball(aurora,i%2?0x3a6a5a:0x4a5a9a,[x,24,-95],[7,12,3]);band.material.transparent=true;band.material.opacity=.12;band.material.depthWrite=false;}
 batch(aurora);
 // Frozen hills and pines
 for(let i=0;i<10;i++){const a=i/10*6.28,d=45+(i%2)*12;boulder(fixed,Math.cos(a)*d,Math.sin(a)*d,2.5+(i%2)*1.2,0xb8c4cc);}
 for(let i=0;i<12;i++){const x=(i%4-1.5)*14,z=(Math.floor(i/4)-1)*16;if(Math.abs(x)<6&&Math.abs(z)<6)continue;const tr=group(fixed,[x,0,z]);tube(tr,0x2a1a10,[0,1.3,0],.16,2.6);for(let l=0;l<3;l++)ball(tr,0x1a3a28,[0,3.0+l*.8,0],[1.4-l*.3,1.0,1.4-l*.3]);}
 // Frozen stream catching moonlight
 const stream=water(root,25,6,8,-16,0x4a6a8a);stream.position.y=.04;stream.material.opacity=.45;
 // Campfire as the warm focal light
 const firePit=fire(fixed,0,0,0);
 const fireGlow=ball(root,0xff8a40,[0,2,0],[6,6,6]);fireGlow.material.transparent=true;fireGlow.material.opacity=.18;fireGlow.material.depthWrite=false;
 const mamm=mammoth(root,-16,16,.5,-0.5);
 const snowField=snow(root,400,141);
 const dustField=dust(root,200,143,0xb0b8c8);
 const actors=[
  new Actor(root,{id:'night-hunter',color:0x4a2a18,hair:0x1a0a08,facing:Math.PI,route:[[0,0,4,.3],[100,0,4,.3],[200,0,5,.3]],actions:[{start:0,end:200,kind:'walk'}]}),
 ];
 return {root,actors,update(t,shot){
  snowField.update(t,.3);dustField.update(t,.15);firePit.update(t);mamm.update(t);
  fireGlow.position.y=2+Math.sin(t*9)*.1;
  starField.rotation.y=t*.005;
  for(const a of actors){a.root.visible=true;a.update(t);}
  return {night:true,stars:true};
 }};
}
