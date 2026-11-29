import * as T from '../assets/vendor/three.module.js';
import {heightAt} from './terrain.js';
// Objects are decorative/non-solid; a matching accessible action appears nearby.
export function createLanternMarkers(scene,parts,camp){
 const wood=new T.MeshStandardMaterial({color:'#73583c'}),metal=new T.MeshStandardMaterial({color:'#a5ada4',metalness:.35,roughness:.55}),glow=new T.MeshStandardMaterial({color:'#f7d486',emissive:'#b88128',emissiveIntensity:.65}),cloth=new T.MeshStandardMaterial({color:'#ded2ad'}),box=new T.BoxGeometry(1,1,1),sphere=new T.IcosahedronGeometry(1,1),cyl=new T.CylinderGeometry(1,1,1,12),objects=new Map();
 function part(group,geo,mat,x,y,z,sx,sy,sz){const mesh=new T.Mesh(geo,mat);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);group.add(mesh);return mesh;}
 for(const item of parts){const group=new T.Group();group.position.set(item.x,heightAt(item.x,item.z),item.z);group.userData.lanternPart=item.id;scene.add(group);
  part(group,box,wood,0,.25,0,1.6,.5,1.2);part(group,cyl,metal,0,.65,0,.8,.3,.8);
  if(item.id==='lens')part(group,sphere,glow,0,1.05,0,.5,.5,.5);
  else if(item.id==='wick')part(group,cyl,cloth,0,1.15,0,.25,.8,.25);
  else {part(group,box,metal,0,1.05,0,.8,.8,.8);part(group,box,glow,0,1.1,.41,.45,.45,.05);}
  part(group,sphere,glow,0,2.2,0,.22,.22,.22);objects.set(item.id,group);
 }
 const home=new T.Group();home.position.set(camp.x,heightAt(camp.x,camp.z),camp.z);home.userData.lanternCamp=true;scene.add(home);part(home,box,wood,0,.65,0,2.5,1.3,1.5);part(home,box,metal,0,1.4,0,1.8,.15,1);const lantern=part(home,cyl,glow,0,1.8,0,.3,.7,.3);
 return {objects,home,update(state){for(const item of parts)objects.get(item.id).visible=state.started&&!state.found.includes(item.id);home.visible=state.started;lantern.visible=state.assembled;}};
}
