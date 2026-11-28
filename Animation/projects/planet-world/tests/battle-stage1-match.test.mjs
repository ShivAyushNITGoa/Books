import test from 'node:test';
import assert from 'node:assert/strict';
import {createBattleEngine} from '../server/battle-engine.mjs';

// Exercise the public engine interface using a deterministic server clock. In
// particular these scenarios never move players or change health via fixtures.
function match({map,mode,count}){
 let now=100000;const room='stage-one',engine=createBattleEngine({clock:()=>now,flightRandom:()=>0,windRandom:()=>0,zoneRandom:()=>.25,lootRandom:n=>n-1});
 const clients=Array.from({length:count},(_,i)=>engine.join({room,name:`Player${i}`,map,mode,team:mode==='duo'&&count===8?i%4+1:i%2+1}));
 const auth=c=>({room,id:c.id,token:c.token});
 const send=(c,action,input,extra={})=>engine.update({...auth(c),action,input,...extra});
 const advance=(ms,keep=clients)=>{for(let t=0;t<ms;t+=50){now+=Math.min(50,ms-t);engine.tick();if((t+50)%250===0)for(const c of keep)send(c);}};
 const leave=c=>engine.leave(auth(c));
 return {clients,send,advance,leave,engine,get now(){return now;}};
}

for(const map of ['meadow','mesa'])for(const mode of ['solo','duo','squad'])for(const count of [2,4,8])test(`full public-interface ${mode} match: ${map}, ${count} players`,()=>{
 const f=match({map,mode,count}),[host]=f.clients;for(const c of f.clients)f.send(c,'ready');f.send(host,'start');f.advance(5000);let s=f.send(host);assert.equal(s.phase,'active');assert.ok(s.players.every(p=>p.airState==='plane'));
 // All passengers auto-eject at the route end and land via the server's
 // clearance search. Keeping all sessions alive also exercises polling limits.
 f.advance(29500);s=f.send(host);assert.ok(s.players.every(p=>p.airState==='ground'&&p.alive));
 let shots=0,reloads=0;for(let n=0;n<90&&s.phase==='active';n++){
  const me=s.players.find(p=>p.id===host.id),enemy=s.players.find(p=>p.alive&&p.team!==me.team&&Number.isFinite(p.x));assert.ok(enemy,'a nearby opposing player is visible');
  if(s.self.ammo===0){assert.ok(s.self.reserve>0,'starting reserve is sufficient for this match');f.send(host,'reload');f.advance(1450);reloads++;s=f.send(host);continue;}
  const yaw=Math.atan2(enemy.x-me.x,enemy.z-me.z);f.send(host,'fire',{forward:0,strafe:0,yaw,aim:true});shots++;f.advance(400);s=f.send(host);
 }
 assert.equal(s.phase,'finished');assert.equal(s.winner,s.players.find(p=>p.id===host.id).team);assert.equal(s.history.length,1);const results=s.history[0].results;assert.equal(results.length,count);assert.equal(new Set(results.map(r=>r.name)).size,count);assert.ok(shots>0);assert.equal(results.find(r=>r.name==='Player0').shots,shots);assert.ok(results.every(r=>Number.isInteger(r.placement)&&r.placement>=1));
 for(const c of f.clients){const view=f.send(c);assert.equal(view.phase,'finished');assert.deepEqual(view.history,s.history);}f.send(host,'rematch');s=f.send(host);assert.equal(s.phase,'lobby');assert.equal(s.history.length,1);assert.equal(s.players.length,count);assert.ok(s.players.every(p=>!p.ready));assert.equal(s.plane,null);
});

test('countdown cancellation at the boundary and host departure promote a valid host',()=>{
 const f=match({map:'meadow',mode:'solo',count:4}),[a,b,c,d]=f.clients;for(const p of f.clients)f.send(p,'ready');f.send(a,'start');f.advance(4950);assert.equal(f.send(a).phase,'countdown');f.send(c,'ready');f.advance(50);assert.equal(f.send(a).phase,'lobby');f.send(c,'ready');f.send(a,'start');f.leave(a);let s=f.send(b);assert.equal(s.phase,'lobby');assert.equal(s.host,b.id);assert.equal(s.players.length,3);assert.throws(()=>f.send(c,'start'),/host/);f.send(b,'start');f.advance(5000,[b,c,d]);s=f.send(b);assert.equal(s.phase,'active');assert.equal(s.players.length,3);
});

test('same-session reconnect works at the expiry boundary and fails after expiration',()=>{
 const before=match({map:'meadow',mode:'solo',count:2}),[a,b]=before.clients;before.advance(30000,[b]);assert.equal(before.send(a).phase,'lobby');
 const after=match({map:'mesa',mode:'solo',count:2}),[c,d]=after.clients;after.advance(30050,[d]);assert.throws(()=>after.send(c),/Session not found/);const state=after.send(d);assert.equal(state.host,d.id);assert.equal(state.players.length,1);
});

test('stale participant expiry during countdown cancels it rather than starting alone',()=>{
 const f=match({map:'meadow',mode:'solo',count:2}),[a,b]=f.clients;f.send(a,'ready');f.send(b,'ready');f.advance(26000,[a]);f.send(a,'start');f.advance(4000,[a]);assert.equal(f.send(a).phase,'countdown');f.advance(50,[a]);const s=f.send(a);assert.equal(s.phase,'lobby');assert.equal(s.players.length,1);assert.throws(()=>f.send(b),/Session not found/);assert.throws(()=>f.send(a,'start'),/opposing/);
});

test('active-match session expiry records a single forfeit result and cannot reconnect',()=>{
 const f=match({map:'mesa',mode:'solo',count:2}),[a,b]=f.clients;f.send(a,'ready');f.send(b,'ready');f.send(a,'start');f.advance(5000);f.advance(30050,[a]);let s=f.send(a);assert.equal(s.phase,'finished');assert.equal(s.winner,s.players.find(p=>p.id===a.id).team);assert.equal(s.history.length,1);assert.equal(s.history[0].results.find(p=>p.name==='Player1').placement,2);assert.throws(()=>f.send(b),/Session not found/);f.advance(2000,[a]);s=f.send(a);assert.equal(s.history.length,1);assert.equal(s.history[0].results.length,2);
});

test('host forfeiting an active match transfers host without changing the frozen result',()=>{
 const f=match({map:'meadow',mode:'solo',count:2}),[a,b]=f.clients;f.send(a,'ready');f.send(b,'ready');f.send(a,'start');f.advance(5000);f.leave(a);let s=f.send(b);assert.equal(s.phase,'finished');assert.equal(s.host,b.id);assert.equal(s.history.length,1);assert.deepEqual(s.history[0].results.map(p=>p.name).sort(),['Player0','Player1']);const result=s.history[0];f.send(b,'rematch');s=f.send(b);assert.equal(s.phase,'lobby');assert.deepEqual(s.history[0],result);assert.equal(s.host,b.id);
});

for(const mode of ['duo','squad'])for(const map of ['meadow','mesa'])test(`public-interface ${mode} match includes knock and successful revive: ${map}`,()=>{
 const f=match({map,mode,count:4}),[a,enemy,ally]=f.clients;for(const p of f.clients)f.send(p,'ready');f.send(a,'start');f.advance(5000);f.advance(29500);let state=f.send(enemy),target=state.players.find(p=>p.id===a.id),attacker=state.players.find(p=>p.id===enemy.id);assert.equal(target.airState,'ground');for(let i=0;i<4;i++){const yaw=Math.atan2(target.x-attacker.x,target.z-attacker.z);f.send(enemy,'fire',{forward:0,strafe:0,yaw,aim:true});f.advance(400);state=f.send(enemy);target=state.players.find(p=>p.id===a.id);attacker=state.players.find(p=>p.id===enemy.id);}assert.equal(target.downed,true,'a weapon knock happens in the complete match');
 state=f.send(ally);let friend=state.players.find(p=>p.id===ally.id),knocked=state.players.find(p=>p.id===a.id);const yaw=Math.atan2(knocked.x-friend.x,knocked.z-friend.z);f.send(ally,null,{forward:1,strafe:0,yaw});f.advance(350);f.send(ally,null,{forward:0,strafe:0,yaw});state=f.send(ally);friend=state.players.find(p=>p.id===ally.id);assert.ok(Math.hypot(friend.x-knocked.x,friend.z-knocked.z)<=3.5);f.send(ally,'interact');f.advance(4000);state=f.send(a);assert.equal(state.players.find(p=>p.id===a.id).downed,false);assert.equal(state.players.find(p=>p.id===a.id).health,35);assert.equal(f.send(ally).self.revives,1);
 state=f.send(ally);for(let n=0;n<70&&state.phase==='active';n++){const me=state.players.find(p=>p.id===ally.id),opponent=state.players.find(p=>p.alive&&p.team!==me.team&&Number.isFinite(p.x));assert.ok(opponent);if(state.self.ammo===0){f.send(ally,'reload');f.advance(1450);state=f.send(ally);continue;}f.send(ally,'fire',{forward:0,strafe:0,yaw:Math.atan2(opponent.x-me.x,opponent.z-me.z),aim:true});f.advance(400);state=f.send(ally);}assert.equal(state.phase,'finished');assert.equal(state.winner,1);assert.equal(state.history[0].results.find(p=>p.name==='Player2').revives,1);f.send(a,'rematch');assert.equal(f.send(a).phase,'lobby');
});
