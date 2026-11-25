import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import {serve,ROOT} from '../../../tools/server.mjs';
import path from 'node:path';
const out=path.join(ROOT,'output/aral-sea/revision-2');await fs.mkdir(out,{recursive:true});
const web=await serve({port:0,entry:'/projects/aral-sea/index.html'});let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--single-process','--no-zygote','--in-process-gpu','--use-gl=angle','--use-angle=swiftshader']});
 const page=await browser.newPage({viewport:{width:1360,height:900}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(`http://127.0.0.1:${web.port}/projects/aral-sea/index.html`,{waitUntil:'networkidle'});await page.waitForFunction(()=>window.renderSafe||window.renderError,null,{timeout:180000});
 const error=await page.evaluate(()=>window.renderError);if(error)throw Error(error);
 const shots=await page.evaluate(()=>window.getShots()),seen=new Set(),states=[];
 for(const shot of shots){if(seen.has(shot.scene))continue;seen.add(shot.scene);const t=(shot.start+shot.end)/2;
  const f=await page.evaluate(t=>{window.setT(t);return {...window.frameInfo,issues:window.inspectWorld().issues};},t);states.push(f);
  await fs.writeFile(path.join(out,`scene-${shot.scene}.png`),Buffer.from(await page.evaluate(()=>document.querySelector('#film').toDataURL().split(',')[1]),'base64'));console.log(shot.scene,f.issues);
 }
 await fs.writeFile(path.join(out,'smoke.json'),JSON.stringify({errors,states},null,2));if(errors.length||states.some(s=>s.issues.length))process.exitCode=1;
}finally{await browser?.close();await web.close();}
