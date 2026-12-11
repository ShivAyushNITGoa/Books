import fs from 'node:fs/promises';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {chromium} from 'playwright';
import {serve,ROOT,resolveInside} from './server.mjs';
import {frameRange,validateInspection,validateProject} from './contracts.mjs';
import {RUNTIME_METHODS,validateRuntimeDescriptor,validateCapture,validateSeekEvidence} from './runtime-contract.mjs';
import {renderAudioMode,audioContract} from './render-options.mjs';
import {fingerprint,hash,json,requireApprovals,voiceEvidence} from './projects.mjs';
export function execute(command,args,{max=32*1024*1024}={}){
 return new Promise((resolve,reject)=>{
  const child=spawn(command==='ffmpeg'?(process.env.FFMPEG_PATH||command):command==='ffprobe'?(process.env.FFPROBE_PATH||command):command,args,{stdio:['ignore','pipe','pipe']});let out=[],err=[],bytes=0,killed=false;
  const timer=setTimeout(()=>{killed=true;child.kill('SIGKILL');},600000);
  child.stdout.on('data',b=>{bytes+=b.length;if(bytes>max){killed=true;child.kill('SIGKILL');}else out.push(b);});child.stderr.on('data',b=>{err.push(b);if(err.length>200)err.shift();});
  child.on('error',e=>{clearTimeout(timer);reject(e);});child.on('close',code=>{clearTimeout(timer);const stderr=Buffer.concat(err).toString();if(code!==0||killed)reject(Error(`${command} failed (${code}): ${stderr.slice(-6000)}`));else resolve({stdout:Buffer.concat(out),stderr});});
 });
}
export async function withBrowser(dir,fn){
 let server,browser;const errors=[];
 try{
  server=await serve(dir,{host:'0.0.0.0'});
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const page=await browser.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto(`http://127.0.0.1:${server.port}/?capture=1`,{waitUntil:'networkidle'});
  await page.waitForFunction(()=>window.animationsReady||window.animationsError,{},{timeout:600000});
  const failure=await page.evaluate(()=>window.animationsError);if(failure)throw Error(failure);
  const project=validateProject(await json(path.join(dir,'project.json')));
  const descriptor=await page.evaluate(methods=>{
   const a=window.animations,c=document.getElementById('out');
   return a?{version:a.version,style:a.style,duration:a.duration,width:c?.width,height:c?.height,methods:Object.fromEntries(methods.map(name=>[name,typeof a[name]==='function']))}:null;
  },RUNTIME_METHODS);
  validateRuntimeDescriptor(descriptor,project);
  const result=await fn(page);if(errors.length)throw Error('Browser errors: '+errors.join('\n'));return result;
 }finally{try{if(browser)await browser.close();}finally{if(server)await server.close();}}
}
export async function inspectProject(dir,p,{all=false}={}){
 return withBrowser(dir,async page=>{
  const frames=all?Array.from({length:p.durationFrames},(_,i)=>i):[...new Set(p.shots.flatMap(s=>[s.startFrame,Math.floor((s.startFrame+s.endFrame-1)/2),s.endFrame-1]))];
  const rows=[];
  for(const frame of frames){const r=await page.evaluate(f=>window.animations.inspect(f),frame);validateInspection(r,frame);rows.push(r);}
  // Evaluate the same frame before/after a seek to zero: transforms alone can
  // be empty or miss material/camera/text/state changes in future adapters.
  const f=Math.floor(p.durationFrames*.6);
  const collect=frame=>page.evaluate(({frame,fps})=>({snapshot:window.animations.snapshot(frame),capture:window.animations.capture(frame/fps,1)}),{frame,fps:p.fps});
  const first=await collect(f);await collect(0);const second=await collect(f);
  const seek=validateSeekEvidence(first,second);
  return {passed:true,frames:rows,scope:all?'all-frames':'shot start/middle/end',...seek};
 });
}
export async function render(dir,p,{final=false,overwrite=false,previewAudio='silent'}={}){
 const audioMode=renderAudioMode({final,previewAudio});
 if(final)await requireApprovals(dir,p,'build');
 const before=await fingerprint(dir,p);let voice;
 if(['narration','mix'].includes(audioMode)){voice=(await voiceEvidence(dir,p)).file;
  const probe=JSON.parse((await execute('ffprobe',['-v','error','-show_streams','-show_format','-of','json',voice])).stdout);
  const audio=probe.streams.find(s=>s.codec_type==='audio');if(!audio||!Number.isFinite(Number(probe.format.duration))||Math.abs(Number(probe.format.duration)-p.durationFrames/p.fps)>.25)throw Error('Voice duration differs from locked timeline by more than .25s');
 }else if(audioMode==='master'){
  // Explicit-request render mode: mux the locked baked narration master as-is.
  // No measured word times are required or fabricated; loudness is normalised at
  // mux time only, so the master WAV keeps its locked SHA256.
  const settings=await json(path.join(dir,'audio-settings.json'));
  if(!settings.master||!settings.masterSHA256)throw Error('Locked narration master is missing');
  const mf=await resolveInside(ROOT,settings.master); // audio-settings master paths are workspace-root relative
  if(hash(await fs.readFile(mf))!==settings.masterSHA256)throw Error('Locked narration master SHA mismatch');
  const probe=JSON.parse((await execute('ffprobe',['-v','error','-show_streams','-show_format','-of','json',mf])).stdout);
  const audio=probe.streams.find(s=>s.codec_type==='audio');if(!audio||!Number.isFinite(Number(probe.format.duration))||Math.abs(Number(probe.format.duration)-p.durationFrames/p.fps)>.25)throw Error('Voice duration differs from locked timeline by more than .25s');
  voice=mf;
 }
 const output=path.join(dir,'output');await fs.mkdir(output,{recursive:true});
 const mode=final?'final':'preview',target=path.join(output,mode+'.mp4');
 try{await fs.stat(target);if(!overwrite)throw Error('Output exists; use --overwrite explicitly');}catch(e){if(e.code!=='ENOENT')throw e;}
 const tmp=await fs.mkdtemp(path.join(output,'.render-'));const raw=path.join(tmp,'silent.mp4'),mux=path.join(tmp,'mux.mp4');
 let enc,encoderDone,encoderError;
 try{
  const result=await withBrowser(dir,async page=>{
   enc=spawn(process.env.FFMPEG_PATH||'ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-framerate',String(p.fps),'-i','pipe:0','-an','-c:v','libx264','-crf','18','-preset','medium','-pix_fmt','yuv420p','-frames:v',String(p.durationFrames),raw],{stdio:['pipe','ignore','pipe']});
   let stderr='';enc.stderr.on('data',b=>{stderr=(stderr+b).slice(-6000);});
   enc.stdin.on('error',e=>{encoderError=e;});
   encoderDone=new Promise((resolve,reject)=>{enc.once('error',reject);enc.once('close',code=>code===0?resolve():reject(Error('Encoder exited '+code+': '+stderr)));});encoderDone.catch(e=>{encoderError=e;});
   const inspections=[];
   for(const [i,t] of frameRange(p).entries()){
    if(encoderError)throw encoderError;
    const r=await page.evaluate(f=>window.animations.inspect(f),i);validateInspection(r,i);inspections.push(r);
    const data=await page.evaluate(t=>window.animations.capture(t,1),t);
    const bytes=validateCapture(data);
    if(!enc.stdin.write(bytes))await Promise.race([once(enc.stdin,'drain'),encoderDone.then(()=>{throw Error('Encoder closed early');})]);
   }
   enc.stdin.end();await encoderDone;
   return {inspections,cues:await page.evaluate(()=>window.animations.cues())};
  });
  const audioCues=audioMode==='silent'?null:audioMode==='narration'?{...result.cues,events:[],beds:[],music:{on:false}}:audioMode==='master'?{source:'audio-settings.json locked master',masterSHA256:(await json(path.join(dir,'audio-settings.json'))).masterSHA256,treatment:'render-time loudnorm I=-14 TP=-1.5; source master bytes unchanged; caption timing remains inferred, not measured word alignment'}:result.cues;
  let candidate=raw;
  if(audioMode==='master'){
   await execute('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',raw,'-i',voice,'-map','0:v:0','-map','1:a:0','-c:v','copy','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000','-ac','2','-c:a','aac','-b:a','192k','-t',String(p.durationFrames/p.fps),'-movflags','+faststart',mux]);candidate=mux;
  }else if(audioMode!=='silent'){
   const audioDir=path.join(tmp,'audio');await fs.mkdir(audioDir);
   const mixed=path.join(audioDir,'mix.wav');await fs.writeFile(path.join(audioDir,'cues.json'),JSON.stringify(audioCues));
   if(audioMode!=='soundtrack'){
    await fs.copyFile(await (await import('./server.mjs')).resolveInside(dir,p.words),path.join(audioDir,'vo.words.json'));
    await execute('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',voice,'-ar','48000','-ac','2',path.join(audioDir,'vo.wav')]);
   }
   await execute(process.env.PYTHON||'python3',[path.join(ROOT,'studio/engine/audio/mix.py'),tmp,...(audioMode==='soundtrack'?['--without-voice']:[])]);
   await execute('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',raw,'-i',mixed,'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-t',String(p.durationFrames/p.fps),'-movflags','+faststart',mux]);candidate=mux;
  }
  if(before!==await fingerprint(dir,p))throw Error('Sources changed during render; output discarded');
  if(!overwrite){try{await fs.stat(target);throw Error('Output created concurrently; refusing overwrite');}catch(e){if(e.code!=='ENOENT')throw e;}}
  await fs.rename(candidate,target);
  const report={passed:true,mode,audioMode,video:path.relative(dir,target).split(path.sep).join('/'),videoHash:hash(await fs.readFile(target)),fingerprint:before,frames:p.durationFrames,fps:p.fps,createdAt:new Date().toISOString(),warnings:result.inspections.flatMap(r=>r.warnings.map(w=>({frame:r.frame,message:w}))),cues:result.cues,audioCues,...(audioMode==='master'?{audioTreatment:'render-time loudnorm I=-14:TP=-1.5:LRA=11 applied while muxing the locked master; source WAV bytes unchanged (masterSHA256 verified before mux)'}:{})};
  await fs.writeFile(path.join(output,mode+'.render.json'),JSON.stringify(report,null,2)+'\n');return report;
 }finally{if(enc&&enc.exitCode===null){enc.stdin.destroy();enc.kill('SIGKILL');if(encoderDone)await encoderDone.catch(()=>{});}await fs.rm(tmp,{recursive:true,force:true});}
}
function trailingRuns(values,limit){let n=0,best=0;for(const v of values){n=v?n+1:0;best=Math.max(best,n);}return best>=limit;}
export function pixelChecks(buffer,p){
 const size=32*56,count=buffer.length/size;if(!Number.isInteger(count)||count!==p.durationFrames)throw Error('Decoded frame count mismatch');
 const failures=[],warnings=[];let last;
 const frozen=[];
 for(let f=0;f<count;f++){
  const a=buffer.subarray(f*size,(f+1)*size);let mean=0,min=255,max=0,d=0;
  for(let i=0;i<size;i++){const v=a[i];mean+=v;min=Math.min(min,v);max=Math.max(max,v);if(last)d+=Math.abs(v-last[i]);}mean/=size;
  if((mean<5||mean>250)&&max-min<12)failures.push('Blank frame '+f);
  const shot=p.shots.find(s=>f>=s.startFrame&&f<s.endFrame);
  frozen.push(last&&d/size<.08&&!shot.allowStill);last=a;
 }
 if(trailingRuns(frozen,Math.ceil(.5*p.fps)))failures.push('Unapproved freeze (including possible terminal freeze) >= .5s');
 warnings.push('Low-resolution blank/freeze checks do not certify composition, contact, identity, readability or reference similarity');
 return {failures,warnings,decodedFrames:count};
}
export async function qa(dir,p,{mode='final',expectedAudio}={}){
 if(!['final','preview'].includes(mode))throw Error('Unknown QA mode');
 const record=await json(path.join(dir,'output',mode+'.render.json')),video=path.join(dir,'output',mode+'.mp4');
 const failures=[],warnings=[];
 if(record.fingerprint!==await fingerprint(dir,p))failures.push('Stale source fingerprint');
 const videoHash=hash(await fs.readFile(video));if(videoHash!==record.videoHash)failures.push('Changed video');
 const probe=JSON.parse((await execute('ffprobe',['-v','error','-count_frames','-show_streams','-show_format','-of','json',video])).stdout);
 const v=probe.streams.find(s=>s.codec_type==='video'),a=probe.streams.find(s=>s.codec_type==='audio');
 const fps=v?.avg_frame_rate?.split('/').map(Number);if(!v||v.codec_name!=='h264'||v.width!==p.width||v.height!==p.height||!fps||fps[0]/fps[1]!==p.fps||Number(v.nb_read_frames)!==p.durationFrames||v.pix_fmt!=='yuv420p'||Math.abs(Number(probe.format.duration)-p.durationFrames/p.fps)>.1)failures.push('Video specification mismatch');
 const audio=audioContract(mode,record,a,{expectedAudio});failures.push(...audio.failures);
 const decoded=await execute('ffmpeg',['-hide_banner','-loglevel','error','-i',video,'-vf','scale=32:56,format=gray','-f','rawvideo','pipe:1']);
 const pixels=pixelChecks(decoded.stdout,p);failures.push(...pixels.failures);warnings.push(...pixels.warnings);
 let loudness=null;
 if(a){
  const loud=await execute('ffmpeg',['-hide_banner','-nostats','-i',video,'-vn','-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-']);
  const m=loud.stderr.match(/\{[^{}]*"input_i"[^{}]*\}/);if(!m)failures.push('No loudness evidence');else{loudness=JSON.parse(m[0]);const i=Number(loudness.input_i),tp=Number(loudness.input_tp);if(!Number.isFinite(i)||!Number.isFinite(tp)||i < -18||i > -11||tp > -.8)failures.push('Silent or out-of-spec loudness/true peak');}
 }
 const report={passed:failures.length===0,mode,audioMode:audio.audioMode,createdAt:new Date().toISOString(),video:record.video,videoHash,fingerprint:await fingerprint(dir,p),failures,warnings,loudness,decodedFrames:pixels.decodedFrames,specs:probe};
 await fs.mkdir(path.join(dir,'review'),{recursive:true});await fs.writeFile(path.join(dir,'review/qa.json'),JSON.stringify(report,null,2)+'\n');
 if(!report.passed)throw Error('QA failed: '+failures.join('; '));return report;
}
