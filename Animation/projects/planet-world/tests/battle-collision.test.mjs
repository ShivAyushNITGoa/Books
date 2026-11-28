import test from 'node:test';
import assert from 'node:assert/strict';
import {entersCircle,VEHICLE_RADIUS} from '../server/battle-collision.mjs';

test('swept circular collisions handle translated obstacles, crossings, tangents and recovery',()=>{
 const hit=(x,z,nx,nz)=>entersCircle(x,z,nx,nz,80,-10,VEHICLE_RADIUS);
 assert.equal(hit(80,0,80,.2),false,'distant vehicle is not at the origin');
 assert.equal(hit(80,-20,80,0),true,'a segment cannot skip through an obstacle');
 assert.equal(hit(70,-10+VEHICLE_RADIUS,90,-10+VEHICLE_RADIUS),false,'a tangent is allowed');
 assert.equal(hit(70,-10+VEHICLE_RADIUS-.01,90,-10+VEHICLE_RADIUS-.01),true);
 assert.equal(hit(80,-10,81,-10),false,'can escape from exact overlap');
 assert.equal(hit(81,-10,81.1,-10),false,'can move farther away while overlapping');
 assert.equal(hit(81,-10,80.9,-10),true,'cannot move deeper into an overlap');
 assert.equal(hit(81,-10,81,-10),true,'stationary overlap is not movement');
 assert.equal(hit(80,-30,80,-30),false);
});
