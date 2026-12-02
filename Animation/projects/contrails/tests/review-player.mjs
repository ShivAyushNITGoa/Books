import assert from'node:assert/strict';
import{chromium}from'playwright';
import{mkdir,writeFile,readFile}from'node:fs/promises';
const metadata=JSON.parse(await readFile(new URL('../assets/review03-preview-360.json',import.meta.url)));
assert.equal(metadata.reviewPreview,true);assert.equal(metadata.previewSelected,false);assert.equal(metadata.width,360);assert.equal(metadata.height,640);assert.equal(metadata.fps,12);assert.equal(metadata.speed,1);assert(metadata.decodePassed);
// Deliberately no WebGL: a rendered review must not need a working GPU driver.
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--disable-webgl','--autoplay-policy=no-user-gesture-required']});
try{
 const page=await browser.newPage({viewport:{width:1280,height:1000}}),errors=[],requests=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('request',r=>requests.push(r.url()));
 await page.goto('http://127.0.0.1:4999/projects/contrails/index.html?mode=video');await page.waitForFunction(()=>window.contrailsPreview?.ready,{},{timeout:60000});
 const initial=await page.evaluate(()=>{const v=contrailsPreview.video;return{width:v.videoWidth,height:v.videoHeight,duration:v.duration,hidden:v.hidden,canvasHidden:document.querySelector('#film').hidden,ready:v.readyState};});assert.equal(initial.width,360);assert.equal(initial.height,640);assert(initial.duration>96&&initial.duration<97);assert(!initial.hidden&&initial.canvasHidden);
 assert(!requests.some(u=>/three\.module|\/film\.js|\/world\//.test(u)),'rendered player must not load the live renderer');
 const probes=[];for(const t of[0,10,16,30,34,40,44,48,63,71,75,79,83,90,95]){await page.evaluate(t=>{contrailsPreview.seek(t);},t);await page.waitForFunction(t=>Math.abs(contrailsPreview.video.currentTime-t)<.15&&!contrailsPreview.video.seeking,t);await page.waitForTimeout(150);probes.push(await page.evaluate(()=>{const v=contrailsPreview.video,c=document.createElement('canvas');c.width=90;c.height=160;const x=c.getContext('2d');x.drawImage(v,0,0,90,160);const d=x.getImageData(0,0,90,160).data;let sum=0,sq=0;for(let i=0;i<d.length;i+=4){const l=(d[i]+d[i+1]+d[i+2])/3;sum+=l;sq+=l*l;}const mean=sum/14400;return{time:v.currentTime,mean,std:Math.sqrt(sq/14400-mean*mean)};}));}
 assert(probes.every(p=>p.mean>10&&p.std>10),'encoded video must contain actual varied picture at every probe');
 await page.evaluate(()=>contrailsPreview.seek(9));await page.click('#play');await page.waitForTimeout(1700);const playback=await page.evaluate(()=>({time:contrailsPreview.video.currentTime,paused:contrailsPreview.video.paused,muted:contrailsPreview.video.muted,rate:contrailsPreview.video.playbackRate,decodedFrames:contrailsPreview.video.webkitDecodedFrameCount,uiTime:Number(document.querySelector('#seek').value)}));assert(playback.time>10&&!playback.paused&&!playback.muted&&playback.rate===1);assert(playback.decodedFrames>0);assert(Math.abs(playback.time-playback.uiTime)<.7);
 await page.evaluate(()=>contrailsPreview.video.pause());await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[]);
 const result={passed:true,mode:'encoded-review',webglDisabled:true,initial,playback,probes,errors,limits:'360×640/12fps review only. Full 1440×2560/24fps delivery awaits approval.'};const out=new URL('../../../output/contrails/review03/',import.meta.url);await mkdir(out,{recursive:true});await writeFile(new URL('rendered-player-qa.json',out),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
}finally{await browser.close();}
