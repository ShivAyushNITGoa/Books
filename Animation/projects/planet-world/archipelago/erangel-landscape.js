import * as T from '../assets/vendor/three.module.js';
import {heightAt} from './world.js';
import {ERANGEL_RIDGE,ERANGEL_POND,ERANGEL_GEOGRAPHY} from './erangel-geography.js';

// Authored natural scenery. Each solid trunk or rock has a matching collider;
// reeds are deliberately decorative. All coordinates share the terrain height function.
export function createErangelLandscape(parent){
 const group=new T.Group(),colliders=[];parent.add(group);
 const mats={stone:new T.MeshStandardMaterial({color:'#7c8580',roughness:1,flatShading:true}),bark:new T.MeshStandardMaterial({color:'#695746',roughness:1}),birch:new T.MeshStandardMaterial({color:'#dfdfcb',roughness:1}),pine:new T.MeshStandardMaterial({color:'#335d4b',roughness:1,flatShading:true}),leaf:new T.MeshStandardMaterial({color:'#80a565',roughness:1,flatShading:true}),reed:new T.MeshStandardMaterial({color:'#a09d5d',roughness:1})};
 const rockGeo=new T.DodecahedronGeometry(1,0),trunkGeo=new T.CylinderGeometry(.6,.8,1,6),pineGeo=new T.ConeGeometry(1,1,7),leafGeo=new T.IcosahedronGeometry(1,0),reedGeo=new T.CylinderGeometry(.08,.12,1,4);
 function mesh(geo,mat,x,z,y,sx,sy,sz,rotation=0){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.y=rotation;group.add(m);}
 function rock(x,z,s){const y=heightAt(x,z);if(y<2)return;mesh(rockGeo,mats.stone,x,z,y+s*.45,s*1.4,s,s, x*.02);colliders.push({x,z,radius:s*.9});}
 function tree(x,z,birch=false,h=16){const y=heightAt(x,z);if(y<2)return;mesh(trunkGeo,birch?mats.birch:mats.bark,x,z,y+h*.29,1,h*.58,1);mesh(birch?leafGeo:pineGeo,birch?mats.leaf:mats.pine,x,z,y+h*.72,h*.25,h*(birch?.20:.64),h*.25);colliders.push({x,z,radius:.8});}
 // A broken arc of tall conifers and exposed stone frames a clear ridge viewpoint.
 for(let i=0;i<16;i++){const a=i*Math.PI*2/16,r=45+(i%3)*17;tree(ERANGEL_RIDGE.x+Math.cos(a)*r,ERANGEL_RIDGE.z+Math.sin(a)*r,false,16+(i%4)*3);}
 for(const [dx,dz,s] of [[-24,-15,5],[-30,-10,3],[27,-30,4],[40,18,3],[-42,27,4]])rock(ERANGEL_RIDGE.x+dx,ERANGEL_RIDGE.z+dz,s);
 // Pale birches and fine reeds ring the shore, leaving the eastern viewing bank clear.
 for(let i=0;i<20;i++){const a=i*Math.PI*2/20,r=95+(i%3)*7;if(Math.cos(a)>.82)continue;tree(ERANGEL_POND.x+Math.cos(a)*r,ERANGEL_POND.z+Math.sin(a)*r,true,12+(i%4)*2);}
 for(let i=0;i<48;i++){const a=i*Math.PI*2/48,r=62+(i%4)*4,x=ERANGEL_POND.x+Math.cos(a)*r,z=ERANGEL_POND.z+Math.sin(a)*r,y=heightAt(x,z);if(y>1)mesh(reedGeo,mats.reed,x,z,y+1.4,.6,2.8,.6);}
 // Sea-facing stone outcrops make the exposed western headland recognizable.
 const head=ERANGEL_GEOGRAPHY[2];for(const [dx,dz,s] of [[-36,-14,8],[-45,5,6],[-30,23,5],[-12,-34,4],[20,-39,5],[30,25,4],[-5,40,3]])rock(head.x+dx,head.z+dz,s);
 return {group,colliders};
}
