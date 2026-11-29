import {DISPLAY_OFFSET} from './activity-solids.js';
import * as T from '../assets/vendor/three.module.js';import {heightAt} from './terrain.js';
// Decorative kitchens display the most recently prepared recipe at each site.
export function createKitchenMarkers(scene,kitchens){
 const markers=new Map(),wood=new T.MeshStandardMaterial({color:'#8d6b4c'}),metal=new T.MeshStandardMaterial({color:'#566d6a'}),white=new T.MeshStandardMaterial({color:'#e9e1c9'}),green=new T.MeshStandardMaterial({color:'#6aa66b'}),pink=new T.MeshStandardMaterial({color:'#e69388'}),gold=new T.MeshStandardMaterial({color:'#efcf7b',emissive:'#815b22',emissiveIntensity:.35}),cube=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(1,1,1,10),ball=new T.IcosahedronGeometry(1,1);
 function part(parent,geometry,material,x,y,z,sx,sy,sz){const mesh=new T.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);parent.add(mesh);return mesh;}
 for(const kitchen of kitchens){const group=new T.Group();group.position.set(kitchen.x+DISPLAY_OFFSET,heightAt(kitchen.x+DISPLAY_OFFSET,kitchen.z),kitchen.z);group.userData.kitchenId=kitchen.id;scene.add(group);part(group,cube,wood,0,.65,0,3,1.3,1.5);part(group,cube,metal,-.8,1.38,0,.8,.15,.8);part(group,cylinder,metal,-.8,1.7,0,.35,.5,.35);part(group,ball,gold,0,2.7,0,.25,.25,.25);
  const tea=new T.Group(),soup=new T.Group(),bouquet=new T.Group();group.add(tea,soup,bouquet);part(tea,cylinder,white,.75,1.55,0,.3,.35,.3);part(tea,cylinder,green,.75,1.74,0,.22,.03,.22);part(soup,cylinder,white,.75,1.48,0,.48,.2,.48);part(soup,cylinder,gold,.75,1.59,0,.38,.05,.38);part(bouquet,cylinder,green,.75,1.7,0,.08,.65,.08);for(const dx of [-.25,0,.25])part(bouquet,ball,pink,.75+dx,2.05,0,.15,.15,.15);markers.set(kitchen.id,{group,tea,soup,bouquet});
 }
 return {markers,update(state){for(const kitchen of kitchens){const m=markers.get(kitchen.id),recipe=state.display[kitchen.id];for(const id of ['tea','soup','bouquet'])m[id].visible=recipe===id;}}};
}
