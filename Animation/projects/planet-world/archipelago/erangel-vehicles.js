import * as T from '../assets/vendor/three.module.js';
import {heightAt,islandAt} from './world.js';
import {canWalk} from './terrain.js';
export const LAND_VEHICLES=Object.freeze([
 Object.freeze({id:'jeep',name:'Field jeep',x:-2990,z:-2880,yaw:0,color:'#697c55',speed:17}),
 Object.freeze({id:'buggy',name:'Coastal buggy',x:-3010,z:-2880,yaw:0,color:'#b47446',speed:20})
]);
export const EXTRA_BOAT=Object.freeze({x:-2110,z:-2280,yaw:0,name:'open water'});
// Four corners plus centre stay on dry, unobstructed Erangel ground.
export function canDrive(x,z,near){if(islandAt(x,z)?.id!=='erangel')return false;const h=heightAt(x,z);return [[0,0],[2,2],[-2,2],[2,-2],[-2,-2]].every(([dx,dz])=>canWalk(x+dx,z+dz,near(x+dx,z+dz))&&Math.abs(heightAt(x+dx,z+dz)-h)<4);}
export function createLandVehicles(scene){return LAND_VEHICLES.map(def=>{const root=new T.Group(),paint=new T.MeshStandardMaterial({color:def.color,roughness:.85}),dark=new T.MeshStandardMaterial({color:'#252e2a',roughness:.9}),glass=new T.MeshStandardMaterial({color:'#9fc3c3',roughness:.45}),lamp=new T.MeshStandardMaterial({color:'#ebdda3',emissive:'#8d783e',emissiveIntensity:.2}),box=new T.BoxGeometry(1,1,1),wheel=new T.CylinderGeometry(1,1,1,10),wheels=[];
 function part(geo,mat,x,y,z,sx,sy,sz){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);root.add(m);return m;}
 part(box,paint,0,1.15,0,3.1,1.05,5.2);part(box,paint,0,2,-.65,2.7,.8,2.8);part(box,glass,0,2.05,.78,2.4,.65,.08);part(box,glass,0,2.05,-2.08,2.4,.65,.08);for(const side of [-1,1]){part(box,glass,side*1.38,2.05,-.65,.08,.65,2.2);for(const z of [-1.7,1.7]){const m=part(wheel,dark,side*1.55,.7,z,.7,.5,.7);m.rotation.z=Math.PI/2;wheels.push(m);}part(box,lamp,side*.9,1.35,2.62,.5,.35,.1);}if(def.id==='buggy')part(box,dark,0,2.6,-.6,3,.18,3);scene.add(root);return {...def,root,wheels};});}
