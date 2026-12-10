import * as THREE from '../../engine/vendor/three.module.js';
const mat=(c,r=.75,m=.15)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
/** Reusable small spillway dam: embankment, piers, three gate bays and downstream chutes. */
export function createSpillwayDam(parent,{width=60,bays=3,waterLevel=1.3,stoneColor=0x9da18e,gateColor=0x526f68}={}){
 const root=new THREE.Group();root.name='Generic spillway dam';parent.add(root);const stone=mat(stoneColor),gate=mat(gateColor,.45,.3),water=mat(0x4d8290,.22,.08);
 const base=new THREE.Mesh(new THREE.BoxGeometry(width,2.2,5),stone);base.position.set(0,1.1,0);root.add(base);
 const crest=new THREE.Mesh(new THREE.BoxGeometry(width,.35,2.8),stone);crest.position.set(0,2.35,0);root.add(crest);
 const gap=width/bays,flowMeshes=[];
 for(let i=0;i<bays;i++){const x=-width/2+gap*(i+.5),pierW=Math.min(.65,gap*.15);
  for(const dx of[-gap*.36,gap*.36]){const pier=new THREE.Mesh(new THREE.BoxGeometry(pierW,3.2,5.5),stone);pier.position.set(x+dx,1.6,.3);root.add(pier);}
  const slab=new THREE.Mesh(new THREE.BoxGeometry(gap*.62,1.8,.22),gate);slab.position.set(x,1.35,-.45);root.add(slab);
  const chute=new THREE.Mesh(new THREE.BoxGeometry(gap*.68,.28,10),stone);chute.position.set(x,.15,6);chute.rotation.x=.12;root.add(chute);
  const flow=new THREE.Mesh(new THREE.BoxGeometry(gap*.5,.08,8),water);flow.position.set(x,waterLevel,5.4);root.add(flow);flowMeshes.push(flow);
 }
 const riprap=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.32,0),mat(0x858d80),Math.max(0,Math.floor(width*18)));const dummy=new THREE.Object3D();let seed=2005;const rnd=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<riprap.count;i++){const x=(rnd()-.5)*width,z=(rnd()>.5?1:-1)*(2+rnd()*2);dummy.position.set(x,Math.max(.1,2-Math.abs(z)*.35),z);dummy.rotation.set(rnd()*3,rnd()*3,rnd()*3);dummy.scale.setScalar(.55+rnd()*.6);dummy.updateMatrix();riprap.setMatrixAt(i,dummy.matrix);}root.add(riprap);
 return{root,flowMeshes,setWaterLevel(y){for(const f of flowMeshes)f.position.y=y;},dispose(){root.removeFromParent();root.traverse(o=>{o.geometry?.dispose();if(!o.isInstancedMesh)o.material?.dispose();});riprap.geometry.dispose();riprap.material.dispose();}};
}
