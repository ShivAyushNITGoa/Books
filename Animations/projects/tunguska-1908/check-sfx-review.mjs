// Real browser SFX output checks, not human listening acceptance.
import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
const errors=[];
try{
 const page=await browser.newPage({viewport:{width:1440,height:1050}});page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:3336/');await page.waitForFunction(()=>window.reviewReady||window.reviewError);
 if(await page.evaluate(()=>window.reviewError))throw Error(await page.evaluate(()=>window.reviewError));
 const state=()=>page.evaluate(()=>window.cueReview.state());
 const initial=await state();if(initial.soundEffects.contextState!=='not-created'||initial.playing)throw Error('Unexpected autoplay');
 await page.getByRole('button',{name:'Play VO + visuals',exact:true}).click();
 await page.waitForFunction(()=>window.cueReview.state().soundEffects.outputSamplePeak>.0001,{},{timeout:10000});
 const playing=await state();if(playing.soundEffects.decodedAssets!==8||playing.soundEffects.contextState!=='running')throw Error('Effects not decoded/running');
 await page.getByRole('button',{name:'Pause',exact:true}).click();
 const paused=await state();if(paused.soundEffects.scheduledSources!==0)throw Error('Pause left scheduled effects');
 await page.getByLabel('Sound effects',{exact:true}).uncheck();
 await page.getByRole('button',{name:'Play VO + visuals',exact:true}).click();await page.waitForTimeout(250);
 const voOnly=await state();if(voOnly.soundEffects.enabled||voOnly.soundEffects.scheduledSources||!voOnly.playing)throw Error('VO-only toggle failed');
 await page.getByLabel('Sound effects',{exact:true}).check();
 await page.waitForFunction(()=>window.cueReview.state().soundEffects.outputSamplePeak>.0001);
 await page.getByLabel('Sound effects level',{exact:true}).fill('0');await page.getByLabel('Sound effects level',{exact:true}).dispatchEvent('input');await page.waitForTimeout(300);
 const silent=await state();if(silent.soundEffects.level!==0||silent.soundEffects.outputSamplePeak>.00001)throw Error('SFX zero-level mute failed');
 await page.getByLabel('Sound effects level',{exact:true}).fill('0.65');await page.getByLabel('Sound effects level',{exact:true}).dispatchEvent('input');
 await page.getByRole('button',{name:'Pause',exact:true}).click();
 await page.getByLabel('Jump to shot',{exact:true}).selectOption('10');
 await page.getByRole('button',{name:'Play VO + visuals',exact:true}).click();
 await page.waitForFunction(()=>window.cueReview.state().soundEffects.activeEvents.includes('remote-glass-crack')&&window.cueReview.state().soundEffects.outputSamplePeak>.0001);
 const glass=await state();
 // Seeking from a playing position must cancel all old scheduled sounds.
 await page.getByRole('button',{name:'Restart from the beginning',exact:true}).click();
 const restart=await state();if(restart.playing||restart.soundEffects.scheduledSources!==0||restart.time>.03)throw Error('Restart leaked SFX');
 if(errors.length)throw Error(errors.join('\n'));
 const result={passed:true,kind:'actual-browser-procedural-SFX-preview-check',noAutoplay:true,decodedAssets:8,initialOutputPeak:playing.soundEffects.outputSamplePeak,pauseStopsAllEffects:true,voiceOnlyToggle:true,zeroLevelMutesEffectsOnly:true,glassSeekPlaysCorrespondingEffect:true,glassOutputPeak:glass.soundEffects.outputSamplePeak,restartCancelsScheduledEffects:true,narrationSHA256:initial.audioSHA256,renderBinding:initial.renderBinding,browserErrors:errors,videoEncoded:false,humanListeningAccepted:false};
 await fs.writeFile(path.join(here,'review/timing/sfx-browser-check.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
}finally{await browser.close();}
