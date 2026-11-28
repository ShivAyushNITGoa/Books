import test from 'node:test';
import assert from 'node:assert/strict';
import {BOUNDS,ARENAS,blocked} from '../battle/maps.js';
import {FLIGHT_ROUTES,chooseFlightRoute,sampleFlight,WINDS,chooseWind} from '../server/battle-flight.mjs';
import {createBattleEngine} from '../server/battle-engine.mjs';

test('all server routes are distinct, bounded and cross the arena center',()=>{
 const seen=new Set();for(let i=0;i<FLIGHT_ROUTES.length;i++){const route=chooseFlightRoute(()=>i);seen.add(JSON.stringify(route));for(const key of ['startX','startZ','endX','endZ'])assert.ok(Math.abs(route[key])<BOUNDS);const first=sampleFlight(route,0),mid=sampleFlight(route,.5),end=sampleFlight(route,1);assert.equal(first.x,route.startX);assert.equal(first.z,route.startZ);assert.equal(mid.x,0);assert.equal(mid.z,0);assert.equal(end.x,route.endX);assert.equal(end.z,route.endZ);assert.equal(sampleFlight(route,-2).progress,0);assert.equal(sampleFlight(route,2).progress,1);}
 assert.equal(seen.size,8);assert.throws(()=>chooseFlightRoute(()=>-1),/Invalid/);assert.throws(()=>chooseFlightRoute(()=>8),/Invalid/);assert.throws(()=>chooseFlightRoute(()=>.5),/Invalid/);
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


test('wind choices are bounded, cardinally consistent and validated',()=>{
 assert.equal(WINDS.length,8);for(let i=0;i<8;i++){const w=chooseWind(()=>i);assert.ok(Math.abs(Math.hypot(w.x,w.z)-2)<1e-9);assert.equal(w.speed,2);}assert.equal(chooseWind(()=>0).direction,'N');assert.ok(chooseWind(()=>0).z<0);assert.equal(chooseWind(()=>2).direction,'E');assert.ok(chooseWind(()=>2).x>0);for(const value of [-1,8,.5,NaN])assert.throws(()=>chooseWind(()=>value),/Invalid/);
});

test('wind is authoritative, shared, independent of input, clamped, and reselected on rematch',()=>{
 let now=100000,picks=0;const engine=createBattleEngine({clock:()=>now,flightRandom:()=>0,windRandom:()=>[2,4][picks++]}),room='winds',a=engine.join({room,name:'Alpha',map:'meadow',mode:'solo'}),b=engine.join({room,name:'Bravo',map:'meadow',mode:'solo'}),send=(c,action,extra={})=>engine.update({room,id:c.id,token:c.token,action,...extra});
 assert.equal(a.snapshot.wind,null);send(a,'ready');send(b,'ready');send(a,'start');now+=5000;engine.tick();const r=engine.rooms.get(room),[p,q]=r.players;let snap=send(a);assert.deepEqual(snap.wind,send(b).wind);assert.equal(snap.wind.direction,'E');snap.wind.x=999;assert.equal(r.wind.x,2);assert.equal(send(a,null,{wind:{x:999,z:999}}).wind.x,2);
 send(a,'jump');Object.assign(p,{x:0,z:0,altitude:100,inputAt:0});now+=1000;engine.tick();assert.ok(Math.abs(p.x-1)<1e-8);assert.ok(Math.abs(p.z)<1e-8);assert.equal(p.altitude,80);
 Object.assign(p,{x:0,z:0,altitude:80,airState:'freefall'});send(a,null,{input:{forward:1,strafe:0,yaw:-Math.PI/2}});now+=500;engine.tick();assert.ok(Math.abs(p.x+3.5)<1e-8,'steering counters wind');p.inputAt=0;p.input={forward:0,strafe:0};
 Object.assign(p,{x:0,z:0,altitude:46,airState:'freefall'});now+=100;engine.tick();assert.equal(p.airState,'canopy');assert.ok(Math.abs(p.x-.15)<1e-8,'wind changes strength at auto deployment');
 Object.assign(p,{x:0,z:0,altitude:9,airState:'canopy'});now+=1000;engine.tick();assert.equal(p.airState,'ground');assert.ok(Math.abs(p.x-2)<1e-8);const grounded=p.x;now+=1000;engine.tick();assert.equal(p.x,grounded);
 Object.assign(p,{x:114,z:0,altitude:40,airState:'canopy'});now+=1000;engine.tick();assert.equal(p.x,BOUNDS-1);
 engine.leave({room,id:b.id,token:b.token});send(a,'rematch');assert.equal(send(a).wind,null);const c=engine.join({room,name:'Charlie',map:'meadow',mode:'solo'});send(a,'ready');send(c,'ready');send(a,'start');now+=5000;engine.tick();assert.equal(send(a).wind.direction,'S');
});
