import test from 'node:test';
import assert from 'node:assert/strict';
import {BOUNDS,ARENAS,blocked} from '../battle/maps.js';
import {FLIGHT_ROUTES,chooseFlightRoute,sampleFlight} from '../server/battle-flight.mjs';
import {createBattleEngine} from '../server/battle-engine.mjs';

test('all server routes are distinct, bounded and cross the arena center',()=>{
 const seen=new Set();for(let i=0;i<FLIGHT_ROUTES.length;i++){const route=chooseFlightRoute(()=>i);seen.add(JSON.stringify(route));for(const key of ['startX','startZ','endX','endZ'])assert.ok(Math.abs(route[key])<BOUNDS);const first=sampleFlight(route,0),mid=sampleFlight(route,.5),end=sampleFlight(route,1);assert.equal(first.x,route.startX);assert.equal(first.z,route.startZ);assert.equal(mid.x,0);assert.equal(mid.z,0);assert.equal(end.x,route.endX);assert.equal(end.z,route.endZ);assert.equal(sampleFlight(route,-2).progress,0);assert.equal(sampleFlight(route,2).progress,1);}
 assert.equal(seen.size,4);assert.throws(()=>chooseFlightRoute(()=>-1),/Invalid/);assert.throws(()=>chooseFlightRoute(()=>4),/Invalid/);assert.throws(()=>chooseFlightRoute(()=>.5),/Invalid/);
});

test('route is shared, server-selected and changes on a new match',()=>{
 let now=100000,picks=0;const engine=createBattleEngine({clock:()=>now,flightRandom:()=>picks++}),room='routes',a=engine.join({room,name:'Alpha',map:'mesa',mode:'solo'}),b=engine.join({room,name:'Bravo',map:'mesa',mode:'solo'}),send=(c,action,extra={})=>engine.update({room,id:c.id,token:c.token,action,...extra});
 send(a,'ready');send(b,'ready');send(a,'start');now+=5000;engine.tick();let s=send(a),other=send(b);assert.deepEqual(s.plane,other.plane);assert.deepEqual(s.plane,sampleFlight(FLIGHT_ROUTES[0],0));const fake=send(a,null,{plane:{startX:9999},x:9999});assert.deepEqual(fake.plane,s.plane);now+=1000;engine.tick();s=send(a);assert.equal(s.plane.progress,.05);assert.equal(s.plane.x,-90);assert.equal(s.plane.z,-90);
 engine.leave({room,id:b.id,token:b.token});send(a,'rematch');const c=engine.join({room,name:'Charlie',map:'mesa',mode:'solo'});send(a,'ready');send(c,'ready');send(a,'start');now+=5000;engine.tick();s=send(a);assert.deepEqual(s.plane,sampleFlight(FLIGHT_ROUTES[1],0));
});

test('landing avoids solid cover, living grounded players and intact vehicles',()=>{
 for(const map of Object.keys(ARENAS)){
  let now=100000;const engine=createBattleEngine({clock:()=>now,flightRandom:()=>0}),room='land',a=engine.join({room,name:'Alpha',map,mode:'solo'}),b=engine.join({room,name:'Bravo',map,mode:'solo'}),send=(c,action)=>engine.update({room,id:c.id,token:c.token,action});send(a,'ready');send(b,'ready');send(a,'start');now+=5000;engine.tick();const r=engine.rooms.get(room),[p,q]=r.players,[vx,vz]=ARENAS[map].vehicles[0];Object.assign(p,{airState:'canopy',altitude:.1,x:vx,z:vz});Object.assign(q,{airState:'ground',altitude:0,x:vx+4,z:vz});now+=50;engine.tick();assert.equal(p.airState,'ground');assert.equal(blocked(map,p.x,p.z),false);assert.ok(Math.hypot(p.x-vx,p.z-vz)>=3.2);assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>=2.2);
 }
});
