import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../engine/vendor/three.module.js';
import {createContrail} from './contrail.js';

test('volumetric contrail exposes depth-compositor contract and updates time',()=>{
 const parent=new T.Group(),camera=new T.PerspectiveCamera(),fx=createContrail(parent,{length:80,wind:.2});
 assert.equal(fx.root.parent,parent);assert.equal(fx.root.userData.participatingMedium,true);fx.update(camera,2.5);
 assert.equal(fx.material.uniforms.clock.value,2.5);assert.equal(fx.material.uniforms.trailLength.value,80);fx.dispose();assert.equal(fx.root.parent,null);
});
