import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../assets/vendor/three.module.js';
import {ISLANDS,START,heightAt,islandAt,isWater} from '../archipelago/world.js';
import {ERANGEL_GEOGRAPHY,ERANGEL_POND,ERANGEL_RIDGE} from '../archipelago/erangel-geography.js';
import {createErangelLandscape} from '../archipelago/erangel-landscape.js';
import {createIslandFeatures} from '../archipelago/features.js';
import {canWalk} from '../archipelago/terrain.js';
import {walkingRoute,colliderIndex,segmentClear} from '../archipelago/navigation.js';

test('expanded coast has a ridge, enclosed pond and seven reachable natural landmarks',()=>{
 assert.equal(new Set(ERANGEL_GEOGRAPHY.map(p=>p.id)).size,7);
 assert.equal(islandAt(ERANGEL_POND.x,ERANGEL_POND.z)?.id,'erangel');assert.ok(isWater(ERANGEL_POND.x,ERANGEL_POND.z));
 for(const [dx,dz] of [[120,0],[-120,0],[0,120],[0,-120]])assert.ok(!isWater(ERANGEL_POND.x+dx,ERANGEL_POND.z+dz));
 assert.ok(heightAt(ERANGEL_RIDGE.x,ERANGEL_RIDGE.z)>55);
 const features=createIslandFeatures(new T.Scene()),landscape=createErangelLandscape(features.groups[0]);features.colliders.push(...landscape.colliders);
 assert.ok(landscape.group.children.length>50);assert.ok(landscape.colliders.length>30);
 for(const place of ERANGEL_GEOGRAPHY)assert.ok(landscape.group.children.some(child=>child.userData.landmark===place.id),`${place.name} scenery`);
 const flowerMeshes=landscape.group.children.filter(c=>c.userData.landmark==='nature:erangel:flower-meadow');assert.equal(flowerMeshes.length,2);assert.ok(flowerMeshes.every(c=>c.isInstancedMesh&&c.count===100));
 const arch=ERANGEL_GEOGRAPHY.find(p=>p.id==='nature:erangel:stone-arch');assert.ok(landscape.colliders.some(c=>Math.hypot(c.x-arch.x,c.z-arch.z)<40));
 assert.deepEqual(ERANGEL_GEOGRAPHY.slice(0,3).map(p=>[p.id,p.x,p.z]),[['nature:erangel:ridge',-3470,-3990],['nature:erangel:pond',-3890,-3450],['nature:erangel:headland',-4200,-3200]]);
 const near=colliderIndex(features.colliders);
 for(const place of ERANGEL_GEOGRAPHY){assert.equal(islandAt(place.x,place.z)?.id,'erangel');assert.ok(canWalk(place.x,place.z,near(place.x,place.z)),place.name);const route=walkingRoute(START,place,features.colliders);assert.ok(route,place.name);let from=START;for(const to of route){assert.ok(segmentClear(from,to,(x,z)=>canWalk(x,z,near(x,z)),2),place.name);from=to;}}
 assert.deepEqual(ISLANDS.map(i=>i.id),['erangel','miramar','sanhok','vikendi','taego']);
});
