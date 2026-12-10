import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../engine/vendor/three.module.js';
import {createTurbofan} from './turbofan.js';

test('cutaway turbofan preserves independently animated rotor stages',()=>{
 const parent=new T.Group(),engine=createTurbofan(parent,{scale:.5});
 assert.equal(engine.root.parent,parent);assert.equal(engine.lp.length,3);assert.equal(engine.hp.length,9);assert.equal(engine.lpt.length,5);
 engine.update(1.25,{power:.8});assert.ok(engine.fan.rotation.x>0);assert.ok(engine.root.children.length>0);engine.dispose();assert.equal(engine.root.parent,null);
});
