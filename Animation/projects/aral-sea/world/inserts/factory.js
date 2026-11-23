import {T,group,box,ball,tube,segment,batch,material} from '../../engine/geometry.js';
import {room,table,shelf} from '../details/architecture.js';
import {crate,fish} from '../common.js';
import {Actor} from '../../cast/actor.js';
export function buildFactory(parent){
 const root=group(parent);room(root,{width:17,depth:14,height:6});const fixed=group(root);
 box(fixed,0x5b716a,[0,.95,0],[10,.25,1.7]);
 for(const x of [-4.5,-1.5,1.5,4.5])for(const z of [-.7,.7])box(fixed,0x758574,[x,.45,z],[.11,.9,.11]);
 for(let i=0;i<31;i++){const roller=tube(fixed,0xa2aaa0,[-4.5+i*.3,1.09,0],.065,1.5);roller.rotation.x=Math.PI/2;}
 for(const z of [-.9,.9])segment(fixed,0x8b9988,[-5,1.25,z],[5,1.25,z],.045);
 table(fixed,-5,3,{width:2.4,height:1.15});table(fixed,5,3,{width:2.4,height:1.15});
 for(let i=0;i<12;i++)crate(fixed,-6+(i%3),Math.floor(i/6)*.64,4+(Math.floor(i/3)%2));
 for(const x of [-6,6]){const s=shelf(fixed,x,6);for(let j=0;j<4;j++)for(let k=0;k<4;k++)box(s,0x9cafa7,[-.7+k*.45,.55+j*.9,0],[.36,.4,.4]);}
 for(let i=0;i<5;i++){segment(fixed,0x9ca99b,[-7+i*3.5,4.4,5.7],[-7+i*3.5,4.4,-3],.075);}
 const clock=new T.Mesh(new T.CircleGeometry(.42,28),material(0xd9d5b8));clock.position.set(0,3.6,6.8);clock.rotation.y=Math.PI;fixed.add(clock);segment(fixed,0x3c504a,[0,3.6,6.73],[.23,3.8,6.73],.022);
 // Extra pipework, gauges and hanging lamps for factory depth.
 for(const x of [-6.5,0,6.5]){segment(fixed,0x6a796d,[x,4.9,-6],[x,4.9,4],.09);for(let j=0;j<3;j++){const g=new T.Mesh(new T.CylinderGeometry(.07,.07,.18,10),material(0x4a5b52));g.position.set(x,4.9,-4+j*4);fixed.add(g);}}
 for(let i=0;i<4;i++){const lamp=new T.Mesh(new T.SphereGeometry(.14,12,8),material(0xf0e6b8));lamp.position.set(-5+i*3.4,4.6,0);fixed.add(lamp);segment(fixed,0x5a5a4e,[-5+i*3.4,5.2,0],[-5+i*3.4,4.7,0],.03);}
 for(let i=0;i<6;i++)box(fixed,0x6a6a5a,[-6.5+i*2.4,1.6,-6.4],[.4,.7,.4]);
 // Second conveyor line, more gauges, a drum rack and a hung safety sign.
 for(let i=0;i<22;i++){const roller=tube(fixed,0x9aa29c,[-4.5+i*.3,2.3,-3.2],.055,1.2);roller.rotation.x=Math.PI/2;}
 for(const z of [-3.4,-3.0])segment(fixed,0x7d8a7a,[-5,2.44,z],[5,2.44,z],.04);
 for(let i=0;i<8;i++){const g=new T.Mesh(new T.CylinderGeometry(.06,.06,.16,10),material(i%2?0x4a5b52:0x6a796d));g.position.set(-6+(i%4)*4,3.4,6.5-Math.floor(i/4)*.4);fixed.add(g);}
 for(let i=0;i<5;i++){const d=new T.Mesh(new T.CylinderGeometry(.3,.3,.7,16),material(0x6a5a3e));d.position.set(-6+i*1.3,.35,-6.4);fixed.add(d);}
 box(fixed,0x8a7a56,[6,3.4,6.5],[1.6,.9,.12]);box(fixed,0x5a5a4e,[6,3.0,6.5],[.1,.4,.1]);
 batch(fixed);
 const catches=[];for(let i=0;i<16;i++)catches.push(fish(root,0,1.23,(i%2-.5)*.7,.26));
 const worker=new Actor(root,{id:'fish-factory-worker',color:0xa8794d,hair:0x493c2d,route:[[0,0,2.2],[311,0,2.2]],facing:Math.PI,actions:[{start:0,end:311,kind:'work'}]});
 return {root,actors:[worker],update(t,shot){const closed=(shot.beatId||shot.id)==='fisheries-collapse';worker.root.visible=!closed;worker.update(t);catches.forEach((f,i)=>{f.position.x=((t*.85+i*.61)%9)-4.5;f.visible=!closed;});return {conveyorRollers:31,fishMoving:closed?0:16,closed,enclosedRoom:true};}};
}
