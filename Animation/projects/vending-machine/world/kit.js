import * as T from '../../../engine/vendor/three.module.js';
export{T};
import{decoplanar}from'./decoplanar.js';
// Cached by value so batch() merges every same-looking mesh into one draw.
// Never mutate a mat() result — make a fresh material for animated looks.
const MATS=new Map();
export const mat=(color,roughness=.65,metalness=.12)=>{const k=color+'|'+roughness+'|'+metalness;let m=MATS.get(k);if(!m)MATS.set(k,m=new T.MeshStandardMaterial({color,roughness,metalness}));return m;};
const cube=new T.BoxGeometry(1,1,1),sphere=new T.SphereGeometry(1,20,14),cylinder=new T.CylinderGeometry(1,1,1,10);
export function mesh(p,g,m,pos=[0,0,0],scale=[1,1,1]){const o=new T.Mesh(g,m);o.position.fromArray(pos);o.scale.fromArray(scale);p.add(o);return o;}
export const box=(p,m,pos,size)=>mesh(p,cube,m,pos,Array.isArray(size)?size:[size,size,size]);
export const ball=(p,m,pos,size)=>mesh(p,sphere,m,pos,Array.isArray(size)?size:[size,size,size]);
export function rod(p,m,a,b,r=.1){const v=new T.Vector3(...b).sub(new T.Vector3(...a)),o=mesh(p,cylinder,m);o.position.fromArray(a).addScaledVector(v,.5);o.scale.set(r,v.length(),r);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;}
export function slab(p,points,thickness,m,y=0){const s=new T.Shape();s.moveTo(...points[0]);for(const q of points.slice(1))s.lineTo(...q);s.closePath();const o=mesh(p,new T.ExtrudeGeometry(s,{depth:thickness,bevelEnabled:false,steps:1}),m);o.rotation.x=Math.PI/2;o.position.y=y;return o;}
export function fin(p,points,depth,m,pos=[0,0,0]){const s=new T.Shape();s.moveTo(...points[0]);for(const q of points.slice(1))s.lineTo(...q);s.closePath();return mesh(p,new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,steps:1}),m,pos);}
// Merge static geometry by material, retaining real normals and every exterior face.
// Call only on a static subtree; animated gear/bar/canopy live outside it.
export function batch(root){decoplanar(root);root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),groups=new Map(),remove=[];root.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||o.material.map||o.userData.keep)return;const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(inv.clone().multiply(o.matrixWorld));if(!g.attributes.normal)g.computeVertexNormals();let list=groups.get(o.material);if(!list)groups.set(o.material,list=[]);list.push(g);remove.push(o);});for(const o of remove)o.removeFromParent();for(const[m,gs]of groups){const g=new T.BufferGeometry();for(const key of['position','normal']){const arrays=gs.map(g=>g.attributes[key].array),data=new Float32Array(arrays.reduce((s,a)=>s+a.length,0));let i=0;for(const a of arrays){data.set(a,i);i+=a.length;}g.setAttribute(key,new T.BufferAttribute(data,3));}g.computeBoundingSphere();const bm=new T.Mesh(g,m);bm.userData.batched=true;root.add(bm);for(const old of gs)old.dispose();}}
export function arrow(parent,color,from,to,r=.15){const group=new T.Group();parent.add(group);const m=new T.MeshBasicMaterial({color}),v=new T.Vector3(...to).sub(new T.Vector3(...from)),len=v.length(),dir=v.clone().normalize();rod(group,m,from,new T.Vector3(...to).addScaledVector(dir,-r*3).toArray(),r);const tip=mesh(group,new T.ConeGeometry(r*3,r*7,12),m,new T.Vector3(...to).addScaledVector(dir,-r*2).toArray());tip.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir);return group;}
// Rounded-rectangle outlines (airliner windows) and extruded plates with
// holes. rr(w,h,r,cx,cy,hole) -> Shape (or Path when hole); plate() extrudes
// an outline (+ hole outlines) to `depth`, centred on z, at pos.
export function rr(w,h,r,cx=0,cy=0,hole=false){const p=hole?new T.Path():new T.Shape();r=Math.max(.001,Math.min(r,w/2-.001,h/2-.001));const x0=cx-w/2,x1=cx+w/2,y0=cy-h/2,y1=cy+h/2;
 if(hole){p.moveTo(x0+r,y0);p.absarc(x0+r,y0+r,r,-Math.PI/2,-Math.PI,true);p.lineTo(x0,y1-r);p.absarc(x0+r,y1-r,r,Math.PI,Math.PI/2,true);p.lineTo(x1-r,y1);p.absarc(x1-r,y1-r,r,Math.PI/2,0,true);p.lineTo(x1,y0+r);p.absarc(x1-r,y0+r,r,0,-Math.PI/2,true);p.lineTo(x0+r,y0);}
 else{p.moveTo(x0+r,y0);p.lineTo(x1-r,y0);p.absarc(x1-r,y0+r,r,-Math.PI/2,0,false);p.lineTo(x1,y1-r);p.absarc(x1-r,y1-r,r,0,Math.PI/2,false);p.lineTo(x0+r,y1);p.absarc(x0+r,y1-r,r,Math.PI/2,Math.PI,false);p.lineTo(x0,y0+r);p.absarc(x0+r,y0+r,r,Math.PI,Math.PI*1.5,false);}
 return p;}
export function circlePath(r,cx=0,cy=0){const p=new T.Path();p.absarc(cx,cy,r,0,Math.PI*2,true);return p;}
export function plate(parent,m,outline,holes,depth,pos=[0,0,0]){outline.holes=holes||[];const g=new T.ExtrudeGeometry(outline,{depth,bevelEnabled:false,steps:1,curveSegments:10});g.translate(0,0,-depth/2);return mesh(parent,g,m,pos);}
// ring: rounded outline minus a rounded hole of the same centre
export function ring(parent,m,w,h,r,wi,hi,ri,depth,pos=[0,0,0]){return plate(parent,m,rr(w,h,r),[rr(wi,hi,ri,0,0,true)],depth,pos);}
