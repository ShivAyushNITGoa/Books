import test from 'node:test';
import assert from 'node:assert/strict';
import {createPlayback,playbackFrame,validatePlayback} from '../engine/browser/playback.js';
const config=()=>({fps:30,durationFrames:150,shots:[{id:'a',startFrame:0,endFrame:75},{id:'b',startFrame:75,endFrame:150}]});
function harness(draw=()=>{}){let time=0,id=0;const pending=new Map(),drawn=[],states=[];const clock=createPlayback(config(),{draw:t=>{draw(t);drawn.push(t);},onChange:s=>states.push(s),now:()=>time,requestFrame:fn=>{const n=id++;pending.set(n,fn);return n;},cancelFrame:n=>pending.delete(n)});return {clock,pending,drawn,states,advance(ms){time+=ms;const callbacks=[...pending.values()];pending.clear();for(const cb of callbacks)cb();}};}
test('visual playback clock uses bounded canonical integer frames, never the duration endpoint',()=>{
 const p=validatePlayback(config());assert.equal(playbackFrame(p,0,1000),30);assert.equal(playbackFrame(p,0,-20),0);assert.equal(playbackFrame(p,140,10000),149);
 for(const args of [[p,-1,0],[p,150,0],[p,1.5,0],[p,0,NaN]])assert.throws(()=>playbackFrame(...args));
 for(const mutate of [p=>p.fps=60,p=>p.durationFrames=0,p=>p.shots[0].startFrame=1,p=>p.shots[1].endFrame=151,p=>p.shots=[]]){const p=config();mutate(p);assert.throws(()=>validatePlayback(p));}
});
test('playing is explicit, repeated play schedules one loop, pause/seek cancel it',()=>{
 const h=harness();assert.equal(h.pending.size,0);assert.equal(h.clock.state().playing,false);
 h.clock.play();h.clock.play();assert.equal(h.pending.size,1);h.advance(1000);assert.equal(h.clock.state().frame,30);assert.equal(h.drawn.at(-1),1);
 h.clock.pause();assert.equal(h.pending.size,0);h.advance(10000);assert.equal(h.clock.state().frame,30);
 h.clock.play();h.advance(500);assert.equal(h.clock.state().frame,45);h.clock.seek(75);assert.equal(h.clock.state().shot,'b');assert.equal(h.clock.state().playing,false);assert.equal(h.pending.size,0);assert.equal(h.drawn.at(-1),2.5);
});
test('slow visual preview skips displayed frames, stops exactly at terminal frame and restarts explicitly',()=>{
 const h=harness();h.clock.play();h.advance(20000);assert.equal(h.clock.state().frame,149);assert.equal(h.clock.state().playing,false);assert.equal(h.pending.size,0);assert.equal(h.drawn.at(-1),149/30);assert(!h.drawn.includes(5));
 h.clock.play();assert.equal(h.clock.state().frame,0);assert.equal(h.clock.state().playing,true);assert.equal(h.drawn.at(-1),0);
 h.clock.dispose();assert.equal(h.pending.size,0);assert.throws(()=>h.clock.seek(1),/disposed/);assert.throws(()=>h.clock.play(),/disposed/);
});
test('invalid seeks and draw failures never leave an uncontrolled preview loop',()=>{
 const h=harness(t=>{if(t>=1)throw Error('fixture draw error');});
 for(const frame of [-1,150,NaN,1.5])assert.throws(()=>h.clock.seek(frame),/frame/);assert.equal(h.clock.state().frame,0);
 h.clock.play();h.advance(1000);assert.equal(h.clock.state().playing,false);assert.match(h.clock.state().error,/fixture/);assert.equal(h.pending.size,0);assert.equal(h.clock.state().frame,0);
 h.clock.seek(0);assert.equal(h.clock.state().error,null);assert.throws(()=>h.clock.seek(30),/fixture/);assert.equal(h.clock.state().playing,false);
});
