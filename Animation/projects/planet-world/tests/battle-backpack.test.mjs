import test from 'node:test';
import assert from 'node:assert/strict';
import {inventoryUsed,inventoryRoom} from '../battle/maps.js';
import {createBattleEngine} from '../server/battle-engine.mjs';

// Boundary fixtures position grounded players and inventory explicitly; all mutations
// under test still go through authenticated public update/leave requests.
function fixture(){let now=100000;const room='equipment',engine=createBattleEngine({clock:()=>now}),a=engine.join({room,name:'Alpha',map:'meadow',mode:'solo'}),b=engine.join({room,name:'Bravo',map:'meadow',mode:'solo'}),send=(c,action,extra={})=>{now+=100;return engine.update({room,id:c.id,token:c.token,action,...extra});};send(a,'ready');send(b,'ready');send(a,'start');now+=5000;engine.tick();const r=engine.rooms.get(room),p=r.players[0];Object.assign(p,{airState:'ground',altitude:0,x:80,z:60});Object.assign(r.players[1],{airState:'ground',altitude:0,x:-80,z:-60});const add=(type,extra={})=>{const item={id:r.nextLootId++,type,x:p.x,z:p.z,available:true,...extra};r.loot.push(item);return item;};return {engine,r,p,a,b,send,add,advance(ms){now+=ms;engine.tick();}};}

test('capacity handles partial stacks, upgrades, swaps and rejected overloaded drops without loss',()=>{
 const f=fixture(),{p,a,send,add,r}=f;Object.assign(p,{medkits:3,fuelCans:2,grenades:2});assert.equal(inventoryUsed(p),16);const ammo=add('rifle-ammo',{amount:72});send(a,'pickup',{lootId:ammo.id});assert.equal(p.reserve.rifle,48);assert.equal(ammo.amount,24);assert.equal(inventoryUsed(p),20);assert.throws(()=>send(a,'pickup',{lootId:ammo.id}),/No room/);assert.equal(ammo.amount,24);const kit=add('medkit',{amount:2});assert.throws(()=>send(a,'pickup',{lootId:kit.id}),/No room/);
 const bag2=add('backpack2');send(a,'pickup',{lootId:bag2.id});assert.equal(p.backpack,2);send(a,'pickup',{lootId:ammo.id});assert.equal(p.reserve.rifle,72);assert.ok(!r.loot.includes(ammo));assert.equal(inventoryUsed(p),22);assert.throws(()=>send(a,'drop-backpack'),/Reduce carried/);assert.equal(p.backpack,2);
 const bag3=add('backpack3');send(a,'pickup',{lootId:bag3.id});assert.equal(p.backpack,3);assert.equal(bag3.type,'backpack2');assert.equal(r.loot.filter(x=>x.id===bag3.id).length,1);send(a,'drop-rifle-ammo',{dropAmount:24});assert.equal(inventoryUsed(p),20);send(a,'drop-backpack');assert.equal(p.backpack,1);assert.ok(r.loot.some(x=>x.type==='backpack3'));assert.equal(inventoryUsed(p),20);const s=send(a);assert.equal(s.self.inventory.used,20);assert.equal(s.self.inventory.capacity,20);assert.equal(inventoryRoom(p,'rifle'),0);
});

test('rifle extended magazine reload, detachment and weapon/death transfer preserve loaded rounds',()=>{
 const f=fixture(),{p,a,b,send,add,r}=f;const rifle=add('rifle',{loaded:24});send(a,'pickup',{lootId:rifle.id});const mag=add('magazine');send(a,'pickup',{lootId:mag.id});assert.equal(p.rifleMagazine,true);p.reserve.rifle=30;send(a,'reload');f.advance(1900);assert.equal(p.ammo.rifle,36);assert.equal(p.reserve.rifle,18);assert.throws(()=>send(a,'drop-magazine'),/at most 24/);assert.equal(p.rifleMagazine,true);send(a,'drop-rifle');const dropped=r.loot.find(item=>item.type==='rifle'&&item.loaded===36);assert.equal(dropped.magazine,true);send(a,'pickup',{lootId:dropped.id});assert.equal(p.ammo.rifle,36);assert.equal(p.rifleMagazine,true);p.ammo.rifle=24;send(a,'drop-magazine');assert.equal(p.rifleMagazine,false);const groundMag=r.loot.find(x=>x.type==='magazine'&&x.x===p.x&&x.z===p.z);send(a,'pickup',{lootId:groundMag.id});const bag=add('backpack2');send(a,'pickup',{lootId:bag.id});f.engine.leave({room:'equipment',id:a.id,token:a.token});assert.ok(r.loot.some(x=>x.type==='backpack2'&&x.x===80&&x.z===60));assert.ok(r.loot.some(x=>x.type==='rifle'&&x.magazine&&x.loaded===24));assert.equal(send(b).phase,'finished');
});

test('capacity math accounts for partially filled ammo units and current stacks',()=>{
 const p={backpack:1,reserve:{pistol:47,rifle:144},medkits:2,fuelCans:0,grenades:0};assert.equal(inventoryUsed(p),20);assert.equal(inventoryRoom(p,'pistol'),1);assert.equal(inventoryRoom(p,'rifle'),0);assert.equal(inventoryRoom(p,'medkit'),0);
});

test('competing and repeated pickup requests cannot duplicate a backpack or magazine',()=>{
 const f=fixture(),{a,b,p,r,send,add}=f,q=r.players[1];Object.assign(q,{x:p.x,z:p.z});const bag=add('backpack3'),mag=add('magazine');p.owned.rifle=true;q.owned.rifle=true;send(a,'pickup',{lootId:bag.id});assert.throws(()=>send(b,'pickup',{lootId:bag.id}),/no longer nearby/);assert.throws(()=>send(a,'pickup',{lootId:bag.id}),/no longer nearby/);assert.equal(p.backpack,3);assert.equal(q.backpack,1);send(b,'pickup',{lootId:mag.id});assert.throws(()=>send(a,'pickup',{lootId:mag.id}),/no longer nearby/);assert.equal(q.rifleMagazine,true);assert.equal(p.rifleMagazine,false);
});

test('ground elimination preserves upgraded backpack and loaded attached rifle when ordinary ground pool is saturated',()=>{
 const f=fixture(),{p,a,b,r,send,add}=f,gun=add('rifle',{loaded:24}),mag=add('magazine'),bag=add('backpack3');send(a,'pickup',{lootId:gun.id});send(a,'pickup',{lootId:mag.id});send(a,'pickup',{lootId:bag.id});p.ammo.rifle=36;while(r.loot.length<256)r.loot.push({id:r.nextLootId++,type:'medkit',amount:1,x:-80,z:80,available:true});const before=r.loot.length;f.engine.leave({room:'equipment',id:a.id,token:a.token});assert.ok(r.loot.length>before);assert.ok(r.loot.some(item=>item.type==='backpack3'&&item.x===80&&item.z===60));assert.ok(r.loot.some(item=>item.type==='rifle'&&item.magazine===true&&item.loaded===36&&item.x===80&&item.z===60));assert.equal(send(b).phase,'finished');
});
