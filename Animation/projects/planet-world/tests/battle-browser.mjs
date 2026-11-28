// Optional real-browser smoke test. Requires Animation's Playwright dependency and Chromium.
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const probe=createServer();await new Promise(resolve=>probe.listen(0,'127.0.0.1',resolve));const port=probe.address().port;await new Promise(resolve=>probe.close(resolve));
const server=spawn(process.execPath,['battle-server.mjs'],{cwd:fileURLToPath(new URL('..',import.meta.url)),env:{...process.env,PORT:String(port)},stdio:['ignore','pipe','pipe']});
let browser;
try{
 await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Match server startup timed out')),10000);server.stdout.on('data',chunk=>{if(String(chunk).includes('battle prototype')){clearTimeout(timer);resolve();}});server.once('exit',code=>{clearTimeout(timer);reject(Error(`Match server exited: ${code}`));});});
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const desktop=await browser.newContext({viewport:{width:1200,height:800},serviceWorkers:'block'}),mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'}),a=await desktop.newPage(),b=await mobile.newPage(),errors=[];
 for(const page of [a,b])page.on('pageerror',error=>errors.push(error.message));
 for(const [page,name] of [[a,'Alpha'],[b,'Bravo']]){await page.goto(`http://127.0.0.1:${port}/battle.html`,{waitUntil:'networkidle'});await page.locator('#name').fill(name);await page.locator('#room').fill('browser-test');await page.locator('#password').fill(page===a?'test-password':'wrong-password');await page.locator('#map').selectOption('mesa');await page.locator('#join-form button').click();if(page===b){await page.locator('#join-error').getByText('Incorrect room password.').waitFor();await page.locator('#password').fill('test-password');await page.locator('#join-form button').click();}await page.locator('#waiting').waitFor({state:'visible'});}
 await a.waitForFunction(()=>document.querySelectorAll('#roster li').length===2);await a.locator('#start').click();await a.locator('#hud').waitFor({state:'visible'});await b.locator('#hud').waitFor({state:'visible'});assert.equal(await a.locator('#alive').textContent(),'2');
 await a.keyboard.down('w');await a.waitForFunction(()=>document.querySelector('#nearby').textContent.includes('Pick up rifle'),null,{timeout:15000});await a.keyboard.up('w');await a.keyboard.press('e');await a.waitForFunction(()=>document.querySelector('#weapon').textContent==='Rifle');
 const box=await b.locator('#move-stick').boundingBox(),cdp=await mobile.newCDPSession(b),point={x:box.x+box.width/2,y:box.y+box.height/2,id:4};await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...point,y:point.y-box.height*.42}]});await b.waitForFunction(()=>document.querySelector('#nearby').textContent.includes('Pick up rifle'),null,{timeout:15000});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await b.locator('[data-action=interact]').tap();await b.waitForFunction(()=>document.querySelector('#weapon').textContent==='Rifle');await b.locator('#leave').tap();await a.locator('#result').waitFor({state:'visible'});assert.match(await a.locator('#result-title').textContent(),/Victory/);assert.deepEqual(errors,[]);
 console.log('Battle browser smoke passed: password, Mesa lobby, desktop/mobile movement and pickup, forfeit and victory.');
}finally{if(browser)await browser.close();server.kill();}
