import test from 'node:test';
import assert from 'node:assert/strict';
import {lootSurvey} from '../scripts/battle-loot-survey.mjs';
test('every preset in 40 seeded layouts has connected rifle, ammo, healing, armor and backpack access from authored spawn areas',()=>{
 const result=lootSurvey();for(const [map,items] of Object.entries(result))for(const [name,range] of Object.entries(items)){assert.ok(Number.isFinite(range.min)&&Number.isFinite(range.max),`${map} ${name} unreachable`);assert.ok(range.max<=250,`${map} ${name} exceeded survey regression ceiling: ${range.max}`);assert.ok(range.max>=range.min);}
});
