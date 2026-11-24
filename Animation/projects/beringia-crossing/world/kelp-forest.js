import {T,group,box,ball,tube,segment,batch,material} from '../engine/geometry.js';
import {terrain,water,kelp,boulder,bone,dust} from './common.js';
import {Actor} from '../cast/actor.js';
import {coastState} from '../direction/timeline.js';
export function buildKelpForest(parent,n){
 const root=group(parent);
 // Underwater kelp forest floor
 const floor=new T.Mesh(new T.PlaneGeometry(120,60),new T.MeshStandardMaterial({color:0x2a4a3a,roughness:1,map:null}));
 floor.rotation.x=-Math.PI/2;floor.position.y=-4;root.add(floor);
 // Underwater water volume above
 const ocean=water(root,120,60,0,0,0x1a4a5a);ocean.position.y=-1;ocean.material.opacity=.5;
 // Dense kelp forest rising from the floor
 const kelpBed=group(root);
 const kelps=[];
 for(let i=0;i<48;i++){const x=-50+(i%12)*9+(Math.floor(i/12)%2)*4,z=-22+Math.floor(i/12)*10;const k=kelp(kelpBed,x,z,9+(i%4),1);kelps.push(k);}
 // Rocks and bone fragments on the seabed
 for(let i=0;i<14;i++)boulder(root,-45+(i%7)*14,-20+Math.floor(i/7)*12,.6+(i%3)*.2,0x4a4238);
 for(let i=0;i<8;i++)bone(root,-40+(i*7%70),-18+(i%3)*6,.6+(i%2)*.2);
 // Bubbles rising
 const bubbleGeo=new T.BufferGeometry();const bubblePos=new Float32Array(220*3);bubbleGeo.setAttribute('position',new T.BufferAttribute(bubblePos,3));
 const bubbles=new T.Points(bubbleGeo,new T.PointsMaterial({color:0xbfe0ea,size:.12,transparent:true,opacity:.6,depthWrite:false}));root.add(bubbles);
 const bubbleBase=[];for(let i=0;i<220;i++)bubbleBase.push([-50+(i%12)*9,(i%5)*1.8,-22+Math.floor(i/12)*10]);
 return {root,actors:[],update(t,shot){
  const st=coastState(shot,t,n);
  for(const k of kelps)k.update(t);
  for(let i=0;i<220;i++){const b=bubbleBase[i];bubblePos[i*3]=b[0]+Math.sin(t*.5+i)*.3;bubblePos[i*3+1]=((b[1]+t*1.2+i*.3)%9)-4;bubblePos[i*3+2]=b[2]+Math.cos(t*.4+i)*.3;}
  bubbleGeo.attributes.position.needsUpdate=true;
  return {kelp:true,kelpCount:kelps.length,underwater:true};
 }};
}
