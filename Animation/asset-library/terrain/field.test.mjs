import test from 'node:test';
import assert from 'node:assert/strict';
import {createTerrainField,hash2} from './field.js';
test('field sampling is deterministic for the same seed',()=>{
 const a=createTerrainField({seed:123}),b=createTerrainField({seed:123});
 assert.equal(a.height(100,200),b.height(100,200));
 assert.equal(hash2(2,3,9),hash2(2,3,9));
});
test('field normals are finite and approximately unit length',()=>{
 const f=createTerrainField(),n=f.normal(20,40);
 assert.ok(n.every(Number.isFinite));
 assert.ok(Math.abs(Math.hypot(...n)-1)<1e-9);
});
test('biome channels remain finite',()=>{
 const b=createTerrainField().biome(10,20);
 for(const v of Object.values(b))assert.ok(Number.isFinite(v));
});
