import{chromium}from'playwright';
import{spawn,execFileSync}from'node:child_process';
import{once}from'node:events';
import{mkdir,writeFile,readFile,rename,readdir}from'node:fs/promises';
import{createHash}from'node:crypto';
import{fileURLToPath}from'node:url';
import path from'node:path';
import{serve}from'../../../tools/server.mjs';
const P=fileURLToPath(new URL('../',import.meta.url)),A=path.resolve(P,'../..'),n=JSON.parse(await readFile(P+'narration.json'));
const args=process.argv.slice(2),option=(k,d)=>{const i=args.indexOf('--'+k);return i<0?d:args[i+1];};
// --approved cannot bypass the user's current preview-only policy.
const policy=JSON.parse(await readFile(P+'render-policy.json'));
if(policy.approvedRevision!==policy.pictureRevision)throw Error('Rendering paused by user: current picture revision needs an explicit render request.');
const width=Number(option('width',1440)),height=width*16/9,fps=Number(option('fps',24)),start=Number(option('start',0)),end=Number(option('end',n.duration));
if(![360,540,720,1080,1440].includes(width)||!(start>=0&&end>start&&end<=n.duration))throw Error('Invalid dimensions/range');
const full=start===0&&end===n.duration,preview=args.includes('--preview');if(full&&!preview&&(width!==1440||fps!==24))throw Error('Full delivery must be1440×2560/24fps');if(![12,24].includes(fps)||(!preview&&fps!==24))throw Error('Delivery stays24fps');if(preview&&(!full||width>540))throw Error('Review must cover the full film at<=540px');if(full&&!preview&&!args.includes('--approved'))throw Error('Pass --approved for authorized full creation.');
const FFMPEG=process.env.FFMPEG_PATH||execFileSync(path.join(A,'.venv/bin/python'),['-c','import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())'],{encoding:'utf8'}).trim();
if(createHash('sha256').update(await readFile(P+n.losslessMix)).digest('hex')!==n.losslessMasterSha256)throw Error('Changed selected-voice master');
const dir=path.join(A,'output/carrier-launch'),out=path.join(dir,preview?`review01-${width}.mp4`:full?'runway-at-sea-2k.mp4':`range-${start}-${end}-${width}.mp4`),temp=out.replace('.mp4','.part.mp4');await mkdir(dir,{recursive:true});const frames=Math.ceil((end-start)*fps),startedAt=Date.now();
const progress=async(state,frame)=>writeFile(path.join(dir,'render-status.json'),JSON.stringify({state,frame,total:frames,width,height,fps,start,end,voice:'voice-19',full,elapsedSeconds:(Date.now()-startedAt)/1000,etaSeconds:frame>0?(frames-frame)*(Date.now()-startedAt)/1000/frame:null})+'\n');
const web=await serve({port:0,host:'0.0.0.0',entry:'/projects/carrier-launch/index.html'});let browser,encoder;const errors=[];
try{
 await progress('initializing',0);
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader']});const page=await browser.newPage();page.on('response',r=>{if(r.status()>=400)errors.push('HTTP '+r.status()+' '+r.url());});page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});await page.goto(`http://127.0.0.1:${web.port}/projects/carrier-launch/index.html?mode=live&width=${width}`);await page.waitForFunction(()=>window.carrierFilm?.ready);
 encoder=spawn(FFMPEG,['-y','-v','error','-f','image2pipe','-framerate',String(fps),'-i','pipe:0','-ss',String(start),'-i',P+n.losslessMix,'-map','0:v','-map','1:a','-t',String(frames/fps),'-af','apad','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart',temp],{stdio:['pipe','ignore','pipe']});let stderr='';encoder.stderr.on('data',b=>stderr+=b);const done=once(encoder,'close');encoder.stdin.on('error',()=>{});await progress('rendering',0);
 for(let f=0;f<frames;f++){const data=await page.evaluate(t=>{carrierFilm.render(t);return carrierFilm.canvas.toDataURL('image/png').split(',')[1];},start+f/fps);if(errors.length)throw Error(errors.join('\n'));if(!encoder.stdin.write(Buffer.from(data,'base64')))await once(encoder.stdin,'drain');if(f%24===0){await progress('rendering',f);console.log(`${f}/${frames}`);}}
 encoder.stdin.end();const[code]=await done;if(code||errors.length)throw Error(stderr+'\n'+errors.join('\n'));await rename(temp,out);execFileSync(FFMPEG,['-v','error','-xerror','-err_detect','explode','-i',out,'-f','null','-'],{stdio:'pipe'});
 const files=['film.js','direction.js','ui/picture.js','storyboard.json','script.txt','narration.json',...(await readdir(P+'world')).filter(f=>f.endsWith('.js')).map(f=>'world/'+f)],h=createHash('sha256');for(const f of files.sort())h.update(f).update(await readFile(P+f));
 const metadata={file:path.basename(out),revision:policy.pictureRevision,fullFilm:full,reviewPreview:preview,width,height,fps,frames,start,end,duration:frames/fps,voice:'voice-19',speed:1,captionsBurned:true,nativeResolutionAllPasses:true,decodePassed:true,sourceSha256:h.digest('hex'),qa:'Complete-file decode and source tests. Encoded picture/player QA pending.'};await writeFile(out.replace('.mp4','.json'),JSON.stringify(metadata,null,2)+'\n');await progress(full&&!preview?'encoded-awaiting-visual-QA':'range-decoded',frames);console.log(JSON.stringify(metadata));
}catch(e){encoder?.kill('SIGTERM');await progress('failed',0);throw e;}finally{await browser?.close();await web.close();}
