// Lightweight preview only: 15 unique seeked 3D frames/sec, encoded at 30 fps.
// Run from an installed Animations toolkit at projects/tunguska-3d/ using its
// restricted-runtime helper. This does not replace strict automation or QA.
import {withBrowser} from '../../tools/production.mjs';
import {loadProject} from '../../tools/projects.mjs';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import path from 'node:path';

const [voiceFile, outputFile] = process.argv.slice(2);
if(!voiceFile || !outputFile || !process.env.FFMPEG_PATH) throw Error('Usage: restricted-runtime ... render-preview.mjs <narration.wav> <output.mp4>');
const {dir,config}=await loadProject('projects/tunguska-3d');
const seconds=config.durationFrames/config.fps, sampleFPS=15, count=Math.ceil(seconds*sampleFPS);
const args=['-hide_banner','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-framerate',String(sampleFPS),'-i','pipe:0','-i',path.resolve(voiceFile),'-vf','fps=30','-map','0:v:0','-map','1:a:0','-c:v','libx264','-preset','veryfast','-crf','19','-threads','2','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-t',String(seconds),'-movflags','+faststart',path.resolve(outputFile)];
const encoder=spawn(process.env.FFMPEG_PATH,args,{stdio:['pipe','ignore','pipe']});
let err='';encoder.stderr.on('data',x=>err=(err+x).slice(-8000));
let encoderError; encoder.stdin.on('error',e=>encoderError=e);
const done=new Promise((resolve,reject)=>{encoder.on('error',reject);encoder.on('close',code=>code===0?resolve():reject(Error(`Encoder exited ${code}: ${err}`)));});
done.catch(e=>encoderError=e);
try{
 await withBrowser(dir,async page=>{
  for(let i=0;i<count;i++){
   if(encoderError)throw encoderError;
   const data=await page.evaluate(t=>window.animations.capture(t,1),i/sampleFPS);
   if(typeof data!=='string'||!data.startsWith('data:image/jpeg;base64,'))throw Error('Invalid captured 3D frame');
   if(!encoder.stdin.write(Buffer.from(data.slice(data.indexOf(',')+1),'base64')))await Promise.race([once(encoder.stdin,'drain'),done.then(()=>{throw Error('Encoder closed early');})]);
   if(i%150===0)console.log(`3D frames ${i}/${count}`);
  }
 });
 encoder.stdin.end();await done;console.log(`Preview complete: ${outputFile}`);
}catch(e){encoder.stdin.destroy();encoder.kill('SIGKILL');await done.catch(()=>{});throw e;}
