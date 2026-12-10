import test from 'node:test';
import assert from 'node:assert/strict';
import {vesselSeaMotion,waveInterference,waveCondition} from './environment/sea-state.js';
import {fourBarPoint} from './industry/linkage-controllers.js';

test('sea motion and wave interference remain deterministic and finite',()=>{
  const a=vesselSeaMotion(2),b=vesselSeaMotion(2);
  assert.deepEqual(a,b);assert.ok(Number.isFinite(a.heave+a.pitch+a.roll));
  const w=waveInterference(Math.PI/3);assert.ok(Math.abs(w.result-(w.hull+w.bulb))<1e-12);assert.equal(w.qualitativeOnly,true);
  assert.equal(waveCondition(0).gain,.64);assert.ok(waveCondition(1).mismatch>0);
});
test('four-bar kinematics accepts a reachable non-singular configuration',()=>{
  const p=fourBarPoint(Math.PI/2);assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.y));
  assert.throws(()=>fourBarPoint(0));
});
