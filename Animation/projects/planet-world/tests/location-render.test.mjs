import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../../engine/vendor/three.module.js';
import {LOCATIONS} from '../connected/locations.js';
import {createLocations} from '../connected/location-render.js';

test('every designed site builds detailed geometry, streams and unloads',()=>{
 // The sign canvas is the sole DOM dependency; rendering a GPU frame is covered
 // separately in browser smoke tests. Preserve any pre-existing document.
 const previous=globalThis.document;
 globalThis.document={createElement(name){assert.equal(name,'canvas');return {getContext(){return {fillRect(){},strokeRect(){},fillText(){}};}};}};
 try{
  const scene=new THREE.Scene(),renderer=createLocations(scene);
  for(const site of LOCATIONS){
   renderer.update(site.destination.x,site.destination.z);
   const current=renderer.counts(),item=current.find(v=>v.id===site.id);
   assert.ok(item&&item.objects>=55,`${site.name}: missing composed details`);
   assert.ok(current.length<=4,`${site.name}: too many simultaneous sites`);
   renderer.tick(100);
  }
  renderer.update(0,0);
  assert.equal(renderer.counts().length,0);
  assert.equal(scene.children.length,0);
 }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
});
