/**
 * Stylized dimensional-cartoon humanoid rig.
 *
 * Visual direction: oversized pale rounded head, compact bean torso, clustered
 * hair, thin tubular limbs, rounded hands/shoes and simple attached facial
 * marks. This is a generic rig, not a film-specific actor or likeness.
 */
import * as THREE from '../../engine/vendor/three.module.js';
import {solveTwoBone} from './ik.js';

const UP=new THREE.Vector3(0,1,0);
const V=(a)=>new THREE.Vector3(...a);
function material(color,roughness=.86){return new THREE.MeshStandardMaterial({color,roughness});}
function sphere(parent,mat,position,scale,geometry){
 const mesh=new THREE.Mesh(geometry||new THREE.SphereGeometry(1,20,14),mat);
 mesh.position.set(...position);mesh.scale.set(...scale);parent.add(mesh);return mesh;
}
function bone(parent,mat,radius){
 const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radius*.82,radius,1,8,1),mat);
 parent.add(mesh);return mesh;
}
function setBone(mesh,a,b){
 const start=V(a),end=V(b),delta=end.clone().sub(start);
 mesh.position.copy(start).add(end).multiplyScalar(.5);
 mesh.quaternion.setFromUnitVectors(UP,delta.clone().normalize());
 mesh.scale.y=Math.max(.0001,delta.length());
}
function disposeTree(root){
 const geometries=new Set(),materials=new Set();
 root.traverse(o=>{if(o.geometry)geometries.add(o.geometry);
  if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>materials.add(m));});
 geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());
}

export function createCartoonCharacter(parent,options={}){
 const cfg={scale:1,skin:'#f0e5d2',shirt:'#477e83',pants:'#343b3d',shoes:'#554335',
  hair:'#513b2d',eyes:'#2c3031',mouth:'#805e50',hairStyle:'clustered',hat:null,
  glasses:false,...options};
 const root=new THREE.Group();root.name=cfg.name||'Reusable cartoon humanoid';
 root.scale.setScalar(cfg.scale);root.userData.assetType='cartoon-humanoid';
 parent.add(root);
 const skin=material(cfg.skin),shirt=material(cfg.shirt),pants=material(cfg.pants),
  shoeMat=material(cfg.shoes),hair=material(cfg.hair),dark=material(cfg.eyes),
  mouthMat=material(cfg.mouth),cream=material('#e9deca'),accent=material(cfg.accent||'#c6a66d');
 const unitSphere=new THREE.SphereGeometry(1,20,14);
 const torso=new THREE.Group();torso.position.set(0,1.15,0);root.add(torso);
 sphere(torso,shirt,[0,0,0],[.335,.49,.265],unitSphere);
 // Collar, placket and small buttons stay attached to the torso.
 sphere(torso,cream,[-.085,.31,.218],[.075,.15,.035],unitSphere);
 sphere(torso,cream,[.085,.31,.218],[.075,.15,.035],unitSphere);
 for(const y of [-.22,-.03,.16])sphere(torso,accent,[0,y,.26],[.022,.025,.013],unitSphere);
 const head=new THREE.Group();head.position.set(0,1.97,0);root.add(head);
 sphere(head,skin,[0,0,0],[.48,.515,.46],unitSphere);
 if(cfg.hairStyle!=='none'){
  const capGeometry=new THREE.SphereGeometry(1,24,12,0,Math.PI*2,0,1.35);
  const cap=new THREE.Mesh(capGeometry,hair);cap.scale.set(.493,.53,.473);head.add(cap);
  if(cfg.hairStyle==='clustered')for(let ring=0;ring<2;ring++){
   const count=ring?12:15,y=ring?.39:.24,radius=ring?.29:.405;
   for(let i=0;i<count;i++){const a=i/count*Math.PI*2+(ring?.15:0);
    sphere(head,hair,[Math.sin(a)*radius,y+Math.sin(i*2.3)*.018,Math.cos(a)*radius*.94],
     [.115,.12,.11],unitSphere);}
  }
 }
 for(const side of [-1,1]){
  sphere(head,skin,[side*.47,-.045,0],[.065,.09,.05],unitSphere);
 }
 const eyes=[],brows=[];
 for(const side of [-1,1]){
  const x=side*.15,z=.46*Math.sqrt(1-(x/.48)**2-(.018/.515)**2)+.008;
  eyes.push(sphere(head,dark,[x,.018,z],[.026,.046,.012],unitSphere));
  const brow=new THREE.Mesh(new THREE.BoxGeometry(.11,.018,.018),hair);
  brow.position.set(x,.135,z-.007);brow.rotation.z=side*.045;head.add(brow);brows.push(brow);
 }
 const mouth=sphere(head,mouthMat,[0,-.18,.443],[.063,.018,.009],unitSphere);
 if(cfg.glasses){
  const frame=material('#4e4d46');
  for(const side of [-1,1]){
   const lens=new THREE.Mesh(new THREE.BoxGeometry(.22,.17,.018),frame);
   lens.position.set(side*.15,.035,.455);head.add(lens);
  }
  const bridge=new THREE.Mesh(new THREE.BoxGeometry(.09,.018,.018),frame);
  bridge.position.set(0,.035,.465);head.add(bridge);
 }
 if(cfg.hat){
  const hat=material(cfg.hatColor||'#334a59');
  sphere(head,hat,[0,.47,.025],[.50,.065,.47],unitSphere);
  sphere(head,hat,[0,.57,0],[.34,.18,.34],unitSphere);
 }
 const arms=[],legs=[];
 for(const side of [-1,1]){
  const upperArm=bone(root,dark,.043),lowerArm=bone(root,dark,.039);
  const elbow=sphere(root,dark,[0,0,0],[.046,.046,.046],unitSphere);
  const hand=sphere(root,skin,[0,0,0],[.088,.095,.083],unitSphere);
  arms.push({side,upper:upperArm,lower:lowerArm,joint:elbow,end:hand});
  const upperLeg=bone(root,dark,.051),lowerLeg=bone(root,dark,.047);
  const knee=sphere(root,dark,[0,0,0],[.053,.053,.053],unitSphere);
  const foot=new THREE.Group();root.add(foot);
  sphere(foot,shoeMat,[0,0,.065],[.12,.095,.21],unitSphere);
  sphere(foot,shoeMat,[0,-.037,.06],[.122,.047,.21],unitSphere);
  legs.push({side,upper:upperLeg,lower:lowerLeg,joint:knee,foot});
 }
 function updatePose(pose={}){
  const position=pose.position||[0,0,0];root.position.set(...position);
  root.rotation.y=pose.yaw||0;
  torso.position.y=1.15+(pose.torsoBob||0);
  head.position.set(0,1.97+(pose.headBob||0),0);
  const hr=pose.headRotation||[0,0,0];head.rotation.set(hr[0],hr[1],hr[2]);
  const blink=!!pose.blink;for(const eye of eyes)eye.scale.y=blink?.006:.046;
  if(pose.expression==='surprised')mouth.scale.y=.055;
  else if(pose.expression==='smile')mouth.scale.set(.07,.012,.01);
  else mouth.scale.set(.063,.018,.009);
  for(const brow of brows)brow.rotation.z=pose.expression==='surprised'?.18:0;
  const handTargets=pose.hands||[[-.46,.83,.08],[.46,.83,.08]];
  for(let i=0;i<2;i++){
   const arm=arms[i],shoulder=[arm.side*.30,1.43+(pose.torsoBob||0),0],target=handTargets[i];
   const ik=solveTwoBone(shoulder,target,.34,.35,[arm.side*.8,0,.45]);
   setBone(arm.upper,shoulder,ik.joint);setBone(arm.lower,ik.joint,ik.end);
   arm.joint.position.set(...ik.joint);arm.end.position.set(...ik.end);
  }
  const footTargets=pose.feet||[[-.155,.095,.065],[.155,.095,.065]];
  for(let i=0;i<2;i++){
   const leg=legs[i],hip=[leg.side*.145,.86+(pose.torsoBob||0),0],ankle=footTargets[i];
   const ik=solveTwoBone(hip,ankle,.41,.42,[0,0,1]);
   setBone(leg.upper,hip,ik.joint);setBone(leg.lower,ik.joint,ik.end);
   leg.joint.position.set(...ik.joint);leg.foot.position.set(...ankle);
   leg.foot.rotation.x=pose.footPitch?.[i]||0;
  }
  return {root,arms,legs};
 }
 updatePose();
 return {root,head,torso,updatePose,dispose(){parent.remove(root);disposeTree(root);unitSphere.dispose();}};
}
