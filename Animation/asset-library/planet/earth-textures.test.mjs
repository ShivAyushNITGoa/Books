import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {loadEarthTextures} from './earth-textures.js';
test('Earth texture loader applies colour spaces and releases partial resources',async()=>{const urls=[],loader={setCrossOrigin(v){this.crossOrigin=v;},async loadAsync(url){urls.push(url);return new THREE.Texture();}};const maps=await loadEarthTextures({baseUrl:'/earth-assets',loader});assert.deepEqual(urls,['/earth-assets/surface-8k.jpg','/earth-assets/relief-8k.jpg','/earth-assets/clouds-4k.png']);assert.equal(maps.surface.colorSpace,THREE.SRGBColorSpace);assert.equal(maps.relief.colorSpace,THREE.NoColorSpace);assert.equal(maps.clouds.colorSpace,THREE.SRGBColorSpace);maps.dispose();});
test('Earth texture loader requires an explicit asset base URL',async()=>{await assert.rejects(()=>loadEarthTextures({}),/baseUrl/);});
