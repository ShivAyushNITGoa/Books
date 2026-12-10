import * as THREE from '../../engine/vendor/three.module.js';
const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.92,flatShading:true});
const ell=(root,m,x,y,z,sx,sy,sz)=>{const o=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);root.add(o);return o;};
const limb=(root,m,x,y,z,r,h)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r*.8,r,h,7),m);o.position.set(x,y,z);root.add(o);return o;};
/** Low-poly prehistoric animal family. Facing direction is local +X; caller owns world placement. */
export function createMegafauna(parent,{type='mammoth',scale=1,furColor=null,accentColor=0xe4d8bd}={}){
 const types=['mammoth','bison','horse','dire-wolf','saber-tooth'];if(!types.includes(type))throw new Error('Unknown megafauna type');
 const colors={mammoth:0x76563b,bison:0x59412e,horse:0x72543a,'dire-wolf':0x51463d,'saber-tooth':0x78624e};
 const root=new THREE.Group();root.name='Megafauna: '+type;root.scale.setScalar(scale);parent.add(root);
 const fur=mat(furColor??colors[type]),accent=mat(accentColor),dark=mat(0x30271f);
 let body,legs=[];
 if(type==='mammoth'){
  body=ell(root,fur,0,2.25,0,2.35,1.65,1.45);ell(root,fur,2.05,2.6,0,.95,.9,.85);
  for(const z of[-.36,.36]){const tusk=new THREE.Mesh(new THREE.ConeGeometry(.12,1.2,7),accent);tusk.position.set(2.65,1.85,z);tusk.rotation.z=-.7;root.add(tusk);}
  for(const x of[-1.35,1.15])for(const z of[-.9,.9])legs.push(limb(root,dark,x,.85,z,.34,1.7));
  ell(root,fur,-2.25,2.5,0,.18,.35,.18);
 }else{
  const dims=type==='bison'?[1.9,1.1,.9]:type==='horse'?[1.6,.78,.65]:[1.35,.62,.58];
  body=ell(root,fur,0,1.35,0,...dims);ell(root,fur,1.35,1.55,0,.62,.55,.48);
  if(type==='bison'){ell(root,fur,1.0,1.95,0,.9,.65,.72);for(const z of[-.34,.34]){const horn=new THREE.Mesh(new THREE.ConeGeometry(.12,.55,6),dark);horn.position.set(1.5,2.05,z);horn.rotation.z=-.6;root.add(horn);}}
  if(type==='horse'){ell(root,dark,-1.35,1.55,0,.32,.58,.3);}
  if(type==='dire-wolf'||type==='saber-tooth'){ell(root,dark,1.78,1.32,0,.38,.24,.36);if(type==='saber-tooth')for(const z of[-.16,.16]){const tooth=new THREE.Mesh(new THREE.ConeGeometry(.07,.45,6),accent);tooth.position.set(1.65,1.05,z);tooth.rotation.z=-.35;root.add(tooth);}}
  for(const x of[-.85,.75])for(const z of[-.42,.42])legs.push(limb(root,fur,x,.48,z,type==='horse'?.13:.17,type==='horse'?1:.85));
  ell(root,fur,-1.65,1.25,0,.4,.1,.1);
 }
 return{root,body,legs,update(time=0){const bob=Math.sin(time*1.1)*.018;body.scale.y=(type==='mammoth'?1.65:type==='bison'?1.1:type==='horse'?.78:.62)+bob;legs.forEach((l,i)=>{l.rotation.z=Math.sin(time*2+i*Math.PI/2)*.08;});},dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());for(const m of[fur,accent,dark])m.dispose();}};
}
/** Procedural kelp stalk bundle with deterministic sinusoidal sway. */
export function createKelp(parent,{height=8,strands=3,color=0x4a7a4a,seed=0}={}){if(!(height>0)||!Number.isInteger(strands)||strands<1)throw new Error('Invalid kelp dimensions');const root=new THREE.Group();parent.add(root);const green=mat(color),nodes=[];for(let i=0;i<strands;i++){const x=(i-(strands-1)/2)*.24;const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(x,0,0),new THREE.Vector3(x+.12,height*.35,0),new THREE.Vector3(x-.08,height*.7,0),new THREE.Vector3(x,height,0)]);const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,12,.09,5,false),green);root.add(mesh);nodes.push(mesh);}return{root,update(time){root.rotation.z=Math.sin(time*1.2+seed)*.08;},dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());green.dispose();}};}
