import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceGrenade,explosionDamage,GRENADE} from '../server/battle-grenade.mjs';
import {blocked} from '../battle/maps.js';

test('grenades arc, land and slow while remaining outside solid obstacles',()=>{
 const g={x:80,z:0,y:1.5,vx:0,vy:GRENADE.upSpeed,vz:GRENADE.throwSpeed};let highest=g.y;
 for(let n=0;n<60;n++){advanceGrenade(g,'meadow',.05);highest=Math.max(highest,g.y);assert.equal(blocked('meadow',g.x,g.z,GRENADE.bodyRadius),false);assert.ok(g.y>=GRENADE.bodyRadius);}
 assert.ok(highest>2);assert.equal(g.y,GRENADE.bodyRadius);assert.ok(g.z>10&&g.z<30);assert.ok(Math.abs(g.vz)<1);
});
test('grenades bounce off cover instead of crossing it',()=>{
 const g={x:-50,z:9,y:1.5,vx:0,vy:0,vz:16};for(let n=0;n<10;n++)advanceGrenade(g,'meadow',.05);assert.ok(g.z<11);assert.ok(g.vz<0);assert.equal(blocked('meadow',g.x,g.z,GRENADE.bodyRadius),false);
});
test('explosion damage falls linearly to zero at the blast radius',()=>{assert.equal(explosionDamage(0),120);assert.equal(explosionDamage(4),60);assert.equal(explosionDamage(8),0);assert.equal(explosionDamage(100),0);});
