import test from 'node:test';import assert from 'node:assert/strict';
import {DEFAULT_CONTROLS,validateControls,configuredStickAxes} from '../connected/control-config.js';
import {LOCATIONS} from '../connected/locations.js';
import {locationDesign} from '../connected/unique-sites.js';
test('custom controls preserve default direction and validate saved settings',()=>{
 const c=validateControls(DEFAULT_CONTROLS);assert.deepEqual(configuredStickAxes({x:1,y:-1},c),{right:-1,forward:1});
 assert.deepEqual(configuredStickAxes({x:1,y:-1},{...c,invertHorizontal:true,invertVertical:true}),{right:1,forward:-1});
 for(const value of [{deadzone:.5},{lookSensitivity:3},{side:'middle'},{mode:'other'},{size:'enormous'},{visible:'yes'}])assert.throws(()=>validateControls({...c,...value}));
 assert.deepEqual(validateControls({}),c);
});
test('all 1070 location designs have stable, unique five-part compositions',()=>{
 const designs=LOCATIONS.map(s=>s.design);assert.equal(new Set(designs.map(d=>d.signature)).size,LOCATIONS.length);
 for(const s of LOCATIONS)assert.deepEqual(locationDesign(s.id),s.design);
 for(const k of ['landmark','court','palette','planting','silhouette'])assert.equal(new Set(designs.map(d=>d[k])).size,5);
 const repeatedTheme=LOCATIONS.filter(s=>s.region&&s.type==='farm');assert.equal(repeatedTheme.length,40);assert.equal(new Set(repeatedTheme.map(s=>s.design.landmark)).size,5);assert.equal(new Set(repeatedTheme.map(s=>s.design.court)).size,5);
});
