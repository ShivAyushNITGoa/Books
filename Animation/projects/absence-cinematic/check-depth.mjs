// Browser-level test of the actual WebGL compositing path: two markers at
// different depths must move relative to one another when the camera moves.
import {createRequire} from 'node:module';
import {serve} from '../../tools/server.mjs';
import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const require=createRequire(path.resolve(here,'../../../editing/three-demo/render.mjs'));
const pkg=require('@sparticuz/chromium').default??require('@sparticuz/chromium');
const {chromium}=require('playwright-core');
process.env.LD_LIBRARY_PATH='/tmp/tv12-chromium-libs/lib:'+(process.env.LD_LIBRARY_PATH||'');
const server=await serve({port:0});let browser;
try {
 browser=await chromium.launch({executablePath:await pkg.executablePath(),headless:true,args:[...pkg.args,'--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
 const page=await browser.newPage();const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(`http://127.0.0.1:${server.port}/projects/absence-cinematic/index.html`,{waitUntil:'networkidle'});
 await page.waitForFunction(()=>window.ready);
 const result=await page.evaluate(async()=>{
  const {createDepthCamera}=await import('./depth-camera.js');
  const bg=document.createElement('canvas'),fg=document.createElement('canvas');
  for(const c of [bg,fg]){c.width=1080;c.height=1920;}
  const b=bg.getContext('2d'),f=fg.getContext('2d');
  b.fillStyle='#000';b.fillRect(0,0,1080,1920);b.fillStyle='#00ff00';b.fillRect(524,484,32,32);
  f.fillStyle='#ff0000';f.fillRect(524,1184,32,32);
  const camera=createDepthCamera(),probe=document.createElement('canvas');probe.width=1080;probe.height=1920;const ctx=probe.getContext('2d');
  function centroids(yaw){
   ctx.drawImage(camera.render(bg,fg,{x:270,y:480,z:1.1,yaw}),0,0);
   const data=ctx.getImageData(0,0,1080,1920).data;let gx=0,gn=0,rx=0,rn=0;
   for(let y=0;y<1920;y+=2)for(let x=350;x<730;x++){
    const i=(y*1080+x)*4;
    if(data[i+1]>180&&data[i]<80&&data[i+2]<80){gx+=x;gn++}
    if(data[i]>180&&data[i+1]<80&&data[i+2]<80){rx+=x;rn++}
   }
   return {green:gx/gn,red:rx/rn,greenPixels:gn,redPixels:rn};
  }
  return {left:centroids(-.1),right:centroids(.1)};
 });
 if(errors.length)throw Error(errors.join('\n'));
 for(const a of Object.values(result))if(!a.greenPixels||!a.redPixels)throw Error('Depth markers not visible');
 const backgroundMotion=result.right.green-result.left.green;
 const performerMotion=result.right.red-result.left.red;
 if(Math.abs(backgroundMotion-performerMotion)<5)throw Error('No measurable depth parallax: '+JSON.stringify(result));
 console.log(JSON.stringify({backgroundMotion,performerMotion,result,browserErrors:errors},null,2));
}finally{await browser?.close();await server.close();}
