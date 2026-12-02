import{chromium}from'playwright';
import{spawn,execFileSync}from'node:child_process';
import{once}from'node:events';
import{mkdir,writeFile,readFile,rename,readdir}from'node:fs/promises';
import{createHash}from'node:crypto';
import{fileURLToPath}from'node:url';
import path from'node:path';
import{serve}from'../../../tools/server.mjs';
const P=fileURLToPath(new URL('../',import.meta.url)),A=path.resolve(P,'../..'),n=JSON.parse(await readFile(P+'narration.json'));
const args=process.argv.slice(2),option=(k,fallback)=>{const i=args.indexOf('--'+k);return i<0?fallback:args[i+1];};
const width=Number(option('width',1440)),height=width*16/9,fps=Number(option('fps',24)),start=Number(option('start',0)),end=Number(option('end',n.duration));
if(![360,540,720,1080,1440].includes(width)||!(start>=0&&end>start&&end<=n.duration))throw Error('Invalid dimensions or range');
const full=start===0&&end===n.duration,preview=args.includes('--preview');if(full&&!preview&&(width!==1440||fps!==24))throw Error('Final delivery must be 1440×2560 at24fps');if(![12,24].includes(fps)||(!preview&&fps!==24))throw Error('12fps is allowed only for a review preview; delivery stays 24fps');if(preview&&(!full||width>540))throw Error('Review preview must be full duration and at most 540px wide');if(full&&!preview&&!args.includes('--approved'))throw Error('Full export awaits user selection. Pass --approved only AFTER picture approval.');
const volumeScale=Number(option('volume-scale',full&&!preview?.375:1));if(!(volumeScale>=.25&&volumeScale<=1))throw Error('Invalid volume scale');
const FFMPEG=process.env.FFMPEG_PATH||execFileSync(path.join(A,'.venv/bin/python'),['-c','import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())'],{encoding:'utf8'}).trim();
if(createHash('sha256').update(await readFile(P+n.losslessMix)).digest('hex')!==n.losslessMasterSha256)throw Error('Missing/changed selected-voice master');
const dir=path.join(A,'output/contrails'),out=path.join(dir,preview?`review06-preview-${width}.mp4`:full?'cloud-artist-2k-portrait.mp4':`review-${start}-${end}-${width}.mp4`),temp=out.replace('.mp4','.part.mp4');await mkdir(dir,{recursive:true});
const startedAt=Date.now();
const progress=async(state,frame)=>writeFile(path.join(dir,'render-status.json'),JSON.stringify({state,frame,total:Math.ceil((end-start)*fps),width,height,fps,start,end,voice:'voice-19',full,elapsedSeconds:(Date.now()-startedAt)/1000,etaSeconds:frame>0?(Math.ceil((end-start)*fps)-frame)*(Date.now()-startedAt)/1000/frame:null,updated:new Date().toISOString()})+'\n');
const web=await serve({port:0,host:'0.0.0.0',entry:'/projects/contrails/index.html'});let browser,encoder;const frames=Math.ceil((end-start)*fps),errors=[];
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader']});const page=await browser.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});await page.goto(`http://127.0.0.1:${web.port}/projects/contrails/index.html?mode=live&width=${width}&volumeScale=${volumeScale}`);await page.waitForFunction(()=>window.contrails?.ready);
 encoder=spawn(FFMPEG,['-y','-v','error','-f','image2pipe','-framerate',String(fps),'-i','pipe:0','-ss',String(start),'-i',P+n.losslessMix,'-map','0:v','-map','1:a','-t',String(frames/fps),'-af','apad','-c:v','libx264','-preset','fast','-crf',full?'18':'21','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart',temp],{stdio:['pipe','ignore','pipe']});let stderr='';encoder.stderr.on('data',b=>stderr+=b);const done=once(encoder,'close');encoder.stdin.on('error',()=>{});await progress('rendering',0);
 for(let f=0;f<frames;f++){const data=await page.evaluate(t=>{contrails.render(t);return contrails.canvas.toDataURL('image/png').split(',')[1];},start+f/fps);if(!encoder.stdin.write(Buffer.from(data,'base64')))await once(encoder.stdin,'drain');if(f%24===0){await progress('rendering',f);console.log(`${f}/${frames}`);}}
 encoder.stdin.end();const[code]=await done;if(code||errors.length)throw Error(stderr+'\n'+errors.join('\n'));await rename(temp,out);
 // Decode every encoded audio/video packet before marking the RANGE checked.
 execFileSync(FFMPEG,['-v','error','-i',out,'-f','null','-'],{stdio:'pipe'});
 const files=['film.js','direction.js','ui/picture.js','storyboard.json','script.txt','narration.json',...(await readdir(P+'world')).filter(f=>f.endsWith('.js')).map(f=>'world/'+f)],h=createHash('sha256');for(const f of files.sort())h.update(f).update(await readFile(P+f));
 const metadata={file:path.basename(out),fullFilm:full,previewSelected:full&&!preview,reviewPreview:preview,width,height,fps,frames,start,end,volumeScale,geometryAndCaptionsNativeResolution:true,volumetricPass:{width:Math.round(width*volumeScale),height:Math.round(height*volumeScale),depthMasked:true},duration:frames/fps,voice:'voice-19',speed:1,captionsBurned:true,decodePassed:true,sourceSha256:h.digest('hex'),qa:'Complete-file decode plus source browser checks. Native encoded picture/audio review still required.'};await writeFile(out.replace('.mp4','.json'),JSON.stringify(metadata,null,2)+'\n');await progress(preview?'review-preview-decoded':full?'encoded-awaiting-visual-QA':'range-decoded-not-full-delivery',frames);console.log(JSON.stringify(metadata));
}catch(e){encoder?.kill('SIGTERM');await progress('failed',0);throw e;}finally{await browser?.close();await web.close();}
