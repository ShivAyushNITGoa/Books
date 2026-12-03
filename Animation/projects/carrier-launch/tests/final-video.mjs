import assert from'node:assert/strict';
import{chromium}from'playwright';
import{readFile,writeFile,mkdir}from'node:fs/promises';
const base=process.env.PREVIEW_URL||'http://127.0.0.1:5004',out=new URL('../../../output/carrier-launch/',import.meta.url),metadata=JSON.parse(await readFile(new URL('../delivery/runway-at-sea-2k.json',import.meta.url)));
assert.equal(metadata.revision,5);assert.equal(metadata.width,1440);assert.equal(metadata.height,2560);assert.equal(metadata.fps,24);assert.equal(metadata.frames,2176);assert(metadata.decodePassed&&metadata.fullFilm&&!metadata.reviewPreview);assert.equal(metadata.speed,1);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--disable-webgl','--autoplay-policy=no-user-gesture-required']});
try{
 const page=await browser.newPage({viewport:{width:1280,height:1000}}),errors=[],requests=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('request',r=>requests.push(r.url()));
 const head=await page.request.head(base+'/projects/carrier-launch/delivery/runway-at-sea-2k.mp4');assert.equal(head.status(),200);assert.equal(head.headers()['content-type'],'video/mp4');
 const range=await page.request.get(base+'/projects/carrier-launch/delivery/runway-at-sea-2k.mp4',{headers:{Range:'bytes=0-1023'}});assert.equal(range.status(),206);assert.equal((await range.body()).length,1024);
 await page.goto(base+'/');assert.match(page.url(),/latest\.html\?mode=video/);await page.waitForFunction(()=>window.carrierPreview?.ready,{},{timeout:60000});
 const initial=await page.evaluate(()=>{const a=carrierPreview,v=a.video;return{mode:a.mode,width:v.videoWidth,height:v.videoHeight,duration:v.duration,hidden:v.hidden,canvasHidden:document.querySelector('#film').hidden,status:document.querySelector('#connection').textContent};});
 assert.equal(await page.evaluate(()=>carrierPreview.revision),5);assert.match(await page.locator('#preview-build').textContent(),/FINAL R05/);assert.equal(initial.mode,'encoded-final');assert.equal(initial.width,1440);assert.equal(initial.height,2560);assert(initial.duration>90.6&&initial.duration<90.7);assert(!initial.hidden&&initial.canvasHidden);assert(!requests.some(u=>/three\.module|\/film\.js|\/world\//.test(u)));
 const probes=[];for(const t of[0,1.5,5,10,14.5,20,26.5,29,30,33.5,35.5,37.4,38.3,39.5,40.5,42,43,45.7,48.5,52,56,60.5,61.4,62.5,68,71,75,76.8,80,83.5,86.5,89.5,90.5]){
  await page.evaluate(t=>carrierPreview.seek(t),t);await page.waitForFunction(t=>Math.abs(carrierPreview.video.currentTime-t)<.1&&!carrierPreview.video.seeking,t);await page.waitForTimeout(120);
  probes.push(await page.evaluate(()=>{const v=carrierPreview.video,c=document.createElement('canvas');c.width=90;c.height=160;const x=c.getContext('2d');x.drawImage(v,0,0,90,160);const d=x.getImageData(0,0,90,160).data;let sum=0,sq=0;for(let i=0;i<d.length;i+=4){const l=(d[i]+d[i+1]+d[i+2])/3;sum+=l;sq+=l*l;}const mean=sum/14400;return{time:v.currentTime,mean,std:Math.sqrt(sq/14400-mean*mean)};}));
 }
 assert(probes.every(p=>p.mean>10&&p.std>4),'encoded frames must not be blank/flat');
 await page.evaluate(()=>carrierPreview.seek(26.5));await page.waitForFunction(()=>!carrierPreview.video.seeking);await page.screenshot({path:new URL('qa/final-player-desktop.png',out).pathname,fullPage:true});
 await page.evaluate(()=>carrierPreview.seek(69.6));await page.click('#play');await page.waitForTimeout(1800);const playback=await page.evaluate(()=>({time:carrierPreview.video.currentTime,paused:carrierPreview.video.paused,muted:carrierPreview.video.muted,rate:carrierPreview.video.playbackRate,decodedFrames:carrierPreview.video.webkitDecodedFrameCount,uiTime:Number(document.querySelector('#seek').value)}));assert(playback.time>70.7&&!playback.paused&&!playback.muted&&playback.rate===1&&playback.decodedFrames>0);assert(Math.abs(playback.time-playback.uiTime)<.7);
 await page.evaluate(()=>carrierPreview.video.pause());await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:new URL('qa/final-player-mobile.png',out).pathname,fullPage:true});assert.deepEqual(errors,[]);
 const report={passed:true,webglDisabled:true,initial,probes,playback,rangeRequests:true,errors,scope:'Current full-duration encoded 1440×2560/24fps movie. Technical checks supplement native encoded-frame inspection.'};await mkdir(new URL('qa/',out),{recursive:true});await writeFile(new URL('qa/native-player.json',out),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
}finally{await browser.close();}
