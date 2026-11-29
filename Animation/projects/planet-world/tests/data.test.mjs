import test from 'node:test';import assert from 'node:assert/strict';
import {validateAtlas,defaults,latLonToXYZ,xyzToLatLon} from '../data.js';
test('starter atlas and empty atlas are valid',()=>{assert.equal(validateAtlas({version:1,locations:defaults}).locations.length,3);assert.deepEqual(validateAtlas({version:1,locations:[]}).locations,[]);});
test('reject malformed or ambiguous import',()=>{for(const data of [{version:2,locations:[]},{version:1,locations:[{...defaults[0],lat:91}]},{version:1,locations:[defaults[0],defaults[0]]},{version:1,locations:[{...defaults[0],name:' '}]},{version:1,locations:[{...defaults[0],lon:'10'}]}])assert.throws(()=>validateAtlas(data));});
test('coordinate conversion round trips on globe',()=>{for(const [lat,lon] of [[0,0],[-3,-60],[28,86],[75,179],[-80,-170]]){const p=xyzToLatLon(...latLonToXYZ(lat,lon));assert.ok(Math.abs(p.lat-lat)<1e-9);assert.ok(Math.abs(p.lon-lon)<1e-9);}});
