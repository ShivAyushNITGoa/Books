import {T,group,box,ball,segment,tube,batch,material} from '../engine/geometry.js';
import {terrain,house,water,flowParticles,dust,fish} from './common.js';
import {Actor} from '../cast/actor.js';
import {seedRandom} from '../engine/math.js';
export function buildDam(parent,n){
 const root=group(parent);terrain(root);const fixed=group(root);
 const upstream=water(root,150,75,0,-39);upstream.position.y=1.35;
 // Embankment blocks southward flow except the deliberately modeled spillways.
 for(const x of [-22,22]){
  box(fixed,0x9b9b82,[x,1.05,0],[35,2.1,4.5]);box(fixed,0xbdb698,[x,2.24,0],[35,.3,2.5]);
 }
 box(fixed,0xbdb698,[0,2.7,0],[12,.4,2.5]);
 for(let i=-10;i<=10;i++){
  for(const z of [-1.3,1.3])segment(fixed,0x727e6d,[i*3,2.55,z],[i*3,3.25,z],.033);
 }
 for(const z of [-1.3,1.3])segment(fixed,0x727e6d,[-30,3.25,z],[30,3.25,z],.035);
 const paths=[];
 for(const x of [-4,0,4]){
  for(const xx of [x-1.6,x+1.6])box(fixed,0x999f8b,[xx,1.5,.5],[.6,3,5]);
  box(fixed,0x59756b,[x,1.3,-.4],[2.5,1.7,.18]);
  segment(fixed,0x6b7c6e,[x,1.5,-.4],[x,4.2,-.4],.04);
  box(fixed,0x8c9985,[x,4.2,-.4],[1,.25,.55]);
  const chute=box(fixed,0xa5aa92,[x,.2,5.8],[2.5,.3,10]);chute.rotation.x=.1;
  const w=water(root,2.4,13,x,7);w.position.y=.75;w.rotation.x=-Math.PI/2+.1;
  for(let i=0;i<7;i++)paths.push([[x-1.05+i*.35,1.3,-1.5],[x-1.05+i*.35,1.1,1],[x-1.05+i*.35,.4,5],[x-1.05+i*.35,.37,13]]);
 }
 // Riprap uses real instanced stones instead of thousands of draw calls.
 const rng=seedRandom(2005),stones=new T.InstancedMesh(new T.DodecahedronGeometry(.33,0),material(0x868d7d),1600),dummy=new T.Object3D();
 for(let i=0;i<1600;i++){
  let x=(rng()-.5)*78;if(Math.abs(x)<6)x+=Math.sign(x||1)*8;
  const z=(rng()>.5?1:-1)*(1.5+rng()*2.5),y=2.3-Math.abs(z)*.48;
  dummy.position.set(x,Math.max(.12,y),z);dummy.rotation.set(rng()*3,rng()*3,rng()*3);dummy.scale.setScalar(.6+rng()*.65);dummy.updateMatrix();stones.setMatrixAt(i,dummy.matrix);
 }root.add(stones);
 house(fixed,-16,12,6,0xb7ad8b);box(fixed,0x9c9a7e,[-16,.05,6],[4,.12,8]);
 house(fixed,16,12,6,0xc0b694);box(fixed,0x9c9a7e,[16,.05,6],[4,.12,8]);
 // A gauge house, extra instrument posts and a barrier row for dam depth.
 box(fixed,0x8a8a7a,[0,1.4,12],[2.4,1.4,1.6]);box(fixed,0x6a6a5a,[0,2.0,12],[2.6,.2,1.8]);
 for(let i=0;i<4;i++){const g=new T.Mesh(new T.CylinderGeometry(.05,.05,.5,8),material(0x4a5b51));g.position.set(-.6+i*.6,2.4,12);fixed.add(g);}
 for(let i=0;i<10;i++){const x=-30+i*6;segment(fixed,0x6a6a5a,[x,2.6,3],[x,3.2,3],.04);box(fixed,0x8a8a7a,[x,3.15,3],[.25,.3,.25]);}
 for(let i=0;i<12;i++)box(fixed,0x9b9b82,[-30+i*5,1.0,4.6],[.5,2.0,.5]);
 // Extra monitoring posts, a service cart and signage along the dam crest.
 for(let i=0;i<6;i++){const x=-24+i*8;segment(fixed,0x6a6a5a,[x,2.0,0],[x,3.4,0],.05);box(fixed,0x8a8a7a,[x,3.3,0],[.3,.4,.3]);}
 for(let i=0;i<3;i++){const c=new T.Mesh(new T.BoxGeometry(1.2,.5,.8),material(0x7a6a48));c.position.set(-20+i*14,.25,3.5);fixed.add(c);for(const w of [-.5,.5]){const wheel=new T.Mesh(new T.CylinderGeometry(.2,.2,.12,14),material(0x3a3a2e));wheel.rotation.z=Math.PI/2;wheel.position.set(-20+i*14+w,.2,3.9);fixed.add(wheel);}}
 batch(fixed);
 const engineer=new Actor(root,{id:'dam-keeper',color:0x8f925b,hat:'police',hair:0x594530,
  route:[[0,-9,0,2.4],[246,-9,0,2.4],[257,-7,0,2.4],[311,-7,0,2.4]],facing:Math.PI,actions:[{start:257,end:311,kind:'idle'}]});
 const current=flowParticles(root,paths,190),grit=dust(root,220,5);
 return {root,actors:[engineer],update(t){engineer.update(t);current.update(t);grit.update(t,.05);upstream.position.y=1.25+Math.max(0,Math.min(.15,(t-248)*.01));return {northRetained:true,southRefilled:false,spillwayCount:3};}};
}
