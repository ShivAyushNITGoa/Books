import {T,group,box,ball,segment,batch,material} from '../../engine/geometry.js';
import {terrain,dust} from '../common.js';
export function buildPan(parent){
 const root=group(parent);terrain(root,'salt');const fixed=group(root);
 // Exposed salt-evaporation pans: shallow rectangular basins with raised
 // mud/earth berms, channel rims and crystal crusts baked into the ground.
 const pans=[[-12,-8,8,6],[-2,-8,7,6],[8,-8,6,6],[-12,4,8,5],[-2,4,7,5],[8,4,6,5]];
 for(const [x,z,w,h] of pans){
  box(fixed,0x8d8568,[x,.12,z],[w,.3,h]);
  box(fixed,0xc9b994,[x,.27,z],[w-.2,.05,h-.2]);
  for(const side of [-1,1]){box(fixed,0x6e6850,[x+(side<0?-w/2:w/2),.2,z],[.3,.5,h]);box(fixed,0x6e6850,[x,.2,z+(side<0?-h/2:h/2)],[w,.5,.3]);}
  for(let i=0;i<14;i++){const xx=x+(i%2?-w*.3:w*.3),zz=z+(i%3-1)*h*.28;segment(fixed,0xb9ad8c,[xx,.32,zz],[xx+(i%2?.2:-.2),.5+(i%2)*.12,zz+(i%3-1)*.1],.03);}
 }
 // Cracked dried crust across the wider field.
 for(let i=0;i<160;i++){
  const x=Math.sin(i*31.7)*20,z=Math.cos(i*17.3)*18,s=.05+(i%4)*.02;
  segment(fixed,0x7a7258,[x,.33,z],[x+(Math.sin(i)*.4),.33,z+(Math.cos(i)*.4)],.012);
 }
 for(let i=0;i<70;i++){
  const x=Math.sin(i*9.1)*19,z=Math.cos(i*4.7)*17,s=.04+(i%3)*.02;
  const c=new T.Mesh(new T.OctahedronGeometry(s),material(i%2?0xefe4c6:0xf6efd8));c.position.set(x,.34,z);c.scale.y=.5;fixed.add(c);
 }
 // A second tier of smaller pans, wooden walkways and a corroded pump.
 for(let i=0;i<8;i++){
  const x=-16+(i%4)*6,z=12+Math.floor(i/4)*4;
  box(fixed,0x8d8568,[x,.12,z],[4,.3,3]);box(fixed,0xc9b994,[x,.27,z],[3.8,.05,2.8]);
 }
 for(let i=0;i<10;i++)box(fixed,0x6a5a3e,[-18+i*4,.3,-2],[.2,.08,12]);
 for(let i=0;i<6;i++)box(fixed,0x6a5a3e,[-18+i*4,.3,16],[.2,.08,10]);
 box(fixed,0x6a6a5a,[16,.5,-12],[1.2,1.0,1.2]);box(fixed,0x55554a,[16,.95,-12],[1.3,.1,1.3]);
 segment(fixed,0x4a4a3e,[16,1.0,-12],[16,1.7,-12],.05);
 batch(fixed);const grit=dust(root,520,61);
 return {root,actors:[],update(t){grit.update(t,.32);return {saltPans:pans.length,crackedCrust:160,crystals:70};}};
}
