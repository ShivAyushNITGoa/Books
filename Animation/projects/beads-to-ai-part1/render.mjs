/**
 * "From Beads to AI" - Part 1 (0:00-1:30), 2560x1440 @ 30 fps, with the sound mix (voice-over, music, effects) muxed in.
 *
 *   node projects/beads-to-ai-part1/render.mjs --stills              # half-scale review stills, one per shot (cheap)
 *   node projects/beads-to-ai-part1/render.mjs --range 10 12         # 2K smoke test, writes to output/ only
 *   node projects/beads-to-ai-part1/render.mjs --confirm-render      # FULL 2K render (2700 frames) - only when the owner says so
 *
 * The full render refuses to start without --confirm-render. Expect roughly 1-3 s per 2K frame on software GL,
 * so about 1-2.5 hours on a CPU-only machine; on a GPU machine it is far faster.
 * Set CHROMIUM_PATH to use a specific Chromium build.
 */
import {chromium} from 'playwright';
import {serve,ROOT} from '../../tools/server.mjs';
import {ffmpegPath} from '../../tools/media.mjs';
import {mkdir,writeFile,rename,rm} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import path from 'node:path';
import assert from 'node:assert/strict';

const FPS=30,DURATION=90,W=2560,H=1440;
const project=path.join(ROOT,'projects/beads-to-ai-part1'),output=path.join(ROOT,'output/beads-to-ai-part1');
const argv=process.argv.slice(2),flag=n=>argv.includes(n);
const rangeAt=argv.indexOf('--range'),partial=rangeAt>=0;
const range=partial?[Number(argv[rangeAt+1]),Number(argv[rangeAt+2])]:[0,DURATION];
if(!flag('--stills')&&!partial&&!flag('--confirm-render')){
  console.error('Full render not started. This project is render-gated: pass --confirm-render once the owner has approved the stills.');process.exit(2);
}
const first=Math.round(range[0]*FPS),last=Math.round(range[1]*FPS),total=last-first;
await mkdir(output,{recursive:true});await mkdir(path.join(project,'delivery'),{recursive:true});
const tag=partial?`${range[0]}-${range[1]}`:'full';
const silent=path.join(output,`video-silent.${tag}.part.mp4`);
const final=path.join(project,'delivery/from-beads-to-ai-part1-2560x1440.mp4');
const target=partial?path.join(output,`smoke-${range[0]}-${range[1]}.mp4`):final;
const web=await serve({port:0});let browser,encoder,done;
try{
  const args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist'];
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args});
  const stills=flag('--stills');
  const page=await browser.newPage({viewport:{width:stills?1280:W,height:stills?720:H}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.goto(`http://127.0.0.1:${web.port}/projects/beads-to-ai-part1/index.html?export=1${stills?'&scale=0.5':''}`,{waitUntil:'networkidle'});
  await page.waitForFunction(()=>window.renderSafe,{},{timeout:180000});
  const grab=async t=>page.evaluate(t=>{window.setT(t);return {data:document.querySelector('canvas').toDataURL('image/png').split(',')[1],info:window.frameInfo};},t);
  if(stills){
    const shots=await page.evaluate(()=>window.SHOT_LIST);
    for(const s of shots){const f=await grab(s.a+(s.b-s.a)*.5);await writeFile(path.join(output,`still-${s.id}.png`),Buffer.from(f.data,'base64'));}
    assert.deepEqual(errors,[]);console.log(`${shots.length} review stills saved to`,output);
  }else{
    encoder=spawn(await ffmpegPath(),['-y','-hide_banner','-loglevel','warning','-f','image2pipe','-vcodec','png','-framerate',String(FPS),'-i','pipe:0','-an',
      '-frames:v',String(total),'-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','17',
      '-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',silent],{stdio:['pipe','ignore','pipe']});
    let stderr='',failure;encoder.stderr.on('data',b=>stderr=(stderr+b).slice(-10000));encoder.stdin.on('error',()=>{});
    done=new Promise((resolve,reject)=>{encoder.once('error',reject);encoder.once('exit',c=>c===0?resolve():reject(Error(stderr)))});done.catch(e=>{failure=e});
    const trace=[];
    for(let i=first;i<last;i++){
      if(failure)throw failure;
      const f=await grab(i/FPS);trace.push({frame:i,shot:f.info.shot,calls:f.info.calls});
      if(!encoder.stdin.write(Buffer.from(f.data,'base64')))await Promise.race([once(encoder.stdin,'drain'),done.then(()=>{throw Error('Encoder ended early')})]);
      if((i-first)%90===0)console.log(`${i-first}/${total} frames`);
    }
    encoder.stdin.end();await done;assert.deepEqual(errors,[]);
    const probe=Math.min(last-1,first+Math.floor(total/2))/FPS;
    const a=await grab(probe);await grab(first/FPS);const b=await grab(probe);assert.equal(a.data,b.data,'frame differs after out-of-order seek');
    // mux the sound mix (VO + music + effects, built by audio/make-mix.py)
    const mux=spawn(await ffmpegPath(),['-y','-hide_banner','-loglevel','warning','-i',silent,'-ss',String(range[0]),'-t',String(range[1]-range[0]),'-i',path.join(project,'audio/mix-part1.mp3'),
      '-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-af','apad','-shortest',target],{stdio:['ignore','ignore','inherit']});
    const [code]=await once(mux,'exit');assert.equal(code,0,'mux failed');
    await writeFile(path.join(output,partial?`frame-audit-smoke-${tag}.json`:'frame-audit.json'),JSON.stringify({frames:total,fps:FPS,width:W,height:H,errors,deterministicSeeking:true,trace},null,2));
    console.log('Saved',target);
  }
}finally{if(encoder&&encoder.exitCode===null)encoder.kill();await done?.catch(()=>{});await browser?.close();await web.close();await rm(silent,{force:true})}
