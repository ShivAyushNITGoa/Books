import {T,group,box,ball,segment,tube,batch,material} from '../engine/geometry.js';
import {terrain,house,crate,dust,fence} from './common.js';
import {Actor} from '../cast/actor.js';
export function buildVillage(parent,n){
 const root=group(parent);terrain(root,'salt');const fixed=group(root);
 // Open lane z=-1..3. Houses occupy z>=6; walkers never cross their volume.
 box(fixed,0xb59e78,[0,-.035,1],[65,.05,4]);
 house(fixed,-9,10,7,0xc7b38d);house(fixed,3,10,7,0xbba783);house(fixed,15,12,7,0xc4b593);
 for(const x of [-18,-1,9,20]){segment(fixed,0x827456,[x,0,6],[x,3.7,6],.07);segment(fixed,0x827456,[x,3.7,6],[x+.4,3.7,6],.04);}
 for(const x of [-18,-1,9])segment(fixed,0x9c9070,[x,3.5,6],[x+10,3.5,6],.012);
 for(let i=0;i<7;i++)crate(fixed,-16+(i%3),0,7+Math.floor(i/3));
 // Salt crystals and desiccation cracks at the narration's ground-level insert.
 for(let i=0;i<90;i++){
  const x=Math.sin(i*17.31)*8,z=-4+Math.cos(i*2.11)*3,s=.04+(i%5)*.022;
  const crystal=new T.Mesh(new T.OctahedronGeometry(s),material(i%3?0xe4d9bc:0xf3ead4));crystal.position.set(x,s*.6,z);crystal.scale.set(1,.6,1);fixed.add(crystal);
 }
 for(let i=0;i<20;i++){
  const x=-16+(i%10)*3.5,z=19+Math.floor(i/10)*3;
  segment(fixed,0x7d7650,[x,0,z],[x,.8,z],.025);ball(fixed,0x8c8b57,[x,.65,z],[.4,.16,.3]);
 }
 // Extra barrels, a cart and scattered debris for village depth.
 for(let i=0;i<5;i++){const b=new T.Mesh(new T.CylinderGeometry(.3,.3,.7,16),material(0x6a5a3e));b.position.set(-14+i*1.2,.35,18);fixed.add(b);}
 for(let i=0;i<3;i++){const c=new T.Mesh(new T.BoxGeometry(1.1,.4,.7),material(0x7a6a48));c.position.set(-12+i*1.6,.2,20);fixed.add(c);}
 for(let i=0;i<30;i++){const x=-18+Math.sin(i*4.1)*14,z=16+Math.cos(i*3.3)*8;segment(fixed,0x6a5a3e,[x,.05,z],[x+(i%2?.15:-.15),.2,z],.012);}
 // Background lane, a wooden fence and two more distant houses for depth.
 for(const x of [-28,26,33])house(fixed,x,20,6,0xc9b68e);
 for(let i=0;i<14;i++)fence(fixed,-12+i*2.1,.45,7.5);
 for(let i=0;i<10;i++)crate(fixed,20+(i%4),0,22+Math.floor(i/4));
 batch(fixed);
 const resident=new Actor(root,{id:'resident',color:0x5c827b,hair:0x514332,facing:Math.PI/2,
  route:[[0,0,1],[189,0,1],[196,5,1],[203,5,5.8],[311,5,5.8]],actions:[{start:175,end:210,kind:'brace'}]});
 const elder=new Actor(root,{id:'neighbour',color:0x9e8260,hair:0xa29a85,facing:Math.PI,
  route:[[0,-5,4.5],[311,-5,4.5]],actions:[{start:175,end:220,kind:'brace'}]});
 const grit=dust(root,1200,29),clouds=[];
 const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),grad=x.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'rgba(216,180,127,.65)');grad.addColorStop(1,'rgba(216,180,127,0)');x.fillStyle=grad;x.fillRect(0,0,128,128);const tex=new T.CanvasTexture(c);
 for(let i=0;i<16;i++){const s=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false,opacity:.5}));s.scale.set(19,6,1);root.add(s);clouds.push(s);}
 return {root,actors:[resident,elder],update(t,shot){
  const storm=t>=n.segments[45].start?.8:.2;grit.update(t,storm);
  clouds.forEach((s,i)=>{s.position.set(((i*8+t*2.3+80)%110)-55,2+(i%3)*1.4,-12+(i%4)*7);s.material.opacity=storm*.9;});
  resident.update(t);elder.update(t);return {storm,streetClear:true};
 }};
}
