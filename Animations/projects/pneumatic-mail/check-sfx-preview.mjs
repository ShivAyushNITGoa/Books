// Verify actual decoded SFX output and player lifecycle, not human listening approval.
import {chromium} from 'playwright';import fs from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url)),project=JSON.parse(await fs.readFile(path.join(dir,'project.json'),'utf8'));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1440,height:1100}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:3342/');await page.waitForFunction(()=>window.reviewReady||window.reviewError);if(await page.evaluate(()=>window.reviewError))throw Error(await page.evaluate(()=>window.reviewError));
 const state=()=>page.evaluate(()=>window.mailReview.state());const initial=await state();if(initial.playing||initial.soundEffects.contextState!=='not-created')throw Error('Autoplay or premature AudioContext');
 await page.getByRole('button',{name:'Play VO + visuals',exact:true}).click();await page.waitForFunction(()=>window.mailReview.state().soundEffects.outputSamplePeak>.0001);
 const playing=await state();if(playing.soundEffects.decodedAssets!==7||playing.soundEffects.contextState!=='running')throw Error('Effects not decoded/running');
 await page.getByRole('button',{name:'Pause',exact:true}).click();if((await state()).soundEffects.scheduledSources!==0)throw Error('Pause leaked sources');
 await page.getByLabel('Sound effects',{exact:true}).uncheck();await page.getByRole('button',{name:'Play VO + visuals',exact:true}).click();await page.waitForTimeout(150);
 const off=await state();if(!off.playing||off.soundEffects.enabled||off.soundEffects.scheduledSources)throw Error('Narration-only toggle failed');
 await page.getByLabel('Sound effects',{exact:true}).check();await page.waitForFunction(()=>window.mailReview.state().soundEffects.outputSamplePeak>.0001);
 await page.getByLabel('Sound effects level',{exact:true}).fill('0');await page.getByLabel('Sound effects level',{exact:true}).dispatchEvent('input');await page.waitForTimeout(250);
 const zero=await state();if(zero.soundEffects.outputSamplePeak>.00001||!zero.playing||zero.soundEffects.level!==0)throw Error('SFX-only zero failed');
 if(await page.locator('#vo').evaluate(v=>v.volume)!==1)throw Error('SFX gain changed narration volume');
 await page.getByLabel('Sound effects level',{exact:true}).fill('0.65');await page.getByLabel('Sound effects level',{exact:true}).dispatchEvent('input');
 // Jump from opening paper to the air plant: old sources must not survive the seek.
 const block=JSON.parse(await fs.readFile(path.join(dir,'storyboard.json'),'utf8')).shots.find(s=>s.mode==='air-plant');const target=(block.startFrame+(block.endFrame-block.startFrame)*.14)/30;
 await page.evaluate(t=>window.mailReview.seek(t),target);if((await state()).soundEffects.scheduledSources!==0)throw Error('Seek leaked old sources');
 await page.getByRole('button',{name:'Play VO + visuals',exact:true}).click();await page.waitForFunction(()=>window.mailReview.state().soundEffects.activeEvents.includes('plant-rumble')&&window.mailReview.state().soundEffects.outputSamplePeak>.0001);
 const blockState=await state();
 await page.evaluate(()=>{document.getElementById('vo').muted=true;});await page.waitForTimeout(250);if((await state()).soundEffects.outputSamplePeak>.00001)throw Error('Master mute did not mute effects');
 await page.evaluate(()=>{document.getElementById('vo').muted=false;});
 await page.getByRole('button',{name:'Restart from beginning',exact:true}).click();const restart=await state();if(restart.playing||restart.soundEffects.scheduledSources||restart.time>.02)throw Error('Restart leaked sources');
 if(errors.length)throw Error(errors.join('\n'));
 const result={passed:true,kind:'actual-pneumatic-mail-SFX-output-browser-check',decodedAssets:7,noAutoplay:true,actualOutputObserved:true,compressorOutputPeak:blockState.soundEffects.outputSamplePeak,voiceOnlyToggle:true,independentSFXLevelZero:true,masterMuteAlsoMutesEffects:true,pausedSeekRestartStopSources:true,voiceSHA256:initial.audioSHA256,sourceBinding:initial.sourceBinding,browserErrors:errors,videoEncoded:false,humanListeningAccepted:false};
 await fs.writeFile(path.join(dir,'review/sfx-browser-check.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
}finally{await browser.close();}
