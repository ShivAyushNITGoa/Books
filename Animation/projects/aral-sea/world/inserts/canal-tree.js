import {T,group,box,ball,segment,batch,material} from '../../engine/geometry.js';
import {terrain,water,flowParticles,dust} from '../common.js';
import {Actor} from '../../cast/actor.js';
export function buildCanalTree(parent){
 const root=group(parent);terrain(root);const fixed=group(root);
 // A tree-lined irrigation canal: water channel with concrete lining, a service
 // path, rows of trees with real trunks/canopies and a small footbridge.
 const canal=water(root,3.2,70,0,0);canal.position.y=.18;
 box(fixed,0x9b947c,[0,-.05,0],[3.6,.4,70]);
 for(const side of [-1,1])box(fixed,0xbeb290,[side*1.8,.25,0],[.3,.6,70]);
 // Tree rows on both banks.
 for(const side of [-1,1]){
  for(let i=0;i<24;i++){
   const x=side*(3.4+(i%2)*.6),z=-32+i*3;
   const g=group(fixed,[x,0,z]);
   segment(g,0x5a4630,[0,0,0],[0,2.2,0],.16);
   for(let k=0;k<6;k++)segment(g,0x5a4630,[0,1.6,0],[(Math.sin(k)*.9),2.6+(k%2)*.3,(Math.cos(k)*.9)],.07);
   ball(g,0x4f6b3a,[0,3.0,0],[1.1,.9,1.1]);
   ball(g,0x5f7a44,[.4,3.2,.2],[.7,.6,.7]);
   batch(g);
  }
 }
 // Service path along one bank.
 box(fixed,0xb0a482,[4.2,.05,0],[1.4,.1,70]);
 // Footbridge across the canal.
 box(fixed,0x8a7a56,[0,1.1,-6],[3.8,.2,1.6]);
 for(const x of [-1.6,1.6]){box(fixed,0x6a5a3e,[x,.5,-6],[.2,1.4,1.6]);}
 segment(fixed,0x6e7e6a,[-1.6,1.6,-6],[1.6,1.6,-6],.05);
 // A waterwheel on the bank.
 const wheel=group(root,[5,0,10]);
 for(let i=0;i<10;i++)segment(wheel,0x6a5a3e,[0,0,0],[Math.cos(i/10*Math.PI*2)*1.2,Math.sin(i/10*Math.PI*2)*1.2,0],.06);
 for(let i=0;i<4;i++)segment(wheel,0x6a5a3e,[Math.cos(i/4*Math.PI*2)*.3,Math.sin(i/4*Math.PI*2)*.3,0],[Math.cos(i/4*Math.PI*2)*1.2,Math.sin(i/4*Math.PI*2)*1.2,0],.05);
 segment(wheel,0x5a4a30,[0,0,0],[0,2.4,0],.12);box(fixed,0x6a5a3e,[5,0,10],[1.4,.3,1.4]);
 // A second, denser tree row and bank undergrowth for canal-tree depth.
 for(let i=0;i<20;i++){
  const x=-6.5,z=-30+i*3.2;
  const g=group(fixed,[x,0,z]);
  segment(g,0x5a4630,[0,0,0],[0,2.0,0],.14);
  ball(g,0x4f6b3a,[0,2.7,0],[1.0,.85,1.0]);
  ball(g,0x5f7a44,[.35,2.9,.2],[.65,.55,.65]);
  batch(g);
 }
 for(let i=0;i<30;i++){const x=-5+Math.sin(i*3)*1.5,z=-28+i*2;segment(fixed,0x6a7a4a,[x,0,z],[x+(i%2?.2:-.2),.5,z+(i%2?.2:-.2)],.018);}
 for(let i=0;i<6;i++)box(fixed,0x8a7a56,[4.2,.5,-20+i*8],[1.2,.1,.6]);
 const paths=[[[-1.5,.3,-30],[-1.5,.25,30]],[[1.5,.3,-30],[1.5,.25,30]]];
 const flow=flowParticles(root,paths,140),grit=dust(root,300,97);
 batch(fixed);
 const walker=new Actor(root,{id:'canal-walker',color:0x7a7a5a,hair:0x3a2e20,route:[[0,1.2,4.6,.8],[246,1.2,4.6,.8],[257,1.2,4.6,.8],[311,1.2,4.6,.8]],facing:Math.PI,actions:[{start:0,end:311,kind:'walk'}]});
 return {root,actors:[walker],update(t){walker.update(t);wheel.rotation.z=t*.3;flow.update(t);grit.update(t,.07);return {treeRows:2,trees:68,waterwheel:true,canalConnected:true};}};
}
