#!/usr/bin/env node
// Time a single render + measure boot.
import {chromium} from 'playwright';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/tmp/chromium',
  args: ['--no-sandbox','--enable-unsafe-swiftshader','--single-process','--no-zygote','--in-process-gpu','--use-gl=angle','--use-angle=swiftshader']
});
const page = await browser.newPage({viewport:{width:1280,height:720}});
const t0=Date.now();
await page.goto('http://127.0.0.1:3460/Animation/projects/beringia-crossing/index.html?width=640',{waitUntil:'networkidle'});
await page.waitForFunction(()=>window.renderSafe||window.renderError,null,{timeout:120000});
console.log('boot+network ms',Date.now()-t0);
// time 5 renders at width 640
for(let i=0;i<5;i++){
  const s=Date.now();
  const fi=await page.evaluate(i=>{window.setT(i*5);return window.frameInfo.t;},i);
  console.log('render',i,'ms',Date.now()-s,'t',fi);
}
await browser.close();
