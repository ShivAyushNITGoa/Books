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
 batch(fixed);const grit=dust(root,800,73);
 return {root,actors:[],update(t){grit.update(t,.35);return {exposedRibs:12,anchorChainLinks:18,water:0};}};
}
