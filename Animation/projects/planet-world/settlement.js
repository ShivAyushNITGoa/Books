import * as T from '../../engine/vendor/three.module.js';
import {BUILDINGS,BRIDGE_START,BRIDGE_END,BRIDGE_HALF_WIDTH,bridgeHeight,heightAt} from './terrain.js';
const wood=new T.MeshStandardMaterial({color:'#765339',roughness:1}),lightWood=new T.MeshStandardMaterial({color:'#ac8660',roughness:1}),roofMat=new T.MeshStandardMaterial({color:'#62533d',roughness:1});
function box(parent,w,h,d,x,y,z,mat){const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);parent.add(m);return m;}
function pillar(parent,x,z,y,h){box(parent,.36,h,.36,x,y+h/2,z,wood);}
export function makeBridge(scene){
 const group=new T.Group(),points=[],idx=[],n=68;
 for(let i=0;i<=n;i++){const z=BRIDGE_START+(BRIDGE_END-BRIDGE_START)*i/n,y=bridgeHeight(z);points.push(-BRIDGE_HALF_WIDTH,y,z,BRIDGE_HALF_WIDTH,y,z);if(i<n){let a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3);}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(idx);g.computeVertexNormals();group.add(new T.Mesh(g,new T.MeshStandardMaterial({color:'#ad8a61',roughness:1,side:T.DoubleSide})));
 for(let z=BRIDGE_START;z<=BRIDGE_END;z+=2){const y=bridgeHeight(z);box(group,5.9,.045,.07,0,y+.012,z,wood);}
 for(let z=BRIDGE_START;z<=BRIDGE_END;z+=4){const y=bridgeHeight(z);for(const x of [-2.85,2.85]){box(group,.15,1.05,.15,x,y+.53,z,wood);if(z>=-22&&z<=24){const bottom=-1.8;box(group,.24,y-bottom,.24,x,(y+bottom)/2,z,wood);}}}
 // Each rail follows the grade of the deck.
 for(const side of [-1,1])for(let z=BRIDGE_START;z<BRIDGE_END;z+=2){const z2=Math.min(z+2,BRIDGE_END),a=new T.Vector3(side*2.85,bridgeHeight(z)+.95,z),b=new T.Vector3(side*2.85,bridgeHeight(z2)+.95,z2),dir=b.clone().sub(a);const rail=new T.Mesh(new T.CylinderGeometry(.08,.08,dir.length(),6),wood);rail.position.copy(a).add(b).multiplyScalar(.5);rail.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());group.add(rail);}
 scene.add(group);return group;
}
export function makeVillage(scene){
 const root=new T.Group();
 for(let k=0;k<BUILDINGS.length;k++){const b=BUILDINGS[k],base=heightAt(b.x,b.z);const h=new T.Group();h.position.set(b.x,base,b.z);root.add(h);
  box(h,b.w,3.8,b.d,0,1.9,0,lightWood);
  // Wood framing, windows and doorway are surface details; interiors are not implemented.
  for(const x of [-b.w/2+.2,b.w/2-.2])for(const z of [-b.d/2+.2,b.d/2-.2])box(h,.32,4,.32,x,2,z,wood);
  box(h,2,2.7,.12,0,1.35,-b.d/2-.08,wood);box(h,1.5,1.3,.12,-3.4,2.2,-b.d/2-.08,new T.MeshStandardMaterial({color:'#587570',roughness:.45}));box(h,1.5,1.3,.12,3.4,2.2,-b.d/2-.08,new T.MeshStandardMaterial({color:'#587570',roughness:.45}));
  const slope=Math.atan2(2.4,b.d/2+.7),len=Math.hypot(b.d/2+.7,2.4);for(const sign of [-1,1]){const roof=box(h,b.w+1,.25,len,0,4.95,sign*(b.d/4+.3),roofMat);roof.rotation.x=sign*slope;}
  // Close the triangular gables beneath the roof; the doors remain decorative.
  for(const x of [-b.w/2,b.w/2]){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([x,3.8,-b.d/2,x,3.8,b.d/2,x,6.0,0],3));geo.computeVertexNormals();h.add(new T.Mesh(geo,new T.MeshStandardMaterial({color:'#977650',side:T.DoubleSide})));}
  for(let z=-b.d/2-.9;z<b.d/2+1;z+=1.3)box(h,b.w+1,.12,.08,0,3.95,z,wood);
  box(h,3,.18,1.2,0,.09,-b.d/2-.65,wood);
  // Window frames, planters and porch details remain decorative, keeping the
  // existing village collision and continuous walking path unchanged.
  for(const x of [-3.4,3.4]){box(h,1.75,.12,.25,x,1.45,-b.d/2-.18,wood);box(h,.1,1.4,.18,x,2.2,-b.d/2-.19,wood);box(h,1.6,.1,.18,x,2.2,-b.d/2-.19,wood);box(h,1.8,.5,.5,x,.55,-b.d/2-.45,wood);for(const dx of [-.5,0,.5]){const plant=new T.Mesh(new T.IcosahedronGeometry(.3,0),new T.MeshStandardMaterial({color:k%2?'#a9b670':'#7d9d62'}));plant.position.set(x+dx,.96,-b.d/2-.45);h.add(plant);}}
  for(const x of [-5,5])box(h,.2,2.5,.2,x,1.25,-b.d/2-.75,wood);box(h,b.w,.18,.3,0,2.55,-b.d/2-.75,lightWood);box(h,3,.2,.9,4.1,.8,b.d/2+.7,lightWood);for(const x of [3,5.2])box(h,.16,.8,.7,x,.4,b.d/2+.7,wood);
 }
 // Sandy courtyard and river-to-village path follow the graded ground.
 const vertices=[],indices=[];for(let i=0;i<=72;i++){const z=36+i;for(const x of [-2.5,2.5])vertices.push(x,heightAt(x,z)+.035,z);if(i<72){const a=i*2;indices.push(a,a+2,a+1,a+1,a+2,a+3);}}const pathGeo=new T.BufferGeometry();pathGeo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));pathGeo.setIndex(indices);pathGeo.computeVertexNormals();root.add(new T.Mesh(pathGeo,new T.MeshStandardMaterial({color:'#a28a60',roughness:1,side:T.DoubleSide})));
 scene.add(root);return root;
}
function cylinder(parent,r1,r2,h,x,y,z,mat){const m=new T.Mesh(new T.CylinderGeometry(r1,r2,h,8),mat);m.position.set(x,y,z);parent.add(m);return m;}
function person(shirtColor){const root=new T.Group(),skin=new T.MeshStandardMaterial({color:'#936c4e'}),shirt=new T.MeshStandardMaterial({color:shirtColor}),pants=new T.MeshStandardMaterial({color:'#42453b'});box(root,.56,.72,.32,0,1.18,0,shirt);const head=new T.Mesh(new T.SphereGeometry(.22,12,8),skin);head.position.y=1.8;root.add(head);const legs=[];for(const side of [-1,1]){const pivot=new T.Group();pivot.position.set(side*.15,.84,0);root.add(pivot);cylinder(pivot,.09,.1,.68,0,-.34,0,pants);legs.push(pivot);const arm=new T.Group();arm.position.set(side*.35,1.45,0);root.add(arm);cylinder(arm,.07,.07,.55,0,-.27,0,skin);}return {root,legs};}
function capybara(){const root=new T.Group(),brown=new T.MeshStandardMaterial({color:'#7e674a',roughness:1});const body=new T.Mesh(new T.SphereGeometry(1,12,8),brown);body.scale.set(.48,.48,.82);body.position.y=.72;root.add(body);const head=new T.Mesh(new T.SphereGeometry(.35,12,8),brown);head.scale.set(1,.8,1.15);head.position.set(0,1,.83);root.add(head);const legs=[];for(const side of [-1,1])for(const f of [-1,1]){const pivot=new T.Group();pivot.position.set(side*.3,.55,f*.5);root.add(pivot);cylinder(pivot,.08,.08,.48,0,-.24,0,brown);legs.push(pivot);}return {root,legs};}
export function makeLife(scene){
 const actors=[{...person('#ba835c'),cx:0,cz:69,r:5,speed:.12,offset:0},{...person('#658a82'),cx:0,cz:99,r:5,speed:.1,offset:2},{...capybara(),cx:42,cz:56,r:6,speed:.09,offset:1},{...capybara(),cx:-42,cz:58,r:5,speed:.08,offset:3}];for(const a of actors)scene.add(a.root);
 return {update(time){for(const a of actors){const angle=time*a.speed+a.offset,x=a.cx+Math.cos(angle)*a.r,z=a.cz+Math.sin(angle)*a.r;a.root.position.set(x,heightAt(x,z),z);a.root.rotation.y=-angle;for(let i=0;i<a.legs.length;i++)a.legs[i].rotation.x=Math.sin(time*3+i*Math.PI)*.38;}}};
}
