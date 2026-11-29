// Fresh-page end-of-VO trials: completion Sets cannot mask a later failed run.
import {chromium} from 'playwright';import fs from 'node:fs/promises';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const trials=[],errors=[];let binding;
try{for(let i=0;i<6;i++){
 const p=await browser.newPage({viewport:{width:1100,height:1000}});p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:3342/');await p.waitForFunction(()=>window.reviewReady||window.reviewError);if(await p.evaluate(()=>window.reviewError))throw Error(await p.evaluate(()=>window.reviewError));
 binding=await p.evaluate(()=>window.mailReview.state().sourceBinding);await p.evaluate(()=>window.mailReview.seek(104.6));
 await p.getByRole('button',{name:'Play VO + visuals',exact:true}).click();await p.waitForFunction(()=>document.getElementById('vo').ended,{},{timeout:15000});
 const observed=await p.evaluate(()=>({t:performance.now(),state:window.mailReview.state()}));await p.waitForFunction(()=>window.mailReview.state().soundEffects.scheduledSources===0,{},{timeout:1500});
 const final=await p.evaluate(()=>({t:performance.now(),state:window.mailReview.state()}));const completed=final.state.soundEffects.completedEvents;
 if(!completed.includes('final-whoosh')||!completed.includes('final-lid')||!final.state.ended)throw Error('Natural tail failed '+i+': '+JSON.stringify(final));
 trials.push({trial:i+1,ended:true,finalWhooshCompleted:true,finalLidCompleted:true,sourcesAtEndObservation:observed.state.soundEffects.scheduledSources,sourcesAfterDrain:final.state.soundEffects.scheduledSources,observedDrainWaitMs:final.t-observed.t});await p.close();
 }
 if(errors.length)throw Error(errors.join('\n'));
 const report={kind:'r07-fresh-page-natural-audio-tail-check',passed:true,sourceBinding:binding,trials,browserErrors:errors,maxAllowedContextTailSeconds:.160,completionEvidence:'Natural node completion/elapsed scheduled context ends; each trial has a fresh player, no completion Set reuse.',limits:'Six software-browser trials plus deterministic lifecycle tests; not human listening or proof for every device.',videoEncoded:false,humanListeningAccepted:false};
 await fs.writeFile(new URL('./review/audio-tail-check.json',import.meta.url),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
}finally{await browser.close();}
