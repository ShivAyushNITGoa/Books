import * as T from '../../../engine/vendor/three.module.js';
import {WAYSTATIONS} from './waystations.js';
import {heightAt} from './terrain.js';
// Shared materials and geometries keep the static landmarks lightweight.
export function createWaystations(scene){
 const wood=new T.MeshStandardMaterial({color:'#79684e',roughness:1}),stone=new T.MeshStandardMaterial({color:'#9d9c88',roughness:1}),roof=new T.MeshStandardMaterial({color:'#495f58',roughness:.9}),metal=new T.MeshStandardMaterial({color:'#c9b98c',metalness:.35,roughness:.55}),dark=new T.MeshStandardMaterial({color:'#344b44',roughness:1});
 const box=new T.BoxGeometry(1,1,1),signGeo=new T.PlaneGeometry(1,1),cylinder=new T.CylinderGeometry(1,1,1,8),cone=new T.ConeGeometry(1,1,8),sphere=new T.SphereGeometry(1,12,8);
 function part(group,geo,mat,x,y,z,sx,sy,sz,ry=0){const mesh=new T.Mesh(geo,mat);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);mesh.rotation.y=ry;group.add(mesh);return mesh;}
 const items=WAYSTATIONS.map(s=>{const g=new T.Group();g.position.set(s.x,s.y,s.z);part(g,cylinder,stone,0,.1,0,6,.5,6);
 if(s.type==='tower'){for(const x of [-2,2])for(const z of [-2,2])part(g,box,wood,x,4,z,.45,8,.45);part(g,box,wood,0,8,0,6,.55,6);for(const a of [0,Math.PI/2])part(g,box,wood,0,9,0,6,.25,.25,a);part(g,cone,roof,0,11.2,0,5,3,5,Math.PI/4);part(g,cylinder,metal,0,13,0,.13,1,.13);}
 if(s.type==='shelter'){for(const x of [-3,3])for(const z of [-2,2])part(g,box,wood,x,1.8,z,.35,3.6,.35);part(g,box,wood,0,.55,0,5.4,.3,3.4);part(g,cone,roof,0,4.1,0,5,2,5,Math.PI/4);part(g,box,wood,0,1,1,3,.25,.7);}
 if(s.type==='cairn'){for(let i=0;i<8;i++){const a=i*Math.PI/4;part(g,box,stone,Math.cos(a)*4,1,Math.sin(a)*4,1.25,2,1.2,a);}part(g,cylinder,stone,0,.65,0,1.7,1.3,1.7);part(g,cylinder,stone,0,1.8,0,1.2,1,1.2);part(g,cylinder,stone,0,2.65,0,.8,.7,.8);}
 if(s.type==='observatory'){part(g,cylinder,stone,0,2.2,0,3.2,4.4,3.2);part(g,sphere,roof,0,4.4,0,3.3,1.65,3.3);part(g,box,dark,0,1.5,3.08,1.3,2.6,.15);part(g,cylinder,metal,0,6.3,0,.12,2,.12);part(g,sphere,metal,0,7.4,0,.35,.35,.35);}
 // Local sign, bench, lantern and supplies make each site legible at walking scale.
 const localY=(dx,dz)=>heightAt(s.x+dx,s.z+dz)-s.y;
 const sy=localY(10,-7);part(g,box,wood,10,sy+1.2,-7,.22,2.4,.22);part(g,box,wood,10,sy+2.15,-7,.22,1.15,3.6);
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=160;const ctx=canvas.getContext('2d');ctx.fillStyle='#243a31';ctx.fillRect(0,0,512,160);ctx.strokeStyle='#b8c9a0';ctx.lineWidth=7;ctx.strokeRect(5,5,502,150);ctx.fillStyle='#e0e9cf';ctx.font='bold 30px sans-serif';ctx.textAlign='center';ctx.fillText(s.name,256,68,468);ctx.font='22px sans-serif';ctx.fillStyle='#b9d0b5';ctx.fillText(`${s.biome.toUpperCase()} · FIELD WAYSTATION`,256,113,460);const signTex=new T.CanvasTexture(canvas);signTex.colorSpace=T.SRGBColorSpace;const signMat=new T.MeshBasicMaterial({map:signTex,side:T.DoubleSide});part(g,signGeo,signMat,10.13,sy+2.15,-7,3.4,.95,1,Math.PI/2);
 const by=localY(8,7);part(g,box,wood,8,by+.65,7,1.1,.17,3);for(const dz of [-1.1,1.1])part(g,box,wood,8,by+.32,7+dz,.8,.65,.16);part(g,box,wood,7.55,by+1.1,7,.15,.85,3);
 const ly=localY(8,-1);part(g,cylinder,wood,8,ly+.75,-1,.13,1.5,.13);part(g,box,metal,8,ly+1.65,-1,.6,.55,.6);part(g,box,roof,8,ly+1.98,-1,.7,.12,.7);
 if(s.type==='shelter'||s.type==='observatory'){const cy=localY(-7,3);part(g,box,wood,-7,cy+.5,3,1.2,1,1.2);part(g,box,metal,-7,cy+1.02,3,1.2,.08,1.2);}
 if(s.type==='tower'){for(const y of [3,5])part(g,box,wood,0,y,2.15,4.3,.16,.16);}
 // Grounded approach pavers and small field court enrich all older landmarks.
 for(let dx=12;dx<=22;dx+=2){const py=localY(dx,0);part(g,box,stone,dx,py+.08,0,1.6,.16,2);}
 for(const dz of [-13,13]){const py=localY(-10,dz);part(g,cylinder,stone,-10,py+.35,dz,1,.7,1);part(g,sphere,roof,-10,py+1.45,dz,1.3,1.1,1.3);}
 for(const dx of [-4,0,4]){const py=localY(dx,14);part(g,box,wood,dx,py+.7,14,.2,1.4,.2);part(g,box,wood,dx+2,py+1,14,4,.12,.12);}
 const ty=localY(-8,-8);part(g,box,wood,-8,ty+1,-8,4,.2,2);for(const dx of [-1.5,1.5])part(g,box,wood,-8+dx,ty+.5,-8,.18,1,.18);part(g,box,metal,-8,ty+1.2,-8,1,.15,.8);part(g,cylinder,stone,-10,ty+.55,-10,.65,1.1,.65);
 // Give each landmark family a recognisable piece of field equipment.
 const a=localY(-14,0);if(s.type==='tower'){
  for(const z of [-1,1])part(g,box,wood,-14,a+2.5,z,.16,5,.16);for(let y=.5;y<=4.5;y+=.7)part(g,box,wood,-14,a+y,0,.16,.12,2.1);
  part(g,cylinder,metal,-13,a+1.2,4,.2,2.4,.2);part(g,box,dark,-13,a+2.5,4,2,.45,.7);
 }else if(s.type==='shelter'){
  for(const x of [-16,-12])part(g,box,wood,x,a+1,0,.2,2,.2);part(g,box,wood,-14,a+2,0,4.2,.2,.2);part(g,cylinder,metal,-14,a+.8,0,.5,1,.5);for(const x of [-16,-12])part(g,box,stone,x,a+.25,3,1,.5,1);
 }else if(s.type==='cairn'){
  for(let i=0;i<6;i++){const angle=i*Math.PI/3;part(g,cylinder,stone,-14+Math.cos(angle)*2.8,a+.3,Math.sin(angle)*2.8,.45,.6,.45);}part(g,cylinder,stone,-14,a+.75,0,1,1.5,1);part(g,box,metal,-14,a+1.55,0,1.3,.1,1.3);
 }else{
  part(g,cylinder,metal,-14,a+1.25,0,.18,2.5,.18);const scope=part(g,box,dark,-14,a+2.7,0,1,1,4,.25);scope.rotation.x=-.3;part(g,box,wood,-14,a+1,-5,5,.2,2);for(const x of [-16,-12])part(g,box,wood,x,a+.5,-5,.18,1,.18);
 }
 g.visible=false;scene.add(g);return {station:s,group:g};});
 return {update(x,z){for(const {station:s,group:g} of items)g.visible=Math.abs(s.x-x)<1600&&Math.abs(s.z-z)<1600;}};
}
