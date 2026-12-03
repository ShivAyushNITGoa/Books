import assert from'node:assert/strict';
import{picture}from'../ui/picture.js';
import{finishScene}from'../world/finish.js';
import{T}from'../world/geometry.js';
// Exercise the actual caption painter with no explanatory pills active.
// Only the existing three-pixel underline may use a rounded rectangle.
const rects=[],words=[],strokes=[];
const ctx=new Proxy({measureText:s=>({width:s.length*18}),createLinearGradient:()=>({addColorStop(){}}),roundRect:(...a)=>rects.push(a),fillText:(...a)=>words.push(a),strokeText:(...a)=>strokes.push(a)},{get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>(o[k]=v,true)});
picture(ctx,{captions:[{text:'a powerful catapult',start:0,end:1}]})(.5,{scene:'none',cue:'none'},{width:540,height:960});
assert.equal(rects.length,1);assert.equal(rects[0][3],3,'only the underline, never a caption backing');assert.deepEqual(words.map(a=>a[0]),['a','powerful','catapult']);assert.equal(strokes.length,3);
const scene=new T.Scene(),key=new T.DirectionalLight(0xffffff,3);key.position.set(20,35,15);scene.add(key);const material=new T.MeshStandardMaterial();scene.add(new T.Mesh(new T.BoxGeometry(),material));finishScene(scene);finishScene(scene);assert(material.dithering);const rims=scene.children.filter(o=>o.name==='Final cool silhouette separation');assert.equal(rims.length,1);assert.deepEqual(rims[0].position.toArray(),[-20,19.25,-15]);
console.log('PASS: transparent captions preserve words/outline/underline; scene finish is deterministic and idempotent.');
