// Optional real browser/codec/mixer test. Synthetic tone is NOT narrated speech or human acceptance.
// No approvals are created: previews must work before the final production gates.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {ROOT} from '../tools/server.mjs';
import {schema} from '../tools/contracts.mjs';
import {hash} from '../tools/projects.mjs';
import {render,qa,execute} from '../tools/production.mjs';
const dir=await fs.mkdtemp(path.join(ROOT,'examples','preview-audio-test-'));
const p={...schema(),id:'preview-audio-test',width:160,height:284,durationFrames:30,voice:null,words:null,shots:[{id:'test',startFrame:0,endFrame:30}]};
const target=path.join(dir,'output/preview.mp4'),metadata=path.join(dir,'output/preview.render.json');
const put=async(name,data)=>fs.writeFile(path.join(dir,name),data);
const audioHash=async()=>String((await execute('ffmpeg',['-v','error','-i',target,'-map','0:a:0','-f','hash','-hash','sha256','pipe:1'])).stdout).trim();
let result;
try{
 await put('project.json',JSON.stringify(p));
 await fs.copyFile(path.join(ROOT,'templates/dimensional/index.html'),path.join(dir,'index.html'));
 await put('script.json','["Fixture"]');
 await put('film.js',`import {THREE,run} from 'engine/core.js';
const scene=new THREE.Scene();scene.background=new THREE.Color(0x4a697e);
const camera=new THREE.PerspectiveCamera(45,160/284,.1,100);camera.position.set(0,0,4);
const cube=new THREE.Mesh(new THREE.BoxGeometry(.8,.8,.8),new THREE.MeshNormalMaterial());scene.add(cube);
const stage={scene,camera,paint:false,mood:{},moodName:'day'};
run({shots:[{start:0,end:1,stage,bed:'none',marks:{cube:{get:()=>cube.position.clone(),size:1}},update(t){cube.rotation.set(t*2,t*3,0);}}],music:{on:true,bpm:112,seed:7}});
`);
 const silent=await render(dir,p);assert.equal(silent.audioMode,'silent');
 const silentQA=await qa(dir,p,{mode:'preview',expectedAudio:'silent'});assert(silentQA.passed);assert.equal(silentQA.loudness,null);
 // Music-only and SFX-only previews must work without any narration/word files.
 const musicFilm=await fs.readFile(path.join(dir,'film.js'),'utf8');
 const soundtrack=await render(dir,p,{previewAudio:'soundtrack',overwrite:true});
 const soundtrackQA=await qa(dir,p,{mode:'preview',expectedAudio:'soundtrack'});assert(soundtrackQA.passed);assert(soundtrackQA.loudness);
 assert.equal(soundtrack.audioMode,'soundtrack');assert.equal(p.voice,null);assert.equal(p.words,null);
 assert(!(await fs.readdir(dir)).some(n=>n.endsWith('.wav')||n==='words.json'));
 const noSoundFilm=musicFilm.replace('music:{on:true,bpm:112,seed:7}', 'music:{on:false}');
 await put('film.js',noSoundFilm);
 await assert.rejects(render(dir,p,{previewAudio:'soundtrack',overwrite:true}),/Silent\/nonfinite mix/);
 assert.equal(hash(await fs.readFile(target)),soundtrack.videoHash);
 await put('film.js',noSoundFilm.replace('music:{on:false}', "music:{on:false},sound:[[0.1,'boing']]"));
 const sfx=await render(dir,p,{previewAudio:'soundtrack',overwrite:true});
 const sfxQA=await qa(dir,p,{mode:'preview',expectedAudio:'soundtrack'});assert(sfxQA.passed);assert.equal(sfx.audioCues.events[0].name,'boing');
 await put('film.js',noSoundFilm.replace('music:{on:false}', "music:{on:false},sound:[[0.1,'not-a-sound']]"));
 await assert.rejects(render(dir,p,{previewAudio:'soundtrack',overwrite:true}),/Unknown\/wrong-kind event/);
 assert.equal(hash(await fs.readFile(target)),sfx.videoHash);await put('film.js',musicFilm);
 await assert.rejects(render(dir,p,{previewAudio:'narration',overwrite:true}),/real voice path/);
 await assert.rejects(render(dir,p,{final:true}),/Missing or stale approval: topic/);
 p.voice='fixture.wav';p.words='words.json';
 await put('project.json',JSON.stringify(p));await put('words.json','[{"w":"Fixture","s":0.1,"e":0.9}]');
 await execute('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','lavfi','-i','sine=frequency=220:duration=1','-ar','48000','-ac','2',path.join(dir,p.voice)]);
 const voiceBytes=await fs.readFile(path.join(dir,p.voice));
 const narration=await render(dir,p,{previewAudio:'narration',overwrite:true});assert.equal(narration.audioMode,'narration');assert.equal(narration.audioCues.music.on,false);assert.deepEqual(narration.audioCues.events,[]);
 const narrationQA=await qa(dir,p,{mode:'preview',expectedAudio:'narration'});assert(narrationQA.passed);assert(narrationQA.loudness);
 const narrationHash=await audioHash();
 await assert.rejects(render(dir,p,{previewAudio:'narration'}),/Output exists/);
 await assert.rejects(qa(dir,p,{mode:'preview',expectedAudio:'mix'}),/Audio selection differs/);
 // Remove audio but update the untrusted file-hash record so this specifically tests the audio contract.
 const originalVideo=await fs.readFile(target),originalRecord=await fs.readFile(metadata);
 const stripped=path.join(dir,'output/stripped.mp4');
 await execute('ffmpeg',['-v','error','-y','-i',target,'-map','0:v:0','-c:v','copy','-an',stripped]);
 await fs.rename(stripped,target);await fs.writeFile(metadata,JSON.stringify({...narration,videoHash:hash(await fs.readFile(target))}));
 await assert.rejects(qa(dir,p,{mode:'preview',expectedAudio:'narration'}),/Required audio missing/);
 await fs.writeFile(target,originalVideo);await fs.writeFile(metadata,originalRecord);
 await put('script.json','["Changed"]');await assert.rejects(qa(dir,p,{mode:'preview'}),/Stale source fingerprint/);await put('script.json','["Fixture"]');
 // Input duration mismatch must fail before capture and preserve prior named output.
 await execute('ffmpeg',['-v','error','-y','-f','lavfi','-i','sine=frequency=220:duration=0.1','-ar','48000','-ac','2',path.join(dir,p.voice)]);
 await assert.rejects(render(dir,p,{previewAudio:'mix',overwrite:true}),/Voice duration differs/);
 assert.equal(hash(await fs.readFile(target)),narration.videoHash);await put(p.voice,voiceBytes);
 const mixed=await render(dir,p,{previewAudio:'mix',overwrite:true});assert.equal(mixed.audioMode,'mix');assert.equal(mixed.audioCues.music.on,true);
 const mixQA=await qa(dir,p,{mode:'preview',expectedAudio:'mix'});assert(mixQA.passed);assert(mixQA.loudness);
 assert.notEqual(await audioHash(),narrationHash,'Full mix must contain authored music absent in narration-only mode');
 // Silent narration must fail the mixer, without promoting over an earlier valid render.
 await execute('ffmpeg',['-v','error','-y','-f','lavfi','-i','anullsrc=r=48000:cl=stereo','-t','1',path.join(dir,p.voice)]);
 await assert.rejects(render(dir,p,{previewAudio:'narration',overwrite:true}),/silent or nonfinite/i);
 assert.equal(hash(await fs.readFile(target)),mixed.videoHash);await put(p.voice,voiceBytes);
 assert(!(await fs.readdir(path.join(dir,'output'))).some(n=>n.startsWith('.render-')),'Owned scratch directories must be cleaned');
 await assert.rejects(fs.stat(path.join(dir,'.approvals.json')),/ENOENT/);
 result={passed:true,kind:'Synthetic browser/codec/mixer plumbing only, NOT measured speech, visual/listening acceptance or production approval',frames:30,dimensions:[160,284],silentWithoutVoice:true,musicWithoutVoice:true,sfxWithoutVoice:true,emptySoundtrackRejected:true,unknownSoundRejected:true,narrationOnly:true,fullMix:true,distinctMixedAudio:true,missingVoiceRejected:true,requestedAudioMissingRejected:true,wrongAudioSelectionRejected:true,staleSourcesRejected:true,durationMismatchRejected:true,silentVoiceRejected:true,overwriteGuard:true,previousOutputPreservedOnFailure:true,scratchCleanup:true,noApprovalsCreated:true,finalGateStillRequired:true,narrationLoudness:narrationQA.loudness,mixLoudness:mixQA.loudness};
}finally{await fs.rm(dir,{recursive:true,force:true});}
await fs.writeFile(path.join(ROOT,'docs/evidence/preview-audio-pipeline.json'),JSON.stringify({at:new Date().toISOString(),...result},null,2)+'\n');
console.log(JSON.stringify(result,null,2));
