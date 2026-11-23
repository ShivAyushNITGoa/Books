import {T,group,box,ball,tube,segment,batch,material} from '../engine/geometry.js';
import {terrain,water,flowParticles,dust,house,fence} from './common.js';
import {Actor} from '../cast/actor.js';
import {roundedRoute} from '../../../engine/production/rounded-route.js';
export const CANAL_PATHS=[
 [[-2,.26,-32],[-2,.26,-2],[-2,.26,21]],
 [[-2,.28,-1],[5,.28,-1],[19,.28,-1]],
 [[-2,.28,7],[5,.28,7],[19,.28,7]],
 [[-2,.28,15],[5,.28,15],[19,.28,15]],
];
export function buildIrrigation(parent,n){
 const root=group(parent);terrain(root);const fixed=group(root);
 // Main canal and branches actually intersect; concrete lining frames blue water.
 box(fixed,0x9d977f,[-2,-.1,-3],[4,.4,65]);const main=water(root,2.9,65,-2,-3);main.position.y=.18;
 const channels=[];
 for(const z of [-1,7,15]){
  box(fixed,0x9b947c,[8,-.02,z],[21,.32,1.5]);const channel=water(root,21,.9,8,z);channel.position.y=.16;channels.push(channel);
 }
 for(const x of [-4.1,.1])box(fixed,0xbeb290,[x,.3,-2],[.28,.7,64]);
 // Head gate, rooted piers, service footbridge and supported engineer platform.
 for(const x of [-4.3,.3]){
  box(fixed,0x8b917e,[x,1.25,0],[.8,2.5,1.8]);segment(fixed,0x727e71,[x,2.5,0],[x,4.6,0],.1);
 }
 segment(fixed,0x7f8a7b,[-4.3,4.6,0],[.3,4.6,0],.12);
 box(fixed,0xb6a780,[-2,1.5,1.1],[6.7,.3,2]);
 for(const z of [.15,2.03]){for(const x of [-5,.8])segment(fixed,0x7a8371,[x,1.65,z],[x,2.65,z],.035);segment(fixed,0x7a8371,[-5,2.65,z],[.8,2.65,z],.035);}
 const gate=box(root,0x5c736a,[-2,.8,0],[3.4,1.5,.16]);
 segment(fixed,0x657367,[-2,2,0],[-2,4.9,0],.045);
 const wheel=group(root,[-2,4.65,0]);const ring=new T.Mesh(new T.TorusGeometry(.45,.045,7,24),material(0x955e3e));wheel.add(ring);
 for(let i=0;i<4;i++)segment(wheel,0xa16c43,[0,0,0],[Math.cos(i*Math.PI/2)*.44,Math.sin(i*Math.PI/2)*.44,0],.025);
 // A low handwheel on the side platform is reachable by the human rig.
 segment(fixed,0x596c60,[.9,0,2],[.9,2.6,2],.06);
 const handwheel=new T.Mesh(new T.TorusGeometry(.28,.035,7,20),material(0x976b46));handwheel.position.set(.9,2.52,2.5);fixed.add(handwheel);
 // Main supply pipe uses the tested rounded-route helper with exact endpoints.
 const route=roundedRoute(T,[[.5,.6,-9],[3,.6,-9],[3,.6,-6],[7,.6,-6]],{bend:.55});
 root.add(new T.Mesh(new T.TubeGeometry(route,50,.12,8,false),material(0x65796d)));
 // Extra valve pits, a second pipe branch and a field storage tank.
 for(const z of [-20,0,20]){box(fixed,0x7a7a6a,[-6,.2,z],[1.4,.5,1.4]);box(fixed,0x55554a,[-6,.4,z],[1.5,.1,1.5]);}
 const route2=roundedRoute(T,[[8,.7,5],[12,.7,5],[12,.7,9]],{bend:.5});
 root.add(new T.Mesh(new T.TubeGeometry(route2,40,.1,8,false),material(0x65796d)));
 const tank=new T.Mesh(new T.CylinderGeometry(1.2,1.2,2.4,20),material(0x8a8a7a));tank.position.set(16,1.2,-18);fixed.add(tank);
 for(let i=0;i<4;i++)segment(fixed,0x5a5a4e,[16+Math.cos(i/4*Math.PI*2)*1.1,.2,-18],[16+Math.cos(i/4*Math.PI*2)*1.1,2.4,-18],.05);
 house(fixed,-12,18,6,0xb5a582);
 // A second water tank and a cotton-to-warehouse cart for irrigation depth.
 const tank2=new T.Mesh(new T.CylinderGeometry(.9,.9,1.8,16),material(0x8a8a7a));tank2.position.set(-14,1.0,-16);fixed.add(tank2);
 for(let i=0;i<3;i++)segment(fixed,0x5a5a4e,[-14+Math.cos(i/3*Math.PI*2)*.8,.15,-16],[-14+Math.cos(i/3*Math.PI*2)*.8,1.8,-16],.04);
 for(let i=0;i<6;i++)fence(fixed,-20+i*3,.4,14);
 const cotton=group(root),rng=(i)=>{const x=Math.sin(i*23.17+1)*43758.545;return x-Math.floor(x);};
 for(let row=0;row<11;row++)for(let j=0;j<17;j++){
  const x=3+row*1.25,z=-12+j*1.9;if(Math.min(...[-1,7,15].map(v=>Math.abs(z-v)))<.9)continue;
  const s=.7+rng(row*33+j)*.3;segment(cotton,0x79754c,[x,0,z],[x,s,z],.025);
  for(let k=0;k<3;k++){const ang=k*2.1,xx=x+Math.sin(ang)*.21,zz=z+Math.cos(ang)*.21;
   ball(cotton,0x697b4f,[xx,s*.63,zz],[.22,.07,.12]);segment(cotton,0x7e7950,[x,s*.4,z],[xx,s,zz],.014);
   for(let l=0;l<3;l++)ball(cotton,0xf0e7ce,[xx+(l-1)*.065,s+l*.025,zz],[.1,.09,.09]);
  }
 }
 batch(cotton);batch(fixed);
 const engineer=new Actor(root,{id:'canal-engineer',color:0xbd9352,hat:'police',hair:0x514531,facing:Math.PI,
  route:[[0,1,3,1.5],[311,1,3,1.5]],actions:[{start:0,end:311,kind:'work'}]});
 // The operator is on a full supported stair/platform, not in midair.
 const support=group(root);box(support,0x8e927c,[1,.75,3],[2,1.5,2]);for(let i=0;i<4;i++)box(support,0xb9ad89,[2.1+i*.5,.2+i*.2,3],[.5,.4+i*.4,1.5]);batch(support);
 const current=flowParticles(root,CANAL_PATHS,130),grit=dust(root,350,11);
 return {root,actors:[engineer],update(t,shot){
  const opening=Math.max(0,Math.min(1,(t-n.segments[21].start)/3));gate.position.y=.8+opening*1.1;wheel.rotation.z=-opening*Math.PI*3;
  engineer.update(t);current.update(t);grit.update(t,.1);channels.forEach(c=>c.visible=t>=n.segments[21].start);current.points.visible=t>=n.segments[20].start;
  return {gateLift:opening,canalConnected:true,cottonRows:11};
 }};
}
