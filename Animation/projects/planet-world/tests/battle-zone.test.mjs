import test from 'node:test';
import assert from 'node:assert/strict';
import {BOUNDS} from '../battle/maps.js';
import {createZonePlan,sampleZone,INITIAL_CIRCLE,ZONE_PHASES,FINAL_DAMAGE} from '../server/battle-zone.mjs';

function seeded(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function close(a,b){assert.ok(Math.abs(a-b)<1e-6,`${a} ≠ ${b}`);}

test('zone plans are deterministic with an injected source and every target is contained and inside the arena',()=>{
 const first=createZonePlan(seeded(123));assert.deepEqual(first,createZonePlan(seeded(123)));assert.notDeepEqual(first,createZonePlan(seeded(124)));
 for(let seed=0;seed<500;seed++){const plan=createZonePlan(seeded(seed));let previous=INITIAL_CIRCLE;for(const phase of plan){assert.ok(Math.hypot(phase.target.x-previous.x,phase.target.z-previous.z)+phase.target.radius<=previous.radius+1e-6);assert.ok(Math.abs(phase.target.x)+phase.target.radius<=BOUNDS+1e-6);assert.ok(Math.abs(phase.target.z)+phase.target.radius<=BOUNDS+1e-6);previous=phase.target;}}
 assert.throws(()=>createZonePlan(()=>1),/random/);assert.throws(()=>createZonePlan(()=>NaN),/random/);
});

test('zone hold and closing stages are continuous, timed, and finish at the final circle',()=>{
 const plan=createZonePlan(seeded(42)),started=123000;
 assert.equal(plan.length,ZONE_PHASES.length);assert.deepEqual(sampleZone(plan,0,started),{phase:1,stage:'waiting',...INITIAL_CIRCLE,target:{...plan[0].target},endsAt:started+plan[0].shrinkStart,damagePerSecond:2});
 for(const phase of plan){const wait=sampleZone(plan,phase.shrinkStart-1,started),closing=sampleZone(plan,phase.shrinkStart,started),mid=sampleZone(plan,(phase.shrinkStart+phase.end)/2,started),end=sampleZone(plan,phase.end,started);assert.equal(wait.stage,'waiting');assert.equal(closing.stage,'shrinking');assert.equal(closing.endsAt,started+phase.end);close(closing.radius,wait.radius);close(mid.radius,(phase.from.radius+phase.target.radius)/2);close(mid.x,(phase.from.x+phase.target.x)/2);close(mid.z,(phase.from.z+phase.target.z)/2);close(end.radius,phase.target.radius);close(end.x,phase.target.x);close(end.z,phase.target.z);}
 const end=sampleZone(plan,plan.at(-1).end,started);assert.equal(end.stage,'final');assert.equal(end.target,null);assert.equal(end.endsAt,null);assert.equal(end.damagePerSecond,FINAL_DAMAGE);assert.deepEqual(end,sampleZone(plan,9999999,started));
});
