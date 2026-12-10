/**
 * Render the 40-second Asset Library demo to MP4.
 *
 *   node projects/asset-library-demo/render.mjs --stills        # review stills only
 *   node projects/asset-library-demo/render.mjs --range 0 3     # smoke test (seconds)
 *   node projects/asset-library-demo/render.mjs                 # full 40 s render
 *
 * Set CHROMIUM_PATH to use a specific Chromium build. The film is silent.
 */
import {chromium} from 'playwright';
import {serve,ROOT} from '../../tools/server.mjs';
import {ffmpegPath} from '../../tools/media.mjs';
import {mkdir,writeFile,rename,rm} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import path from 'node:path';
import assert from 'node:assert/strict';

const FPS=30,DURATION=40;
const project=path.join(ROOT,'projects/asset-library-demo'),output=path.join(ROOT,'output/asset-library-demo');
const argv=process.argv.slice(2),flag=n=>argv.includes(n);
const rangeAt=argv.indexOf('--range'),range=rangeAt>=0?[Number(argv[rangeAt+1]),Number(argv[rangeAt+2])]:[0,DURATION];
const partial=rangeAt>=0;
const first=Math.round(range[0]*FPS),last=Math.round(range[1]*FPS),total=last-first;
await mkdir(output,{recursive:true});await mkdir(path.join(project,'delivery'),{recursive:true});
const file=path.join(project,'delivery/asset-library-demo-40s-720p.mp4');
const target=partial?path.join(output,`smoke-${range[0]}-${range[1]}.mp4`):file,temp=path.join(output,'render.part.mp4');
const web=await serve({port:0});let browser,encoder,done;
try{
 const args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist'];
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args});
 const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await page.goto(`http://127.0.0.1:${web.port}/projects/asset-library-demo/index.html?export=1`,{waitUntil:'networkidle'});
 await page.waitForFunction(()=>window.renderSafe,{},{timeout:120000});
 const grab=async t=>page.evaluate(t=>{window.setT(t);return {data:document.querySelector('canvas').toDataURL('image/png').split(',')[1],info:window.frameInfo};},t);
 if(flag('--stills')){
  for(const t of [2.5,6.5,9.5,12,16.5,19.5,21,25.5,28,33,36.5,39]){
   const f=await grab(t);await writeFile(path.join(output,`review-${t}.png`),Buffer.from(f.data,'base64'));
  }
  assert.deepEqual(errors,[]);console.log('Review stills saved to',output);
 }else{
  encoder=spawn(await ffmpegPath(),['-y','-hide_banner','-loglevel','warning','-f','image2pipe','-vcodec','png','-framerate',String(FPS),'-i','pipe:0','-an',
   '-frames:v',String(total),'-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','medium','-crf','18',
   '-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',temp],{stdio:['pipe','ignore','pipe']});
  let stderr='',failure;encoder.stderr.on('data',b=>stderr=(stderr+b).slice(-10000));encoder.stdin.on('error',()=>{});
  done=new Promise((resolve,reject)=>{encoder.once('error',reject);encoder.once('exit',code=>code===0?resolve():reject(Error(stderr)))});done.catch(e=>{failure=e});
  const trace=[];
  for(let i=first;i<last;i++){
   if(failure)throw failure;
   const f=await grab(i/FPS);trace.push({frame:i,...f.info});
   if(!encoder.stdin.write(Buffer.from(f.data,'base64')))await Promise.race([once(encoder.stdin,'drain'),done.then(()=>{throw Error('Encoder ended early')})]);
   if((i-first)%60===0)console.log(`${i-first}/${total} frames`);
  }
  encoder.stdin.end();await done;assert.deepEqual(errors,[]);await rename(temp,target);
  // Seeking out of order must reproduce exactly the same picture.
  const probe=Math.min(last-1,first+Math.floor(total/2))/FPS;
  const a=await grab(probe);await grab(first/FPS);const b=await grab(probe);assert.equal(a.data,b.data,'frame differs after out-of-order seek');
  await writeFile(path.join(output,partial?'frame-audit-smoke.json':'frame-audit.json'),JSON.stringify({frames:total,fps:FPS,errors,deterministicSeeking:true,trace},null,2));
  if(!partial)await writeFile(path.join(project,'delivery/poster.png'),Buffer.from((await grab(27)).data,'base64'));
  console.log('Saved',target);
 }
}finally{if(encoder&&encoder.exitCode===null)encoder.kill();await done?.catch(()=>{});await browser?.close();await web.close();await rm(temp,{force:true})}
