import test from 'node:test';
import assert from 'node:assert/strict';
import {BOUNDS} from '../battle/maps.js';
import {mapProjection,panMap,friendlyMapPlayers} from '../battle/tactical-map.js';

test('north-up map projection maps world bounds, centers and zoom consistently',()=>{
 const p=mapProjection(660);assert.equal(p.x(-BOUNDS),0);assert.equal(p.x(BOUNDS),660);assert.equal(p.z(-BOUNDS),0);assert.equal(p.z(BOUNDS),660);assert.equal(p.x(0),330);assert.equal(p.z(0),330);
 const z=mapProjection(660,2,25,-10);assert.equal(z.x(25),330);assert.equal(z.z(-10),330);assert.ok(z.x(26)>330);assert.ok(z.z(-11)<330);assert.equal(z.scale,p.scale*2);for(const point of [-115,-50,0,40,115]){assert.ok(Math.abs(z.worldX(z.x(point))-point)<1e-9);assert.ok(Math.abs(z.worldZ(z.z(point))-point)<1e-9);}
});

test('map pan clamps at map edges and resets to center at full view',()=>{
 assert.deepEqual(panMap({x:0,z:0},99,-99,1),{x:0,z:0});const mid=panMap({x:0,z:0},20,-20,2);assert.deepEqual(mid,{x:20,z:-20});const edge=panMap(mid,1000,-1000,2);assert.deepEqual(edge,{x:BOUNDS/2,z:-BOUNDS/2});assert.deepEqual(panMap(edge,0,0,1),{x:0,z:0});
});

test('map markers include only alive own and team positions, even for visible enemies and spectators',()=>{
 const data={players:[{id:'self',team:1,alive:true,x:0,z:0},{id:'ally',team:1,alive:true,x:20,z:30},{id:'enemy',team:2,alive:true,x:1,z:1},{id:'fallen',team:1,alive:false,x:4,z:4},{id:'hidden',team:1,alive:true},{id:'invalid',team:1,alive:true,x:NaN,z:2}]};assert.deepEqual(friendlyMapPlayers(data,'self').map(p=>p.id),['self','ally']);data.players[0].alive=false;assert.deepEqual(friendlyMapPlayers(data,'self').map(p=>p.id),['ally']);assert.deepEqual(friendlyMapPlayers(data,'missing'),[]);
});
