// Actual native 2D browser/export integration. Tone fixtures are NOT speech/approval.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {ROOT} from '../tools/server.mjs';
import {schema} from '../tools/contracts.mjs';
import {hash} from '../tools/projects.mjs';
import {inspectProject,withBrowser,render,qa,execute} from '../tools/production.mjs';
const dir=await fs.mkdtemp(path.join(ROOT,'examples','canvas-pipeline-'));
const p={...schema(),id:'canvas-pipeline',style:'canvas-2d',width:160,height:284,durationFrames:30,shots:[{id:'opening',startFrame:0,endFrame:15},{id:'payoff',startFrame:15,endFrame:30}]};
let result;
try{
 await fs.cp(path.join(ROOT,'templates/canvas-2d'),dir,{recursive:true});
 const put=(name,data)=>fs.writeFile(path.join(dir,name),data);
 await put('project.json',JSON.stringify(p));
 const original=await fs.readFile(path.join(dir,'film.js'),'utf8');
 const source=original+`\nscene.shots[0].endFrame=15;const opening=scene.shots[0];scene.shots.push({...opening,id:'payoff',startFrame:15,endFrame:30,frame(t,c){return opening.frame(t,c).map(s=>s.id==='moving-disc'?{...s,fill:'#eb6655'}:s);}});scene.audio={events:[{t:.15,name:'boing'}],beds:[],music:{on:false}};\n`;
 await put('film.js',source);
 const inspected=await inspectProject(dir,p);assert(inspected.pixelDeterministic);
 const media=await withBrowser(dir,async page=>page.evaluate(async()=>{
  const image=new Image();image.src='/_assets/fixtures/color-target.png';await image.decode();
  const c=document.createElement('canvas');c.width=96;c.height=96;const ctx=c.getContext('2d');ctx.drawImage(image,0,0);
  const audioContext=new OfflineAudioContext(1,48000,48000),response=await fetch('/_assets/fixtures/sync-marker.wav');
  const decoded=await audioContext.decodeAudioData(await response.arrayBuffer());
  let invalidTime=false,invalidFrame=false;try{animations.draw(1);}catch{invalidTime=true;}try{animations.inspect(-1);}catch{invalidFrame=true;}
  return {pngDimensions:[image.naturalWidth,image.naturalHeight],pngCorner:[...ctx.getImageData(0,0,1,1).data],wavChannels:decoded.numberOfChannels,wavSamples:decoded.length,wavRate:decoded.sampleRate,wavPeak:Math.max(...decoded.getChannelData(0)),invalidTime,invalidFrame};
 }));
 assert.deepEqual(media.pngDimensions,[96,96]);assert.deepEqual(media.pngCorner,[23,63,95,255]);assert.equal(media.wavChannels,1);assert.equal(media.wavSamples,48000);assert.equal(media.wavRate,48000);assert(media.wavPeak>.05);assert(media.invalidTime&&media.invalidFrame);
 const silent=await render(dir,p);assert.equal(silent.audioMode,'silent');assert((await qa(dir,p,{mode:'preview',expectedAudio:'silent'})).passed);
 const sound=await render(dir,p,{previewAudio:'soundtrack',overwrite:true});assert((await qa(dir,p,{mode:'preview',expectedAudio:'soundtrack'})).passed);assert.equal(sound.audioCues.events[0].name,'boing');
 const target=path.join(dir,'output/preview.mp4');
 await put('film.js',source.replace("events:[{t:.15,name:'boing'}]",'events:[]'));
 await assert.rejects(render(dir,p,{previewAudio:'soundtrack',overwrite:true}),/Silent\/nonfinite mix/);
 assert.equal(hash(await fs.readFile(target)),sound.videoHash);
 await put('film.js',source.replace('endFrame=15','endFrame=14'));
 await assert.rejects(inspectProject(dir,p),/shot differs from manifest/);
 await put('film.js',source.replace("subject:true,x:.5", "subject:true,x:NaN+ .5"));
 await assert.rejects(inspectProject(dir,p),/Invalid Canvas geometry/);
 await put('film.js',source.replace("subject:true,x:.5", "subject:true,x:3+ .5"));
 await assert.rejects(inspectProject(dir,p),/subject outside frame/);
 await put('film.js',source.replace('subject:true','subject:false'));
 await assert.rejects(inspectProject(dir,p),/No active Canvas subject marks/);
 await put('film.js',source);
 p.voice='fixture.wav';p.words='words.json';await put('project.json',JSON.stringify(p));await put('script.json','["Fixture"]');await put('words.json','[{"w":"Fixture","s":0.05,"e":0.8}]');
 await execute('ffmpeg',['-v','error','-y','-f','lavfi','-i','sine=frequency=220:duration=1','-ar','48000','-ac','2',path.join(dir,p.voice)]);
 const narration=await render(dir,p,{previewAudio:'narration',overwrite:true});assert.deepEqual(narration.audioCues.events,[]);assert((await qa(dir,p,{mode:'preview',expectedAudio:'narration'})).passed);
 const mixed=await render(dir,p,{previewAudio:'mix',overwrite:true});assert.equal(mixed.audioCues.events.length,1);assert((await qa(dir,p,{mode:'preview',expectedAudio:'mix'})).passed);
 await assert.rejects(render(dir,p,{final:true}),/Missing or stale approval: topic/);await assert.rejects(fs.stat(path.join(dir,'.approvals.json')),/ENOENT/);
 result={passed:true,kind:'Actual native 2D/codec/mixer and curated-media decoding diagnostics; synthetic tone is NOT speech, listening/creative acceptance or final approval',dimensions:[160,284],shots:2,sampledFrames:inspected.frames.map(r=>r.frame),actualSeekPixelsEqual:inspected.pixelDeterministic,inspectionWarnings:inspected.frames.flatMap(r=>r.warnings),previewModesPassed:['silent','soundtrack','narration','mix'],measuredSpeechAccepted:false,emptySoundtrackRejected:true,previousOutputPreserved:true,timelineMismatchRejected:true,nonfiniteShapeRejected:true,outsideSubjectRejected:true,missingSubjectsRejected:true,finalGateStillRequired:true,noApprovalsCreated:true,media};
}finally{await fs.rm(dir,{recursive:true,force:true});}
await fs.writeFile(path.join(ROOT,'docs/evidence/canvas-pipeline.json'),JSON.stringify({at:new Date().toISOString(),...result},null,2)+'\n');console.log(JSON.stringify(result,null,2));
