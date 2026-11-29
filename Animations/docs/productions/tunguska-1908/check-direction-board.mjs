// Check the local directing document, not the animation runtime or final-film QA.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {chromium} from 'playwright';
const here=path.dirname(fileURLToPath(import.meta.url));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
try {
 const page=await browser.newPage({viewport:{width:1440,height:1100},deviceScaleFactor:1});
 const errors=[],requests=[]; page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
 await page.goto(pathToFileURL(path.join(here,'visual-camera-direction.html')).href);
 const desktop=await page.evaluate(()=>({shots:document.querySelectorAll('article.shot').length,panels:document.querySelectorAll('.shot .art svg').length,sequences:document.querySelectorAll('section').length,overflow:document.documentElement.scrollWidth>innerWidth,links:[...document.querySelectorAll('a[href^="#"]')].every(a=>document.getElementById(a.hash.slice(1)))}));
 const scratch=path.resolve(here,'../../../.cache/tunguska-direction-review');await fs.mkdir(scratch,{recursive:true});
 await page.screenshot({path:path.join(scratch,'board-top.png')});
 await page.locator('#guides').check();
 const guides=await page.evaluate(()=>getComputedStyle(document.querySelector('.shot .safe-guides')).display!=='none');
 await page.locator('#guides').uncheck();
 for(const art of await page.locator('.shot .art').all()){
   const id=await art.evaluate(el=>el.closest('article').id);
   await art.screenshot({path:path.join(scratch,id+'.png')});
 }
 await page.setViewportSize({width:390,height:844});
 const mobile=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,overflow:document.documentElement.scrollWidth>innerWidth}));
 await page.locator('[id="09B"]').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(scratch,'board-mobile.png')});
 if(errors.length||requests.length||desktop.overflow||mobile.overflow||!desktop.links||!guides||desktop.shots!==28||desktop.panels!==28||desktop.sequences!==12)throw Error(JSON.stringify({errors,requests,desktop,mobile,guides}));
 const result={passed:true,scope:'Direction-document browser check, not camera rendering/film approval',desktop,mobile,guideToggleWorks:guides,browserErrors:errors,externalNetworkRequests:requests,compositionStudiesCaptured:28,humanApproved:false};
 await fs.writeFile(path.join(here,'board-browser-check.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
} finally {await browser.close();}
