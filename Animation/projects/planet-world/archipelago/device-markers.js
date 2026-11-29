import {DISPLAY_OFFSET} from './activity-solids.js';
import * as T from '../assets/vendor/three.module.js';
import {heightAt} from './terrain.js';
// Solid consoles: physical lamps/pointers update with the puzzle state.
export function createDeviceMarkers(scene,devices,destinations){
 const markers=new Map(),base=new T.MeshStandardMaterial({color:'#486066',roughness:.8}),post=new T.MeshStandardMaterial({color:'#8c9991',roughness:.7}),lit=new T.MeshStandardMaterial({color:'#ffe080',emissive:'#d98c25',emissiveIntensity:.85}),unlit=new T.MeshStandardMaterial({color:'#394b48'}),needle=new T.MeshStandardMaterial({color:'#e6b963',emissive:'#6d4b16',emissiveIntensity:.3});
 const box=new T.BoxGeometry(1,1,1),ball=new T.IcosahedronGeometry(1,1),cone=new T.ConeGeometry(1,1,4);
 function part(group,geometry,material,x,y,z,w,h,d){const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.scale.set(w,h,d);group.add(m);return m;}
 for(const d of devices){const p=destinations[d.destination],group=new T.Group();group.position.set(p.x+DISPLAY_OFFSET,heightAt(p.x+DISPLAY_OFFSET,p.z),p.z);scene.add(group);
  part(group,box,base,0,.7,0,3.6,1.4,1.8);part(group,box,post,0,1.5,0,3.8,.22,2);part(group,box,post,0,2.8,0,.18,2.5,.18);part(group,ball,lit,0,4.2,0,.5,.5,.5);
  const controls=[];for(let i=0;i<3;i++){const x=(i-1)*1.1;if(d.kind==='pattern'){part(group,ball,post,x,1.9,0,.42,.55,.42);controls.push(part(group,ball,unlit,x,2.55,0,.25,.25,.25));}else if(d.kind==='switch'){controls.push(part(group,ball,unlit,x,1.9,0,.38,.38,.38));}else{const dial=new T.Group();dial.position.set(x,1.72,0);group.add(dial);part(dial,box,needle,0,.05,.2,.13,.14,.65);const tip=part(dial,cone,needle,0,.06,.6,.25,.15,.25);tip.rotation.x=-Math.PI/2;controls.push(dial);}}
  markers.set(d.id,controls);
 }
 return {update(state){for(const d of devices){const controls=markers.get(d.id);state.progress[d.id].values.forEach((v,i)=>{if(d.kind==='switch'||d.kind==='pattern')controls[i].material=v?lit:unlit;else controls[i].rotation.y=(2-v)*Math.PI/2;});}}};
}
