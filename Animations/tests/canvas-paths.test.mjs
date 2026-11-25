import test from 'node:test';
import assert from 'node:assert/strict';
import {validateShapes} from '../engine/canvas/contract.js';
import {validatePath,pathGeometry,revealBetween,arrowShapes} from '../engine/canvas/paths.js';
const path=()=>({id:'line',type:'path',points:[[0,0],[1,0],[1,1]],stroke:'#f4c95d'});
test('bounded Canvas path validation rejects unsafe, empty, unknown and nonfinite states',()=>{
 const s=path();assert.deepEqual(validateShapes([s]),[s]);
 for(const mutate of [s=>s.points=[],s=>s.points=[[0,0]],s=>s.points=[[0,0],[0,0]],s=>s.points[1]=[NaN,1],s=>s.points[1]=[0,0,0],s=>s.points[1]=[11,0],s=>s.points='M0 0 L1 1',s=>s.closed='yes',s=>s.reveal=-.1,s=>s.reveal=1.1,s=>s.reveal=Infinity,s=>s.points=Array(2049).fill([0,0]),s=>s.type='__proto__']){
  const bad=path();mutate(bad);assert.throws(()=>validateShapes([bad]));
 }
 assert.throws(()=>validateShapes([{id:'zero',type:'line',x:0,y:0,x2:0,y2:0,stroke:'#ffffff'}]),/no length/);
});
test('filled paths require closure and full reveal; reveal zero stays genuinely invisible',()=>{
 const s={...path(),closed:true,fill:'#112233'};assert.equal(validateShapes([s])[0].closed,true);
 for(const bad of [{...s,closed:false},{...s,reveal:.5},{...s,points:[[0,0],[1,1]]}])assert.throws(()=>validateShapes([bad]));
 const g=pathGeometry({...path(),reveal:0},{width:200,height:100});assert.deepEqual(g.points,[]);assert.equal(g.bounds,null);assert.equal(g.visibleLength,0);
});
test('reveal uses actual pixel arc length, not normalized point count or frame history',()=>{
 const s={...path(),reveal:.5},first=pathGeometry(s,{width:200,height:100});
 assert.equal(first.totalLength,300);assert.equal(first.visibleLength,150);assert.deepEqual(first.points,[[0,0],[150,0]]);assert.deepEqual(first.bounds,[0,0,150,0]);
 pathGeometry({...s,reveal:1},{width:200,height:100});assert.deepEqual(pathGeometry(s,{width:200,height:100}),first);
 assert.deepEqual(pathGeometry(s,{width:100,height:200}).points,[[0,0],[100,0],[100,50]]);
});
test('closed paths include the closing segment and repeated vertices do not divide by zero',()=>{
 const s={...path(),points:[[0,0],[1,0],[1,1],[0,1]],closed:true,reveal:.75};
 const g=pathGeometry(s,{width:100,height:100});assert.equal(g.totalLength,400);assert.equal(g.closed,false);assert.deepEqual(g.points.at(-1),[0,100]);
 const full=pathGeometry({...s,reveal:1},{width:100,height:100});assert(full.closed);assert.deepEqual(full.points.at(-1),[0,0]);
 assert.deepEqual(pathGeometry({...path(),points:[[0,0],[0,0],[1,0]],reveal:.5},{width:100,height:100}).points,[[0,0],[50,0]]);
});
test('per-frame point budget and viewport bounds fail before unbounded geometry work',()=>{
 const points=Array.from({length:2048},(_,i)=>[i/2048,.5]);
 assert.throws(()=>validateShapes(Array.from({length:9},(_,i)=>({...path(),id:'p'+i,points}))),/point budget/);
 for(const size of [{},{width:0,height:100},{width:Infinity,height:100},{width:4000,height:100}])assert.throws(()=>pathGeometry(path(),size),/viewport/);
});
test('pure reveal clock clamps endpoints and rejects invalid intervals rather than guessing',()=>{
 assert.equal(revealBetween(-1,0,2),0);assert.equal(revealBetween(1,0,2),.5);assert.equal(revealBetween(3,0,2),1);
 for(const a of [[0,1,1],[0,2,1],[NaN,0,1]])assert.throws(()=>revealBetween(...a));
});
test('arrow helpers create finite aspect-correct path shapes with bounded heads on short arrows',()=>{
 const opts={id:'arrow',from:[.2,.2],to:[.8,.7],reveal:.5};const a=arrowShapes(opts,{width:200,height:100});assert.equal(validateShapes(a).length,2);
 assert.equal(a[0].subject,true);assert.equal(a[1].closed,true);assert.equal(a[1].fill,'#f4c95d');
 assert.equal(arrowShapes({...opts,reveal:0},{width:200,height:100}).length,1);
 assert.equal(validateShapes(arrowShapes({...opts,to:[.2001,.2001]},{width:200,height:100})).length,2);
 assert.throws(()=>arrowShapes({...opts,head:0},{width:200,height:100}));
});
