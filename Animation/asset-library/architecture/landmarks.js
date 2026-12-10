import * as THREE from '../../engine/vendor/three.module.js';
const mat=(c)=>new THREE.MeshStandardMaterial({color:c,roughness:.9,flatShading:true});
function box(root,m,x,y,z,w,h,d){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);root.add(o);return o;}
/** Compact reusable low-poly landmarks found in coastal/biome themed settlements. */
export function createLandmark(parent,{type='windmill',scale=1,primaryColor=0x9b7956,accentColor=0xddd1b6}={}){
 const valid=['windmill','water-tower','watchtower','solar-array','shipping-container','supply-shelter'];if(!valid.includes(type))throw new Error('Unknown landmark type');
 const root=new THREE.Group();root.name='Landmark: '+type;root.scale.setScalar(scale);parent.add(root);
 const primary=mat(primaryColor),accent=mat(accentColor),dark=mat(0x4a554d),glass=mat(0x72969a);
 if(type==='windmill'){
  const tower=new THREE.Mesh(new THREE.CylinderGeometry(.42,.7,5,8),primary);tower.position.y=2.5;root.add(tower);
  const hub=new THREE.Group();hub.position.set(0,4.4,.5);root.add(hub);const center=new THREE.Mesh(new THREE.SphereGeometry(.25,8,6),accent);hub.add(center);
  for(let i=0;i<4;i++){const blade=box(hub,accent,0,1.25,0,.28,2.5,.13);blade.rotation.z=i*Math.PI/2;}
  root.userData.rotor=hub;
 }else if(type==='water-tower'){
  for(const x of[-.8,.8])for(const z of[-.8,.8])box(root,dark,x,2,z,.16,4,.16);
  const tank=new THREE.Mesh(new THREE.CylinderGeometry(1.25,1.05,1.5,10),primary);tank.position.y=4.2;root.add(tank);const roof=new THREE.Mesh(new THREE.ConeGeometry(1.3,.7,10),accent);roof.position.y=5.3;root.add(roof);
 }else if(type==='watchtower'){
  for(const x of[-.9,.9])for(const z of[-.9,.9])box(root,primary,x,2,z,.18,4,.18);
  box(root,accent,0,3.8,0,2.4,.25,2.4);box(root,primary,0,4.7,0,2.1,1.6,2.1);box(root,dark,0,5.7,0,2.5,.2,2.5);
 }else if(type==='solar-array'){
  for(let i=0;i<3;i++){const panel=box(root,glass,(i-1)*1.8,1.8,0,1.6,.12,2.4);panel.rotation.x=-.38;const leg=box(root,dark,(i-1)*1.8,.9,0,.12,1.7,.12);}
 }else if(type==='shipping-container'){
  box(root,primary,0,1,0,6,2.2,2.4);for(let x=-2.5;x<=2.5;x+=.5)box(root,accent,x,1,1.22,.06,2.1,.08);for(const z of[-1.25,1.25])box(root,dark,0,.12,z,6.1,.18,.18);
 }else{
  for(const x of[-2,2])box(root,primary,x,1.5,0,.18,3,.18);
  box(root,primary,0,3,0,5,.18,3.6);box(root,accent,0,2.7,0,4.6,.12,3.2);
 }
 return{root,update(time){if(root.userData.rotor)root.userData.rotor.rotation.z=time*.7;},dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());for(const m of[primary,accent,dark,glass])m.dispose();}};
}
