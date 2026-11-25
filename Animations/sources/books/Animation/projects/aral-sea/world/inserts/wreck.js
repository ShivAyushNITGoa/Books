import {T,group,box,ball,segment,batch,material} from '../../engine/geometry.js';
import {terrain,dust} from '../common.js';
import {boat} from '../boat.js';
import {handwheel,gear} from '../details/machinery.js';
export function buildWreck(parent){
 const root=group(parent);terrain(root,'salt');const fixed=group(root);
 const wreck=boat(fixed,{rust:true});wreck.position.set(3,-.05,0);wreck.rotation.set(0,-.6,.11);
 // Separate open hull section exposes connected ribs and keel as a real insert.
 segment(fixed,0x684735,[-2,.18,-4],[-2,.18,4],.09);
 for(let i=0;i<12;i++){
  const z=-3.5+i*.62,w=Math.sin((i+1)/13*Math.PI)*1.3;
  for(const side of [-1,1]){segment(fixed,0x8d573b,[-2,.18,z],[-2+side*w*.7,.5,z],.055);segment(fixed,0x8d573b,[-2+side*w*.7,.5,z],[-2+side*w,1.65,z],.045);}
 }
 for(const x of [-3.1,-.9])segment(fixed,0x754b32,[x,1.55,-3],[x,1.55,3],.04);
 const anchor=group(fixed,[-4,.25,2]);segment(anchor,0x686a57,[0,0,0],[0,1.3,0],.055);segment(anchor,0x686a57,[-.6,.2,0],[.6,.2,0],.055);for(const s of [-1,1])segment(anchor,0x686a57,[s*.6,.2,0],[s*.7,.55,0],.05);
 for(let i=0;i<18;i++){const link=new T.Mesh(new T.TorusGeometry(.11,.026,6,12),material(0x68624e));link.position.set(-4+i*.14,.05,2+Math.sin(i*.4)*.18);link.rotation.x=i%2?Math.PI/2:0;fixed.add(link);}
 for(let i=0;i<9;i++)box(fixed,0x8f7250,[-4+i*.32,.04,-3+(i%3)*.2],[.21,.08,1.5]);
 // Extra hull plates, a displaced railing and more deck debris for wreck depth.
 for(let i=0;i<8;i++)segment(fixed,0x684735,[-2.2,1.65,-3+i*.7],[.2,1.7,-3+i*.7],.03);
 for(let i=0;i<12;i++){const x=-3.5+Math.sin(i*3.1)*3,z=Math.cos(i*2.7)*3;box(fixed,0x7a5a3e,[x,.05,z],[.3,.1,.6]);}
 for(let i=0;i<14;i++){const b=ball(fixed,0x8a7a56,[-2+Math.sin(i*4)*2,.1,Math.cos(i*3)*2],.06+(i%3)*.02);}
 // A swung lifeboat, more rusted plating and a broken mast for wreck depth.
 box(fixed,0x6a4a30,[4,1.1,-2],[2.4,.5,.9]);box(fixed,0x7a5a3a,[4,1.42,-2],[2.5,.12,1]);
 for(const x of [3.2,5.2])segment(fixed,0x5a4a30,[x,.8,-2.2],[x,1.4,-2.2],.04);
 for(let i=0;i<10;i++)box(fixed,0x5a4530,[4-.6+Math.sin(i)*.4,1.0,-2+Math.cos(i)*.35],[.12,.06,.5]);
 segment(fixed,0x684735,[-2,1.7,-2],[3,4.2,-2],.05);for(let i=0;i<5;i++)segment(fixed,0x684735,[-2+i*1.2,1.7+i*.5,-2],[-2+i*1.2,1.7+i*.5+.4,-2],.03);
 for(let i=0;i<16;i++){const x=3+Math.sin(i*5)*4,z=Math.cos(i*4)*3;box(fixed,0x4a3a28,[x,.04,z],[.4,.08,.5]);}
 batch(fixed);const grit=dust(root,800,73);
 return {root,actors:[],update(t){grit.update(t,.35);return {exposedRibs:12,anchorChainLinks:18,water:0};}};
}
