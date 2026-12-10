import * as THREE from '../../engine/vendor/three.module.js';
/** Deterministic spherical star point cloud. */
export function createStarfield(parent,{count=1300,innerRadius=30,outerRadius=70,seed=231,color=0xb9d2de,size=.045,opacity=.65}={}){
 if(!Number.isInteger(count)||count<0||!(innerRadius>0)||!(outerRadius>=innerRadius))throw new Error('Invalid starfield dimensions');
 let state=seed>>>0;const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
 const positions=new Float32Array(count*3);
 for(let i=0;i<count;i++){const v=new THREE.Vector3(rand()-.5,rand()-.5,rand()-.5).normalize().multiplyScalar(innerRadius+rand()*(outerRadius-innerRadius));positions.set([v.x,v.y,v.z],i*3);}
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
 const material=new THREE.PointsMaterial({color,size,transparent:opacity<1,opacity,sizeAttenuation:true});
 const points=new THREE.Points(geometry,material);points.name='Deterministic starfield';parent.add(points);
 return{points,dispose(){points.removeFromParent();geometry.dispose();material.dispose();}};
}
