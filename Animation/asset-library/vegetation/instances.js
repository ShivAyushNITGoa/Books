/** Three.js InstancedMesh helper for caller-supplied species geometries/materials. */
import * as THREE from '../../engine/vendor/three.module.js';
const dummy=new THREE.Object3D();
const tint=new THREE.Color();

/**
 * @param {THREE.Scene|THREE.Group} parent
 * @param {Array} placements output of planVegetation
 * @param {Record<string,{geometry:THREE.BufferGeometry,material:THREE.Material,height?:number,width?:number,originOffset?:number}>} speciesAssets
 * @param {object} options
 */
export function buildVegetationInstances(parent,placements,speciesAssets,options={}){
 const {yAt=()=>0,verticalScale=1,horizontalScale=1,tintRange=.12}=options;
 const groups=new Map();
 for(const item of placements){
  if(!speciesAssets[item.species])continue;
  if(!groups.has(item.species))groups.set(item.species,[]);
  groups.get(item.species).push(item);
 }
 const meshes=[];
 for(const [id,items] of groups){
  const asset=speciesAssets[id];
  const mesh=new THREE.InstancedMesh(asset.geometry,asset.material,items.length);
  mesh.name='Vegetation: '+id;
  for(let i=0;i<items.length;i++){
   const p=items[i],h=(asset.height??1)*p.scale*verticalScale,w=(asset.width??1)*p.scale*horizontalScale;
   dummy.position.set(p.x,yAt(p.x,p.z,p)+(asset.originOffset??0)*p.scale,p.z);
   dummy.rotation.set(0,p.yaw,0);
   dummy.scale.set(w,h,w);
   dummy.updateMatrix();
   mesh.setMatrixAt(i,dummy.matrix);
   tint.setScalar(1-tintRange/2+((i*0.61803398875)%1)*tintRange);
   mesh.setColorAt(i,tint);
  }
  mesh.instanceMatrix.needsUpdate=true;
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  mesh.computeBoundingSphere();
  parent.add(mesh);meshes.push(mesh);
 }
 return {meshes,stats:{batches:meshes.length,instances:meshes.reduce((n,m)=>n+m.count,0)},
  dispose(){for(const mesh of meshes)parent.remove(mesh);}};
}
