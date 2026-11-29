#!/usr/bin/env node
/** Final static/data/scene-graph checks, not browser/media acceptance tests. */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import * as T from '../Animation/engine/vendor/three.module.js';
import {validateProject,parseSrt} from '../Animation/engine/project.js';
import {validateStory} from '../Animation/story/engine/story.js';
import {buildFishMarket} from '../Animation/projects/aral-sea/world/inserts/fish-market.js';
import {buildGroundStation} from '../Animation/projects/aral-sea/world/inserts/ground-station.js';
import {buildCanalTree} from '../Animation/projects/aral-sea/world/inserts/canal-tree.js';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=p=>fs.readFileSync(path.join(root,p),'utf8'),json=p=>JSON.parse(read(p));
const ledger=json('analysis/file-coverage.json'),results={projects:[],subtitles:[],timelines:[],cameraTraces:[],actorSupport:[]};
for(const entry of ledger.files){
 const p=entry.path;
 if(p.endsWith('.json')){
  const data=json(p);
  if(p.endsWith('/project.json')&&data.version===1){validateProject(structuredClone(data));results.projects.push({path:p,validator:'classroom-v1',valid:true});}
  if(data.version==='story-v1'&&Array.isArray(data.scenes)){validateStory(structuredClone(data));results.projects.push({path:p,validator:'story-v1',valid:true});}
  if((p.endsWith('/narration.json')||p.endsWith('/timeline.json'))&&Array.isArray(data.chapters||data.segments)){
   const captions=data.captions||[],bad=captions.filter(c=>!Number.isFinite(c.start)||!Number.isFinite(c.end)||c.start<0||c.end<=c.start||c.end>data.duration+.001);
   results.timelines.push({path:p,duration:data.duration,fps:data.fps,frames:data.frames,
    frameDurationDelta:Math.abs(data.duration*data.fps-data.frames),captions:captions.length,invalidCaptionIntervals:bad.length,
    captionOverlaps:captions.filter((c,i)=>i&&c.start<captions[i-1].end-.001).length});
  }
  if(p.endsWith('/camera-trace.json')&&Array.isArray(data)){
   let nonfinite=0,nonincreasing=0,maxStep=0;for(let i=0;i<data.length;i++){const c=data[i];if(![...c.camera,...c.target,c.time].every(Number.isFinite))nonfinite++;
    if(i){if(c.time<=data[i-1].time)nonincreasing++;maxStep=Math.max(maxStep,Math.hypot(...c.camera.map((v,j)=>v-data[i-1].camera[j])));}}
   results.cameraTraces.push({path:p,frames:data.length,nonfinite,nonincreasing,maxPositionStep:maxStep});
  }
 }
 if(p.endsWith('.srt')){try{const cues=parseSrt(read(p));results.subtitles.push({path:p,parsedCues:cues.length,valid:true});}catch(error){results.subtitles.push({path:p,valid:false,error:error.message});}}
}
// Texture-only Canvas stub. No assertions about rasterized color/font appearance.
globalThis.document={createElement(){const canvas={width:0,height:0};const ctx=new Proxy({canvas,createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}}),measureText:s=>({width:s.length*14})},{get:(o,k)=>k in o?o[k]:()=>{}});canvas.getContext=()=>ctx;return canvas;}};
for(const [name,build] of [['fish-market',buildFishMarket],['ground-station',buildGroundStation],['canal-tree',buildCanalTree]]){
 const scene=new T.Scene(),site=build(scene);site.update(280);scene.updateMatrixWorld(true);
 const actorRoots=new Set(site.actors.map(a=>a.root)),solids=[];
 site.root.traverse(o=>{if(!o.isMesh||o.material.transparent||o.material.isShaderMaterial)return;for(let a=o;a;a=a.parent)if(actorRoots.has(a))return;solids.push(o);});
 for(const actor of site.actors){
  const feet=actor.legs.map(leg=>{
   const shoeBounds=new T.Box3().setFromObject(leg.foot),point=leg.foot.getWorldPosition(new T.Vector3());
   const bottom=shoeBounds.min.y,ray=new T.Raycaster(new T.Vector3(point.x,bottom+.0001,point.z),new T.Vector3(0,-1,0),0,5);
   const hit=ray.intersectObjects(solids,false)[0];
   return {bottomY:bottom,x:point.x,z:point.z,supportY:hit?.point.y,verticalGap:hit?bottom-hit.point.y:null};
  });
  results.actorSupport.push({site:name,actor:actor.id,t:280,rootY:actor.root.position.y,feet});
 }
}
fs.writeFileSync(path.join(root,'analysis/data-checks.json'),JSON.stringify(results,null,2)+'\n');
console.log(JSON.stringify(results,null,2));
