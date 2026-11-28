import test from 'node:test';
import assert from 'node:assert/strict';
import {recoilShot} from '../server/battle-combat.mjs';

test('recoil builds, alternates, recovers over time, and aiming reduces deflection',()=>{
 const first=recoilShot(0,1000,1000,0,false);assert.deepEqual(first,{angle:0,recoil:1,at:1000});
 const hip=recoilShot(first.recoil,first.at,1180,1,false),aim=recoilShot(first.recoil,first.at,1180,1,true);assert.ok(hip.angle<0);assert.ok(Math.abs(aim.angle)<Math.abs(hip.angle));assert.equal(hip.recoil,aim.recoil);assert.ok(recoilShot(8,1000,1000,2,false).angle>0);assert.equal(recoilShot(8,1000,10000,4,false).angle,0);assert.equal(recoilShot(8,1000,1000,8,false).recoil,8);
});
