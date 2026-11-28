import test from 'node:test';
import assert from 'node:assert/strict';
import {ARENAS,blocked} from '../battle/maps.js';
import {FLIGHT_ROUTES,WINDS} from '../server/battle-flight.mjs';
import {searchLanding} from '../server/battle-landing.mjs';
import {createBattleEngine} from '../server/battle-engine.mjs';

test('landing search returns only accepted candidates and explicitly fails when no position is safe',()=>{
 assert.deepEqual(searchLanding(20,30,()=>true),[20,30]);let calls=0;assert.equal(searchLanding(100,100,()=>{calls++;return false;}),null);assert.ok(calls>10000,'the arena-wide fallback was exhausted');assert.deepEqual(searchLanding(100,100,(x,z)=>x===-114&&z===-114),[-114,-114]);
});

test('all eight routes on both maps admit eight simultaneous safe landings under opposing winds',()=>{
 for(const map of Object.keys(ARENAS))for(let route=0;route<FLIGHT_ROUTES.length;route++)for(const wind of [0,4]){
  let now=100000;const engine=createBattleEngine({clock:()=>now,flightRandom:()=>route,windRandom:()=>wind}),room=`landing`,clients=Array.from({length:8},(_,i)=>engine.join({room,name:`Player${i}`,map,mode:'solo'})),send=(p,action)=>engine.update({room,id:p.id,token:p.token,action});for(const p of clients)send(p,'ready');send(clients[0],'start');now+=5000;engine.tick();for(let t=0;t<30000;t+=1000){now+=1000;engine.tick();for(const p of clients)send(p);}const r=engine.rooms.get(room);assert.equal(r.phase,'active',`${map} route ${route} wind ${wind}`);for(const p of r.players){assert.equal(p.airState,'ground');assert.equal(blocked(map,p.x,p.z),false);for(const v of r.vehicles)assert.ok(Math.hypot(p.x-v.x,p.z-v.z)>=3.2-1e-8);for(const q of r.players)if(p!==q)assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>=2.2-1e-8,`${map} route ${route} wind ${wind}`);}
 }assert.equal(WINDS.length,8);
});

test('an exhausted landing search eliminates rather than overlaps or grants endless airborne immunity',()=>{
 let now=100000;const engine=createBattleEngine({clock:()=>now,flightRandom:()=>0,windRandom:()=>0,landingSearch:()=>null}),room='no-space',a=engine.join({room,name:'Alpha',map:'meadow',mode:'solo'}),b=engine.join({room,name:'Bravo',map:'meadow',mode:'solo'}),send=(p,action)=>engine.update({room,id:p.id,token:p.token,action});send(a,'ready');send(b,'ready');send(a,'start');now+=5000;engine.tick();send(a,'jump');send(a,'jump');send(b,'jump');send(b,'jump');for(let t=0;t<14000;t+=50){now+=50;engine.tick();if((t+50)%250===0){send(a);send(b);}}const state=send(a);assert.equal(state.phase,'finished');assert.equal(state.winner,null);assert.ok(state.players.every(p=>!p.alive));assert.ok(state.events.some(e=>e.text.includes('could not find a safe landing')));assert.equal(state.history.length,1);
});
