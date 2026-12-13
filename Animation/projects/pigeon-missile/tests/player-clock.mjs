// Live player timebase smoke test: voice at 1.0x, picture via the time map.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {serve} from '../../../tools/server.mjs';
import {toNarration} from '../speed.js';
const web=await serve({port:0});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
try{
  const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(`http://127.0.0.1:${web.port}/projects/pigeon-missile/index.html?width=270`,{waitUntil:'networkidle'});
  await page.waitForFunction(()=>window.frameInfo,null,{timeout:120000});
  const r=await page.evaluate(()=>{const a=document.querySelector('#vo'),s=document.querySelector('#seek');return{rate:a.playbackRate,max:Number(s.max),dur:a.duration}});
  console.log(r);assert.equal(r.rate,1);assert.ok(Math.abs(r.max-113.1667)<0.01);assert.ok(Math.abs(r.dur-113.1667)<0.05,'mix length');
  for(const v of [10,50,95]){
    await page.evaluate(v=>{const s=document.querySelector('#seek');s.value=String(v);s.dispatchEvent(new Event('input'))},v);
    const info=await page.evaluate(()=>({t:window.frameInfo.time,seek:Number(document.querySelector('#seek').value),audio:document.querySelector('#vo').currentTime}));
    console.log(v,info,'expected authored',toNarration(v).toFixed(3));
    assert.ok(Math.abs(info.t-toNarration(v))<0.01);assert.ok(Math.abs(info.audio-v)<0.05);
  }
  assert.deepEqual(errors,[]);console.log('PASS player clock');
}finally{await browser.close();web.close?.();process.exit(0)}
