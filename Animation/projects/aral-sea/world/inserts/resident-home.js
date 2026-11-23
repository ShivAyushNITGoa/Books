import {T,group,box,ball,tube,segment,batch,material} from '../../engine/geometry.js';
import {room,table,shelf} from '../details/architecture.js';
import {dust} from '../common.js';
import {Actor} from '../../cast/actor.js';
export function buildResidentHome(parent){
 const root=group(parent);room(root,{color:0xc9b695});const fixed=group(root);
 table(fixed,1,1,{width:3.6,depth:1.8,height:1.1});
 box(fixed,0x9c8764,[-4,1,3.8],[3,2,1.2]);box(fixed,0xc2b895,[-4,2.08,3.8],[3.2,.15,1.4]);
 for(let i=0;i<3;i++){box(fixed,0x847b5d,[-5+i,1,3.14],[.88,1.7,.07]);ball(fixed,0x6a6c55,[-5+i,1.25,3.08],.05);}
 const kettle=ball(fixed,0xa5a68c,[-4,2.38,3.7],[.3,.32,.3]);tube(fixed,0x7b8b76,[-4,2.67,3.7],.22,.05);segment(fixed,0x7b8b76,[-3.8,2.4,3.7],[-3.56,2.56,3.7],.06);
 for(const x of [0,1.2,2]){tube(fixed,0xced0b5,[x,1.27,1],.12,.3);const plate=new T.Mesh(new T.CylinderGeometry(.3,.29,.025,24),material(0xd2cab0));plate.position.set(x,1.12,.55);fixed.add(plate);}
 // Actual curtains hang from rods on both sides of window openings.
 for(const x of [-5.6,-3.3,-1,1,3.3,5.6])box(fixed,0xa59b7c,[x,2.9,-5.8],[.6,2.7,.08]);
 segment(fixed,0x6c6e55,[-6.5,4.35,-5.7],[6.5,4.35,-5.7],.035);
 box(fixed,0x8e7e5d,[4,1,4.8],[3,2,1.8]);box(fixed,0xb09e75,[4,1.1,3.85],[3.2,.28,1.2]);
 for(const x of [2.7,5.3])box(fixed,0x746e54,[x,.4,4.3],[.12,.8,.9]);
 const rug=box(fixed,0x8c7859,[0,.025,0],[5.8,.035,4.6]);for(let j=0;j<10;j++)box(fixed,0xaa9872,[-2.6+j*.58,.05,0],[.12,.02,4.2]);
 // Extra hanging lamps, a wall clock and a small cabinet for home depth.
 for(let i=0;i<3;i++){const lamp=new T.Mesh(new T.SphereGeometry(.12,10,8),material(0xf0e6b8));lamp.position.set(-3+i*3,4.3,0);fixed.add(lamp);segment(fixed,0x5a5a4e,[-3+i*3,5.0,0],[-3+i*3,4.4,0],.025);}
 const wallClock=new T.Mesh(new T.CircleGeometry(.3,24),material(0xe8e0c8));wallClock.position.set(5.8,3.2,-5.7);fixed.add(wallClock);
 box(fixed,0x7a6a4a,[-5.5,.6,4.5],[1.2,1.2,.6]);box(fixed,0x5a4a30,[-5.5,.5,4.5],[1.25,.1,.65]);
 // A stove, hanging pots and a wall of shelved jars for home depth.
 box(fixed,0x5a4a3a,[-5.4,.5,-3.2],[1.1,1.0,.7]);box(fixed,0x3a2e22,[-5.4,.9,-3.2],[1.2,.5,.8]);
 segment(fixed,0x4a3a2a,[-5.4,1.25,-3.2],[-5.4,1.7,-3.2],.05);
 for(let i=0;i<4;i++){const pot=ball(fixed,0x6a6a5a,[-5.4,1.9+i*.0,-3.0-i*.0],.07);}
 for(let i=0;i<6;i++)box(fixed,0x8a7a56,[4.5,.6+i*.55,-5.5],[2.4,.05,.3]);
 for(let i=0;i<8;i++){const jar=new T.Mesh(new T.CylinderGeometry(.07,.06,.16,10),material(i%2?0xb0a888:0x8a8266));jar.position.set(3.6+(i%4)*.4,.72,-5.35-Math.floor(i/4)*.55);fixed.add(jar);}
 batch(fixed);const resident=new Actor(root,{id:'home-resident',color:0x7c8f7b,hair:0x4a3b2e,route:[[0,-3,-1],[311,-3,-1]],facing:Math.PI,actions:[{start:0,end:311,kind:'brace'}]});
 // Outside the real window shell, not an opaque screen pasted over the room.
 const haze=dust(root,280,93);return {root,actors:[resident],update(t){resident.update(t);haze.update(t,.15);return {enclosedRoom:true,windowCurtains:6};}};
}
