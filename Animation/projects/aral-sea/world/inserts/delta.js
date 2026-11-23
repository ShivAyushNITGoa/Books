import {T,group,box,ball,segment,batch,material} from '../../engine/geometry.js';
import {terrain,dust} from '../common.js';
import {pump} from '../details/machinery.js';
export function buildDelta(parent){
 const root=group(parent);terrain(root,'salt');const fixed=group(root);
 // Branching dry channel morphology, baked into a low relief mesh, not a flat card.
 for(let branch=0;branch<5;branch++){
  let previous=[0,-.015,12];for(let i=1;i<26;i++){
   const z=12-i*1.6,x=Math.sin(i*.16+branch)*1.4+(branch-2)*i*.15,point=[x,-.015,z];
   segment(fixed,0xb3a484,previous,point,.6+branch*.07);for(const side of [-1,1])segment(fixed,0xd5c7a4,[previous[0]+side*.8,.08,previous[2]],[x+side*.8,.08,z],.095);previous=point;
  }
 }
 const outlet=pump(fixed,9,6);outlet.rotation.y=-Math.PI/2;
 for(let i=0;i<90;i++){const x=Math.sin(i*54.7)*17,z=Math.cos(i*23.9)*22;segment(fixed,0x9b986d,[x,0,z],[x+.1,.4+(i%3)*.14,z],.018);}
 for(let i=0;i<30;i++){const crystal=new T.Mesh(new T.OctahedronGeometry(.09+(i%3)*.035),material(0xe5ddbe));crystal.position.set(Math.sin(i*7)*6,.08,-3+Math.cos(i*9)*6);fixed.add(crystal);}
 // More salt crust pans, exposed piping and dead reeds for delta depth.
 for(let i=0;i<6;i++){const x=Math.sin(i*3.1)*12,z=Math.cos(i*2.7)*14;box(fixed,0x9a8f6a,[x,.06,z],[2.4,.12,1.8]);box(fixed,0xc9b994,[x,.18,z],[2.2,.04,1.6]);}
 for(let i=0;i<40;i++){const x=Math.sin(i*4.7)*16,z=Math.cos(i*3.3)*18;segment(fixed,0x6a6a4a,[x,.08,z],[x+Math.sin(i)*.1,.5,z+Math.cos(i)*.1],.012);}
 for(let i=0;i<18;i++){const x=Math.sin(i*6.2)*10,z=Math.cos(i*5.1)*12;segment(fixed,0x7a6a4a,[x,.08,z],[x,.9+(i%3)*.2,z],.018);}
 batch(fixed);const grit=dust(root,900,37);
 return {root,actors:[],update(t){grit.update(t,.4);return {dryChannels:5,water:0};}};
}
