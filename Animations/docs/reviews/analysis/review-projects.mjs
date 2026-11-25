#!/usr/bin/env node
/** Fourth-pass read-only diagnostics. No browser, downloaded packages or media.
 * Texture Canvas calls are stubbed; road checks use actual Three.js geometry.
 * Prints observations, not acceptance-test passes. node analysis/review-projects.mjs
 */
import fs from 'node:fs';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import * as T from '../Animation/engine/vendor/three.module.js';
import {kit,batchStatic} from '../Animation/projects/black-box-journey/art.js';
import {buildInfrastructure,roadDistance} from '../Animation/projects/black-box-journey/environment/infrastructure.js';
import {populationPlan} from '../Animation/projects/black-box-journey/environment/vegetation.js';
import {segmentDistance2D} from '../Animation/projects/black-box-journey/environment/field.js';
import {validatePreviewReport} from '../Animation/projects/aral-sea/tools/validate-preview-report.mjs';
const read=p=>fs.readFileSync(fileURLToPath(new URL('../'+p,import.meta.url)),'utf8');
globalThis.document={createElement(){const canvas={width:0,height:0};const c=new Proxy({canvas,measureText:t=>({width:t.length*14}),createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}});canvas.getContext=()=>c;return canvas;}};
const results={};
const scene=new T.Scene(),roads=buildInfrastructure(scene,{...kit(),batchStatic});scene.updateMatrixWorld(true);
const segments=roads.curves.map(c=>c.getPoints(4000).map(p=>[p.x,p.z]));
const plan=populationPlan(),near=plan.trees.filter(p=>roadDistance(p.x,p.z)<40),hits=[];
const asphalt=roads.group.children.filter(o=>o.isMesh&&o.material.color?.getHexString()==='69746c');
if(asphalt.length!==2)throw Error('Expected two unbatched asphalt ribbons');
results.journeyRoadFaces=asphalt.map(mesh=>{const a=mesh.geometry.attributes.normal;let down=0,up=0;for(let i=0;i<a.count;i++){if(a.getY(i)<0)down++;if(a.getY(i)>0)up++;}return {vertices:a.count,downwardNormals:down,upwardNormals:up,materialSide:mesh.material.side,frontSide:T.FrontSide};});
for(const tree of near){
 let distance=Infinity;for(const route of segments)for(let j=1;j<route.length;j++)distance=Math.min(distance,segmentDistance2D(tree.x,tree.z,route[j-1],route[j]));
 if(distance<4.35){const ray=new T.Raycaster(new T.Vector3(tree.x,tree.y+40,tree.z),new T.Vector3(0,-1,0));const contacts=ray.intersectObjects(asphalt);
  const oldSide=asphalt[0].material.side;asphalt[0].material.side=T.DoubleSide;
  const footprint=ray.intersectObjects(asphalt);asphalt[0].material.side=oldSide;
  hits.push({...tree,polylineDistance:roadDistance(tree.x,tree.z),splineDistance:distance,
   rootXZOnFrontFaceFromAbove:contacts.length>0,rootXZOnDoubleSidedAsphalt:footprint.length>0,asphaltY:footprint[0]?.point.y});}
}
results.journeyRoadExclusion={trees:plan.trees.length,nearRoadCandidates:near.length,hits};
results.journeyTraffic=roads.vehicles.map((v,i)=>{
 roads.update(30);const before=v.mesh.position.clone(),nose=new T.Vector3(0,0,-1).applyQuaternion(v.mesh.quaternion);
 roads.update(30.01);const delta=v.mesh.position.clone().sub(before);
 return {vehicle:i,parameterSpeed:v.speed,displacement:delta.length(),noseDotMotion:nose.dot(delta.clone().normalize())};
});

const original=JSON.parse(read('Animation/projects/aral-sea/delivery/revision-2/browser-report.json'));
const stripped=structuredClone(original);stripped.samples=[];stripped.seeks=[];stripped.motion=[];stripped.mapViews=stripped.mapViews.slice(0,1);
const missingNumbers=structuredClone(stripped);missingNumbers.play={};missingNumbers.narrationOnly={};delete missingNumbers.maxShotSeconds;
results.previewValidation={original:validatePreviewReport(original),
 originalCounts:{samples:original.samples.length,seeks:original.seeks.length,motion:original.motion.length,mapViews:original.mapViews.length},
 removedCoverage:validatePreviewReport(stripped),missingPlaybackNumbers:validatePreviewReport(missingNumbers)};

// Execute the actual small playback block in a VM, not a rewritten simulation.
const studio=read('psychology-of-human-attraction/public/studio/main.js');
const block=studio.slice(studio.indexOf('let cur = 0, playing = false, last = 0;'),studio.indexOf('function post(m)'));
if(!block.includes('function play()')||!block.includes('function tick(ts)'))throw Error('Playback source block changed');
let pending=[],renders=[];const sandbox={DURATION:1233,requestAnimationFrame:fn=>pending.push(fn),post(){},render:t=>{renders.push(t);vm.runInContext(`cur=${JSON.stringify(t)}`,sandbox);}};
vm.createContext(sandbox);vm.runInContext(block,sandbox);vm.runInContext('play();play()',sandbox);
const counts=[];for(const timestamp of [1000,1016,1032]){const current=pending;pending=[];const before=renders.length;current.forEach(fn=>fn(timestamp));counts.push({timestamp,callbacks:current.length,renders:renders.length-before,nextCallbacks:pending.length});}
results.studioRepeatedPlay={frames:counts,note:'Shared timestamp state means duplicate render loops, not twice-speed playback.'};
const benchmark=read('Animation/projects/aral-sea/tools/bench-pipeline.mjs');
const wait=benchmark.match(/await new Promise\(r=>ff\.on\('exit',r\)\);/)?.[0];
if(!wait)throw Error('Benchmark encoder-wait source changed');
results.benchmarkNonzeroExit=await vm.runInNewContext(`(async()=>{${wait}return {continuedAfterExit1:true};})()`,{ff:{on(event,fn){if(event!=='exit')throw Error(event);fn(1);}}});
console.log(JSON.stringify(results,null,2));
