#!/usr/bin/env node
/** Read-only third-pass diagnostics. Bundled Three.js scene graphs, not WebGL.
 * Canvas is stubbed ONLY for procedural texture creation; no raster/style/layout
 * correctness is inferred from this stub. Prints defects, not acceptance passes.
 * Run: node analysis/review-scenes.mjs
 */
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import * as T from '../Animation/engine/vendor/three.module.js';
import {buildMammothPlains} from '../Animation/projects/beringia-crossing/world/mammoth-plains.js';
import {buildKelpForest} from '../Animation/projects/beringia-crossing/world/kelp-forest.js';
import {buildBeringStrait} from '../Animation/projects/beringia-crossing/world/bering-strait.js';
import {groundTexture, kelp} from '../Animation/projects/beringia-crossing/world/common.js';
import {buildShots} from '../Animation/projects/beringia-crossing/direction/timeline.js';
import {boat} from '../Animation/projects/aral-sea/world/boat.js';
import {buildFishing} from '../Animation/projects/aral-sea/world/inserts/fishing.js';
import {buildLock} from '../Animation/projects/aral-sea/world/inserts/lock.js';
import {traffic} from '../Animation/projects/carrington-event/world/vehicles.js';

const invalidColorCandidates=[];
const context=new Proxy({
  createRadialGradient:()=>({addColorStop(){}}),
  createLinearGradient:()=>({addColorStop(){}}),
  measureText:s=>({width:s.length*14}),
}, {get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>{
  if(k==='fillStyle'&&typeof v==='string'&&v.startsWith('rgba(#'))invalidColorCandidates.push(v);
  o[k]=v;return true;
}});
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>context})};
const n=JSON.parse(fs.readFileSync(fileURLToPath(new URL('../Animation/projects/beringia-crossing/narration.json',import.meta.url))));
const shots=buildShots(n),results={};
function siteTime(name){const s=shots.find(s=>s.scene===name);return {s,t:(s.start+s.end)/2};}
function positions(xs){return xs.map(o=>o.position.toArray());}
function bounds(mesh){mesh.geometry.computeBoundingBox();return mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld);}
function meshWithColor(root,color){let found;root.traverse(o=>{if(o.isMesh&&o.material.color?.getHex()===color)found=o;});if(!found)throw Error(`Missing mesh color ${color}`);return found;}

// Inspect actual predator groups constructed by the production scene builder.
const plains=buildMammothPlains(new T.Scene(),n);
const predatorRoot=plains.root.children.find(o=>o.isGroup&&o.children.length===6&&o.children.slice(0,4).every(g=>g.scale.x===.85));
if(!predatorRoot)throw Error('Predator root identification changed');
const before=positions(predatorRoot.children),p=siteTime('mammoth-plains');plains.update(p.t,p.s);
results.predators={t:p.t,before,after:positions(predatorRoot.children),reported:6,
 uniqueTransforms:new Set(predatorRoot.children.map(g=>JSON.stringify([g.position.toArray(),g.quaternion.toArray(),g.scale.toArray()]))).size};

const forest=buildKelpForest(new T.Scene(),n),k=siteTime('kelp-forest');forest.update(k.t,k.s);forest.root.updateMatrixWorld(true);
const floor=forest.root.children.find(o=>o.geometry?.type==='PlaneGeometry'&&o.position.y===-4);
const kelpRoot=forest.root.children.find(o=>o.isGroup&&o.children.length===48);
const bubbles=forest.root.children.find(o=>o.isPoints),bp=bubbles.geometry.attributes.position;
let outside=0;for(let i=0;i<bp.count;i++)if(Math.abs(bp.getX(i))>60||Math.abs(bp.getZ(i))>30)outside++;
results.kelpForest={t:k.t,floorY:floor.position.y,kelpRootY:kelpRoot.position.y,
 firstStrandRoot:kelpRoot.children[0].getWorldPosition(new T.Vector3()).toArray(),
 bubbleCount:bp.count,bubblesOutsideFloorXZ:outside};
// Two geometric endpoints of one real strand versus its actual top ball.
const single=kelp(new T.Scene(),0,0,10,1);single.update(1);single.group.updateMatrixWorld(true);
const strand=single.group.children.find(o=>o.geometry?.type==='CylinderGeometry'),top=single.group.children.find(o=>o.geometry?.type==='SphereGeometry');
const strandBottom=new T.Vector3(0,-.5,0).applyMatrix4(strand.matrixWorld),strandTop=new T.Vector3(0,.5,0).applyMatrix4(strand.matrixWorld);
results.kelpSway={t:1,bottom:strandBottom.toArray(),top:strandTop.toArray(),cap:top.getWorldPosition(new T.Vector3()).toArray(),
 capGap:strandTop.distanceTo(top.getWorldPosition(new T.Vector3()))};

const strait=buildBeringStrait(new T.Scene(),n),st=siteTime('bering-strait');strait.update(st.t,st.s);
const floes=strait.root.children.find(o=>o.isGroup&&o.children.length===12&&o.children.every(g=>g.isGroup&&g.children.length===1));
if(!floes)throw Error('Floe root identification changed');
// Cliffs occupy x=[-60,-30] or [30,60], z=[-10,10].
const grounded=floes.children.filter(f=>f.position.x>=-60&&f.position.x<=-30&&Math.abs(f.position.z)<=10);
results.strait={t:st.t,waterXZ:{x:[-45,45],z:[-22,22]},floeCenters:positions(floes.children),
 floeCentersOutsideWater:floes.children.filter(f=>Math.abs(f.position.x)>45).length,
 floeCentersInsideLeftCliff:grounded.map(f=>f.position.toArray())};

// Batch retains different material bins; compare actual hull and deck vertices.
const vessel=boat(new T.Scene(),{rust:false});vessel.updateWorldMatrix(true,true);
const hull=meshWithColor(vessel,0x315e65),deck=meshWithColor(vessel,0x9c896a),hb=bounds(hull),db=bounds(deck);
results.boatDeck={hullZ:[hb.min.z,hb.max.z],deckZ:[db.min.z,db.max.z],deckY:db.min.y,
 sternDeckOverhang:db.max.z-hb.max.z,bowDeckShortfall:db.min.z-hb.min.z};

const fishing=buildFishing(new T.Scene());fishing.update(280);fishing.root.updateMatrixWorld(true);
const fisher=fishing.actors[0],feet=fisher.legs.map(l=>l.foot.getWorldPosition(new T.Vector3()).toArray());
const fishingDeck=meshWithColor(fisher.root.parent,0x9c896a),fd=bounds(fishingDeck);
const fhull=meshWithColor(fisher.root.parent,0x315e65),fbb=bounds(fhull);
results.fisher={t:280,root:fisher.root.getWorldPosition(new T.Vector3()).toArray(),feet,
 deckY:fd.min.y,deckMinusFootCenters:feet.map(v=>fd.min.y-v[1]),hullBottomY:fbb.min.y};

const lock=buildLock(new T.Scene());lock.update(270);lock.root.updateMatrixWorld(true);
const gates=[];lock.root.traverse(o=>{if(o.isMesh&&o.material.color?.getHex()===0x5b6f63){const b=bounds(o);gates.push({x:[b.min.x,b.max.x],y:[b.min.y,b.max.y],z:[b.min.z,b.max.z]});}});
gates.sort((a,b)=>a.x[0]-b.x[0]);
results.lockGates={gates,wallInnerX:[-6.2,6.2],centerOpening:gates[1].x[0]-gates[0].x[1],
 leftOpening:gates[0].x[0]+6.2,rightOpening:6.2-gates[1].x[1],
 note:'Production update never moves or rotates either gate leaf.'};

const fleet=traffic(new T.Scene()),lap=fleet.path.getLength()/3.6,epsilon=1e-5;
results.trafficWrap={lapSeconds:lap,samples:[]};
for(const i of [0,3]){
 const t=lap*(1-i/fleet.fleet.length),v=fleet.fleet[i];
 fleet.update(t-epsilon);const beforeWheel=v.wheels[0].quaternion.clone(),beforeCar=v.root.position.clone();
 fleet.update(t+epsilon);
 results.trafficWrap.samples.push({vehicle:i,radius:v.radius,t,rootDisplacement:beforeCar.distanceTo(v.root.position),
  wheelAngleJumpDegrees:beforeWheel.angleTo(v.wheels[0].quaternion)*180/Math.PI});
}

groundTexture('sand');results.groundTexture={invalidRgbaHexAssignments:invalidColorCandidates.length,
 example:invalidColorCandidates[0],note:'String capture only; invalid rgba(hex,alpha) follows CSS syntax, not this Canvas stub.'};
console.log(JSON.stringify(results,null,2));
