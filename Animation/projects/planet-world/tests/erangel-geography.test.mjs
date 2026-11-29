import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../assets/vendor/three.module.js';
import {ISLANDS,START,heightAt,islandAt,isWater} from '../archipelago/world.js';
import {ERANGEL_GEOGRAPHY,ERANGEL_POND,ERANGEL_RIDGE} from '../archipelago/erangel-geography.js';
import {createErangelLandscape} from '../archipelago/erangel-landscape.js';
import {createIslandFeatures} from '../archipelago/features.js';
import {canWalk} from '../archipelago/terrain.js';
import {walkingRoute,colliderIndex,segmentClear} from '../archipelago/navigation.js';

test('expanded coast has a ridge, enclosed pond and three reachable natural landmarks',()=>{
 assert.equal(new Set(ERANGEL_GEOGRAPHY.map(p=>p.id)).size,3);
 assert.equal(islandAt(ERANGEL_POND.x,ERANGEL_POND.z)?.id,'erangel');assert.ok(isWater(ERANGEL_POND.x,ERANGEL_POND.z));
 for(const [dx,dz] of [[120,0],[-120,0],[0,120],[0,-120]])assert.ok(!isWater(ERANGEL_POND.x+dx,ERANGEL_POND.z+dz));
 assert.ok(heightAt(ERANGEL_RIDGE.x,ERANGEL_RIDGE.z)>55);
 const features=createIslandFeatures(new T.Scene()),landscape=createErangelLandscape(features.groups[0]);features.colliders.push(...landscape.colliders);
 assert.ok(landscape.group.children.length>50);assert.ok(landscape.colliders.length>30);
 const near=colliderIndex(features.colliders);
 for(const place of ERANGEL_GEOGRAPHY){assert.equal(islandAt(place.x,place.z)?.id,'erangel');assert.ok(canWalk(place.x,place.z,near(place.x,place.z)),place.name);const route=walkingRoute(START,place,features.colliders);assert.ok(route,place.name);let from=START;for(const to of route){assert.ok(segmentClear(from,to,(x,z)=>canWalk(x,z,near(x,z)),2),place.name);from=to;}}
 assert.deepEqual(ISLANDS.map(i=>i.id),['erangel','miramar','sanhok','vikendi','taego']);
});
