import {T,group,box,ball,segment,batch,material} from '../../engine/geometry.js';
import {terrain,water,dust} from '../common.js';
export function buildReedBed(parent){
 const root=group(parent);terrain(root,'salt');const fixed=group(root);
 // A shallow wetland reed bed at the recovering northern edge: low water,
 // dense reed clusters, exposed mudflat and drifting particles.
 const sea=water(root,150,90,0,-10);sea.position.y=.3;
 // Reed clusters built from joined stems and seed heads.
 for(let c=0;c<22;c++){
  const x=Math.sin(c*2.1)*16,z=Math.cos(c*1.7)*11+2;
  const g=group(fixed,[x,0,z]);
  for(let i=0;i<14;i++){
   const a=(i/14)*Math.PI*2,s=1.6+(i%3)*.3;
   segment(g,0x6a7a4a,[0,0,0],[Math.sin(a)*.2,s,Math.cos(a)*.2],.02);
   ball(g,0x8a7a3a,[Math.sin(a)*.2,s,Math.cos(a)*.2],.07);
  }
  batch(g);
 }
 // A second, denser band of reeds and standing birds for wetland depth.
 for(let c=0;c<16;c++){
  const x=Math.sin(c*3.3+1)*19,z=Math.cos(c*2.9+2)*13-6;
  const g=group(fixed,[x,0,z]);
  for(let i=0;i<11;i++){
   const a=(i/11)*Math.PI*2,s=1.3+(i%3)*.25;
   segment(g,0x72815a,[0,0,0],[Math.sin(a)*.16,s,Math.cos(a)*.16],.018);
   ball(g,0x9a8a4a,[Math.sin(a)*.16,s,Math.cos(a)*.16],.06);
  }
  batch(g);
 }
 for(let i=0;i<5;i++){const rock=new T.Mesh(new T.DodecahedronGeometry(.5+(i%3)*.15),material(0x6a6250));rock.position.set(-18+i*8,.35,6+(i%3)*1.5);rock.rotation.set(i,i,i);fixed.add(rock);}
 // Exposed mudflat ridges and small pools.
 for(let i=0;i<24;i++){
  const x=Math.sin(i*5.3)*15,z=Math.cos(i*3.9)*10;
  box(fixed,0x7a6a4a,[x,.08,z],[1.5+(i%3),.16,1]);
 }
 for(let i=0;i<9;i++){
  const x=Math.sin(i*7.1)*13,z=Math.cos(i*4.4)*9;
  const p=water(root,1.6,1.6,x,z);p.position.y=.26;
 }
 // Drifting reed fragments and grit.
 const grit=dust(root,380,89);
 batch(fixed);
 return {root,actors:[],update(t){sea.position.y=.3+Math.sin(t*.3)*.02;grit.update(t,.12);return {reedClusters:38,stemsPerCluster:14,mudRidges:24,pools:9};}};
}
