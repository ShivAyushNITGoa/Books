import * as THREE from '../../engine/vendor/three.module.js';
const material=(color,metalness=.25,roughness=.62,emissive=0)=>new THREE.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:0});
const box=(parent,mat,pos,size)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(...size),mat);m.position.set(...pos);parent.add(m);return m;};
const rod=(parent,mat,a,b,r)=>{const v=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)),m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,v.length(),8),mat);m.position.fromArray(a).addScaledVector(v,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());parent.add(m);return m;};
/** Modular electromagnetic launch track, translating shuttle, holdback and energy flywheels.
 * This is an illustrative animation asset, not an engineering model or performance simulator.
 */
export function createElectromagneticCatapult(parent,{position=[0,0,0],length=22,width=3.4,segments=13,shuttleLength=1.6,energyUnits=3}={}){
 if(!parent?.add)throw new TypeError('A Three.js parent is required');
 if(!(length>4&&width>1&&shuttleLength>0&&Number.isInteger(segments)&&segments>=2&&Number.isInteger(energyUnits)&&energyUnits>=0))throw new RangeError('Invalid catapult dimensions or counts');
 const root=new THREE.Group();root.position.fromArray(position);parent.add(root);
 const deckMat=material(0x405d6e,.2,.85),steel=material(0x9cb4c1,.7,.38),dark=material(0x193848,.35,.65),copper=material(0xb87e46,.6,.4),gold=material(0xffbc65,.35,.4),coilMat=material(0x56757e,.55,.45,0x13cddb);
 box(root,deckMat,[0,-.25,0],[length,.5,width+1.1]);
 for(const side of[-1,1]){
  box(root,steel,[0,.06,side*width*.32],[length,.12,.16]);
  box(root,dark,[0,-.72,side*(width*.5+.28)],[length,.45,.38]);
 }
 const motors=new THREE.Group();root.add(motors);const motorSegments=[];
 for(let i=0;i<segments;i++){
  const x=-length/2+(i+.5)*length/segments;
  const coilMaterial=material(0x56757e,.55,.45,0x13cddb);\n  const coil=box(motors,coilMaterial,[x,.52,0],[length/segments*.88,.72,width*.48]);
  for(const side of[-1,1]){
   const yoke=box(motors,copper,[x,.9,side*width*.31],[length/segments*.78,.12,.16]);
   rod(motors,copper,[x,.48,side*width*.2],[x,1.04,side*width*.2],.025);
  }
  motorSegments.push({x,coil});
 }
 const shuttle=new THREE.Group();root.add(shuttle);
 box(shuttle,steel,[0,.95,0],[shuttleLength,.25,width*.72]);
 for(const side of[-1,1]){box(shuttle,dark,[0,1.18,side*width*.34],[shuttleLength*.9,.28,.18]);for(const x of[-shuttleLength*.32,shuttleLength*.32]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.12,12),gold);wheel.rotation.x=Math.PI/2;wheel.position.set(x,.78,side*width*.32);shuttle.add(wheel);}}
 const neck=box(shuttle,steel,[0,1.85,0],[.24,1.7,.24]);
 const launchBar=box(shuttle,gold,[0,2.78,0],[1.1,.16,.48]);
 const holdback=new THREE.Group();root.add(holdback);holdback.position.set(-length*.36,2.72,0);
 box(holdback,steel,[0,0,0],[.65,.12,.5]);
 rod(holdback,steel,[0,0,0],[1.2,.52,0],.055);
 const brake=new THREE.Group();root.add(brake);
 for(let i=0;i<6;i++)for(const side of[-1,1])box(brake,copper,[length*.39+i*.18,.42,side*width*.3],[.09,.58,.18]);
 const energy=new THREE.Group();root.add(energy);const rotors=[];
 for(let i=0;i<energyUnits;i++){
  const x=-length*.42+i*1.5;
  box(energy,dark,[x,-.45,width*.78],[1.25,.48,.9]);
  const rotor=new THREE.Group();rotor.position.set(x,.35,width*.78);energy.add(rotor);
  const disc=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.18,24),steel);disc.rotation.x=Math.PI/2;rotor.add(disc);
  for(let j=0;j<8;j++){const a=j*Math.PI/4;rod(rotor,copper,[0,0,0],[Math.cos(a)*.42,Math.sin(a)*.42,0],.035);}
  rotors.push(rotor);
 }
 let disposed=false;
 function update(time,{progress=0,powered=false,returning=false,hold=true,departed=false}={}){
  if(disposed)throw new Error('Cannot update a disposed catapult');
  if(!Number.isFinite(time)||!Number.isFinite(progress))throw new TypeError('Animation values must be finite');
  const p=THREE.MathUtils.clamp(progress,0,1);
  shuttle.position.x=(p-.5)*(length-shuttleLength);
  holdback.visible=hold&&!departed;
  launchBar.rotation.z=departed?-.45:0;
  motors.visible=true;energy.visible=powered;
  motorSegments.forEach(({x,coil})=>{const d=Math.abs(x-shuttle.position.x);coil.material.emissiveIntensity=powered?Math.max(0,1-d/3.2)*1.2:0;});
  rotors.forEach((r,i)=>{r.rotation.z=time*(returning?-2.6:2.6)*(i%2?-1:1);});
  brake.visible=departed||returning;
  return root;
 }
 function dispose(){
  if(disposed)return;disposed=true;root.removeFromParent();
  const geometries=new Set(),materials=new Set();
  root.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material){for(const m of(Array.isArray(o.material)?o.material:[o.material]))materials.add(m);}});
  geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());
 }
 update(0);
 return{root,shuttle,holdback,brake,motors,energy,update,dispose,dimensions:{length,width,segments,shuttleLength,energyUnits}};
}
