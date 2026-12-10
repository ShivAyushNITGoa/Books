import * as THREE from '../../engine/vendor/three.module.js';

const material=(color,roughness=.62,metalness=.12)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
function mesh(parent,geometry,mat,position=[0,0,0],scale=[1,1,1]){const o=new THREE.Mesh(geometry,mat);o.position.fromArray(position);o.scale.fromArray(scale);parent.add(o);return o;}
function panel(parent,points,depth,mat){const s=new THREE.Shape();s.moveTo(...points[0]);for(const p of points.slice(1))s.lineTo(...p);s.closePath();return mesh(parent,new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:false,steps:1}),mat);}

/** Stylized generic twin-engine airliner. Nose faces -Z; caller owns materials and lifecycle. */
export function createAirliner(parent,{scale=1,bodyColor=0xf0eee5,wingColor=0xd4dfe0,accentColor=0xe87543,animateFans=true}={}){
 const root=new THREE.Group();root.name='Reusable stylized airliner';root.scale.setScalar(scale);parent.add(root);
 const body=material(bodyColor),wing=material(wingColor),accent=material(accentColor),dark=material(0x182c3b,.38,.18),metal=material(0x778b96,.38,.65);
 const profile=[[-7.1,.03],[-6.7,.3],[-6,.62],[-4.8,.84],[2.7,.84],[4.5,.65],[5.8,.35],[6.8,.04]].map(([z,r])=>new THREE.Vector2(r,z));
 const fuselage=mesh(root,new THREE.LatheGeometry(profile,36),body);fuselage.rotation.x=Math.PI/2;
 const fans=[];
 for(const side of [-1,1]){
  const w=panel(root,[[.6,-1.8],[2.5,-1.5],[8.1,2.5],[8.1,3.05],[2,1.2],[.6,1.7]],.13,wing);w.rotation.x=Math.PI/2;w.scale.x=side;w.position.y=-.12;
  const tip=panel(root,[[0,0],[.12,.1],[.3,1.05],[.05,1.2]],.55,accent);tip.position.set(side*8,-.12,2.45);tip.scale.x=side;
  const engine=new THREE.Group();engine.position.set(side*3.2,-.92,-.2);root.add(engine);
  mesh(engine,new THREE.CylinderGeometry(.62,.62,2.15,32,1,true),body,[0,0,0]).rotation.x=Math.PI/2;
  mesh(engine,new THREE.TorusGeometry(.55,.08,8,28),metal,[0,0,-1.08]);
  mesh(engine,new THREE.CircleGeometry(.47,24),dark,[0,0,-1.09]).rotation.x=0;
  const fan=new THREE.Group();fan.position.z=-1.12;engine.add(fan);
  for(let i=0;i<12;i++){const a=i*Math.PI/6;const blade=mesh(fan,new THREE.BoxGeometry(.07,.34,.025),metal,[Math.sin(a)*.25,Math.cos(a)*.25,0]);blade.rotation.z=-a;}
  fans.push(fan);
  mesh(root,new THREE.SphereGeometry(1,16,10),dark,[side*.35,.42,-5.85],[.35,.24,.5]);
  for(let i=0;i<16;i++)mesh(root,new THREE.SphereGeometry(1,8,6),dark,[side*.84,.2,-4.8+i*.48],[.018,.08,.07]);
 }
 const tail=panel(root,[[.35,4.2],[3.4,5.5],[3.4,6.2],[.35,5.8]],.12,wing);tail.rotation.x=Math.PI/2;tail.scale.x=-1;
 const fin=panel(root,[[4.1,.3],[5.3,3.2],[6.35,3.2],[6.3,.2]],.14,accent);fin.rotation.y=-Math.PI/2;
 root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
 return{root,fans,update(t){if(animateFans)fans.forEach((f,i)=>f.rotation.z=t*13*(i?1:-1));},dispose(){root.removeFromParent();root.traverse(o=>{o.geometry?.dispose();});}};
}

/** Generic unarmed naval-style fighter silhouette; +X forward, Y=0 at wheel bottoms. */
export function createNavalFighter(parent,{scale=1,bodyColor=0xc7d3d5,accentColor=0xe99a50}={}){
 const root=new THREE.Group();root.name='Generic unarmed fighter';root.scale.setScalar(scale);parent.add(root);
 const paint=material(bodyColor),accent=material(accentColor),dark=material(0x172b39),metal=material(0x71838d,.35,.65),rubber=material(0x17212a);
 const profile=[[-7,.28],[-5.5,.8],[-3,1.02],[2,1],[5,.62],[8,.02]].map(([x,r])=>new THREE.Vector2(r,x));
 const fuselage=mesh(root,new THREE.LatheGeometry(profile,28),paint,[0,2,0]);fuselage.rotation.z=-Math.PI/2;
 for(const side of [-1,1]){
  const wing=panel(root,[[4,.5],[.5,2],[-2.7,6.6],[-4,6.3],[-3,2],[-6.5,.7]],.16,paint);wing.rotation.x=Math.PI/2;wing.position.set(0,2.05,0);wing.scale.y=side;
  const fin=panel(root,[[0,0],[-.5,2.8],[-2,3.1],[-1.8,0]],.12,accent);fin.position.set(-5.5,2.4,side*.8);fin.rotation.x=side*.2;
  const nacelle=mesh(root,new THREE.CylinderGeometry(.55,.7,3.8,20,1,true),metal,[-4.9,1.9,side*.8]);nacelle.rotation.z=Math.PI/2;
  mesh(root,new THREE.CircleGeometry(.4,20),dark,[-6.85,1.9,side*.8]).rotation.y=-Math.PI/2;
  const gear=mesh(root,new THREE.CylinderGeometry(.38,.38,.25,16),rubber,[-1.8,.38,side*1.5]);gear.rotation.x=Math.PI/2;
 }
 mesh(root,new THREE.SphereGeometry(1,20,12),dark,[3,2.85,0],[1.7,.62,.58]);
 mesh(root,new THREE.SphereGeometry(1,14,10),material(0x68b1cf,.22,.4),[3.15,3.02,0],[1.4,.48,.48]);
 const tail=panel(root,[[-5,.5],[-7,3],[-8,3],[-7,.4]],.14,paint);tail.position.z=0;
 return{root,update(){},dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());}};
}
