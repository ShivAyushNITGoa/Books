import test from 'node:test';
import assert from 'node:assert/strict';
import {hullGeometry,hullPoint,stemZ,exposedBulbWidth,BULBOUS_SHIP} from './bulbous-bow-hull.js';
test('integrated bulbous hull is a connected indexed geometry',()=>{const full=hullGeometry(),mini=hullGeometry({miniature:true}),plain=hullGeometry({bulb:false});assert.ok(full.index.count>0);assert.equal(full.userData.connectedHullSkins,1);assert.equal(full.userData.integratedBulb,true);assert.equal(mini.userData.ringVertices<full.userData.ringVertices,true);assert.equal(plain.userData.integratedBulb,false);assert.ok(hullPoint(-5,.1)[2]<stemZ(-5,false));assert.ok(exposedBulbWidth()>0);assert.equal(BULBOUS_SHIP.length,132);});
