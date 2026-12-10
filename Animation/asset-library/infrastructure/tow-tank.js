import * as THREE from '../../engine/vendor/three.module.js';
const mat=(c,r=.7,m=.15)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const box=(p,m,pos,size)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(...size),m);o.position.fromArray(pos);p.add(o);return o;};
const rod=(p,m,a,b,r=.06)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),8),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());p.add(o);return o;};
/** Model-scale tow tank with water basin, paired guide rails and traversing carriage. */
export function createTowTank(parent,{position=[0,0,0],length=76,width=12,depth=3,wallHeight=4,waterLevel=1.5,railHeight=wallHeight+.5,wallColor=0xb9b7a8,waterColor=0x4c8792,carriageColor=0xd6a94e}={}) {
 if(![length,width,depth,wallHeight,waterLevel,railHeight].every(Number.isFinite)||length<10||width<3||depth<1||wallHeight<1||waterLevel<0||waterLevel>depth)throw Error('Invalid tow tank dimensions');
 const root=new THREE.Group();root.name='Naval model tow tank';root.position.fromArray(position);parent.add(root);const wall=mat(wallColor,.88),waterMat=mat(waterColor,.25,.05),steel=mat(0x657477,.48,.55),carriageMat=mat(carriageColor,.48,.24),dark=mat(0x39474a,.6,.3);
 box(root,wall,[0,-depth/2,0],[width+1,depth,length+1]);for(const s of[-1,1])box(root,wall,[s*(width/2+.35),wallHeight/2,0],[.7,wallHeight,length+1]);for(const s of[-1,1])box(root,wall,[0,wallHeight/2,s*(length/2+.35)],[width+.7,wallHeight,.7]);
 const surface=new THREE.Mesh(new THREE.PlaneGeometry(width,length),waterMat);surface.rotation.x=-Math.PI/2;surface.position.y=waterLevel;root.add(surface);
 const rails=[];for(const s of[-1,1]){const x=s*(width/2+.85);rails.push(box(root,steel,[x,railHeight,0],[.34,.3,length+2]));for(let z=-length/2;z<=length/2;z+=5)box(root,dark,[x,railHeight-.28,z],[.48,.2,.35]);}
 const carriage=new THREE.Group();carriage.name='Tow-tank traversing carriage';root.add(carriage);box(carriage,carriageMat,[0,railHeight+.35,0],[width+2,.45,1.5]);
 for(const s of[-1,1])for(const z of[-.45,.45]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.2,16),dark);w.rotation.z=Math.PI/2;w.position.set(s*(width/2+.85),railHeight,z);carriage.add(w);}
 const drop=rod(carriage,steel,[0,railHeight+.1,0],[0,waterLevel+.2,0],.055),mount=box(carriage,carriageMat,[0,waterLevel+.5,0],[1.2,.35,1.2]);
 function update(progress){if(!Number.isFinite(progress))throw Error('Progress must be finite');const p=Math.max(0,Math.min(1,progress));carriage.position.z=(p-.5)*length;return p;}update(.5);
 return{root,surface,rails,carriage,drop,mount,update,dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());for(const m of[wall,waterMat,steel,carriageMat,dark])m.dispose();}};
}