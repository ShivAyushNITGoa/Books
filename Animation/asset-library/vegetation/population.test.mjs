import test from 'node:test';
import assert from 'node:assert/strict';
import {planVegetation} from './population.js';
const sampleBiome=(x,z)=>({height:4,forest:x<0?.9:.2,moisture:.7,wetland:0});
test('vegetation population is deterministic for a seed',()=>{
 const cfg={bounds:[-80,-80,80,80],cellSize:8,seed:21,sampleBiome,species:[{id:'oak',weight:2},{id:'pine',weight:1}]};
 const a=planVegetation(cfg),b=planVegetation(cfg);
 assert.deepEqual(a.placements,b.placements);
 assert.deepEqual(a.counts,b.counts);
});
test('caller exclusions are respected and placements stay inside bounds',()=>{
 const r=planVegetation({bounds:[-40,-40,40,40],cellSize:5,seed:9,sampleBiome,
  exclude:(x)=>x<0,species:[{id:'tree',weight:1}]});
 assert.ok(r.placements.length>0);
 assert.ok(r.placements.every(p=>p.x>=0&&p.x<=40&&p.z>=-40&&p.z<=40));
});
test('species weights and biome filters are validated',()=>{
 assert.throws(()=>planVegetation({sampleBiome}),/positive/);
 assert.throws(()=>planVegetation({}),/sampleBiome/);
});
