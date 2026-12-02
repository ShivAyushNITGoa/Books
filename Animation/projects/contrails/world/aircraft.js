import{batch}from'../../carrington-event/engine/geometry.js';
import * as T from '../../../engine/vendor/three.module.js';
const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.58,metalness:.12});
const ivory=mat(0xf2eee3),wingMat=mat(0xd8e2e3),orange=mat(0xee6b38),dark=mat(0x122a40),metal=mat(0x718393);
function mesh(p,g,m,pos=[0,0,0],scale=[1,1,1]){const o=new T.Mesh(g,m);o.position.fromArray(pos);o.scale.fromArray(scale);p.add(o);return o;}
function panel(p,points,depth,m){const s=new T.Shape();s.moveTo(...points[0]);points.slice(1).forEach(q=>s.lineTo(...q));s.closePath();const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:.035,bevelThickness:.025,bevelSegments:1,steps:1});return mesh(p,g,m);}
export function aircraft(parent,{scale=1}={}){
 const root=new T.Group();root.name='Cloud artist airliner';root.scale.setScalar(scale);parent.add(root);
 // Integral lathed fuselage: long axis Z, nose at negative Z.
 const profile=[[-7.1,.025],[-6.8,.25],[-6.3,.56],[-5.5,.79],[-4.5,.86],[2.7,.86],[4.4,.68],[5.7,.4],[6.9,.07]].map(([z,r])=>new T.Vector2(r,z));
 const fuselage=mesh(root,new T.LatheGeometry(profile,40),ivory);fuselage.rotation.x=Math.PI/2;
 // Lathe's local Y becomes +Z. Clearly attached cockpit glazing and portholes.
 for(const side of[-1,1]){
  const cockpit=mesh(root,new T.SphereGeometry(1,20,12),dark,[side*.35,.45,-5.86],[.36,.25,.56]);cockpit.rotation.z=-side*.3;
  for(let i=0;i<18;i++){const z=-4.9+i*.42;mesh(root,new T.SphereGeometry(1,8,6),dark,[side*.844,.28,z],[.018,.115,.09]);}
  for(const z of[-4.2,3.55]){const door=mesh(root,new T.BoxGeometry(.018,.74,.32),wingMat,[side*.852,-.03,z]);mesh(root,new T.BoxGeometry(.023,.04,.1),orange,[side*.866,.06,z-.06]);}
  // Swept main wing, thickness and winglet. Deliberately finished reverse side.
  const wing=panel(root,[[.62,-1.9],[2.7,-1.6],[8.35,2.4],[8.3,3.05],[2,1.15],[.62,1.8]],.13,wingMat);wing.rotation.x=Math.PI/2;wing.scale.x=side;wing.position.y=-.15;
  const tip=panel(root,[[0,0],[.12,.08],[.32,1.1],[.08,1.25]],.7,orange);tip.position.set(side*8.28,-.15,2.35);tip.scale.x=side;
  const tail=panel(root,[[.38,4.1],[3.6,5.65],[3.5,6.4],[.35,5.9]],.1,wingMat);tail.rotation.x=Math.PI/2;tail.scale.x=side;tail.position.y=.15;
  for(let j=0;j<3;j++){const flap=mesh(root,new T.BoxGeometry(1.12,.035,.055),metal,[side*(2.6+j*1.4),-.245,.99+j*.43]);flap.rotation.y=-side*.35;}
  // Engines are open annular shells with fan disks, not capped cylinders.
  const engine=new T.Group();engine.position.set(side*3.25,-.92,-.28);root.add(engine);engine.name='Turbofan '+side;
  const shape=new T.Shape();shape.absarc(0,0,.66,0,Math.PI*2,false);const hole=new T.Path();hole.absarc(0,0,.49,0,Math.PI*2,true);shape.holes.push(hole);
  const shell=new T.ExtrudeGeometry(shape,{depth:2.35,steps:1,curveSegments:32,bevelEnabled:false});mesh(engine,shell,ivory,[0,0,-1.25]);
  const inner=new T.Mesh(new T.CylinderGeometry(.492,.40,2.28,32,1,true),new T.MeshStandardMaterial({color:0x293d49,side:T.DoubleSide,roughness:.72}));inner.rotation.x=Math.PI/2;engine.add(inner);
  mesh(engine,new T.SphereGeometry(1,14,10),metal,[0,0,-1.13],[.12,.12,.28]);const fan=new T.Group();fan.position.z=-1.08;engine.add(fan);
  for(let i=0;i<15;i++){const blade=mesh(fan,new T.BoxGeometry(.07,.38,.025),metal);const a=i/15*Math.PI*2;blade.position.set(Math.sin(a)*.29,Math.cos(a)*.29,0);blade.rotation.z=-a+.2;}
  const lip=mesh(engine,new T.TorusGeometry(.577,.083,8,32),metal,[0,0,-1.25]);
  mesh(engine,new T.ConeGeometry(.23,.54,24),metal,[0,0,1.18]).rotation.x=Math.PI/2;
  mesh(root,new T.BoxGeometry(.19,.71,.72),wingMat,[side*3.25,-.35,-.12]);
  engine.userData.fan=fan;
 }
 const fin=panel(root,[[4.15,.4],[5.4,3.35],[6.5,3.35],[6.42,.25]],.16,orange);fin.rotation.y=-Math.PI/2;fin.position.x=.08;
 const badge=mesh(root,new T.TorusGeometry(.32,.065,6,24),ivory,[.105,1.85,5.48]);badge.rotation.y=Math.PI/2;
 mesh(root,new T.SphereGeometry(.09,10,8),orange,[-8.3,-.1,2.75]);mesh(root,new T.SphereGeometry(.09,10,8),mat(0x7ac8bc),[8.3,-.1,2.75]);
 // Attached aerodynamic fairings, pitot probes, belly antennae and rear
 // pressure bulkhead add inspection detail without coplanar decals.
 for(const side of[-1,1]){
  for(let i=0;i<3;i++)mesh(root,new T.SphereGeometry(1,12,8),ivory,[side*(2.2+i*1.7),-.28,1.2+i*.46],[.13,.15,.68]);
  const pitot=mesh(root,new T.CylinderGeometry(.013,.02,.4,6),metal,[side*.62,.02,-5.7]);pitot.rotation.x=Math.PI/2;
  for(let i=0;i<4;i++)mesh(root,new T.BoxGeometry(.02,.022,.16),metal,[side*.87,-.13,3.7+i*.2]);
 }
 for(const z of[-2.7,2.4]){const aerial=mesh(root,new T.ConeGeometry(.08,.35,5),ivory,[0,.95,z]);aerial.rotation.x=.18;}
 const fans=[];root.traverse(o=>{if(o.userData.fan)fans.push([o,o.userData.fan]);});for(const[parent,fan]of fans){parent.remove(fan);batch(fan);}batch(root);for(const[parent,fan]of fans)parent.add(fan);
 root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
 return{root,update(t){root.traverse(o=>{if(o.userData.fan)o.userData.fan.rotation.z=t*14;});}};
}
