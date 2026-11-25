#!/usr/bin/env node
// Compare capture speed: PNG vs JPEG screenshots of the #film canvas.
import {chromium} from 'playwright';
const WIDTH=Number(process.env.WIDTH||1920);
const HEIGHT=Math.round(WIDTH*9/16);
const FPS=24;
const N=Number(process.env.N||30);
const URL='http://127.0.0.1:3455/projects/aral-sea/index.html';
const browser=await chromium.launch({
 executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',
 args:['--no-sandbox','--enable-unsafe-swiftshader','--single-process','--no-zygote','--in-process-gpu','--use-gl=angle','--use-angle=swiftshader','--force-color-profile=srgb','--hide-scrollbars','--mute-audio'],
});
const page=await browser.newPage({viewport:{width:WIDTH,height:HEIGHT},deviceScaleFactor:1});
page.on('pageerror',e=>console.error('PAGEERROR',e.message));
await page.goto(`${URL}?width=${WIDTH}&aa=off`,{waitUntil:'networkidle'});
await page.waitForFunction(()=>window.renderSafe,null,{timeout:180000});
await page.evaluate(({w,h})=>{const c=document.querySelector('#film');c.style.width=w+'px';c.style.height=h+'px';c.style.objectFit='contain';},{w:WIDTH,h:HEIGHT});
const film=await page.$('#film');
async function run(type,q){
  const t0=Date.now();
  let total=0;
  for(let i=0;i<N;i++){
    await page.evaluate(tt=>window.setT(tt),i/FPS);
    const opts={type};
    if(q!==undefined)opts.quality=q;
    const buf=await film.screenshot(opts);
    total+=buf.length;
  }
  const el=(Date.now()-t0)/1000;
  console.log(`${type}${q!==undefined?' q'+q:''}: ${N} frames in ${el.toFixed(1)}s => ${(el/N).toFixed(3)}s/frame, avg ${(total/N/1024).toFixed(1)}KB`);
}
await run('png');
await run('jpeg',95);
await run('jpeg',92);
await browser.close();
