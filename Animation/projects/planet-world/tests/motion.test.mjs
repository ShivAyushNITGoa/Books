import test from 'node:test';import assert from 'node:assert/strict';import * as T from '../assets/vendor/three.module.js';
import {approach,approachVector,sweepMove,waveHeight,wavePose,slopeSpeedFactor} from '../archipelago/motion.js';
import {blocks,rectCollider} from '../archipelago/collision.js';
import {heightAt,surfaceHeight} from '../archipelago/world.js';
import {createTerrain} from '../archipelago/chunks.js';

test('acceleration and braking are bounded and stable across frame rates',()=>{
 for(const dt of [1/30,1/60,1/120]){let speed=0;for(let i=0;i<Math.round(.5/dt);i++)speed=approach(speed,20,12,dt);assert.ok(Math.abs(speed-6)<1e-8);for(let i=0;i<Math.round(.5/dt);i++)speed=approach(speed,0,16,dt);assert.equal(speed,0);}
 const v=approachVector({x:0,z:0},{x:3,z:4},10,.2);assert.ok(Math.abs(Math.hypot(v.x,v.z)-2)<1e-8);assert.deepEqual(approachVector(v,{x:3,z:4},10,1),{x:3,z:4});assert.equal(approach(2,-2,10,1),-2);
});
test('swept motion cannot tunnel through thin walls or shallow shore and can slide',()=>{
 const wall=rectCollider(5,0,.2,100),clear=(x,z)=>!blocks(wall,x,z,.6),start={x:0,z:0};
 const direct=sweepMove(start,12,0,clear,{step:.75});assert.ok(direct.blocked&&direct.x<4.5);assert.ok(clear(direct.x,direct.z));
 const slide=sweepMove(start,12,10,clear,{slide:true});assert.ok(slide.blockedX&&slide.x<4.5&&slide.z>9.9);assert.ok(clear(slide.x,slide.z));
 const shore=(x,z)=>x<3;const boat=sweepMove(start,20,0,shore,{step:2});assert.ok(boat.blocked&&boat.x<3);
});
test('climbing traction slows uphill without prohibiting travel',()=>{assert.equal(slopeSpeedFactor(0),1);assert.ok(slopeSpeedFactor(1)<1);assert.equal(slopeSpeedFactor(20),.52);assert.ok(slopeSpeedFactor(-1)>1);assert.equal(slopeSpeedFactor(-20),1.1);});
test('wave motion is bounded, smooth and independent of saved coordinates',()=>{
 for(let t=0;t<30;t+=.7){const pose=wavePose(-3000,-2100,t,1.1);assert.ok(Math.abs(pose.height)<=.28);assert.ok(Math.abs(pose.pitch)<.02&&Math.abs(pose.roll)<.02);assert.equal(pose.height,waveHeight(-3000,-2100,t));assert.ok(Math.abs(waveHeight(-3000,-2100,t+.01)-pose.height)<.01);}
});
test('walking height matches rendered terrain triangles and border lighting matches',()=>{
 const old=globalThis.document;globalThis.document={createElement(){return {width:0,height:0,getContext(){return {fillStyle:'',fillRect(){}};}};}};
 try{const terrain=createTerrain(new T.Scene()),a=terrain.geometry(-3800,-3800,200,40),b=terrain.geometry(-3600,-3800,200,40),ma=new T.Mesh(a,new T.MeshBasicMaterial({side:T.DoubleSide})),ray=new T.Raycaster();ma.updateMatrixWorld();
  for(const [x,z] of [[-3777.8,-3776.9],[-3673.1,-3791.7],[-3601.4,-3624.2],[-3745,-3750]]){ray.set(new T.Vector3(x,1000,z),new T.Vector3(0,-1,0));const hit=ray.intersectObject(ma)[0];assert.ok(hit);assert.ok(Math.abs(hit.point.y-surfaceHeight(x,z))<.002,`${x},${z}: ${hit.point.y} vs ${surfaceHeight(x,z)}`);}
  const normals=(geo,x)=>{const p=geo.attributes.position,n=geo.attributes.normal,m=new Map();for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i)-x)<.001)m.set(p.getZ(i),[n.getX(i),n.getY(i),n.getZ(i)]);return m;},na=normals(a,-3600),nb=normals(b,-3600);assert.equal(na.size,41);for(const [z,n] of na)for(let i=0;i<3;i++)assert.ok(Math.abs(n[i]-nb.get(z)[i])<1e-6,`border ${z}`);assert.ok(Number.isFinite(heightAt(-3700,-3700)));
 }finally{globalThis.document=old;}
});
