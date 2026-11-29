// Full 30 unique 3D samples/sec at 1440x2560. First copy this project to
// projects/madoff-2k in the extracted toolkit and change its project.json
// width/height to 1440/2560. The authored fps and frame count remain unchanged.
// Run with tools/restricted-runtime.mjs. Output is a draft, not approved final.
import {withBrowser} from '../../tools/production.mjs';
import {loadProject} from '../../tools/projects.mjs';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import fs from 'node:fs/promises';
import path from 'node:path';
const [audioFile,outputFile]=process.argv.slice(2);
if(!audioFile||!outputFile||!process.env.FFMPEG_PATH)throw Error('Usage: render-2k.mjs <mixed-audio.mp3> <output.mp4>');
const {dir,config}=await loadProject('projects/madoff-2k');
if(config.width!==1440||config.height!==2560||config.fps!==30||config.durationFrames!==2871)throw Error('Unexpected 2K project settings');
const target=path.resolve(outputFile),partial=target+'.partial.mp4',seconds=config.durationFrames/config.fps;
try{await fs.access(target);throw Error('Output exists; choose a new name');}catch(e){if(e.code!=='ENOENT')throw e;}
await fs.mkdir(path.dirname(target),{recursive:true});
const args=['-hide_banner','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-framerate',String(config.fps),'-i','pipe:0','-i',path.resolve(audioFile),'-map','0:v:0','-map','1:a:0','-c:v','libx264','-preset','veryfast','-crf','19','-threads','2','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-frames:v',String(config.durationFrames),'-t',String(seconds),'-movflags','+faststart',partial];
const encoder=spawn(process.env.FFMPEG_PATH,args,{stdio:['pipe','ignore','pipe']});
let err='',encoderError;encoder.stderr.on('data',x=>err=(err+x).slice(-8000));encoder.stdin.on('error',e=>encoderError=e);
const done=new Promise((resolve,reject)=>{encoder.on('error',reject);encoder.on('close',code=>code===0?resolve():reject(Error(`Encoder exited ${code}: ${err}`)));});done.catch(e=>encoderError=e);
try{
 const start=Date.now();
 await withBrowser(dir,async page=>{
  for(let i=0;i<config.durationFrames;i++){
   if(encoderError)throw encoderError;
   const data=await page.evaluate(t=>window.animations.capture(t,1),i/config.fps);
   if(typeof data!=='string'||!data.startsWith('data:image/jpeg;base64,'))throw Error(`Invalid frame ${i}`);
   if(!encoder.stdin.write(Buffer.from(data.slice(data.indexOf(',')+1),'base64')))await Promise.race([once(encoder.stdin,'drain'),done.then(()=>{throw Error('Encoder closed early');})]);
   if((i+1)%30===0||i===0)console.log(`Rendered ${i+1}/${config.durationFrames} frames (${((i+1)/config.durationFrames*100).toFixed(1)}%), elapsed ${((Date.now()-start)/1000).toFixed(0)}s`);
  }
 });
 encoder.stdin.end();await done;await fs.rename(partial,target);console.log(`Render complete: ${target}`);
}catch(e){encoder.stdin.destroy();encoder.kill('SIGKILL');await done.catch(()=>{});await fs.rm(partial,{force:true});throw e;}
