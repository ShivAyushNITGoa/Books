// Test actual project player controls, not narrated media delivery.
import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const config=JSON.parse(await fs.readFile(path.join(here,'project.json'),'utf8'));
const scratch=path.resolve(here,'../../.cache/tunguska-live-review');await fs.mkdir(scratch,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
try{
 const page=await browser.newPage({viewport:{width:1440,height:1080}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:3336/?visual=1');await page.waitForFunction(()=>window.animationsReady||window.animationsError);if(await page.evaluate(()=>window.animationsError))throw Error(await page.evaluate(()=>window.animationsError));
 const select=page.getByRole('combobox',{name:'Jump to shot'});if(await select.locator('option').count()!==28)throw Error('Missing 28 shot navigation');
 await select.selectOption({label:'09c'});
 const frameInput=page.getByRole('spinbutton',{name:'Frame index'});const before=Number(await frameInput.inputValue());
 await page.getByRole('button',{name:'Play visual preview'}).click();await page.waitForFunction(n=>Number(document.querySelector('input[type=number]').value)>n+6,before);await page.getByRole('button',{name:'Pause visual preview'}).click();
 const after=Number(await frameInput.inputValue());if(after<=before)throw Error('Playback did not advance');
 await page.getByRole('button',{name:'Inspect displayed frame',exact:true}).click();
 const msg=await page.locator('.ap-message').innerText();if(!msg.includes('0 failures'))throw Error(msg);
 await page.screenshot({path:path.join(scratch,'desktop.png')});
 await page.getByRole('button',{name:'Go to last frame'}).click();if(Number(await frameInput.inputValue())!==config.durationFrames-1)throw Error('Terminal navigation failed');
 await page.setViewportSize({width:390,height:844});await select.selectOption({label:'01a'});await page.screenshot({path:path.join(scratch,'mobile.png')});
 const mobile=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,canvas:document.getElementById('out').getBoundingClientRect().toJSON(),audioElements:document.querySelectorAll('audio').length}));
 if(mobile.scroll>mobile.width||errors.length||mobile.audioElements)throw Error(JSON.stringify({mobile,errors}));
 const result={passed:true,shotNavigation:28,playbackAdvances:true,terminalNavigation:true,inspectionMessage:msg,mobileOverflow:false,audioPlayed:false,browserErrors:errors,scope:'Visual-only authoring player; estimated timing, not a narrated preview or approval'};
 await fs.writeFile(path.join(here,'player-browser-check.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
}finally{await browser.close();}
