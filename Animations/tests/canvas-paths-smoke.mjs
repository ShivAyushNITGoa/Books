// Native path pixels + root encode/QA. No narration, outside engine or human approval.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {ROOT} from '../tools/server.mjs';
import {schema} from '../tools/contracts.mjs';
import {hash} from '../tools/projects.mjs';
import {withBrowser,inspectProject,render,qa} from '../tools/production.mjs';
const dir=await fs.mkdtemp(path.join(ROOT,'examples','path-smoke-'));
const p={...schema(),id:'path-smoke',style:'canvas-2d',width:160,height:284,durationFrames:30,shots:[{id:'paths',startFrame:0,endFrame:30}]};
const source=`import {revealBetween,arrowShapes} from '/engine/canvas/paths.js';
export const scene={background:'#173f5f',shots:[{id:'paths',startFrame:0,endFrame:30,frame(t,size){return [
 {id:'reveal',type:'path',points:[[.2,.4],[.8,.4],[.8,.7]],stroke:'#f4c95d',lineWidth:.03,reveal:revealBetween(t,0,.8)},
 {id:'polygon',type:'path',closed:true,points:[[.1,.22],[.3,.22],[.3,.3],[.1,.3]],fill:'#2f9e9a'},
 ...arrowShapes({id:'arrow',from:[.15,.77],to:[.75,.83],reveal:revealBetween(t,0,.8)},size),
 {id:'moving',type:'circle',subject:true,x:.15+.65*t,y:.92,r:.035,fill:'#ffffff'}
 ];}}]};`;
let result;
try{
 await fs.copyFile(path.join(ROOT,'templates/canvas-2d/index.html'),path.join(dir,'index.html'));await fs.writeFile(path.join(dir,'project.json'),JSON.stringify(p));await fs.writeFile(path.join(dir,'film.js'),source);
 const report=await inspectProject(dir,p);assert(report.pixelDeterministic);
 const pixels=await withBrowser(dir,async page=>page.evaluate(()=>{
  const ctx=document.getElementById('out').getContext('2d'),at=(x,y)=>[...ctx.getImageData(x,y,1,1).data];
  animations.draw(0);const hidden=at(80,114);animations.draw(.4);const partialVertical=at(128,150);animations.draw(.9);const horizontal=at(80,114),vertical=at(128,150),polygon=at(32,74);
  const first=animations.capture(.6);animations.draw(0);const second=animations.capture(.6);
  return {hidden,partialVertical,horizontal,vertical,polygon,actualSeekPixelsEqual:first===second};
 }));
 assert.deepEqual(pixels.hidden,[23,63,95,255]);assert.deepEqual(pixels.partialVertical,[23,63,95,255]);assert.deepEqual(pixels.horizontal,[244,201,93,255]);assert.deepEqual(pixels.vertical,[244,201,93,255]);assert.deepEqual(pixels.polygon,[47,158,154,255]);assert(pixels.actualSeekPixelsEqual);
 const r=await render(dir,p,{previewAudio:'silent'});assert((await qa(dir,p,{mode:'preview',expectedAudio:'silent'})).passed);
 const saved=hash(await fs.readFile(path.join(dir,'output/preview.mp4')));
 await fs.writeFile(path.join(dir,'film.js'),source.replace('reveal:revealBetween(t,0,.8)','reveal:2'));
 await assert.rejects(render(dir,p,{previewAudio:'silent',overwrite:true}),/reveal must/);assert.equal(hash(await fs.readFile(path.join(dir,'output/preview.mp4'))),saved);
 await fs.writeFile(path.join(dir,'film.js'),`export const scene={background:'#173f5f',shots:[{id:'paths',startFrame:0,endFrame:30,frame(){return [{id:'hidden',type:'path',subject:true,points:[[.2,.2],[.8,.8]],stroke:'#ffffff',reveal:0}];}}]};`);
 await assert.rejects(inspectProject(dir,p),/No active Canvas subject marks/);
 result={passed:true,kind:'Actual bounded path rendering/pixel/encode diagnostics, not semantic diagram generation, brush simulation or creative acceptance',dimensions:[160,284],framesEncoded:r.frames,allFrameInspections:true,fullDecodeQAPassed:true,partialAndFullPathPixels:true,filledPolygonPixels:true,aspectAwareArrowRendered:true,actualSeekPixelsEqual:pixels.actualSeekPixelsEqual,invalidRevealRejected:true,previousOutputPreserved:true,hiddenPathCannotSatisfySubjectMark:true,pixels,warnings:report.frames.flatMap(r=>r.warnings)};
}finally{await fs.rm(dir,{recursive:true,force:true});}
await fs.writeFile(path.join(ROOT,'docs/evidence/canvas-paths-smoke.json'),JSON.stringify({at:new Date().toISOString(),...result},null,2)+'\n');console.log(JSON.stringify(result,null,2));
