// Deterministic smoke test: ensure selected conversational and walking shots change over time.
import {createRequire} from 'node:module';import {serve} from '../../tools/server.mjs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),require=createRequire(path.resolve(here,'../../../editing/three-demo/render.mjs'));
const pkg=require('@sparticuz/chromium').default??require('@sparticuz/chromium'),{chromium}=require('playwright-core');
process.env.LD_LIBRARY_PATH='/tmp/tv12-chromium-libs/lib:'+(process.env.LD_LIBRARY_PATH||'');
const server=await serve({port:0});let browser;
try{browser=await chromium.launch({executablePath:await pkg.executablePath(),headless:true,args:[...pkg.args,'--no-sandbox']});const page=await browser.newPage();await page.goto(`http://127.0.0.1:${server.port}/projects/absence-codex-inspired/index.html`,{waitUntil:'networkidle'});await page.waitForFunction(()=>window.ready);
const results=await page.evaluate(()=>{const ctx=document.querySelector('canvas').getContext('2d');function diff(a,b,x,y,w,h){window.setT(a);const A=ctx.getImageData(x*2,y*2,w*2,h*2).data;window.setT(b);const B=ctx.getImageData(x*2,y*2,w*2,h*2).data;let count=0;for(let i=0;i<A.length;i+=4)if(Math.abs(A[i]-B[i])+Math.abs(A[i+1]-B[i+1])+Math.abs(A[i+2]-B[i+2])>24)count++;return count/(A.length/4)}return {openingExpression:diff(1.1,1.6,155,450,75,70),conversation:diff(42,42.5,350,450,90,150),walking:diff(105.1,105.45,170,490,180,300)}});
console.log(JSON.stringify(results,null,2));if(Object.values(results).some(v=>v<.003))throw Error('A representative animation region appears frozen');
}finally{await browser?.close();await server.close()}
