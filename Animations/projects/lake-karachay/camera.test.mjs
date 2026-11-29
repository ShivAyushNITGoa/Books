import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {shots} from './shot-plan.js';import {cameraAt,cameraForShot,projectPoint} from './direction-math.js';
const policy=JSON.parse(fs.readFileSync(new URL('./camera-continuity.json',import.meta.url)));
const axes=['cx','cy','zoom','rollDeg'],close=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<t,`${a} != ${b}`);
const log=c=>Math.log(c.zoom);
test('C1 interpolation does not ease to zero or jump velocity at interior zoom keys',()=>{
 for(const s of shots.filter(s=>!s.camera.sharedTrack))for(const k of s.camera.keys.slice(1,-1)){
  const h=1e-6,a=cameraAt(s.camera.keys,k.u-h),b=cameraAt(s.camera.keys,k.u),c=cameraAt(s.camera.keys,k.u+h);
  const left=(log(b)-log(a))/h,right=(log(c)-log(b))/h;
  assert.ok(Math.abs(left)>1e-4,s.id+' stopped at its interior key');close(left,right,1e-5);
  for(const axis of ['cx','cy'])close((b[axis]-a[axis])/h,(c[axis]-b[axis])/h,1e-5);
 }
});
test('all 30 shots have positive, non-pulsing zoom speed in their interior',()=>{
 for(const s of shots){const deltas=[];for(let f=s.startFrame+1;f<s.endFrame;f++)deltas.push(Math.abs(log(cameraForShot(s,f))-log(cameraForShot(s,f-1))));
  const m=[...deltas].sort((a,b)=>a-b)[Math.floor(deltas.length/2)];assert.ok(m>0);
  assert.ok(Math.min(...deltas)>m*.45,s.id+' has a stop/slow pulse');
 }
});
test('six absolute-frame tracks connect 13 same-plate boundaries',()=>{
 assert.equal(policy.sharedTracks.length,6);let joins=0;
 for(const track of policy.sharedTracks){const members=track.shots.map(id=>shots.find(s=>s.id===id));
  for(let i=1;i<members.length;i++){const a=members[i-1],b=members[i],f=b.startFrame;assert.equal(a.endFrame,f);assert.equal(a.camera.sharedTrack.id,b.camera.sharedTrack.id);
   for(const axis of axes)close(cameraForShot(a,f)[axis],cameraForShot(b,f)[axis]);joins++;
  }
 }
 assert.equal(joins,13);assert.equal(shots.length-1-joins,16); // These remain intentional composition cuts.
});
test('zoom velocity crosses shared joins at the same cadence, without position resets',()=>{
 for(const track of policy.sharedTracks)for(let i=1;i<track.shots.length;i++){
  const a=shots.find(s=>s.id===track.shots[i-1]),b=shots.find(s=>s.id===track.shots[i]),f=b.startFrame;
  const l=log(cameraForShot(a,f-1))-log(cameraForShot(a,f-2)),j=log(cameraForShot(b,f))-log(cameraForShot(a,f-1)),r=log(cameraForShot(b,f+1))-log(cameraForShot(b,f));
  assert.ok(Math.sign(l)===Math.sign(j)&&Math.sign(j)===Math.sign(r));close(j/l,1,1e-8);close(j/r,1,1e-8);
 }
});
test('same world point has an identical projected position on either side of a shared boundary time',()=>{
 for(const track of policy.sharedTracks)for(let i=1;i<track.shots.length;i++){
  const a=shots.find(s=>s.id===track.shots[i-1]),b=shots.find(s=>s.id===track.shots[i]);
  for(const p of [0.25,.65,1])for(const point of [[85,700],[270,480],[420,600]]){
   const x=projectPoint(point,cameraForShot(a,b.startFrame),p),y=projectPoint(point,cameraForShot(b,b.startFrame),p);close(x[0],y[0]);close(x[1],y[1]);
  }
 }
});
test('interpolation stays within authored ranges and has no overshoot after arbitrary seeks',()=>{
 const before=JSON.stringify(shots);
 for(const s of shots){const keys=s.camera.sharedTrack?.keys??s.camera.keys;for(let i=0;i<=100;i++){
  const c=cameraAt(keys,i/100);for(const a of axes){const lo=Math.min(...keys.map(k=>k[a])),hi=Math.max(...keys.map(k=>k[a]));assert.ok(c[a]>=lo-1e-12&&c[a]<=hi+1e-12);}
 }
 const f=(s.startFrame+s.endFrame-1)/2,a=cameraForShot(s,f);cameraForShot(shots.at(-1),shots.at(-1).endFrame-1);cameraForShot(shots[0],0);assert.deepEqual(a,cameraForShot(s,f));}
 assert.equal(JSON.stringify(shots),before);
});
