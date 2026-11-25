import {T,group,box,ball,tube,segment,batch,material} from '../../engine/geometry.js';
import {room,table,shelf,framedMap} from '../details/architecture.js';
import {getAtlas} from '../../maps/geography.js';
import {Actor} from '../../cast/actor.js';
export function buildLaboratory(parent){
 const root=group(parent);room(root);const fixed=group(root);table(fixed,0,1,{width:5.2,depth:1.6,height:1.2});
 framedMap(fixed,getAtlas(),[0,3.3,5.8],6.7,3.3);
 for(const x of [-5.5,5.5]){const s=shelf(fixed,x,4.8);for(let j=0;j<3;j++)for(let i=0;i<4;i++){
  const g=group(s,[-.7+i*.45,.35+j*.9,0]);tube(g,0xc3cdb5,[0,.18,0],.12,.35);tube(g,0x6f8375,[0,.38,0],.13,.08);box(g,0xebe5ca,[0,.18,-.12],[.16,.13,.016]);
 }}
 // Microscope: foot, inclined arm, stage, objective revolver, tube and eyepiece.
 box(fixed,0x4e6b62,[-1.2,1.26,1],[.65,.12,.55]);segment(fixed,0x587c70,[-1.4,1.3,1.15],[-1.4,2,1.18],.065);segment(fixed,0x587c70,[-1.4,2,1.18],[-1.1,2.15,.95],.07);
 box(fixed,0x4a5e58,[-1.15,1.6,.95],[.5,.07,.5]);tube(fixed,0x647a6d,[-1.08,1.85,.91],.075,.4);const eye=tube(fixed,0x3e534e,[-1.03,2.22,.85],.09,.3);eye.rotation.z=-.25;
 for(const x of [.25,.8,1.35]){tube(fixed,0xb9c7b4,[x,1.38,1],.16,.35);tube(fixed,0x6f8070,[x,1.59,1],.17,.07);box(fixed,0xe4d8b7,[x,1.39,.84],[.2,.15,.02]);}
 // Sample trays contain actual salt crystals; no fictional disease chart.
 box(fixed,0xb5bba5,[1.85,1.25,.75],[.65,.08,.5]);for(let i=0;i<24;i++){
  const salt=new T.Mesh(new T.OctahedronGeometry(.025+(i%3)*.008),material(0xf2e8cc));salt.position.set(1.65+(i%6)*.065,1.34,.6+Math.floor(i/6)*.08);fixed.add(salt);
 }
 box(fixed,0x586b61,[-4,1.5,4],[1.8,.14,1]);for(const x of [-4.7,-3.3])box(fixed,0x667a69,[x,.75,4],[.09,1.5,.8]);
 // Extra beakers rest on the tabletop (top at 1.20) and stay within its span.
 for(let i=0;i<5;i++){const beaker=new T.Mesh(new T.CylinderGeometry(.11,.09,.24,14),material(0xbfe0d8,true));beaker.position.set(.5+i*.42,1.32,1.0);beaker.material.transparent=true;fixed.add(beaker);}
 // Far bench: legs reach the floor so the bench and terminal do not float.
 box(fixed,0x6a6a5a,[4,1.26,-4.5],[2,.08,1.2]);
 for(const x of [3.2,4.8])for(const z of [-5.0,-4.0])box(fixed,0x55554a,[x,.63,z],[.12,1.26,.12]);
 const term=new T.Mesh(new T.BoxGeometry(.9,.5,.08),material(0x3a4a4a));term.position.set(4,1.51,-4.4);fixed.add(term);
 for(let i=0;i<6;i++)box(fixed,0x8a8a7a,[-5+i*1.8,2.6,-5.6],[.5,.06,.5]);
 batch(fixed);
 const scientist=new Actor(root,{id:'aral-researcher',color:0xc0c6b0,hair:0x514735,glasses:true,route:[[0,0,2.25],[311,0,2.25]],facing:Math.PI,actions:[{start:0,end:311,kind:'measure'}]});
 return {root,actors:[scientist],update(t){scientist.update(t);return {enclosedRoom:true,saltSamples:24,regionalAtlas:true};}};
}
