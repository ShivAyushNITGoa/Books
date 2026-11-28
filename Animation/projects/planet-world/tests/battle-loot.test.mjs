import test from 'node:test';
import assert from 'node:assert/strict';
import {ARENAS,BOUNDS,LOOT,WEAPONS,blocked} from '../battle/maps.js';
import {initialLoot} from '../server/battle-loot.mjs';
import {createBattleEngine} from '../server/battle-engine.mjs';

function randomFor(seed){let value=seed>>>0;return n=>{value=(Math.imul(value,1664525)+1013904223)>>>0;return Math.floor(value/2**32*n);};}
const totals=items=>Object.fromEntries([...new Set(items.map(x=>x.type))].sort().map(type=>[type,items.filter(x=>x.type===type).length]));
test('seeded supply shuffles preserve authored positions, counts, rifles and preset quantities on both maps',()=>{
 const seen=new Set();for(const preset of ['standard','scarce','abundant'])for(let seed=1;seed<=40;seed++){
  const loot=initialLoot(preset,randomFor(seed)),again=initialLoot(preset,randomFor(seed));assert.deepEqual(loot,again);
  assert.deepEqual(totals(loot),{ammo:2,armor:2,backpack2:2,backpack3:2,fuel:2,grenade:4,grip:2,magazine:2,medkit:preset==='abundant'?4:2,plate:2,rifle:8,'rifle-ammo':8});
  assert.equal(new Set(loot.map(x=>x.id)).size,loot.length);assert.ok(loot.every((x,i)=>x.id===i&&x.available&&Number.isFinite(x.x)&&Number.isFinite(x.z)));
  for(const map of Object.keys(ARENAS))for(const item of loot){assert.ok(Math.abs(item.x)<BOUNDS&&Math.abs(item.z)<BOUNDS);assert.equal(blocked(map,item.x,item.z),false,`${map} ${item.type}`);}
  for(const anchor of LOOT.filter(x=>x.type==='rifle')){const at=loot.filter(x=>x.x===anchor.x&&x.z===anchor.z);assert.deepEqual(at.map(x=>x.type),['rifle','rifle-ammo']);assert.equal(at[0].loaded,WEAPONS.rifle.clip);assert.equal(at[1].amount,preset==='scarce'?36:preset==='abundant'?144:72);}
  for(const anchor of LOOT.filter(x=>x.type!=='rifle')){const at=loot.filter(x=>x.x===anchor.x&&x.z===anchor.z);assert.ok(at.length===1||preset==='abundant'&&at.length===2&&at.every(x=>x.type==='medkit'));}
  for(const item of loot.filter(x=>x.type==='ammo'))assert.equal(item.amount,preset==='scarce'?12:preset==='abundant'?48:24);
  if(preset==='standard')seen.add(JSON.stringify(loot.map(x=>x.type)));
 }assert.ok(seen.size>30,'different seeds produce varied layouts');
 assert.throws(()=>initialLoot('standard',()=>-1),/Invalid loot/);assert.throws(()=>initialLoot('standard',n=>n),/Invalid loot/);assert.throws(()=>initialLoot('standard',()=>.5),/Invalid loot/);
});

test('layout stays shared through countdown cancellation, hides distant loot and rerolls on rematch',()=>{
 let now=100000,generation=0,calls=0;const engine=createBattleEngine({clock:()=>now,lootRandom:n=>{calls++;return generation?0:n-1;},flightRandom:()=>0}),room='shuffle',join=name=>engine.join({room,name,map:'meadow',mode:'solo'}),a=join('Alpha'),b=join('Bravo'),send=(c,action,extra={})=>engine.update({room,id:c.id,token:c.token,action,...extra}),state=engine.rooms.get(room);
 assert.deepEqual(a.snapshot.loot,[]);const initial=state.loot.map(l=>({...l})),beforeCalls=calls;send(a,'ready');send(b,'ready');send(a,'start');send(b,'ready');assert.equal(state.phase,'lobby');assert.equal(calls,beforeCalls);assert.deepEqual(state.loot,initial);send(b,'ready');send(a,'start');now+=5000;engine.tick();assert.equal(calls,beforeCalls);
 const [p,q]=state.players;Object.assign(p,{airState:'ground',altitude:0,x:-88,z:-88});Object.assign(q,{airState:'ground',altitude:0,x:-88,z:-88});const sa=send(a),sb=send(b);assert.deepEqual(sa.loot,sb.loot);assert.ok(sa.loot.some(x=>x.type==='rifle'));assert.ok(sa.loot.length<state.loot.length,'only nearby visible loot is sent');const far=state.loot.find(x=>Math.hypot(x.x-p.x,x.z-p.z)>110);assert.ok(far);assert.ok(!sa.loot.some(x=>x.id===far.id));assert.throws(()=>send(a,'pickup',{lootId:far.id}),/nearby/);assert.deepEqual(state.loot,initial);const rifle=sa.loot.find(x=>x.type==='rifle');send(a,'pickup',{lootId:rifle.id});assert.ok(!state.loot.some(x=>x.id===rifle.id),'pickup is shared');assert.ok(!send(b).loot.some(x=>x.id===rifle.id));
 engine.leave({room,id:b.id,token:b.token});generation=1;send(a,'rematch');assert.ok(calls>beforeCalls);assert.notDeepEqual(state.loot.map(x=>x.type),initial.map(x=>x.type));assert.deepEqual(totals(state.loot),totals(initial));assert.equal(state.nextLootId,state.loot.length);assert.deepEqual(send(a).loot,[]);
});

test('each map has walkable connected paths to all loot anchors and both sides retain basic supply coverage',()=>{
 for(const map of Object.keys(ARENAS)){
  const stride=115,queue=[[0,100]],seen=new Set(['0,100']);
  for(let i=0;i<queue.length;i++){const [x,z]=queue[i];for(const [dx,dz] of [[2,0],[-2,0],[0,2],[0,-2]]){const nx=x+dx,nz=z+dz,key=`${nx},${nz}`;if(Math.abs(nx)>114||Math.abs(nz)>114||seen.has(key)||blocked(map,nx,nz)||blocked(map,x+dx/2,z+dz/2))continue;seen.add(key);queue.push([nx,nz]);}}
  for(const item of initialLoot('standard',n=>n-1)){assert.ok(queue.some(([x,z])=>Math.hypot(x-item.x,z-item.z)<3&&!blocked(map,x,z)&&clearPath(map,x,z,item.x,item.z)),`${map}: unreachable ${item.type} ${item.x},${item.z}`);}
  for(let seed=1;seed<=40;seed++){const loot=initialLoot('standard',randomFor(seed));for(const side of [-1,1])for(const type of ['medkit','armor','ammo','fuel','plate','grip'])assert.equal(loot.filter(x=>Math.sign(x.x)===side&&x.type===type).length,1,`${map} ${side} ${type}`);for(const type of ['medkit','armor'])assert.equal(new Set(loot.filter(x=>x.type===type).map(x=>x.z<0)).size,2,`${map} ${type} north/south`);}
 }
});
function clearPath(map,x,z,tx,tz){for(let i=1;i<10;i++)if(blocked(map,x+(tx-x)*i/10,z+(tz-z)*i/10,.05))return false;return true;}
