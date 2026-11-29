// Run through tools/restricted-runtime.mjs against the separately running preview.
// A software-rendered WebGL frame can exceed a fixed sleep, so wait for the
// audio-driven displayed time to advance instead of assuming a frame rate.
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 const page=await browser.newPage(), errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(process.env.MADOFF_PREVIEW_URL||'http://127.0.0.1:42370/',{waitUntil:'networkidle'});
 await page.waitForSelector('#play');
 await page.click('#captions');if(await page.getAttribute('#captions','aria-pressed')!=='false')throw Error('Captions did not turn off');
 await page.click('#captions');if(await page.getAttribute('#captions','aria-pressed')!=='true')throw Error('Captions did not turn on');
 await page.click('#play');
 await page.waitForFunction(()=>parseFloat(document.querySelector('#time').textContent)>.3,null,{timeout:20000});
 const played=await page.locator('#time').textContent();await page.click('#play');
 const market=await page.locator('#shot option').evaluateAll(a=>a.find(x=>x.textContent==='market').value);
 await page.selectOption('#shot',market);
 const seeked=await page.locator('#time').textContent(),info=await page.locator('#info').textContent(),btn=await page.locator('#play').textContent();
 console.log(JSON.stringify({played,seeked,btn,info,errors}));
 if(Math.abs(parseFloat(seeked)-Number(market))>.1||errors.length||info.includes('failed')||info.includes('could not'))process.exitCode=1;
} finally {await browser.close();}
