// Generate editorial review contact sheets, not a video. Each row shows one
// beat at early/middle/late points, allowing the action and cuts to be judged.
import {createRequire} from 'node:module';
import {serve} from '../../tools/server.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const here=path.dirname(fileURLToPath(import.meta.url));
const req=createRequire(path.resolve(here,'../../../editing/three-demo/render.mjs'));
const pkg=req('@sparticuz/chromium').default??req('@sparticuz/chromium'),{chromium}=req('playwright-core');
process.env.LD_LIBRARY_PATH='/tmp/tv12-chromium-libs/lib:'+(process.env.LD_LIBRARY_PATH||'');
const server=await serve({port:0,entry:'/projects/quiet-power/preview.html',threeFiles:true});let browser;
try{
 browser=await chromium.launch({executablePath:await pkg.executablePath(),headless:true,args:[...pkg.args,'--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
 const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(`http://127.0.0.1:${server.port}/projects/quiet-power/preview.html`,{waitUntil:'networkidle'});await page.waitForFunction(()=>window.ready);
 await mkdir(path.join(here,'output'),{recursive:true});
 for(let batch=0;batch<5;batch++){
  const review=await page.evaluate(batch=>{
   const p=window.quietPreview,src=document.querySelector('#stage'),sheet=document.createElement('canvas');
   const w=160,h=284,head=29,gap=6,per=6;sheet.width=3*(w+gap)+gap;sheet.height=per*(h+head+gap)+gap;
   const ctx=sheet.getContext('2d');ctx.fillStyle='#171a1c';ctx.fillRect(0,0,sheet.width,sheet.height);
   let deterministic=true;
   for(let row=0;row<per;row++){
    const beat=batch*per+row;if(beat>=26)break;const shot=p.shots[beat*2],dur=shot.beatEnd-shot.beatStart,y=gap+row*(h+head+gap);
    ctx.fillStyle='#f2e9da';ctx.font='bold 12px sans-serif';ctx.fillText(`${beat+1}. ${shot.title.split(' · ')[0]}`,gap,y+18);
    for(const [j,q] of [.15,.50,.85].entries()){
     const t=shot.beatStart+q*dur;p.paint(t);const a=src.toDataURL('image/png');
     p.paint(shot.beatStart+.37*dur);p.paint(t);if(a!==src.toDataURL('image/png'))deterministic=false;
     ctx.drawImage(src,gap+j*(w+gap),y+head,w,h);ctx.fillStyle='#f2e9da';ctx.font='bold 11px sans-serif';ctx.fillText(`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')} · ${Math.round(q*100)}%`,gap+j*(w+gap)+4,y+head+15);
    }
   }
   return {deterministic,image:sheet.toDataURL('image/jpeg',.90).split(',')[1]};
  },batch);
  assert(review.deterministic,`seek order changed a frame in batch ${batch+1}`);
  await writeFile(path.join(here,'output',`beat-review-${batch+1}.jpg`),Buffer.from(review.image,'base64'));
 }
 assert.deepEqual(errors,[]);console.log('26 beats × 3 moments: five review sheets saved; repeated seeks produced identical sampled frames.');
}finally{await browser?.close();await server.close()}
