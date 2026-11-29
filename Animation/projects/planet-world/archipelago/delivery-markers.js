import * as T from '../assets/vendor/three.module.js';
import {heightAt} from './terrain.js';
// Delivery posts and stationary crates are solid; carried cargo follows the explorer.
export function createDeliveryMarkers(scene,deliveries){
 const wood=new T.MeshStandardMaterial({color:'#966c48'}),dark=new T.MeshStandardMaterial({color:'#40594e'}),gold=new T.MeshStandardMaterial({color:'#f2d581',emissive:'#92712a',emissiveIntensity:.4}),cloth=new T.MeshStandardMaterial({color:'#b45e4f'}),cube=new T.BoxGeometry(1,1,1),ball=new T.IcosahedronGeometry(1,1),markers=new Map();
 function part(parent,geometry,material,x,y,z,sx,sy,sz){const mesh=new T.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);parent.add(mesh);return mesh;}
 function stand(point,id,role){const group=new T.Group();group.position.set(point.x,heightAt(point.x,point.z),point.z);group.userData.deliveryId=id;group.userData.deliveryRole=role;scene.add(group);part(group,cube,wood,0,1.2,0,.2,2.4,.2);part(group,cube,dark,0,2.3,0,1.8,.8,.25);part(group,ball,gold,0,2.9,0,.28,.28,.28);return group;}
 for(const d of deliveries){const pickup=stand(d.from,d.id,'pickup'),drop=stand(d.to,d.id,'drop');part(pickup,cube,wood,1,.5,0,1,1,1);part(pickup,cube,cloth,1,1.01,0,.65,.05,.65);const crate=part(drop,cube,wood,1,.5,0,1,1,1);markers.set(d.id,{pickup,drop,crate});}
 const cargo=new T.Group();part(cargo,cube,wood,0,0,0,1.05,.75,.72);part(cargo,cube,cloth,0,.39,0,.7,.06,.6);scene.add(cargo);
 return {markers,cargo,update(state){for(const d of deliveries){const m=markers.get(d.id);m.pickup.visible=!state.active||(state.active.id===d.id&&!state.active.carrying);m.crate.visible=state.completed.includes(d.id);}cargo.visible=!!state.active?.carrying;},moveCargo(x,y,z,yaw){cargo.position.set(x-Math.sin(yaw)*.65,y+1.35,z-Math.cos(yaw)*.65);cargo.rotation.y=yaw;}};
}
