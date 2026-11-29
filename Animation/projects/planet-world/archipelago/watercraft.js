import * as T from '../assets/vendor/three.module.js';
import {DOCKS,canSail} from './terrain.js';
import {EXTRA_BOAT} from './erangel-vehicles.js';
import {rectCollider} from './collision.js';
import {segmentClear} from './navigation.js';
// Extra boats reset each session; the active boat retains the existing checkpoint format.
export const BOAT_SPOTS=Object.freeze([
 Object.freeze({...EXTRA_BOAT,id:'beach',color:'#b86d51'}),
 Object.freeze({id:'pier-east',x:DOCKS.erangel.x+8,z:DOCKS.erangel.z,yaw:0,name:'open water',color:'#4b7883'}),
 Object.freeze({id:'pier-west',x:DOCKS.erangel.x-8,z:DOCKS.erangel.z+8,yaw:0,name:'open water',color:'#9d8450'}),
 Object.freeze({id:'river',x:-4070,z:-3705,yaw:1.1,name:'open water',color:'#72845b'})
]);
export function nearestBoat(x,z,primary,extras,radius=6){const options=[{mooring:primary,index:-1},...extras.map((mooring,index)=>({mooring,index}))].filter(({mooring})=>canSail(mooring.x,mooring.z)&&Math.hypot(x-mooring.x,z-mooring.z)<=radius);options.sort((a,b)=>Math.hypot(x-a.mooring.x,z-a.mooring.z)-Math.hypot(x-b.mooring.x,z-b.mooring.z));return options[0]||null;}
// Low-poly hull with a tapered bow, deck, cabin windows and stern motor.
// Its bow points along local +Z, matching the steering and camera direction.
export function createWatercraft(color='#915643'){
 const root=new T.Group(),hull=new T.MeshStandardMaterial({color,roughness:.8,flatShading:true}),deck=new T.MeshStandardMaterial({color:'#e4ddd0',roughness:.85}),glass=new T.MeshStandardMaterial({color:'#83b4be',roughness:.4}),dark=new T.MeshStandardMaterial({color:'#374c49',roughness:.9});
 const outline=[[-1.3,-2.4],[1.3,-2.4],[1.25,1.1],[0,3],[-1.25,1.1]],v=[];for(const y of [.25,1.15])for(const [x,z] of outline)v.push(x*(y<1?.72:1),y,z*(y<1?.88:1));const idx=[];for(let i=0;i<5;i++){const j=(i+1)%5;idx.push(i,5+i,j,j,5+i,5+j);}idx.push(5,7,6,5,8,7,5,9,8);const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(v,3));geometry.setIndex(idx);geometry.computeVertexNormals();root.add(new T.Mesh(geometry,hull));
 const cube=new T.BoxGeometry(1,1,1);function box(mat,x,y,z,w,h,d){const m=new T.Mesh(cube,mat);m.position.set(x,y,z);m.scale.set(w,h,d);root.add(m);}
 box(deck,0,1.25,-.55,2.1,.2,3.4);box(deck,0,1.8,-1,1.8,1,1.7);box(glass,0,1.9,-.12,1.65,.7,.08);for(const side of [-1,1]){box(glass,side*.91,1.9,-1,.08,.65,1.4);box(deck,side*1.18,1.5,0,.1,.65,3.5);}box(dark,0,.8,-2.65,.75,1,.5);box(deck,0,2.35,-1,2.1,.2,2);
 // The logical mooring is at the stern, so the hull sits beyond the pier.
 for(const part of root.children)part.position.z+=2.5;return root;
}
// Hull coordinates are relative to the stern pivot, extending forward to +5.5.
export function boatCollider(mooring){const yaw=DOCKS[mooring.name]?0:mooring.yaw;return {...rectCollider(mooring.x+Math.sin(yaw)*2.8,mooring.z+Math.cos(yaw)*2.8,2.6,5.4,yaw),kind:'boat'};}
export function boatExit(mooring,clearWithoutBoat,clearWithBoat){const yaw=DOCKS[mooring.name]?0:mooring.yaw,sn=Math.sin(yaw),cs=Math.cos(yaw);for(const [side,forward] of [[0,-1.7],[-2.8,0],[2.8,0],[-2.8,2.5],[2.8,2.5],[0,-3]]){const p={x:mooring.x+cs*side+sn*forward,z:mooring.z-sn*side+cs*forward};if(clearWithBoat(p.x,p.z)&&segmentClear(mooring,p,clearWithoutBoat,.3))return p;}return null;}
