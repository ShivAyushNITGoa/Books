import * as T from '../assets/vendor/three.module.js';
import {walkingHeight} from './terrain.js';
// Decorative, non-solid pier signs, catch markers and a bobber shown during a cast.
export function createFishingMarkers(scene,spots){
 const wood=new T.MeshStandardMaterial({color:'#896a48'}),dark=new T.MeshStandardMaterial({color:'#344d4a'}),gold=new T.MeshStandardMaterial({color:'#f4d47c',emissive:'#8b6b23',emissiveIntensity:.4}),white=new T.MeshStandardMaterial({color:'#f4eee0'}),red=new T.MeshStandardMaterial({color:'#d76154'}),box=new T.BoxGeometry(1,1,1),sphere=new T.IcosahedronGeometry(1,1),markers=new Map();
 function part(group,geo,material,x,y,z,sx,sy,sz){const mesh=new T.Mesh(geo,material);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);group.add(mesh);return mesh;}
 for(const spot of spots){const group=new T.Group(),height=walkingHeight(spot.x,spot.z);group.position.set(spot.x,height,spot.z);group.userData.fishingSpot=spot.id;scene.add(group);
  part(group,box,wood,1.6,1.15,0,.18,2.3,.18);part(group,box,dark,1.6,2.3,0,1.3,.75,.2);part(group,sphere,gold,1.6,2.9,0,.25,.25,.25);
  const badge=part(group,sphere,gold,1.6,2.3,.16,.25,.16,.12),bobber=new T.Group();bobber.position.set(8,.18-height,6);group.add(bobber);part(bobber,sphere,white,0,0,0,.32,.32,.32);part(bobber,sphere,red,0,.22,0,.2,.2,.2);
  const geometry=new T.BufferGeometry().setFromPoints([new T.Vector3(1.6,1.7,0),new T.Vector3(8,.18-height,6)]),line=new T.Line(geometry,new T.LineBasicMaterial({color:'#f4e3bd'}));group.add(line);markers.set(spot.id,{group,badge,bobber,line,height});
 }
 return {markers,update(state,session){for(const spot of spots){const marker=markers.get(spot.id),active=session?.spot===spot.id;marker.badge.visible=state.caught.includes(spot.id);marker.bobber.visible=active;marker.line.visible=active;if(active){const factor=.65+.35*session.remaining/4;marker.bobber.position.x=8*factor;marker.line.geometry.setFromPoints([new T.Vector3(1.6,1.7,0),new T.Vector3(8*factor,.18-marker.height,6)]);}}}};
}
