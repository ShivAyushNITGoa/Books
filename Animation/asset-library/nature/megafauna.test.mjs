import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../engine/vendor/three.module.js';
import {createMegafauna,createKelp} from './megafauna.js';
test('prehistoric fauna and kelp build, update and dispose',()=>{const scene=new THREE.Scene();for(const type of['mammoth','bison','horse','dire-wolf','saber-tooth']){const a=createMegafauna(scene,{type});a.update(2);assert.ok(a.root.children.length);a.dispose();}const kelp=createKelp(scene);kelp.update(3);kelp.dispose();assert.equal(scene.children.length,0);});
