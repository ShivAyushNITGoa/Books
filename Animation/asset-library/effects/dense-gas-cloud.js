import * as THREE from '../../engine/vendor/three.module.js';
function rng(seed){let s=seed>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
/** Deterministic low-lying gas puffs advected over caller-owned terrain. */
export function createDenseGasCloud(parent,{count=120,seed=41,origin=[0,0,0],spread=[30,8,30],wind=[1,0],releaseHeight=2,drift=1,cycle=18,color=0xdfe8e1,opacity=.48,surfaceHeight=()=>0}={}){
 if(!Number.isInteger(count)||count<1||count>5000||spread.length!==3||!spread.every(v=>Number.isFinite(v)&&v>0)||!(cycle>0)||typeof surfaceHeight!=='function')throw new Error('Invalid gas-cloud options');
 const random=rng(seed),records=Array.from({length:count},()=>({x:(random()-.5)*spread[0],y:random(),z:(random()-.5)*spread[2],phase:random(),size:.45+random()*1.1,drift:.55+random()*.9}));
 const geometry=new THREE.SphereGeometry(1,8,6),material=new THREE.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false}),mesh=new THREE.InstancedMesh(geometry,material,count),dummy=new THREE.Object3D();parent.add(mesh);
 function update(time){if(!Number.isFinite(time))throw new Error('Time must be finite');for(let i=0;i<count;i++){const p=records[i],age=((time/cycle+p.phase)%1+1)%1,fade=Math.min(1,age*7,(1-age)*7),x=origin[0]+p.x+wind[0]*drift*age*cycle*p.drift,z=origin[2]+p.z+wind[1]*drift*age*cycle*p.drift,y=surfaceHeight(x,z)+releaseHeight+p.y*spread[1]*(.25+.25*Math.sin(age*Math.PI));dummy.position.set(x,y,z);const s=p.size*fade*(1-age*.28);dummy.scale.set(s,s*.62,s);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);}mesh.instanceMatrix.needsUpdate=true;return mesh;}
 update(0);
 return {mesh,records,update,dispose(){mesh.removeFromParent();geometry.dispose();material.dispose();}};
}
