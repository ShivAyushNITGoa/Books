// Actual visual scrubber controls. No soundtrack playback or approvals implied.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {ROOT,serve} from '../tools/server.mjs';
import {schema} from '../tools/contracts.mjs';
import {withBrowser} from '../tools/production.mjs';
const dir=await fs.mkdtemp(path.join(ROOT,'examples','player-smoke-'));
const p={...schema(),id:'visual-player-fixture',style:'canvas-2d',width:160,height:284,durationFrames:30,shots:[{id:'opening',startFrame:0,endFrame:15},{id:'payoff',startFrame:15,endFrame:30}]};
let browser,server,result;const errors=[];
try{
 await fs.cp(path.join(ROOT,'templates/canvas-2d'),dir,{recursive:true});await fs.writeFile(path.join(dir,'project.json'),JSON.stringify(p));
 const source=await fs.readFile(path.join(dir,'film.js'),'utf8');await fs.writeFile(path.join(dir,'film.js'),source+`\nscene.shots[0].endFrame=15;scene.shots.push({...scene.shots[0],id:'payoff',startFrame:15,endFrame:30});`);
 server=await serve(dir);browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1000,height:800}});page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:'+server.port+'/');
 await page.locator('#animations-player').waitFor();assert.equal(await page.getByLabel('Frame index',{exact:true}).inputValue(),'0');assert.equal(await page.getByRole('button',{name:'Play visual preview',exact:true}).getAttribute('aria-pressed'),'false');assert.match(await page.locator('#animations-player').textContent(),/Visual-only playback/);
 const seek=async frame=>{await page.getByLabel('Frame index',{exact:true}).fill(String(frame));await page.getByLabel('Frame index',{exact:true}).press('Tab');};
 await seek(14);await page.getByRole('button',{name:'Next frame',exact:true}).click();assert.equal(await page.getByLabel('Frame index',{exact:true}).inputValue(),'15');assert.equal(await page.getByLabel('Jump to shot',{exact:true}).inputValue(),'15');
 await page.getByRole('button',{name:'Go to last frame'}).click();assert.equal(await page.getByLabel('Frame index',{exact:true}).inputValue(),'29');assert(await page.getByRole('button',{name:'Next frame',exact:true}).isDisabled());
 await page.getByRole('button',{name:'Previous frame',exact:true}).click();assert.equal(await page.getByLabel('Frame index',{exact:true}).inputValue(),'28');
 await seek(30);assert.match(await page.locator('.ap-message').textContent(),/Invalid playback frame/);await seek(12);
 const invariant=await page.evaluate(async config=>{const {installPlayer}=await import('/engine/browser/player.js');const controller=installPlayer(config),before=animations.capture(12/30);controller.destroy();const after=animations.capture(12/30);installPlayer(config).seek(12);return before===after;},p);assert(invariant,'Removing DOM controls must preserve canvas output in the same browser context');
 await page.getByRole('button',{name:'Inspect displayed frame'}).click();assert.match(await page.locator('.ap-message').textContent(),/0 failures/);assert.match(await page.locator('.ap-message').textContent(),/not creative acceptance or approval/);
 await page.getByRole('button',{name:'Go to first frame'}).click();await page.getByRole('button',{name:'Play visual preview',exact:true}).click();
 await page.waitForFunction(()=>Number(document.querySelector('input[aria-label="Frame index"]').value)>0);await page.getByRole('button',{name:'Pause visual preview',exact:true}).click();
 assert.equal(await page.getByRole('button',{name:'Play visual preview',exact:true}).getAttribute('aria-pressed'),'false');
 await page.evaluate(()=>{window.__savedDraw=animations.draw;animations.draw=()=>{throw Error('fixture preview draw failure');};});
 await page.getByRole('button',{name:'Play visual preview',exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('.ap-message').textContent.includes('fixture preview draw failure'));
 assert.equal(await page.getByRole('button',{name:'Play visual preview',exact:true}).getAttribute('aria-pressed'),'false');
 await page.evaluate(()=>{animations.draw=window.__savedDraw;delete window.__savedDraw;});
 await page.getByRole('button',{name:'Go to last frame'}).click();await page.getByRole('button',{name:'Play visual preview',exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('input[aria-label="Frame index"]').value==='29'&&document.querySelector('button[aria-label="Play visual preview"]'));
 await page.getByLabel('Jump to shot',{exact:true}).selectOption('0');assert.equal(await page.getByLabel('Frame index',{exact:true}).inputValue(),'0');
 await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 const captured=await withBrowser(dir,async page=>{assert.equal(await page.locator('#animations-player').count(),0);assert.equal(new URL(page.url()).searchParams.get('capture'),'1');return page.evaluate(()=>animations.capture(12/30));});assert(captured.startsWith('data:image/jpeg;base64,'));
 // Verify the shared controls can attach to the dimensional adapter too.
 const threeServer=await serve(path.join(ROOT,'examples/dimensional-demo'));
 try{await page.goto('http://127.0.0.1:'+threeServer.port+'/');await page.locator('#animations-player').waitFor({timeout:180000});assert.equal(await page.evaluate(()=>animations.style),'dimensional');await page.getByLabel('Frame index',{exact:true}).fill('1');await page.getByLabel('Frame index',{exact:true}).press('Tab');assert.equal(await page.getByLabel('Frame index',{exact:true}).inputValue(),'1');}finally{await threeServer.close();}
 assert.deepEqual(errors,[]);
 result={passed:true,kind:'Actual visual-only Canvas/Three controls and capture-isolation diagnostics, not audio playback, frame-rate performance, QA approval or human acceptance',initiallyPaused:true,integerSeekAndStep:true,shotJump:true,terminalFrameBounded:true,invalidFrameRejected:true,explicitPlayPauseRestart:true,drawFailureStopsPlayback:true,inspectionSummaryNoApproval:true,mobileNoHorizontalOverflow:true,canvasAndDimensionalControls:true,captureModeHasNoControls:true,controlsDoNotChangeCanvasPixels:true,audioPlaybackImplemented:false};
}finally{if(browser)await browser.close();if(server)await server.close();await fs.rm(dir,{recursive:true,force:true});}
await fs.writeFile(path.join(ROOT,'docs/evidence/player-smoke.json'),JSON.stringify({at:new Date().toISOString(),...result},null,2)+'\n');console.log(JSON.stringify(result,null,2));
