import {T,group,box,ball,tube,segment,batch,material} from '../../engine/geometry.js';
import {terrain,water,flowParticles} from '../common.js';
import {handwheel,gear} from '../details/machinery.js';
import {Actor} from '../../cast/actor.js';
export function buildSpillway(parent){
 const root=group(parent);terrain(root);const fixed=group(root);
 const reservoir=water(root,100,70,0,-37);reservoir.position.y=1.75;
 for(const x of [-5,5])box(fixed,0x999e85,[x,1.25,0],[6,2.5,5]);
 for(const x of [-2,2])box(fixed,0x8a9682,[x,2,1],[.7,4,6]);
 box(fixed,0xb6b397,[0,4.1,0],[5.2,.3,3]);
 for(const z of [-1.3,1.3]){segment(fixed,0x657b69,[-2.6,5,z],[2.6,5,z],.036);for(const x of [-2.5,0,2.5])segment(fixed,0x657b69,[x,4.25,z],[x,5,z],.035);}
 const gate=box(root,0x59796b,[0,2,-.2],[3.4,2.8,.2]);segment(fixed,0x6c7e6d,[0,1.8,-.2],[0,6,-.2],.055);
 const wheel=handwheel(root,[0,5.5,-.2],.6),drive=gear(root,[1.1,5.5,-.2],.45);
 const chute=box(fixed,0xa0aa91,[0,.45,7],[3.4,.25,12]);chute.rotation.x=.15;
 const stream=water(root,3.1,14,0,7);stream.position.y=.85;stream.rotation.x=-Math.PI/2+.13;
 // Extra valve housings, a gauge board and a service ladder on the spillway.
 for(const x of [-4,4]){box(fixed,0x6a6a5a,[x,1.4,0],[1.2,1.6,1]);box(fixed,0x55554a,[x,1.3,0],[1.3,.1,1.1]);}
 box(fixed,0x7a7a6a,[0,3.4,-3],[2.4,.08,1.4]);for(let i=0;i<4;i++)box(fixed,0x8a8a7a,[-1+i*.6,3.5,-3],[.4,.3,.4]);
 for(let i=0;i<8;i++)box(fixed,0x8a8a7a,[-2.4,i*.6,-1.6],[.12,.1,.5]);
 // A control panel, extra valve wheels and a drainage sump for spillway depth.
 box(fixed,0x7a7a6a,[-4.5,2.4,-2],[1.4,1.6,.8]);box(fixed,0x5a5a4e,[-4.5,3.0,-2],[1.5,.1,.9]);
 for(let i=0;i<4;i++){const v=new T.Mesh(new T.TorusGeometry(.12,.03,6,16),material(0x976b46));v.position.set(-4.2+i*.4,2.9,-1.5);v.rotation.x=Math.PI/2;fixed.add(v);}
 for(let i=0;i<5;i++)box(fixed,0x8a8a7a,[4.2,i*.5,-2],[.5,.08,.5]);
 box(fixed,0x6a6a5a,[4.5,.6,8],[1.0,1.2,1.0]);segment(fixed,0x4a4a3e,[4.5,1.2,8],[4.5,1.8,8],.04);
 const paths=[];for(let i=0;i<17;i++)paths.push([[-1.4+i*.175,1.75,-2],[-1.4+i*.175,1.7,.3],[-1.4+i*.175,.8,7],[-1.4+i*.175,.24,14]]);
 const flow=flowParticles(root,paths,250);batch(fixed);
 const keeper=new Actor(root,{id:'spillway-keeper',color:0x96965c,hat:'police',hair:0x4c4030,route:[[0,-1,0,4.25],[311,-1,0,4.25]],facing:Math.PI,actions:[{start:0,end:311,kind:'work'}]});
 return {root,actors:[keeper],update(t){keeper.update(t);wheel.rotation.z=t*.5;drive.rotation.z=-t*.66;gate.position.y=2+Math.sin(t*.2)*.1;flow.update(t);return {connectedSpillway:true,gearTeeth:12,flowParticles:250};}};
}
