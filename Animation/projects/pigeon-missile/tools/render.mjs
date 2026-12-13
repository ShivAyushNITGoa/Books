#!/usr/bin/env node
import {parseArgs} from 'node:util';
import {readFile,writeFile,mkdir,rename,rm} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import path from 'node:path';
import {chromium} from 'playwright';
import {serve,ROOT} from '../../../tools/server.mjs';
import {ffmpegPath} from '../../../tools/media.mjs';
import {formatSrt} from '../../../engine/project.js';
import {toNarration,toVideoTime} from '../speed.js';
const {values:o}=parseArgs({options:Object.fromEntries(['out','width','fps','start','end','still','review','captions'].map(k=>[k,{type:'string'}]))});
const timeline=JSON.parse(await readFile(path.join(ROOT,'projects/pigeon-missile/narration.json'),'utf8'));
const width=Number(o.width||1080),height=width*16/9,fps=Number(o.fps||24),start=Number(o.start||0),end=Number(o.end||timeline.duration),still=o.still==null?null:Number(o.still);
if(!Number.isInteger(width)||width<180||width>2160||width%18!==0||!Number.isInteger(fps)||fps<1||fps>60||start<0||end>timeline.duration||end<=start||still!==null&&(!Number.isFinite(still)||still<0||still>timeline.duration))throw Error('Invalid output dimensions/timing; width must be divisible by 18 (e.g. 540, 720, 1080)');
// Render gate: a full video export needs the user's explicit go-ahead (render-policy.json).
const policy=JSON.parse(await readFile(path.join(ROOT,'projects/pigeon-missile/render-policy.json'),'utf8'));
if(still===null&&!o.review&&policy.mode!=='authorized-full-2k')throw Error(`Render blocked: render-policy.json mode is "${policy.mode}". ${policy.note}`);
const file=path.resolve(ROOT,o.out||`output/pigeon-missile/${still===null?'pigeon-missile-clean-1080p.mp4':'review.png'}`);if(!file.startsWith(path.join(ROOT,'output')+path.sep))throw Error('Render into Animation/output/');
const temporary=file+`.${process.pid}.part${still===null?'.mp4':'.png'}`,web=await serve({port:0,host:'127.0.0.1'});let browser,encoder,done;
try{
 const args=['--no-sandbox','--enable-unsafe-swiftshader'];if(process.env.CHROMIUM_PATH==='/tmp/chromium'||process.env.CHROMIUM_SINGLE_PROCESS==='1')args.push('--single-process','--no-zygote','--in-process-gpu','--use-gl=angle','--use-angle=swiftshader');
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args});const page=await browser.newPage();const browserErrors=[];page.on('pageerror',e=>browserErrors.push(e.message));page.on('console',m=>{if(m.type()==='error')browserErrors.push(m.text())});
 await page.goto(`http://127.0.0.1:${web.port}/projects/pigeon-missile/index.html?width=${width}&height=${height}&captions=${o.captions==='off'?'off':'on'}`,{waitUntil:'networkidle'});await page.waitForFunction(()=>window.renderSafe||window.renderError,{},{timeout:120000});const error=await page.evaluate(()=>window.renderError);if(error)throw Error(error);if(browserErrors.length)throw Error(browserErrors.join('\n'));
 await mkdir(path.dirname(file),{recursive:true});
 const audit=await page.evaluate(()=>window.auditCamera());
 await mkdir(path.dirname(file),{recursive:true});
 await writeFile(file.replace(/\.(mp4|png)$/,'.audit.json'),JSON.stringify(audit,null,2));
 if(audit.issues.length||audit.settledBounds.length)throw Error('Camera audit failed: '+JSON.stringify(audit));

 const capture=async(t,kind='image/jpeg')=>page.evaluate(({t,kind})=>new Promise(resolve=>{
    window.setT(t);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      const src=document.querySelector('#film');
      const fresh=document.createElement('canvas');
      fresh.width=src.width; fresh.height=src.height;
      fresh.getContext('2d').drawImage(src,0,0);
      resolve({image:fresh.toDataURL(kind,.96).split(',')[1],info:window.frameInfo});
    }));
  }),{t,kind});
 if(o.review){await mkdir(path.join(ROOT,o.review),{recursive:true});const report=[];for(const [i,t] of [0,4,8,12,16,19,24,27,31,36,41,45,49,53,58,62,67,71,75,78,83,87,91,96,99,104,107,110,113].entries()){const frame=await capture(t,'image/png');await writeFile(path.join(ROOT,o.review,`${String(i+1).padStart(2,'0')}-${frame.info.chapter}.png`),Buffer.from(frame.image,'base64'));report.push({t,...frame.info});console.log(t,frame.info)}await writeFile(path.join(ROOT,o.review,'review.json'),JSON.stringify(report,null,2));}
 else if(still!==null){const frame=await capture(still,'image/png');await writeFile(temporary,Buffer.from(frame.image,'base64'));await rename(temporary,file);console.log(frame.info)}
 else {
  const v0=toVideoTime(start),v1=toVideoTime(end),frames=Math.round((v1-v0)*fps),telemetry=[];encoder=spawn(await ffmpegPath(),['-y','-hide_banner','-loglevel','warning','-f','image2pipe','-vcodec','mjpeg','-r',String(fps),'-i','pipe:0','-an','-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','fast','-crf','18','-t',String(v1-v0),'-movflags','+faststart',temporary],{stdio:['pipe','ignore','pipe']});let errors='',failure;
  encoder.stderr.on('data',b=>errors=(errors+b).slice(-10000));encoder.stdin.on('error',()=>{});done=new Promise((resolve,reject)=>{encoder.once('error',reject);encoder.once('exit',code=>code===0?resolve():reject(Error(`FFmpeg ${code}: ${errors}`)))});done.catch(e=>{failure=e});
  const then=Date.now();for(let f=0;f<frames;f++){if(failure)throw failure;const frame=await capture(toNarration(v0+f/fps));telemetry.push(frame.info);if(!encoder.stdin.write(Buffer.from(frame.image,'base64')))await Promise.race([once(encoder.stdin,'drain'),done.then(()=>{throw Error('Encoder ended early')})]);if(f%Math.max(1,fps*2)===0)console.log(`${f}/${frames} | ${((Date.now()-then)/1000).toFixed(1)}s elapsed | ${frame.info.chapter} | ${frame.info.drawCalls} calls`)}encoder.stdin.end();await done;await rename(temporary,file);await writeFile(file.replace(/\.mp4$/,'.camera.json'),JSON.stringify(telemetry));
  const cues=timeline.captions.filter(c=>c.end>start&&c.start<end).map(c=>({...c,start:Math.max(0,toVideoTime(c.start)-v0),end:Math.min(v1-v0,toVideoTime(c.end)-v0)}));await writeFile(file.replace(/\.mp4$/,'.srt'),formatSrt(cues));
 }
 console.log(o.review?'Saved review directory':'Saved',o.review||path.relative(ROOT,file));
}finally{if(encoder&&encoder.exitCode===null)encoder.kill();await done?.catch(()=>{});await browser?.close();await web.close();await rm(temporary,{force:true})}
