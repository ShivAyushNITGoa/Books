import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {THREE} from './three-kit.js';
import {createContinuousWorld,WORLD_LAYOUT} from './continuous-world.js';
import {continuousCamera,continuousKeys} from './continuous-direction.js';
import {cameraState} from './three-preview.js';
import {shots} from './shot-plan.js';
import {DISTRICTS,DISTRICT_SEPARATION} from './district-layout.js';
const w=createContinuousWorld(),camera=new THREE.PerspectiveCamera(48,540/960,.04,320);
function pose(f){w.update(f);const c=continuousCamera(f);camera.position.fromArray(c.eye);camera.lookAt(new THREE.Vector3(...c.aim));camera.updateMatrixWorld(true);return c;}
function matrices(f){pose(f);const rows=[];w.root.traverse(o=>{if(o.isMesh)rows.push([...o.matrixWorld.elements,o.visible]);});return rows;}
test('R06 live runtime constructs exactly one persistent city and never replaces a world root',()=>{
 const src=fs.readFileSync(new URL('three-preview.js',import.meta.url),'utf8');assert(src.includes('const world=createContinuousWorld()'));assert(!src.includes('stage.remove('));assert(!src.includes('worlds=new Map'));
 const ids=[];w.root.traverse(o=>ids.push(o.uuid));for(const f of [0,115,530,982,1606,2275,2840,3180]){pose(f);const now=[];w.root.traverse(o=>{now.push(o.uuid);assert(o.visible,'geometry visibility changed: '+o.name);});assert.deepEqual(now,ids);}
 assert.equal(WORLD_LAYOUT.permanentSection,true);assert.equal(w.root.name,'one-persistent-postal-city');assert(w.root.children.length>=30);
});
test('one absolute camera API covers all 48 beat boundaries, with C1 eye and attention paths',()=>{
 for(const s of shots){for(const f of [s.startFrame,(s.startFrame+s.endFrame)/2,s.endFrame-1])assert.deepEqual(cameraState(s,f),continuousCamera(f));}
 const h=1e-3;for(const k of continuousKeys.slice(1,-1)){for(const key of ['eye','aim']){const l=continuousCamera(k.t-h)[key],m=continuousCamera(k.t)[key],r=continuousCamera(k.t+h)[key];for(let j=0;j<3;j++)assert(Math.abs((m[j]-l[j])/h-(r[j]-m[j])/h)<.001,'camera derivative discontinuity '+k.t+' '+key);}}
 let prev;for(let f=0;f<3181;f++){const c=continuousCamera(f);assert(c.eye.every(Number.isFinite)&&c.aim.every(Number.isFinite));if(prev)assert(new THREE.Vector3(...c.eye).distanceTo(new THREE.Vector3(...prev.eye))<4.0);prev=c;}
});
test('all 3181 frames audit the actual global world: support, IK, contact, camera obstacles, crank and frustum',()=>{
 for(let f=0;f<3181;f++){pose(f);const r=w.inspect(f,camera);assert.deepEqual(r.failures,[],f+': '+r.failures.join(', '));assert.deepEqual(r.warnings,[]);assert(r.marks>0);assert.equal(r.detail.worldRoot,w.root.uuid);assert.equal(r.detail.worlds,1);}
});
test('both physical pipe routes use the carrier centreline and exactly join the same two counters',()=>{
 const {network}=w;assert(network.outPath.getPoint(0).distanceTo(new THREE.Vector3(...network.d))<1e-8);assert(network.outPath.getPoint(1).distanceTo(new THREE.Vector3(...network.r))<1e-8);assert(network.returnPath.getPoint(0).distanceTo(new THREE.Vector3(...network.r))<1e-8);assert(network.returnPath.getPoint(1).distanceTo(new THREE.Vector3(...network.d))<1e-8);
 for(let f=0;f<3181;f++){pose(f);const state=w.transport(f);if(!state.route)continue;const route=state.route==='out'?network.outPath:network.returnPath;assert(w.hero.position.distanceTo(route.getPoint(state.p))<1e-8);assert(w.hero.quaternion.clone().invert().multiply(w.paper.quaternion).toArray().every(Number.isFinite));}
});
test('same carrier and letter move continuously across all beat/route/dock boundaries',()=>{
 let prevH,prevP;const heroID=w.hero.uuid,paperID=w.paper.uuid;for(let f=0;f<3181;f++){pose(f);assert.equal(w.hero.uuid,heroID);assert.equal(w.paper.uuid,paperID);if(prevH){assert(w.hero.position.distanceTo(prevH)<1.5,'carrier jump '+f);assert(w.paper.position.distanceTo(prevP)<1.7,'letter jump '+f);}prevH=w.hero.position.clone();prevP=w.paper.position.clone();}
});
test('global seeking reproduces every mesh matrix, including traffic, paper, lids, tool, marker and gates',()=>{
 for(const s of shots){const f=Math.floor((s.startFrame+s.endFrame)/2),a=matrices(f);matrices(0);matrices(3180);matrices(2275);assert.deepEqual(matrices(f),a,s.id);}
});
test('history and modern comparisons are physical exhibits, not intercity pipes or false period phones',()=>{
 assert.equal(w.exhibits.name,'public-history-exhibit');assert.equal(w.modern.root.name,'then-and-now-annex');assert.equal(w.model.root.name,'planning-table');assert.equal(w.network.branchEdges.length,4);assert(w.modern.root.position.x>w.receive.root.position.x);assert(w.plant.engineRoot.position.y<0);
});
test('locked narration, audio rate, duration, SFX and script bytes remain exactly R04',()=>{
 for(const n of ['project.json','script.json','audio-settings.json','sfx-plan.json'])assert.equal(fs.readFileSync(new URL(n,import.meta.url),'utf8'),fs.readFileSync(new URL('review/revision-04/'+n+'.txt',import.meta.url),'utf8'),n);
});
test('tracked carrier is framed at tunnel key poses and final arrival; jam stops before the closed gate',()=>{
 for(const f of [115,352,1196,2108,2130,2180,2230,3162]){pose(f);const b=new THREE.Box3().setFromObject(w.hero);for(const x of[b.min.x,b.max.x])for(const y of[b.min.y,b.max.y])for(const z of[b.min.z,b.max.z]){const p=new THREE.Vector3(x,y,z).project(camera);assert(Math.abs(p.x)<.96&&p.y<.72&&p.y>-.78,'hero framing '+f);}}
 for(let f=2152;f<2252;f++){pose(f);const b=new THREE.Box3().setFromObject(w.hero);assert(b.min.x>.02,'carrier penetrates closed gate '+f);assert(b.min.x<.12,'carrier too far from gate '+f);}
});

test('districts are genuinely separated without scaling the people and task props',()=>{
 assert.equal(DISTRICT_SEPARATION.stationDistance,48);assert(DISTRICT_SEPARATION.minimumSurfaceLocationDistance>=15);assert.equal(DISTRICT_SEPARATION.airPlantToRepair,48);
 for(const key of ['dispatch','receive'])assert.deepEqual(w[key].root.position.toArray(),DISTRICTS[key]);
 assert.deepEqual(w.model.root.position.toArray(),DISTRICTS.planning);assert.deepEqual(w.exhibits.position.toArray(),DISTRICTS.history);assert.deepEqual(w.modern.root.position.toArray(),DISTRICTS.modern);assert.deepEqual(w.plant.engineRoot.position.toArray(),DISTRICTS.airPlant);
 for(const o of [w.dispatch.root,w.receive.root,w.dispatch.actor.root,w.receive.actor.root,w.hero,w.paper,w.plant.engineRoot])assert.deepEqual(o.scale.toArray(),[1,1,1]);
 assert(w.network.outPath.getLength()>65);assert(w.network.returnPath.getLength()>70);assert(w.ground.houses.length>=30);
});
test('each remote district has distinct batched furnishing and permanent architecture',()=>{
 assert(w.detailGroups.length>=8);for(const name of ['r06-outgoing-furniture','r06-incoming-furniture','r06-planning-courtyard','r06-air-plant-workshop','r06-repair-equipment','r06-communications-workspace','r06-archive','r06-modern-furniture'])assert(w.detailGroups.some(g=>g.name===name),name);
 // Caption-only revision removes sign planes; each district still has at least
 // three material-batched meshes of real furniture/architecture, not text cards.
 assert.equal(w.postalHall.children.length,5);for(const g of w.detailGroups){let meshes=0;g.traverse(o=>{if(o.isMesh)meshes++;});assert(meshes>=3,g.name);}
});

test('R07 expansion adds connected depth, canal bridges, rear neighborhoods and freight yard without replacing locations',()=>{
 assert.equal(w.expansion.extent.width,224);assert.equal(w.expansion.extent.depth,122);assert.equal(w.expansion.bridges.length,3);assert(w.expansion.regions.length>40);assert.equal(w.expansion.park.name,'r07-riverfront-park');assert.equal(w.expansion.freight.name,'r07-freight-yard');
 for(const g of w.ground.base.children){if(!g.name.startsWith('road-section-'))continue;g.traverse(o=>{if(o.isMesh&&o.material?.color?.getHex()===0x8d7660){const b=new THREE.Box3().setFromObject(o);assert(b.max.y<-3.9,'soil top z-fights service floor');}});}
});
test('R07 dense route anchors keep the complete travelling carrier framed through exposed tunnel passages',()=>{
 for(const [a,b] of [[100,138],[1020,1060],[1175,1220],[2090,2140]])for(let f=a;f<=b;f++){
  pose(f);const box=new THREE.Box3().setFromObject(w.hero);for(const x of[box.min.x,box.max.x])for(const y of[box.min.y,box.max.y])for(const z of[box.min.z,box.max.z]){const p=new THREE.Vector3(x,y,z).project(camera);assert(Math.abs(p.x)<.96&&p.y<.72&&p.y>-.78,'tunnel carrier '+f);}
 }
});
