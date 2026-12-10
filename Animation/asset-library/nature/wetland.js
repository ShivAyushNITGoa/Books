import * as THREE from '../../engine/vendor/three.module.js';
function mat(color){return new THREE.MeshStandardMaterial({color,roughness:.92,flatShading:true});}
function rng(seed){let s=seed>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
/** One caller-placed reed clump with independent deterministic stems and seed heads. */
export function createReedCluster(parent,{count=14,height=1.8,spread=.22,seed=1,stemColor=0x6a7a4a,headColor=0x8a7a3a}={}){
 if(!Number.isInteger(count)||count<1||!(height>0)||!(spread>=0))throw new Error('Invalid reed cluster dimensions');
 const root=new THREE.Group();parent.add(root);const stems=mat(stemColor),heads=mat(headColor),random=rng(seed),pivots=[];
 for(let i=0;i<count;i++){const a=random()*Math.PI*2,r=Math.sqrt(random())*spread,h=height*(.72+random()*.38),pivot=new THREE.Group();pivot.position.set(Math.cos(a)*r,0,Math.sin(a)*r);root.add(pivot);const lean=(random()-.5)*.16,mesh=new THREE.Mesh(new THREE.CylinderGeometry(.018,.026,h,5),stems);mesh.position.y=h/2;mesh.rotation.z=lean;pivot.add(mesh);const head=new THREE.Mesh(new THREE.CapsuleGeometry(.045,.16,3,5),heads);head.position.set(Math.sin(lean)*h,h+.04,0);pivot.add(head);pivots.push({pivot,phase:random()*Math.PI*2});}
 return{root,pivots,update(time,wind=1){for(const p of pivots)p.pivot.rotation.z=Math.sin(time*1.4+p.phase)*.035*wind;},dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());stems.dispose();heads.dispose();}};
}
/** Low-poly fish with a pivoted tail for simple swim animation; local forward is +X. */
export function createFish(parent,{scale=.3,position=[0,0,0],bodyColor=0x9bb8b6,tailColor=0x718f95,eyeColor=0x293d42}={}){
 const root=new THREE.Group();root.position.fromArray(position);const baseY=position[1];root.scale.setScalar(scale);parent.add(root);const bodyMat=mat(bodyColor),tailMat=mat(tailColor),eyeMat=mat(eyeColor);
 const body=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),bodyMat);body.scale.set(1,.28,.16);root.add(body);
 const tailPivot=new THREE.Group();tailPivot.position.x=-.72;root.add(tailPivot);const tail=new THREE.Mesh(new THREE.ConeGeometry(.4,.6,3),tailMat);tail.rotation.z=Math.PI/2;tailPivot.add(tail);
 const eye=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),eyeMat);eye.position.set(.65,.05,-.15);root.add(eye);
 return{root,tailPivot,update(time,phase=0){tailPivot.rotation.y=Math.sin(time*5+phase)*.38;root.position.y=baseY+Math.sin(time*2+phase)*.015;},dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());bodyMat.dispose();tailMat.dispose();eyeMat.dispose();}};
}
