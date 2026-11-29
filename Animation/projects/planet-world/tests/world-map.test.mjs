import test from 'node:test';
import assert from 'node:assert/strict';
import {mapFrame,projectPoint,unprojectPoint,nearestDestination} from '../connected/world-map.js';
import {WORLD_LIMIT} from '../connected/terrain.js';

test('expanded map spans the entire connected world with reversible square coordinates',()=>{
 const f=mapFrame(WORLD_LIMIT);assert.deepEqual(f,{left:-200000,top:-200000,span:400000});
 for(const [x,z] of [[-200000,-200000],[200000,200000],[0,0],[123456,-99999]]){
  const p=projectPoint(f,x,z,800),q=unprojectPoint(f,p.x,p.y,800);assert.ok(Math.abs(q.x-x)<1e-8);assert.ok(Math.abs(q.z-z)<1e-8);
 }
});
test('zoom remains bounded and picks nearest visible destination',()=>{
 const f=mapFrame(WORLD_LIMIT,200000,-200000,16);assert.equal(f.left+f.span,200000);assert.equal(f.top,-200000);
 const points={one:[190000,-190000],two:[195000,-190000]},p=projectPoint(f,190000,-190000,800);
 assert.equal(nearestDestination(f,points,p.x,p.y,800,10),'one');assert.equal(nearestDestination(f,points,0,0,800,1),null);
});
