// Smoke the actual standalone build at the deployment origin root, not the source tree.
import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {fileURLToPath} from 'node:url';
import {serve} from '../../../tools/server.mjs';
const project=fileURLToPath(new URL('..',import.meta.url));
await promisify(execFile)(process.execPath,['vercel-build.mjs'],{cwd:project});
const server=await serve({port:0,root:fileURLToPath(new URL('../output/',import.meta.url)),entry:'/index.html'});
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--enable-unsafe-swiftshader',...(process.env.CHROMIUM_PATH?['--single-process','--no-zygote','--in-process-gpu','--use-gl=angle','--use-angle=swiftshader']:[])]});
 const context=await browser.newContext({viewport:{width:1280,height:800}}),page=await context.newPage(),errors=[],bad=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)bad.push(`${r.status()} ${r.url()}`);});
 const base=`http://127.0.0.1:${server.port}/`;await page.goto(base);await page.waitForFunction(()=>document.querySelector('#offline-status')?.textContent.includes('Offline assets ready'),null,{timeout:120000});await page.locator('a.header-cta').click();await page.waitForSelector('#loading',{state:'hidden',timeout:120000});assert.equal(await page.locator('#camera-mode').textContent(),'ON FOOT');await context.setOffline(true);await page.reload();await page.waitForSelector('#loading',{state:'hidden',timeout:120000});assert.equal(await page.locator('#camera-mode').textContent(),'ON FOOT');assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);console.log('Standalone deployment root: online and offline browser smoke passed');
}finally{if(browser)await browser.close();await server.close();}
