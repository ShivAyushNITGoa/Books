// Actual rendered MP4 playback/seek checks, not production approval or word alignment.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
const dir=path.dirname(fileURLToPath(import.meta.url));
const report=JSON.parse(await fs.readFile(path.join(dir,'output/revision-05-render-report.json'),'utf8'));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
try{
 const page=await browser.newPage({viewport:{width:1440,height:1080}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:3342/output/index.html');
 await page.waitForFunction(()=>document.getElementById('video').readyState>=1||document.getElementById('video').error,{},{timeout:30000});
 const initial=await page.evaluate(()=>{const v=document.getElementById('video');return {duration:v.duration,width:v.videoWidth,height:v.videoHeight,paused:v.paused,muted:v.muted,volume:v.volume,error:v.error?.message,source:v.currentSrc};});
 if(initial.error||Math.abs(initial.duration-report.durationSeconds)>.05||initial.width!==1440||initial.height!==2560||!initial.paused||initial.muted)throw Error('Invalid video metadata: '+JSON.stringify(initial));
 const ranges=await page.evaluate(async()=>{const r=await fetch('nancy-island-revision-05-2k-145-review.mp4',{headers:{Range:'bytes=0-99'}});return {status:r.status,bytes:(await r.arrayBuffer()).byteLength,range:r.headers.get('content-range')};});
 if(ranges.status!==206||ranges.bytes!==100)throw Error('Range request failed');
 await page.getByRole('button',{name:'Play rendered video',exact:true}).click();
 await page.waitForFunction(()=>document.getElementById('video').currentTime>.5,{},{timeout:15000});
 await page.getByRole('button',{name:'Pause video',exact:true}).click();
 const seekFrames=[];
 for(const time of [1.633, 18.65, 23.883, 55.133, 67.3, 76.517, 88.533, 102.233, 109.5, 111.867, 120.717, 124.617, 130.383, 138.6, 146.017, 148.583, 153.067, 161.767, 168.517, 172.55, 175.633]){
  await page.evaluate(t=>new Promise((resolve,reject)=>{const v=document.getElementById('video');v.addEventListener('seeked',resolve,{once:true});v.addEventListener('error',reject,{once:true});v.currentTime=t;}),time);
  const r=await page.evaluate(()=>{const v=document.getElementById('video'),c=document.createElement('canvas');c.width=96;c.height=54;const x=c.getContext('2d');x.drawImage(v,0,0,96,54);const a=x.getImageData(0,0,96,54).data;let min=255,max=0,sum=0;for(let i=0;i<a.length;i+=4){const l=(a[i]+a[i+1]+a[i+2])/3;min=Math.min(min,l);max=Math.max(max,l);sum+=l;}return {time:v.currentTime,min,max,mean:sum/(54*96),readyState:v.readyState};});
  if(r.max-r.min<15||Math.abs(r.time-time)>.1)throw Error('Blank frame or failed seek');seekFrames.push(r);
 }
 await page.evaluate(()=>{const v=document.getElementById('video');v.currentTime=v.duration-1.5;});
 await page.getByRole('button',{name:'Play rendered video',exact:true}).click();await page.waitForFunction(()=>document.getElementById('video').ended,{},{timeout:15000});
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(150);
 const mobile=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth+1,videoWidth:document.getElementById('video').getBoundingClientRect().width}));
 if(mobile.overflow||errors.length)throw Error(JSON.stringify({mobile,errors}));
 const result={passed:true,kind:'rendered-MP4-browser-check',metadata:initial,httpByteRanges:ranges,realPlaybackAdvanced:true,seekFrames,normalEndReached:true,mobile,browserErrors:errors,videoSHA256:report.videoSHA256,productionApproved:false,humanListeningAccepted:false};
 await fs.writeFile(path.join(dir,'output/rendered-video-browser-check.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
}finally{await browser.close();}
