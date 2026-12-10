import test from 'node:test';
import assert from 'node:assert/strict';
import {distanceToPolyline} from './routes.js';
test('distance to a straight route is exact',()=>{
 assert.equal(distanceToPolyline(5,3,[[0,0],[10,0]]),3);
});
test('distance to a route clamps to its endpoints',()=>{
 assert.equal(distanceToPolyline(-3,4,[[0,0],[10,0]]),5);
});
