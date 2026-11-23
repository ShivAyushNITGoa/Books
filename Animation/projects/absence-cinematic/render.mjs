/* Native 1080p or 2K portrait export, 30 fps, 129 seconds. */
import {createRequire} from 'module';
import {serve} from '../../tools/server.mjs';
import {spawn,execFileSync} from 'node:child_process';
import {once} from 'node:events';
import {mkdir,rename,rm,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import zlib from 'node:zlib';
import fs from 'node:fs';
import os from 'node:os';
import assert from 'node:assert/strict';

const here=path.dirname(fileURLToPath(import.meta.url));
const FPS=30,DUR=129,FRAMES=FPS*DUR;
const is2k=process.argv.includes('--2k');
const WIDTH=is2k?1440:1080,HEIGHT=is2k?2560:1920;
const suffix=is2k?'2k':'1080';
const triRoot=path.resolve(here,'../../../editing/three-demo');
const req=createRequire(path.join(triRoot,'render.mjs'));
const chromiumPkg=req('@sparticuz/chromium').default ?? req('@sparticuz/chromium');
const {chromium}=req('playwright-core');
const libRoot=path.join(os.tmpdir(),'tv12-chromium-libs');fs.mkdirSync(libRoot,{recursive:true});
if(!fs.existsSync(path.join(libRoot,'lib'))) {
  const archive=path.join(libRoot,'libs.tar');
  fs.writeFileSync(archive,zlib.brotliDecompressSync(fs.readFileSync(path.join(triRoot,'node_modules/@sparticuz/chromium/bin/al2023.tar.br'))));
  execFileSync('tar',['xf',archive,'-C',libRoot]);
}
process.env.LD_LIBRARY_PATH=path.join(libRoot,'lib')+':'+(process.env.LD_LIBRARY_PATH||'');
const outDir=path.join(here,'output');await mkdir(outDir,{recursive:true});
const stills=process.argv.includes('--stills'),benchmark=process.argv.includes('--benchmark');
const output=path.join(outDir,`absence-cinematic-${suffix}.mp4`),temp=path.join(outDir,`render-${suffix}.part.mp4`);
const audio=path.join(here,'media/mix_full.wav');
const bin=execFileSync('python3',['-c','import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())'],{encoding:'utf8'}).trim();
const web=await serve({port:0,entry:'/projects/absence-cinematic/preview.html'});let browser,encoder,done;
try {
  browser=await chromium.launch({executablePath:await chromiumPkg.executablePath(),headless:true,args:[...chromiumPkg.args,'--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
  const page=await browser.newPage({viewport:{width:720,height:1280}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto(`http://127.0.0.1:${web.port}/projects/absence-cinematic/index.html?export=1${is2k?'&resolution=2k':''}`,{waitUntil:'networkidle'});
  await page.waitForFunction(()=>window.ready,{}, {timeout:90000});
  const grab=async (t,png=false)=>page.evaluate(({t,png})=>{window.setT(t);return document.querySelector('canvas').toDataURL(png?'image/png':'image/jpeg',.97).split(',')[1];},{t,png});
  if(stills) {
    for(const t of [1,3,5,7,10,13,16,18,20,23,25,28,31,34,37,39,42,45,48,51,54,57,60,64,68,72,75,78,82,87,92,97,102,107,112,118,124,128]) {
      await writeFile(path.join(outDir,`review-${is2k?'2k-':''}${t}.jpg`),Buffer.from(await grab(t),'base64'));
    }
    assert.deepEqual(errors,[],'browser errors: '+errors.join(' | '));
    console.log('38 stills saved; browser errors: 0');
  } else {
    assert.ok(fs.existsSync(audio),'media/mix_full.wav missing — run sfx_mix.py first');
    const args=['-y','-hide_banner','-loglevel','warning','-f','image2pipe','-vcodec','mjpeg','-framerate',String(FPS),'-i','pipe:0','-i',audio,'-map','0:v','-map','1:a','-t',String(benchmark?1:DUR),'-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-ar','48000'];
    if(benchmark) args.push('-f','null','-');else args.push('-movflags','+faststart',temp);
    encoder=spawn(bin,args,{stdio:['pipe','ignore','pipe']});let stderr='',failure;
    encoder.stderr.on('data',b=>stderr=(stderr+b).slice(-12000));encoder.stdin.on('error',()=>{});
    done=new Promise((res,rej)=>encoder.once('exit',code=>code===0?res():rej(Error(stderr))));done.catch(e=>failure=e);
    const started=Date.now(),count=benchmark?30:FRAMES;
    for(let i=0;i<count;i++) {
      if(failure)throw failure;
      // Benchmark spans five representative locations while preserving native dimensions.
      const t=benchmark?[3,18,33,67,112][Math.floor(i/6)]+(i%6)/FPS:i/FPS;
      const data=await grab(t);
      if(!encoder.stdin.write(Buffer.from(data,'base64')))await Promise.race([once(encoder.stdin,'drain'),done.then(()=>{throw Error('Encoder ended early');})]);
      if(!benchmark && i%150===0)console.log(`${i}/${FRAMES} frames (${((Date.now()-started)/1000).toFixed(1)}s)`);
      if(errors.length)throw new Error(errors.join('\n'));
    }
    encoder.stdin.end();await done;assert.deepEqual(errors,[]);
    const elapsed=(Date.now()-started)/1000;
    if(benchmark)console.log(JSON.stringify({frames:count,width:WIDTH,height:HEIGHT,fps:FPS,elapsedSeconds:elapsed,secondsPerFrame:elapsed/count,estimatedFullMinutes:elapsed/count*FRAMES/60,errors}));
    else {
      await rename(temp,output);
      await writeFile(path.join(outDir,`frame-audit-${suffix}.json`),JSON.stringify({frames:FRAMES,fps:FPS,width:WIDTH,height:HEIGHT,duration:DUR,errors,audio:path.basename(audio),generated:new Date().toISOString(),renderSeconds:elapsed},null,2));
      console.log('Saved',output,`(${elapsed.toFixed(1)}s render)`);
    }
  }
} finally {
  if(encoder&&encoder.exitCode===null)encoder.kill();await done?.catch(()=>{});await browser?.close();await web.close();await rm(temp,{force:true});
}

if(!stills && !benchmark && process.argv.includes('--qa')) {
  execFileSync('python3',[path.join(here,'qa.py'),...(is2k?['--2k']:[])],{stdio:'inherit'});
}
