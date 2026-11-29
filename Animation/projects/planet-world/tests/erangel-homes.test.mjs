import test from 'node:test';import assert from 'node:assert/strict';import * as T from '../assets/vendor/three.module.js';
import {ISLANDS,START,heightAt} from '../archipelago/world.js';import {DOCKS,canWalk} from '../archipelago/terrain.js';import {createIslandFeatures} from '../archipelago/features.js';import {createErangelLandscape} from '../archipelago/erangel-landscape.js';import {ERANGEL_HOME_DESIGNS} from '../archipelago/erangel-homes.js';import {colliderIndex,walkingRoute,segmentClear} from '../archipelago/navigation.js';

test('ten named Erangel homes have distinct designs, accessible interiors and safe routes',()=>{
 const features=createIslandFeatures(new T.Scene());features.colliders.push(...createErangelLandscape(features.groups[0]).colliders);
 assert.equal(features.homes.length,10);assert.equal(new Set(features.homes.map(p=>p.id)).size,10);assert.equal(new Set(features.homes.map(p=>p.style)).size,10);assert.equal(new Set(ERANGEL_HOME_DESIGNS.map(d=>d.detail)).size,10);assert.equal(new Set(ERANGEL_HOME_DESIGNS.map(d=>d.roofShape)).size,3);
 const near=colliderIndex(features.colliders),clear=(x,z)=>canWalk(x,z,near(x,z));
 for(const p of features.homes){const house=features.buildings.find(b=>b.style===p.style);assert.ok(house,p.name);assert.ok(clear(p.x,p.z),p.name);assert.ok(walkingRoute(START,p,features.colliders),p.name);assert.ok(segmentClear(p,{x:house.x,z:house.z+house.d/2-2},clear,.15),`${p.name} doorway`);for(const dx of [-house.w/2,house.w/2])for(const dz of [-house.d/2,house.d/2])assert.ok(Math.abs(heightAt(house.x+dx,house.z+dz)-heightAt(house.x,house.z))<.3,`${p.name} foundation`);}
 assert.ok(features.homes.some(p=>p.centerX< -3400));assert.ok(features.homes.some(p=>p.centerX> -2600));
});

test('pier paths are single continuous terrain-aligned surfaces through to every dock',()=>{
 const f=createIslandFeatures(new T.Scene()),ray=new T.Raycaster(),up=new T.Vector3(0,-1,0);
 // Reproduce the 5 m detailed terrain triangulation and compare the rendered
 // path surface throughout each cell, not just the centre of old 10 m blocks.
 const terrainMeshHeight=(x,z)=>{const a=Math.floor(x/5)*5,b=Math.floor(z/5)*5,u=(x-a)/5,v=(z-b)/5,A=heightAt(a,b),B=heightAt(a,b+5),C=heightAt(a+5,b),D=heightAt(a+5,b+5);return u+v<=1?A*(1-u-v)+B*v+C*u:B*(1-u)+C*(1-v)+D*(u+v-1);};
 for(const [index,island] of ISLANDS.entries()){const paths=f.groups[index].children.filter(o=>o.userData.pierPath);assert.equal(paths.length,1,island.name);const mesh=paths[0],{start,end,rows}=mesh.userData.pierPath;assert.equal(end,DOCKS[island.id].landZ);assert.equal(mesh.geometry.attributes.position.count,rows*3);mesh.updateMatrixWorld();
  for(let z=start+.5;z<end;z+=7.3)for(const dx of [-4.2,-1.2,1.3,4.1]){const x=island.x+dx;ray.set(new T.Vector3(x,1000,z),up);const hits=ray.intersectObject(mesh);assert.ok(hits.length,`${island.name} path gap at ${z}`);const clearance=hits[0].point.y-terrainMeshHeight(x,z);assert.ok(clearance>.02&&clearance<.23,`${island.name} path clearance ${clearance}`);}
 }
});
