// Technical A/B lifecycle and audio-clock checks, NOT a perceptual quality judgment.
import fs from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';import {chromium} from 'playwright';
const dir=path.dirname(fileURLToPath(import.meta.url)),a=JSON.parse(await fs.readFile(path.join(dir,'audio-settings.json'),'utf8'));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
try{
 const page=await browser.newPage({viewport:{width:1500,height:1050}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:3340/');await page.waitForFunction(()=>window.reviewReady||window.reviewError);if(await page.evaluate(()=>window.reviewError))throw Error(await page.evaluate(()=>window.reviewError));
 const state=()=>page.evaluate(()=>window.smogReview.state());const initial=await state();if(initial.narrationSource!=='quality'||initial.playbackSourceSHA256!==a.preview.sha256||initial.effectiveRate!==1.1)throw Error('Wrong initial source');
 const selections=[];
 for(const t of [18,115,145,230]){
  await page.evaluate(t=>window.smogReview.seek(t),t);
  for(const source of ['previous','quality']){
   await page.getByLabel('Narration processing',{exact:true}).selectOption(source);
   await page.waitForFunction(s=>window.smogReview.state().narrationSource===s&&!document.getElementById('voice-source').disabled,source);
   const s=await state();if(Math.abs(s.time-t)>.03||s.playing||s.playbackRate!==1||s.soundEffects.scheduledSources)throw Error('Switch did not preserve paused clock: '+JSON.stringify(s));
   selections.push({source,time:s.time,frame:s.frame,hash:s.playbackSourceSHA256});
  }
 }
 await page.evaluate(()=>window.smogReview.seek(120));await page.getByRole('button',{name:'Play VO + visuals',exact:true}).click();await page.waitForFunction(()=>window.smogReview.state().time>120.4);
 const before=await state();await page.getByLabel('Narration processing',{exact:true}).selectOption('previous');
 await page.waitForFunction(()=>window.smogReview.state().narrationSource==='previous'&&window.smogReview.state().playing);await page.waitForFunction(t=>window.smogReview.state().time>t+.2,before.time);
 const switched=await state();await page.getByRole('button',{name:'Pause',exact:true}).click();if(!switched.playing||switched.effectiveRate!==1.1||switched.playbackRate!==1)throw Error('Playing source switch failed');
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(150);
 const mobile=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth+1,selectorVisible:document.getElementById('voice-source').getBoundingClientRect().width>0}));
 if(mobile.overflow||errors.length)throw Error(JSON.stringify({mobile,errors}));
 const report={passed:true,kind:'great-smog-voice-processing-AB-technical-check',sourceBinding:initial.sourceBinding,defaultLosslessSource:true,defaultSHA256:initial.playbackSourceSHA256,previousSHA256:a.comparison.sha256,selectedOriginalVoice:'voice-03',rateFromOriginal:1.1,playerRate:1,selections,pausedSwitchPreservesTime:true,playingSwitchResumes:true,SFXStopResyncRetained:true,mobile,browserErrors:errors,perceptualQualityVerified:false,humanListeningAccepted:false};
 await fs.writeFile(path.join(dir,'review/voice-comparison-browser-check.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
}finally{await browser.close();}
