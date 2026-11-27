import test from 'node:test';import assert from 'node:assert/strict';
import {LOCATIONS,locationsWithin,nearLocation,locationColliders,locationNotes} from '../connected/locations.js';
import {heightAt,canWalk,WORLD_LIMIT} from '../connected/terrain.js';
import {plannedTrees,chunkBounds} from '../connected/chunks.js';import {plannedDetails} from '../connected/detail.js';import {flightPath} from '../connected/flight.js';import {findWalkingRoute} from '../connected/navigation.js';
import {movementStickAxes,stickVector} from '../connected/analog.js';
test('1070 places have unique identities and usable connected destinations',()=>{assert.equal(LOCATIONS.length,1070);assert.equal(new Set(LOCATIONS.map(s=>s.id)).size,1070);assert.equal(new Set(LOCATIONS.map(s=>s.type)).size,30);const colliders=locationColliders();for(const s of LOCATIONS){assert.ok(Math.abs(s.x)<WORLD_LIMIT&&Math.abs(s.z)<WORLD_LIMIT);assert.equal(s.y,heightAt(s.x,s.z));assert.ok(canWalk(s.destination.x,s.destination.z,colliders));assert.ok(!canWalk(s.x,s.z,colliders));assert.ok(flightPath({x:-1000,z:-318},s.destination));assert.ok(locationNotes(s).includes(s.name));assert.ok(locationNotes(s).includes(s.description));if(Number(s.id.split(':')[1])%25===1)assert.ok(findWalkingRoute({x:s.x+75,z:s.z},s.destination,colliders),s.name);}});
test('new sites keep a clear vegetation-free approach without changing terrain',()=>{for(const s of LOCATIONS.filter((_,i)=>i<70||i%25===0)){assert.ok(nearLocation(s.destination.x,s.destination.z));const ix=Math.floor((s.x+500)/200),iz=Math.floor((s.z+580)/200);for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)for(const b of chunkBounds(ix+dx,iz+dz)){for(const t of plannedTrees(b))assert.ok(Math.hypot(s.x-t.x,s.z-t.z)>=80);for(const p of [...plannedDetails(b).plants,...plannedDetails(b).rocks])assert.ok(Math.hypot(s.x-p.x,s.z-p.z)>=80);}}});
test('stick forward and back are natural, while horizontal input remains unchanged',()=>{assert.equal(movementStickAxes({x:0,y:-1}).forward,1);assert.equal(movementStickAxes({x:0,y:1}).forward,-1);assert.equal(movementStickAxes({x:1,y:0}).right,-1);assert.equal(movementStickAxes({x:-1,y:0}).right,1);assert.ok(movementStickAxes(stickVector(0,-50,100)).forward>0);assert.ok(movementStickAxes(stickVector(-50,0,100)).right>0);});
test('watermill and bird hide are placed near genuine water',async()=>{const {waterNear}=await import('../connected/locations.js');for(const s of LOCATIONS.filter(s=>['mill','birdhide'].includes(s.type)))assert.ok(waterNear(s.x,s.z));});

test('fifty additions span five regions and ten design families',async()=>{const {districtDefinitions}=await import('../connected/districts.js');const rows=districtDefinitions();assert.equal(rows.length,50);assert.equal(new Set(rows.map(x=>x[0])).size,50);assert.equal(new Set(rows.map(x=>x[1])).size,10);assert.equal(new Set(rows.map(x=>x[5])).size,5);assert.deepEqual(LOCATIONS.slice(20,70).map(x=>x.name),rows.map(x=>x[0]));});

test('connected controls have no run button but keep keyboard Shift and directional inputs',async()=>{
 const {readFile}=await import('node:fs/promises');
 const html=await readFile(new URL('../coast.html',import.meta.url),'utf8');
 const js=await readFile(new URL('../coast/main.js',import.meta.url),'utf8');
 assert.doesNotMatch(html,/data-run|RUN ON|RUN OFF/);
 assert.doesNotMatch(js,/runMode|data-run/);
 assert.match(js,/held\.has\('shift'\)/);
 assert.match(html,/id="move-stick"/);
 assert.match(html,/id="directional-pad"/);
});

test('one thousand new sites span forty regions with stable identities and shared design families',async()=>{
 const {expansionDefinitions}=await import('../connected/expansion-sites.js');const rows=expansionDefinitions();
 assert.equal(rows.length,1000);assert.equal(new Set(rows.map(r=>r[0])).size,1000);assert.equal(new Set(rows.map(r=>r[6])).size,40);assert.equal(new Set(rows.map(r=>r[1])).size,25);
 assert.deepEqual(LOCATIONS.slice(70).map(s=>s.name),rows.map(r=>r[0]));
 for(const s of LOCATIONS){assert.equal(locationsWithin(s.x,s.z,0)[0],s);assert.ok(nearLocation(s.destination.x,s.destination.z));assert.equal(locationsWithin(s.x,s.z,400).filter(o=>Math.hypot(o.x-s.x,o.z-s.z)<400).length,1);}
 for(let i=0;i<300;i++){const x=(i*27049)%399000-199500,z=(i*87523)%399000-199500,r=(i%5)*350;assert.deepEqual(new Set(locationsWithin(x,z,r)),new Set(LOCATIONS.filter(s=>Math.abs(s.x-x)<=r&&Math.abs(s.z-z)<=r)));}
});
test('stick ground movement is faster without changing swimming or keyboard speed',async()=>{const {stickGroundSpeed,groundSpeed}=await import('../connected/speeds.js');assert.equal(stickGroundSpeed(false),11);assert.equal(stickGroundSpeed(true),3.5);assert.equal(groundSpeed(false,true),9);assert.equal(groundSpeed(false,false),4);});

test('the previous seventy location IDs, names and coordinates remain stable',async()=>{
 const {readFile}=await import('node:fs/promises');
 const expected=JSON.parse(await readFile(new URL('./previous-locations.json',import.meta.url),'utf8'));
 assert.deepEqual(LOCATIONS.slice(0,70).map(({id,name,x,z})=>({id,name,x,z})),expected);
});
