import assert from'node:assert/strict';
import{chromium}from'playwright';
import{readFile,writeFile,mkdir}from'node:fs/promises';
const base=process.env.PREVIEW_URL||'http://127.0.0.1:5000',out=new URL('../../../output/contrails/',import.meta.url),metadata=JSON.parse(await readFile(new URL('cloud-artist-2k-portrait.json',out)));
assert.equal(metadata.width,1440);assert.equal(metadata.height,2560);assert.equal(metadata.fps,24);assert.equal(metadata.frames,2312);assert(metadata.decodePassed&&metadata.fullFilm&&metadata.previewSelected&&!metadata.reviewPreview);assert.equal(metadata.speed,1);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--disable-webgl','--autoplay-policy=no-user-gesture-required']});
try{
 const page=await browser.newPage({viewport:{width:1280,height:1000}}),errors=[],requests=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('request',r=>requests.push(r.url()));
 const head=await page.request.head(base+'/output/contrails/cloud-artist-2k-portrait.mp4');assert.equal(head.status(),200);assert.equal(head.headers()['content-type'],'video/mp4');
 const range=await page.request.get(base+'/output/contrails/cloud-artist-2k-portrait.mp4',{headers:{Range:'bytes=0-1023'}});assert.equal(range.status(),206);assert.equal((await range.body()).length,1024);
 await page.goto(base+'/projects/contrails/index.html?mode=video&delivery=final');await page.waitForFunction(()=>window.contrailsPreview?.ready,{},{timeout:60000});
 const initial=await page.evaluate(()=>{const a=contrailsPreview,v=a.video;return{mode:a.mode,width:v.videoWidth,height:v.videoHeight,duration:v.duration,hidden:v.hidden,canvasHidden:document.querySelector('#film').hidden,status:document.querySelector('#connection').textContent};});
 assert.equal(initial.mode,'encoded-final');assert.equal(initial.width,1440);assert.equal(initial.height,2560);assert(initial.duration>96.3&&initial.duration<96.4);assert(!initial.hidden&&initial.canvasHidden);assert(!requests.some(u=>/three\.module|\/film\.js|\/world\//.test(u)));
 const probes=[];for(const t of[0,3.5,6.3,10,14.5,16,30,34,36.5,40,43.5,45.4,49.5,63,66,68.5,71,75,79.5,83,87,90,95,96.2]){
  await page.evaluate(t=>contrailsPreview.seek(t),t);await page.waitForFunction(t=>Math.abs(contrailsPreview.video.currentTime-t)<.1&&!contrailsPreview.video.seeking,t);await page.waitForTimeout(120);
  probes.push(await page.evaluate(()=>{const v=contrailsPreview.video,c=document.createElement('canvas');c.width=90;c.height=160;const x=c.getContext('2d');x.drawImage(v,0,0,90,160);const d=x.getImageData(0,0,90,160).data;let sum=0,sq=0;for(let i=0;i<d.length;i+=4){const l=(d[i]+d[i+1]+d[i+2])/3;sum+=l;sq+=l*l;}const mean=sum/14400;return{time:v.currentTime,mean,std:Math.sqrt(sq/14400-mean*mean)};}));
 }
 assert(probes.every(p=>p.mean>10&&p.std>4),'encoded frames must not be blank/flat');
 await page.evaluate(()=>contrailsPreview.seek(65.8));await page.click('#play');await page.waitForTimeout(1800);const playback=await page.evaluate(()=>({time:contrailsPreview.video.currentTime,paused:contrailsPreview.video.paused,muted:contrailsPreview.video.muted,rate:contrailsPreview.video.playbackRate,decodedFrames:contrailsPreview.video.webkitDecodedFrameCount,uiTime:Number(document.querySelector('#seek').value)}));assert(playback.time>67&&!playback.paused&&!playback.muted&&playback.rate===1&&playback.decodedFrames>0);assert(Math.abs(playback.time-playback.uiTime)<.7);
 await page.evaluate(()=>contrailsPreview.video.pause());await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[]);
 const report={passed:true,webglDisabled:true,initial,probes,playback,rangeRequests:true,errors,scope:'Current full-duration encoded 1440×2560/24fps movie. Technical checks supplement native encoded-frame inspection.'};await mkdir(new URL('final-qa/',out),{recursive:true});await writeFile(new URL('final-qa/native-player.json',out),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
}finally{await browser.close();}
