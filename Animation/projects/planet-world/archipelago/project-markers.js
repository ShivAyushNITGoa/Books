import {DISPLAY_OFFSET} from './activity-solids.js';
import * as T from '../assets/vendor/three.module.js';
import {heightAt} from './terrain.js';
// Solid workstations sit beside the existing clear site approach points.
export function createProjectMarkers(scene,projects,destinations){
 const markers=new Map(),wood=new T.MeshStandardMaterial({color:'#856645',roughness:1}),gold=new T.MeshStandardMaterial({color:'#f7d77a',emissive:'#a56b21',emissiveIntensity:.5}),green=new T.MeshStandardMaterial({color:'#65ad64'}),red=new T.MeshStandardMaterial({color:'#d6634e'}),stone=new T.MeshStandardMaterial({color:'#b7c5b8'});
 const box=new T.BoxGeometry(1,1,1),sphere=new T.IcosahedronGeometry(1,1),cone=new T.ConeGeometry(1,1,6);
 function part(group,geometry,material,x,y,z,w,h,d){const mesh=new T.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);group.add(mesh);return mesh;}
 for(const p of projects){const point=destinations[p.destination],group=new T.Group();group.position.set(point.x+DISPLAY_OFFSET,heightAt(point.x+DISPLAY_OFFSET,point.z),point.z);scene.add(group);
  part(group,box,wood,0,.22,0,3.5,.4,2.4);part(group,box,wood,0,.8,0,2.7,1.2,1.7);
  part(group,box,wood,0,2.2,0,.18,3.1,.18);part(group,sphere,gold,0,4,0,.65,.65,.65);
  const stages=[];
  if(p.id==='weather'){
   stages.push(part(group,box,stone,0,1.5,0,2.2,.25,1.4));stages.push(part(group,box,stone,0,3.2,0,2,.15,.15));stages.push(part(group,box,red,.65,3.7,0,1.2,.65,.08));
  }else{
   stages.push(part(group,box,stone,0,1.5,0,2.3,.2,1.3));stages.push(part(group,cone,green,0,2.15,0,.65,1.1,.65));stages.push(part(group,sphere,gold,.3,2.65,0,.3,.3,.3));
  }
  markers.set(p.id,{group,stages});
 }
 return {update(state){for(const p of projects){const marker=markers.get(p.id),n=state.progress[p.id];marker.stages.forEach((part,i)=>part.visible=i<n);}}};
}
