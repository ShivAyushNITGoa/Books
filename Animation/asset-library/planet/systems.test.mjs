import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createGlobe,latLonToXYZ,xyzToLatLon} from './globe.js';
import {createStarfield} from './starfield.js';
import {sampleKeys,pointSegmentDistance,fitSphereDistance,orbitPosition} from '../camera/keyframes.js';

test('globe coordinate conversion round-trips and builds caller-textured shells',()=>{
 const xyz=latLonToXYZ(28.6,77.2,2),ll=xyzToLatLon(...xyz);
 assert.ok(Math.abs(ll.lat-28.6)<1e-8);assert.ok(Math.abs(ll.lon-77.2)<1e-8);
 const scene=new THREE.Scene(),asset=createGlobe(scene,{radius:2,cloudMap:new THREE.Texture()});
 assert.ok(asset.globe.isMesh&&asset.clouds.isMesh&&asset.atmosphere.isMesh);asset.update(1);asset.dispose();assert.equal(scene.children.length,0);
});
test('starfield is deterministic for identical seeds',()=>{
 const a=new THREE.Group(),b=new THREE.Group(),one=createStarfield(a,{count:64,seed:99}),two=createStarfield(b,{count:64,seed:99});
 assert.deepEqual(Array.from(one.points.geometry.attributes.position.array),Array.from(two.points.geometry.attributes.position.array));
 one.dispose();two.dispose();
});
test('camera keyframe utilities interpolate and frame',()=>{
 assert.deepEqual(sampleKeys([[0,0,0,0],[1,1,2,3]],.5,1,3).map(x=>Math.round(x*100)/100),[.5,1,1.5]);
 assert.equal(pointSegmentDistance([1,2],[0,0],[2,0]),2);
 const camera=new THREE.PerspectiveCamera(45,16/9);assert.ok(fitSphereDistance(camera,2)>2);
 const p=orbitPosition(new THREE.Vector3(),0,0,3);assert.ok(Math.abs(p.x-3)<1e-8);
});
