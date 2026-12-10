import * as THREE from '../../engine/vendor/three.module.js';
const makeMaterial=(color)=>new THREE.MeshStandardMaterial({color,roughness:.88,flatShading:true});
const unitWing=new THREE.BufferGeometry();
/** Low-poly skua seabird with articulated wings and deterministic body bob. */
export function createSkua(parent,{position=[0,0,0],scale=1,bodyColor=0x5a5048,wingColor=0x3d3630,beakColor=0x8b7964,wingSpan=1.8}={}){
 if(!parent?.add)throw new TypeError('A Three.js parent is required');
 if(!(scale>0&&wingSpan>0))throw new RangeError('scale and wingSpan must be positive');
 const root=new THREE.Group();root.position.fromArray(position);root.scale.setScalar(scale);parent.add(root);
 const bodyMat=makeMaterial(bodyColor),wingMat=makeMaterial(wingColor),beakMat=makeMaterial(beakColor);
 const body=new THREE.Mesh(new THREE.IcosahedronGeometry(.5,1),bodyMat);body.scale.set(.72,.48,1.05);root.add(body);
 const breast=new THREE.Mesh(new THREE.IcosahedronGeometry(.5,1),bodyMat);breast.position.set(0,-.03,.55);breast.scale.set(.45,.4,.52);root.add(breast);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.24,10,8),bodyMat);head.position.set(0,.28,.82);root.add(head);
 const beak=new THREE.Mesh(new THREE.ConeGeometry(.105,.38,5),beakMat);beak.rotation.x=Math.PI/2;beak.position.set(0,.25,1.08);root.add(beak);
 const eyes=[];
 for(const side of[-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),new THREE.MeshBasicMaterial({color:0x171717}));eye.position.set(side*.205,.32,.88);root.add(eye);eyes.push(eye);}
 const wings=[];
 for(const side of[-1,1]){
   const pivot=new THREE.Group();pivot.position.set(side*.28,.12,.05);root.add(pivot);
   const wing=new THREE.Mesh(new THREE.ConeGeometry(.18,wingSpan,5),wingMat);
   wing.position.x=side*wingSpan*.42;wing.rotation.z=side*Math.PI/2;wing.rotation.y=side*.06;pivot.add(wing);
   const tip=new THREE.Mesh(new THREE.ConeGeometry(.12,wingSpan*.38,5),wingMat);
   tip.position.set(side*wingSpan*.76,-.015,-.02);tip.rotation.z=side*Math.PI/2;tip.rotation.y=side*.15;pivot.add(tip);
   wings.push(pivot);
 }
 const baseY=position[1];let disposed=false;
 function update(time,phase=0,flap=.22){
   if(disposed)throw new Error('Cannot update a disposed skua');
   if(!Number.isFinite(time)||!Number.isFinite(phase)||!Number.isFinite(flap))throw new TypeError('Animation values must be finite');
   const beat=Math.sin(time*4.6+phase)*flap;
   wings[0].rotation.z=beat;wings[1].rotation.z=-beat;
   root.position.y=baseY+Math.sin(time*1.7+phase)*.035;
   root.rotation.z=Math.sin(time*1.2+phase)*.025;
   return root;
 }
 function dispose(){
   if(disposed)return;disposed=true;root.removeFromParent();
   root.traverse(o=>{o.geometry?.dispose();if(o.material&&!Array.isArray(o.material)&&![bodyMat,wingMat,beakMat].includes(o.material))o.material.dispose();});
   bodyMat.dispose();wingMat.dispose();beakMat.dispose();
 }
 return{root,wings,update,dispose};
}
