import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../assets/vendor/three.module.js';
import {ISLANDS,heightAt} from '../archipelago/world.js';
import {canWalk} from '../archipelago/terrain.js';
import {colliderIndex,segmentClear,walkingRoute} from '../archipelago/navigation.js';
import {createIslandFeatures} from '../archipelago/features.js';
import {createErangelLandscape} from '../archipelago/erangel-landscape.js';
import {roadDistance} from '../archipelago/erangel-roads.js';

test('each island has a factory and two distinct businesses with grounded, enterable, reachable interiors',()=>{
 const scene=new T.Scene(),f=createIslandFeatures(scene);f.colliders.push(...createErangelLandscape(f.groups[0]).colliders);
 assert.equal(f.businesses.length,15);assert.equal(new Set(f.businesses.map(b=>b.id)).size,15);
 const near=colliderIndex(f.colliders),clear=(x,z)=>canWalk(x,z,near(x,z));
 for(const island of ISLANDS){const list=f.businesses.filter(b=>b.island.id===island.id);assert.equal(list.length,3);assert.equal(list.filter(b=>b.style==='factory').length,1);assert.ok(list.some(b=>b.style==='shop'));
  for(const p of list){const b=f.buildings.find(b=>b.island===island.id&&b.label===p.sign);assert.ok(b,p.name);assert.ok(p.description&&p.name&&p.kind==='business');assert.ok(clear(p.x,p.z),`${p.name} destination`);assert.ok(walkingRoute({x:island.x,z:island.z+105},p,f.colliders),`${p.name} route`);
   assert.ok(segmentClear(p,{x:b.x,z:b.z},clear,.15),`${p.name} doorway and central aisle`);
   for(const dx of [-b.w/2,b.w/2])for(const dz of [-b.d/2,b.d/2])assert.ok(Math.abs(heightAt(b.x+dx,b.z+dz)-heightAt(b.x,b.z))<.25,`${p.name} foundation`);
   if(island.id==='erangel')for(const dx of [-b.w/2,0,b.w/2])for(const dz of [-b.d/2,0,b.d/2])assert.ok(roadDistance(b.x+dx,b.z+dz)>5,`${p.name} blocks road`);
   const root=f.groups[ISLANDS.indexOf(island)].children.find(o=>o.userData.building?.label===p.sign);assert.ok(root&&root.children.length,`${p.name} geometry`);
  }
 }
});
