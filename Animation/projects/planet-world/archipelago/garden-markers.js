import {GARDEN_BED_OFFSET} from './activity-solids.js';
import * as T from '../assets/vendor/three.module.js';
import {heightAt} from './terrain.js';
// Raised beds are solid; tap a bed or use the labelled controls in the menu.
export function createGardenMarkers(scene,gardens){
 const markers=new Map(),wood=new T.MeshStandardMaterial({color:'#866547'}),soil=new T.MeshStandardMaterial({color:'#584334'}),leaf=new T.MeshStandardMaterial({color:'#5e9953'}),colors={flower:new T.MeshStandardMaterial({color:'#e99b8d'}),herb:new T.MeshStandardMaterial({color:'#93c889'}),vegetable:new T.MeshStandardMaterial({color:'#dca64d'})},selected=new T.MeshBasicMaterial({color:'#f6d77f',side:T.DoubleSide}),cube=new T.BoxGeometry(1,1,1),ball=new T.IcosahedronGeometry(1,1),cone=new T.ConeGeometry(1,1,6);
 function part(parent,geometry,material,x,y,z,sx,sy,sz){const mesh=new T.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);parent.add(mesh);return mesh;}
 for(const garden of gardens){const root=new T.Group();root.userData.gardenId=garden.id;scene.add(root);const beds=[];
  for(let i=0;i<6;i++){const x=garden.x+(i%3-1)*4,z=garden.z+GARDEN_BED_OFFSET+(Math.floor(i/3)-.5)*4,bed=new T.Group();bed.position.set(x,heightAt(x,z),z);bed.userData.gardenBed=i;root.add(bed);
   part(bed,cube,wood,0,.25,0,2.5,.5,2.5);part(bed,cube,soil,0,.52,0,2.2,.12,2.2);
   const ring=new T.Mesh(new T.RingGeometry(1.35,1.55,4),selected);ring.rotation.x=-Math.PI/2;ring.rotation.z=Math.PI/4;ring.position.y=.6;bed.add(ring);
   const small=new T.Group();bed.add(small);part(small,cone,leaf,0,.84,0,.22,.65,.22);const large=new T.Group();bed.add(large);part(large,cone,leaf,0,1.08,0,.45,1.1,.45);const bloom=part(large,ball,colors.flower,0,1.55,0,.34,.34,.34);beds.push({bed,ring,small,large,bloom});
  }markers.set(garden.id,{root,beds});
 }
 return {markers,update(state,active,index){for(const g of gardens)markers.get(g.id).beds.forEach((bed,i)=>{const plot=state.beds[g.id][i];bed.ring.visible=g.id===active&&i===index;bed.small.visible=!!plot&&plot.stage==='planted';bed.large.visible=!!plot&&plot.stage==='grown';if(plot)bed.bloom.material=colors[plot.crop];});}};
}
