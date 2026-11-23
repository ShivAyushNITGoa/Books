import {createRequire} from 'node:module';import {serve} from '../../tools/server.mjs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),require=createRequire(path.resolve(here,'../../../editing/three-demo/render.mjs'));
const pkg=require('@sparticuz/chromium').default??require('@sparticuz/chromium'),{chromium}=require('playwright-core');
process.env.LD_LIBRARY_PATH='/tmp/tv12-chromium-libs/lib:'+(process.env.LD_LIBRARY_PATH||'');
const is2k=process.argv.includes('--2k');
const server=await serve({port:0});let browser;
try{browser=await chromium.launch({executablePath:await pkg.executablePath(),headless:true,args:[...pkg.args,'--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});const page=await browser.newPage();await page.goto(`http://127.0.0.1:${server.port}/projects/absence-cinematic/index.html${is2k?'?resolution=2k':''}`,{waitUntil:'networkidle'});await page.waitForFunction(()=>window.ready);let res=await page.evaluate(()=>{window.setT(0);let first=document.querySelector('canvas').toDataURL();window.setT(128+29/30);let last=document.querySelector('canvas').toDataURL();return first===last});console.log('First/last canvas frames equal:',res);if(!res)process.exitCode=1;}finally{await browser?.close();await server.close()}
