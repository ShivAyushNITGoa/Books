// Optional real-browser smoke test. Run npm ci in Animation and install Chromium,
// or set PLAYWRIGHT_MODULE and CHROMIUM_PATH for an existing browser installation.
import assert from 'node:assert/strict';
import {serve} from '../../../tools/server.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const web=await serve({port:0});
let browser;
try{
 const base=`http://127.0.0.1:${web.port}/projects/planet-world/`;
 for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined,args:['--no-sandbox','--enable-unsafe-swiftshader',...(process.env.CHROMIUM_PATH?['--single-process','--no-zygote','--in-process-gpu','--use-gl=angle','--use-angle=swiftshader']:[])]});
  const context=await browser.newContext({viewport,isMobile:viewport.width<500,hasTouch:viewport.width<500}),page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));page.setDefaultTimeout(60000);
  await page.goto(base+'index.html');assert.equal(await page.locator('a[href*="battle"]').count(),0);
  await page.goto(base+'coast.html');await page.waitForSelector('#loading',{state:'hidden',timeout:120000});
  assert.equal(await page.locator('#journal-count').textContent(),'1 / 13');
  assert.equal(await page.locator('#online-panel, #join-room, a[href*="battle"]').count(),0);
  if(viewport.width>=500){const before=await page.locator('#position').textContent();await page.locator('#scene').focus();await page.keyboard.down('w');await page.waitForTimeout(1800);await page.keyboard.up('w');assert.notEqual(await page.locator('#position').textContent(),before,'walking changes position');}
  else {const stick=page.locator('#move-stick'),before=await page.locator('#position').textContent();assert.equal(await stick.isVisible(),true);const box=await stick.boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(box.x+box.width/2,box.y+box.height*.12);await page.waitForTimeout(1800);await page.mouse.up();assert.notEqual(await page.locator('#position').textContent(),before,'mobile stick changes position');}
  await page.locator('#game-map').click();assert.equal(await page.locator('#world-map-dialog').evaluate(d=>d.open),true);await page.locator('#close-map').click();
  await page.locator('#game-menu').click();await page.locator('[data-menu-tab="explorer"]').click();await page.locator('#avatar-view').click();assert.equal(await page.locator('#avatar-view').getAttribute('aria-pressed'),'true');await page.locator('#avatar-options summary').click();await page.locator('#avatar-name').fill('Solo explorer');
  await page.locator('[data-menu-tab="navigate"]').click();await page.locator('.shortcuts summary',{hasText:'Instant island shortcuts'}).click();await page.locator('#island-shortcuts button',{hasText:'Miramar'}).click();assert.equal(await page.locator('#journal-count').textContent(),'2 / 13');
  await page.locator('#island-journal summary').click();await page.locator('[data-journal-island="erangel"]').click();assert.equal(await page.locator('#destination').inputValue(),'island:erangel');
  await page.reload();await page.waitForSelector('#loading',{state:'hidden',timeout:120000});assert.equal(await page.locator('#journal-count').textContent(),'2 / 13');assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('planet-world-island-journal-v1')).visited),['erangel','miramar']);
  if(viewport.width>=500){await page.evaluate(()=>localStorage.setItem('planet-world-island-journal-v1','damaged'));await page.reload();await page.waitForSelector('#loading',{state:'hidden',timeout:120000});assert.match(await page.locator('#journal-status').textContent(),/could not be read/);assert.equal(await page.evaluate(()=>localStorage.getItem('planet-world-island-journal-v1')),'damaged');}
  await page.goto(base+'legacy-coast.html');await page.waitForSelector('#loading',{state:'hidden',timeout:120000});assert.equal(await page.locator('#online-panel, #join-room, a[href*="battle"]').count(),0);
  assert.deepEqual(errors,[]);await context.close();await browser.close();browser=null;console.log(`Solo browser smoke passed: ${viewport.width}x${viewport.height}`);
 }
}finally{if(browser)await browser.close();await web.close();}
