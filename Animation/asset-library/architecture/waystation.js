import * as THREE from '../../engine/vendor/three.module.js';

export const FIELD_WAYSTATION_TYPES=Object.freeze(['tower','shelter','cairn','observatory']);
const mat=(color,roughness=.9,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness,flatShading:true});
/** Standalone field landmark with approach details; no map coordinates, labels or terrain dependency. */
export function createFieldWaystation(parent,{type='shelter',scale=1,woodColor=0x79684e,stoneColor=0x9d9c88,roofColor=0x495f58,metalColor=0xc9b98c}={}){
 if(!FIELD_WAYSTATION_TYPES.includes(type))throw new Error('Unknown field waystation type');
 if(!Number.isFinite(scale)||scale<=0)throw new Error('scale must be positive and finite');
 const root=new THREE.Group();root.name='Field waystation: '+type;root.scale.setScalar(scale);parent.add(root);
 const wood=mat(woodColor),stone=mat(stoneColor),roof=mat(roofColor),metal=mat(metalColor,.55,.35),dark=mat(0x344b44);
 const geometries=[new THREE.BoxGeometry(1,1,1),new THREE.CylinderGeometry(1,1,1,8),new THREE.ConeGeometry(1,1,8),new THREE.SphereGeometry(1,12,8)];
 const [cube,cylinder,cone,sphere]=geometries,owned=[wood,stone,roof,metal,dark];
 const add=(geo,material,x,y,z,sx,sy,sz,rotation=0)=>{const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.y=rotation;root.add(m);return m;};
 const box=(m,x,y,z,w,h,d)=>add(cube,m,x,y,z,w,h,d);
 const post=(m,x,z,h,r=.12)=>add(cylinder,m,x,h/2,z,r*2,h,r*2);
 if(type==='tower'){
  for(const x of [-2,2])for(const z of [-2,2])post(wood,x,z,8,.23);
  box(wood,0,7.9,0,5.2,.42,5.2);box(wood,0,8.75,0,4.8,1.25,4.8);
  add(cone,roof,0,10.2,0,3.5,2.2,3.5,Math.PI/4);
  post(metal,0,0,13,.08);
  for(const y of [2,4,6])box(wood,0,y,2.05,4.2,.13,.13);
  for(let y=.5;y<7.5;y+=.55)box(metal,-2.18,y,0,.08,.08,1.8);
 }else if(type==='shelter'){
  for(const x of [-2.5,2.5])for(const z of [-1.8,1.8])post(wood,x,z,3.6,.18);
  box(wood,0,.55,0,4.8,.28,3.4);box(roof,0,3.75,0,5.8,.35,4.4);
  box(wood,0,1.1,1.0,2.8,.2,.7);
  for(const x of [-1.6,1.6])box(metal,x,.35,1.8,.42,.7,.42);
 }else if(type==='cairn'){
  for(let i=0;i<8;i++){const a=i*Math.PI/4;add(cube,stone,Math.cos(a)*2.1,.9,Math.sin(a)*2.1,1.1,1.8,1.05,a);}
  for(const [y,r] of [[.55,1.5],[1.45,1.15],[2.2,.78],[2.8,.42]])add(cylinder,stone,0,y,0,r*2,.55,r*2);
  add(sphere,metal,0,3.35,0,.16,.16,.16);
 }else{
  add(cylinder,stone,0,2.1,0,3.3,4.2,3.3);
  add(sphere,roof,0,4.15,0,3.25,1.65,3.25);
  box(dark,0,1.45,1.64,1.15,2.5,.12);
  post(metal,0,0,6.5,.08);add(sphere,metal,0,7.3,0,.28,.28,.28);
  box(wood,0,.8,-3.2,3.8,.18,1.4);
 }
 // Shared readable approach furniture: bench, lantern, notice board and supply box.
 box(wood,6,.72,3.5,2.8,.18,1.0);for(const x of [4.9,7.1])box(wood,x,.36,3.5,.16,.72,.16);
 post(wood,5,-3,1.8,.09);box(metal,5,1.9,-3,.52,.42,.52);box(roof,5,2.17,-3,.65,.1,.65);
 box(wood,-5,1.35,-3,1.8,2.7,.16);box(roof,-5,2.8,-3,2.0,.12,.22);
 box(wood,-5,.55,3.5,1.0,1.1,1.0);box(metal,-5,1.13,3.5,1.05,.08,1.05);
 return {root,type,dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());for(const m of owned)m.dispose();}};
}
