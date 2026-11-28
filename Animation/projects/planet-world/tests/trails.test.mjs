import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../assets/vendor/three.module.js';
import {ISLANDS,START} from '../archipelago/world.js';
import {THEMED_SITES} from '../archipelago/themed-sites.js';
import {hamletPlaces} from '../archipelago/hamlet-layout.js';
import {createIslandFeatures} from '../archipelago/features.js';
import {canWalk} from '../archipelago/terrain.js';
import {walkingRoute} from '../archipelago/navigation.js';
import {TRAIL_KEY,TRAILS,defaultTrails,validateTrails,currentStop,canStamp,stampTrail,selectTrail,restartTrail} from '../archipelago/trails.js';
import {readBackup,restoreBackup} from '../backup.js';

const ground={x:0,z:0,flying:false,aboard:false,swimming:false},point={x:0,z:0};
test('all trail stops are real, safe destinations reachable from their island village',()=>{
 const {colliders}=createIslandFeatures(new T.Scene());
 const destinations=new Map([...ISLANDS.map(i=>({id:`island:${i.id}`,x:i.x,z:i.z+105,island:i})),...THEMED_SITES,...ISLANDS.flatMap(hamletPlaces)].map(p=>[p.id,p]));
 for(const trail of TRAILS)for(const id of trail.stops){const p=destinations.get(id);assert.ok(p,id);assert.ok(canWalk(p.x,p.z,colliders),id);assert.ok(walkingRoute({x:p.island.x,z:p.island.z+105},p,colliders),id);}
 assert.deepEqual({x:destinations.get(TRAILS[0].stops[0]).x,z:destinations.get(TRAILS[0].stops[0]).z},{x:START.x,z:START.z});
});
test('stamps require proximity and land; each trail advances in order and awards a lasting badge',()=>{
 let state=defaultTrails();assert.equal(currentStop(state),TRAILS[0].stops[0]);
 for(const player of [{...ground,x:40.01},{...ground,x:NaN},{...ground,flying:true},{...ground,aboard:true},{...ground,swimming:true}]){assert.equal(canStamp(state,point,player),false);assert.throws(()=>stampTrail(state,point,player));}
 assert.equal(canStamp(state,point,{...ground,x:40}),true);
 for(let n=0;n<3;n++){assert.equal(currentStop(state),TRAILS[0].stops[n]);state=stampTrail(state,point,ground);}
 assert.equal(currentStop(state),null);assert.equal(state.progress.homestead.earned,true);assert.throws(()=>stampTrail(state,point,ground));
 state=restartTrail(state);assert.equal(state.progress.homestead.next,0);assert.equal(state.progress.homestead.earned,true);
 state=selectTrail(state,'garden');state=stampTrail(state,point,ground);assert.equal(state.progress.garden.next,1);assert.equal(state.progress.homestead.earned,true);assert.throws(()=>selectTrail(state,'nope'));
});
test('invalid data is rejected and backups round trip without erasing newer progress on legacy import',()=>{
 const store={data:new Map(),getItem(k){return this.data.get(k)??null;},setItem(k,v){this.data.set(k,v);},removeItem(k){this.data.delete(k);}};
 let state=stampTrail(defaultTrails(),point,ground);const backup=readBackup(store);backup.trails=state;restoreBackup(store,backup);assert.deepEqual(readBackup(store).trails,state);
 const old={...backup};delete old.trails;restoreBackup(store,old);assert.deepEqual(readBackup(store).trails,state);
 for(const invalid of [{...state,active:'wrong'},{...state,progress:{}},{...state,progress:{...state.progress,homestead:{next:4,earned:true}}},{...state,progress:{...state.progress,homestead:{next:3,earned:false}}}]){assert.throws(()=>validateTrails(invalid));const before=store.getItem(TRAIL_KEY);assert.throws(()=>restoreBackup(store,{...backup,trails:invalid}),/trails/);assert.equal(store.getItem(TRAIL_KEY),before);}
 store.setItem(TRAIL_KEY,'broken');assert.throws(()=>readBackup(store),/Cannot export trails/);
});
