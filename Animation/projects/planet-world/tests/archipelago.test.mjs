import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../assets/vendor/three.module.js';
import {ISLANDS,LIMIT,START,heightAt,islandAt,isWater,isInside,noise} from '../archipelago/world.js';
import {createIslandFeatures} from '../archipelago/features.js';

test('the compact prototype contains PC and mobile battle royale map-inspired islands',()=>{
 assert.deepEqual(ISLANDS.map(i=>i.name).sort(),['Erangel','Miramar','Sanhok','Taego','Vikendi'].sort());
 assert.equal(new Set(ISLANDS.map(i=>i.id)).size,ISLANDS.length);
 assert.equal(new Set(ISLANDS.map(i=>i.feature)).size,ISLANDS.length);
 for(const island of ISLANDS){assert.equal(islandAt(island.x,island.z),island);assert.ok(heightAt(island.x,island.z)>0);assert.ok(isInside(island.x,island.z));}
 assert.ok(!isWater(START.x,START.z));
 assert.equal(LIMIT,6500);
});

test('islands are separated by navigable sea and stay inside the world bounds',()=>{
 for(let i=0;i<ISLANDS.length;i++)for(let j=i+1;j<ISLANDS.length;j++){
  const a=ISLANDS[i],b=ISLANDS[j];let water=false;for(let k=1;k<100;k++){const t=k/100;if(isWater(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t)){water=true;break;}}assert.ok(water,`${a.name} and ${b.name} need a sea gap`);
 }
 assert.ok(isWater(6000,6000));assert.equal(isInside(LIMIT+1,0),false);assert.equal(isInside(NaN,0),false);
});

test('terrain is deterministic and smoothly approaches its shared sea',()=>{
 assert.equal(noise(10.25,-3.5),noise(10.25,-3.5));
 for(const island of ISLANDS){let previous=heightAt(island.x,island.z);for(let dx=5;dx<=island.rx*1.3;dx+=5){const value=heightAt(island.x+dx,island.z);assert.ok(Number.isFinite(value));assert.ok(Math.abs(value-previous)<12,`${island.id} abrupt terrain seam`);previous=value;}assert.equal(previous,-18);}
});

test('landmark geometry and collision descriptors can be constructed for every island',()=>{
 const scene=new T.Scene(),{groups,colliders}=createIslandFeatures(scene);
 assert.equal(groups.length,ISLANDS.length);assert.ok(groups.every(g=>g.children.length>=10));
 assert.ok(colliders.length>10);assert.ok(colliders.every(c=>Number.isFinite(c.x)&&Number.isFinite(c.z)&&c.radius>0));
});

test('relief map samples the same terrain and fills the requested resolution',async()=>{
 const {drawReliefMap}=await import('../archipelago/map.js');let image;
 const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:data=>{image=data;}};
 drawReliefMap({width:64,height:64,getContext:()=>ctx},{labels:false});
 assert.equal(image.data.length,64*64*4);assert.ok(image.data.every((v,i)=>i%4!==3||v===255));
 assert.notDeepEqual([...image.data.slice(0,3)],[...image.data.slice((17*64+17)*4,(17*64+17)*4+3)]);
 assert.throws(()=>drawReliefMap({width:1,height:1,getContext:()=>ctx},{span:0}));
});

test('the sampled ocean forms one connected body, apart from the enclosed Birchwater pond',async()=>{
 const {ERANGEL_POND}=await import('../archipelago/erangel-geography.js');
 const step=100,n=2*LIMIT/step+1,water=new Uint8Array(n*n),seen=new Uint8Array(n*n),queue=[];
 for(let z=0;z<n;z++)for(let x=0;x<n;x++)water[z*n+x]=isWater(-LIMIT+x*step,-LIMIT+z*step)?1:0;
 assert.ok(water[0]);seen[0]=1;queue.push(0);
 for(let head=0;head<queue.length;head++){const i=queue[head],x=i%n,z=Math.floor(i/n);for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,nz=z+dz;if(nx<0||nz<0||nx>=n||nz>=n)continue;const j=nz*n+nx;if(water[j]&&!seen[j]){seen[j]=1;queue.push(j);}}}
 const isolated=[];for(let i=0;i<water.length;i++)if(water[i]&&!seen[i])isolated.push({x:-LIMIT+(i%n)*step,z:-LIMIT+Math.floor(i/n)*step});
 assert.ok(isolated.length>0);assert.ok(isolated.every(p=>Math.hypot(p.x-ERANGEL_POND.x,p.z-ERANGEL_POND.z)<ERANGEL_POND.bank));
});

test('every island has a walkable pier and a safe sea route to Erangel',async()=>{
 const {DOCKS,canSail,canWalk}=await import('../archipelago/terrain.js');
 const {sailingRoute,segmentClear,walkingRoute}=await import('../archipelago/navigation.js');
 const {colliders}=createIslandFeatures(new T.Scene());
 for(const i of ISLANDS){const dock=DOCKS[i.id],village={x:i.x,z:i.z+105};assert.ok(canSail(dock.x,dock.z),i.id);assert.ok(canWalk(dock.x,dock.z,colliders),i.id);assert.ok(canWalk(village.x,village.z,colliders),i.id);assert.ok(walkingRoute(village,dock,colliders),`${i.id} pier walk`);if(i.id==='erangel')continue;const path=sailingRoute(DOCKS.erangel,dock);assert.ok(path,`${i.id} sea route`);let p=DOCKS.erangel;for(const q of path){assert.ok(segmentClear(p,q,canSail,5),`${i.id} route clearance`);p=q;}assert.equal(p.x,dock.x);assert.equal(p.z,dock.z);}
});
test('retired island coordinates are ocean while saved editor objects remain exportable',async()=>{const {validateObjects}=await import('../archipelago/storage.js');const p={version:1,objects:[{id:'legacy',type:'bench',x:4800,z:1500,rotation:0}]};assert.equal(islandAt(4800,1500),null);assert.equal(isWater(4800,1500),true);assert.deepEqual(validateObjects(p),p);});
