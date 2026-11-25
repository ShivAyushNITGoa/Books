import {T,group,box,ball,segment,batch,material} from '../../engine/geometry.js';
import {terrain,flowParticles,dust,house} from '../common.js';
import {pump,handwheel} from '../details/machinery.js';
import {Actor} from '../../cast/actor.js';
export function buildRiver(parent){
 const root=group(parent);terrain(root);const fixed=group(root),path=[];
 for(let i=0;i<=60;i++){const z=-46+i*1.45;path.push([Math.sin(z*.07)*5,.12,z]);}
 const vertices=[],indices=[];for(let i=0;i<path.length;i++){const [x,y,z]=path[i];vertices.push(x-3,y,z,x+3,y,z);if(i){const a=(i-1)*2;indices.push(a,a+1,a+3,a,a+3,a+2);}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();root.add(new T.Mesh(geo,new T.MeshStandardMaterial({color:0x347f88,side:T.DoubleSide,roughness:.35,metalness:.2})));
 for(const side of [-1,1])for(let i=0;i<60;i++){const a=path[i],b=path[i+1];segment(fixed,0xa99873,[a[0]+side*3.2,.05,a[2]],[b[0]+side*3.2,.05,b[2]],.15);}
 const branches=[];for(const z of [-8,10,22]){
  const x=Math.sin(z*.07)*5,branch=[[x,.2,z],[12,.2,z],[25,.2,z]];branches.push(branch);
  box(fixed,0x9c9a7a,[(x+25)/2,.05,z],[25-x,.3,2]);box(fixed,0x4c8e91,[(x+25)/2,.23,z],[25-x,.035,1.4]);
  for(const zz of [z-1,z+1])segment(fixed,0x9c9a7a,[x,.5,zz],[25,.5,zz],.07);
 }
 // Bridge and service-side machinery are actually joined to the bank.
 box(fixed,0xb2a47d,[0,1.5,0],[15,.3,3]);for(const x of [-6,-3,0,3,6])box(fixed,0x92957b,[x,.7,0],[.4,1.4,1]);
 for(const z of [-1.4,1.4]){segment(fixed,0x6e7e6a,[-7,2.5,z],[7,2.5,z],.035);for(const x of [-7,-3.5,0,3.5,7])segment(fixed,0x6e7e6a,[x,1.65,z],[x,2.5,z],.032);}
 pump(fixed,9,-7);pump(fixed,9,11);house(fixed,17,4,5,0xb8a67e);
 // Extra bank revetment, a second handwheel and floating debris for river depth.
 for(let i=0;i<40;i++){const z=-40+i*2,x=Math.sin(z*.07)*5;for(const side of [-1,1])box(fixed,0x7a6a4a,[x+side*3.4,.1,z],[.4,.3,.8]);}
 const wheel2=handwheel(root,[-6,2.3,-3]);segment(fixed,0x6a7b68,[-6,0,-3],[-6,2.3,-3],.055);
 for(let i=0;i<6;i++){const b=ball(root,0x8a7a56,[-3+i*2,1.0,2+Math.sin(i)*1],.12);}
 const wheel=handwheel(root,[6,2.3,3]);segment(fixed,0x6a7b68,[6,0,3],[6,2.3,3],.055);
 // Second bridge, bankside poplars and a moored barge for river depth.
 box(fixed,0xb2a47d,[18,1.3,-22],[13,.28,2.6]);for(const x of [12,15,18,21,24])box(fixed,0x92957b,[x,.6,-22],[.36,1.1,1]);
 for(let i=0;i<18;i++){const z=-40+i*4.4,x=Math.sin(z*.07)*5;for(const side of [-1,1]){segment(fixed,0x6a7a4a,[x+side*3.6,.1,z],[x+side*3.6,4+(i%3)*.6,z],.04);ball(fixed,0x7d8a52,[x+side*3.6,4.4+(i%3)*.6,z],.55);}}
 box(fixed,0x5d4e33,[-9,.3,-30],[4.2,.6,1.3]);box(fixed,0x6b5a3a,[-9,.95,-30],[4.4,.16,1.4]);
 for(let i=0;i<4;i++)box(fixed,0x54452c,[-11.2+i*1.4,.35,-30.1],[.18,1.2,.18]);
 batch(fixed);
 const current=flowParticles(root,[path,...branches],220),grit=dust(root,280,26);
 const engineer=new Actor(root,{id:'river-surveyor',color:0xab8a53,hair:0x4d3c2c,route:[[0,7,5],[311,7,5]],facing:Math.PI,actions:[{start:0,end:311,kind:'sketch'}]});
 return {root,actors:[engineer],update(t){engineer.update(t);current.update(t);grit.update(t,.08);wheel.rotation.z=t*.2;return {riverCenterlineVertices:61,irrigationBranches:3};}};
}
