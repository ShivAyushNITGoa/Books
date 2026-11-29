// Explicitly requested project-local review export, NOT approved production/final delivery.
// Existing final-render, measured-word and approval gates remain unchanged.
import fs from 'node:fs/promises';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';
import {withBrowser,execute} from '../../tools/production.mjs';
import {validateProject,validateInspection} from '../../tools/contracts.mjs';
import {validateCapture} from '../../tools/runtime-contract.mjs';
import {json,hash} from '../../tools/projects.mjs';
const dir=path.dirname(fileURLToPath(import.meta.url)),out=path.join(dir,'output');await fs.mkdir(out,{recursive:true});
const p=validateProject(await json(path.join(dir,'project.json'))),inputs=await json(path.join(dir,'review/inputs.json'));
const mix=await json(path.join(out,'revision-04-review-mix.json'));
if(inputs.sourceBinding!=='fa40fca89c3da863fb845ede43d03e6dbda617141afc57039c7aac5babea53ab'||inputs.audio.effectiveRateFactor!==1.1||inputs.audio.masterSHA256!=='96c15ed5d54e31958a473aecc0fc6c83c80d6b4902336a443e475914ab0e8058'||inputs.audio.preview||mix.voiceSourceSHA256!==inputs.audio.masterSHA256||mix.events.length!==25||p.shots.length!==105)throw Error('Export must use the requested restored older voice and current 105-shot version');
const target=path.join(out,'smog-revision-04-review.mp4');
try{await fs.stat(target);throw Error('Review export already exists; refusing overwrite');}catch(e){if(e.code!=='ENOENT')throw e;}
async function sources(){
 const files=[...Object.keys(inputs.sourceSHA256),'review-sfx.js','render-review.mjs','render-review-audio.py'];
 const result={};for(const f of files)result[f]=hash(await fs.readFile(path.join(dir,f)));
 for(const [f,h] of Object.entries(inputs.sourceSHA256))if(result[f]!==h)throw Error('Stale review input: '+f);
 const plan=await json(path.join(dir,'sfx-plan.json'));for(const a of Object.values(plan.assets))if(hash(await fs.readFile(path.join(dir,a.url)))!==a.sha256)throw Error('Changed SFX asset');
 if(hash(await fs.readFile(path.join(out,mix.mix)))!==mix.mixSHA256)throw Error('Changed audio mix');
 return result;
}
const sourceHashes=await sources(),begin=Date.now();let enc,done,encoderError,lastReport=0;
let frames=0,warnings=[];
async function progress(stage,extra={}){
 const elapsedSeconds=(Date.now()-begin)/1000;
 const row={kind:'requested-review-render-progress',stage,frames,totalFrames:p.durationFrames,percent:Math.round(frames/p.durationFrames*1000)/10,elapsedSeconds,estimatedRemainingSeconds:frames?Math.round(elapsedSeconds/frames*(p.durationFrames-frames)):null,...extra};
 await fs.writeFile(path.join(out,'render-progress.json'),JSON.stringify(row,null,2)+'\n');console.log(JSON.stringify(row));
}
const silent=path.join(out,'revision-04-frames.partial.mp4'),candidate=path.join(out,'revision-04-mux.partial.mp4');
try{
 await progress('starting');
 await withBrowser(dir,async page=>{
  enc=spawn(process.env.FFMPEG_PATH||'ffmpeg',['-hide_banner','-loglevel','error','-n','-f','image2pipe','-vcodec','mjpeg','-framerate',String(p.fps),'-i','pipe:0','-an','-c:v','libx264','-crf','18','-preset','medium','-pix_fmt','yuv420p','-frames:v',String(p.durationFrames),silent],{stdio:['pipe','ignore','pipe']});
  let stderr='';enc.stderr.on('data',b=>stderr=(stderr+b).slice(-6000));enc.stdin.on('error',e=>{encoderError=e;});
  done=new Promise((resolve,reject)=>{enc.once('error',reject);enc.once('close',code=>code===0?resolve():reject(Error('Encoder exited '+code+': '+stderr)));});done.catch(e=>{encoderError=e;});
  for(let i=0;i<p.durationFrames;i++){
   if(encoderError)throw encoderError;
   const {inspection,data}=await page.evaluate(({frame,fps})=>({inspection:window.animations.inspect(frame),data:window.animations.capture(frame/fps,1)}),{frame:i,fps:p.fps});
   validateInspection(inspection,i);warnings.push(...inspection.warnings.map(message=>({frame:i,message})));
   const bytes=validateCapture(data);
   if(!enc.stdin.write(bytes))await Promise.race([once(enc.stdin,'drain'),done.then(()=>{throw Error('Encoder closed early');})]);
   frames=i+1;
   if(frames%120===0||Date.now()-lastReport>=20000||frames===p.durationFrames){await progress('rendering-frames');lastReport=Date.now();}
  }
  enc.stdin.end();await done;
 });
 await progress('muxing-restored-narration-and-25-sfx');
 await execute('ffmpeg',['-hide_banner','-loglevel','error','-n','-i',silent,'-i',path.join(out,mix.mix),'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-t',String(p.durationFrames/p.fps),'-movflags','+faststart',candidate]);
 if(JSON.stringify(sourceHashes)!==JSON.stringify(await sources()))throw Error('Sources changed during export');
 await progress('validating-encoded-streams');
 const probe=JSON.parse((await execute('ffprobe',['-v','error','-count_frames','-show_streams','-show_format','-of','json',candidate])).stdout);
 const v=probe.streams.find(s=>s.codec_type==='video'),a=probe.streams.find(s=>s.codec_type==='audio');
 if(v?.codec_name!=='h264'||v.width!==p.width||v.height!==p.height||v.pix_fmt!=='yuv420p'||v.avg_frame_rate!=='30/1'||Number(v.nb_read_frames)!==p.durationFrames||a?.codec_name!=='aac'||a.channels!==2||Number(a.sample_rate)!==48000||Math.abs(Number(probe.format.duration)-p.durationFrames/p.fps)>.05)throw Error('Encoded stream specification mismatch');
 await progress('full-decode-check');await execute('ffmpeg',['-v','error','-xerror','-i',candidate,'-f','null','-']);
 const loud=(await execute('ffmpeg',['-hide_banner','-nostats','-i',candidate,'-vn','-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'])).stderr;
 const loudness=JSON.parse(loud.match(/\{[^{}]*"input_i"[^{}]*\}/s)[0]);
 if(Number(loudness.input_tp)>-.5)throw Error('Unsafe encoded true peak');
 await fs.rename(candidate,target);
 const report={kind:'requested-rendered-review-video',passed:true,video:path.basename(target),videoSHA256:hash(await fs.readFile(target)),bytes:(await fs.stat(target)).size,renderBinding:inputs.sourceBinding,sourceHashes,frames:p.durationFrames,fps:p.fps,width:p.width,height:p.height,durationSeconds:p.durationFrames/p.fps,voiceDurationSeconds:inputs.audio.durationSeconds,voiceSourceSHA256:mix.voiceSourceSHA256,narrationRateFromOriginal:inputs.audio.effectiveRateFactor,restoredOlderVoice:true,shots:p.shots.length,sfxEvents:mix.events.length,mixSHA256:mix.mixSHA256,fullDecodePassed:true,encodedAudioLoudness:loudness,probe,warnings,elapsedSeconds:(Date.now()-begin)/1000,productionApproved:false,measuredWordAligned:false,humanListeningAccepted:false,approvalGatesUnchanged:true,scope:'Review MP4 of the current estimated-timing version requested by the user, not an approved production final.'};
 await fs.writeFile(path.join(out,'revision-04-render-report.json'),JSON.stringify(report,null,2)+'\n');
 await fs.rm(silent);await progress('complete',{video:path.basename(target),bytes:report.bytes,sha256:report.videoSHA256});
}catch(e){await progress('failed',{error:e.stack||String(e)});throw e;}
finally{if(enc&&enc.exitCode===null){enc.stdin.destroy();enc.kill('SIGKILL');await done?.catch(()=>{});}}
