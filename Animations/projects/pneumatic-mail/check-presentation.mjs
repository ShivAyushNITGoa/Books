// R04 live compositing/quality/context-loss gate, separate from native capture-mode QA.
import fs from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';import assert from 'node:assert/strict';import {chromium} from 'playwright';
const dir=path.dirname(fileURLToPath(import.meta.url));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await browser.newPage({viewport:{width:1500,height:1100}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:3342/');await p.waitForFunction(()=>window.reviewReady||window.reviewError);assert(!await p.evaluate(()=>window.reviewError));
 const initial=await p.evaluate(()=>window.mailReview.state());assert.equal(initial.three.livePresentation,'direct-WebGL-with-transparent-HUD');assert.equal(initial.three.compositeCopies,0);assert.equal(initial.three.renderWidth,540);
 const aligned=()=>p.evaluate(()=>{const a=document.getElementById('view').getBoundingClientRect(),b=document.getElementById('out').getBoundingClientRect();return Math.max(...['x','y','width','height'].map(k=>Math.abs(a[k]-b[k])))<1;});assert(await aligned());
 await p.getByRole('button',{name:'Play VO + visuals',exact:true}).click();await p.waitForFunction(()=>window.mailReview.state().time>1);
 const playing=await p.evaluate(()=>window.mailReview.state());assert.equal(playing.three.compositeCopies,0);assert.equal(playing.three.renderWidth,playing.three.softwareRenderer?270:540);
 await p.getByRole('button',{name:'Pause',exact:true}).click();await p.waitForFunction(()=>window.animations.threeState().renderWidth===540);assert(await aligned());
 const captured=await p.evaluate(async()=>{const t=window.mailReview.state().frame/30,data=window.animations.capture(t),image=new Image();image.src=data;await image.decode();return {width:image.naturalWidth,height:image.naturalHeight,copies:window.animations.threeState().compositeCopies};});assert.equal(captured.width,540);assert.equal(captured.height,960);assert.equal(captured.copies,1);
 await p.getByLabel('Picture quality',{exact:true}).selectOption('economy');assert.equal(await p.evaluate(()=>window.animations.threeState().renderWidth),270);assert(await aligned());
 await p.getByLabel('Picture quality',{exact:true}).selectOption('native');assert.equal(await p.evaluate(()=>window.animations.threeState().renderWidth),540);assert(await aligned());
 await p.getByLabel('Picture quality',{exact:true}).selectOption('auto');
 await p.locator('.picture-wrap').screenshot({path:path.join(dir,'review/live-native-desktop.png')});
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(150);assert(await aligned());assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);await p.screenshot({path:path.join(dir,'review/live-mobile.png'),fullPage:true});
 // Simulate loss after regular validation; it must stop audio and expose an error,
 // never throw in the pause handler or silently show the archived flat renderer.
 await p.getByRole('button',{name:'Play VO + visuals',exact:true}).click();await p.waitForFunction(()=>!document.getElementById('vo').paused);
 const lossSupported=await p.evaluate(()=>{const gl=document.getElementById('view').getContext('webgl2'),ext=gl.getExtension('WEBGL_lose_context');if(!ext)return false;ext.loseContext();return true;});
 if(lossSupported){await p.waitForFunction(()=>window.animationsError?.includes('context lost'));assert(await p.evaluate(()=>document.getElementById('vo').paused&&document.getElementById('message').classList.contains('error')));}
 assert.deepEqual(errors,[]);
 const report={kind:'pneumatic-mail-r04-direct-presentation-check',passed:true,sourceBinding:initial.sourceBinding,liveReadbackCopiesDuringPlayback:playing.three.compositeCopies,directPresentation:true,softwareRenderer:initial.three.softwareRenderer,softwareAutoPlayWidth:playing.three.renderWidth,nativePausedWidth:540,nativeCapture:captured,qualityControls:true,overlayAlignedDesktopAndMobile:true,noMobileOverflow:true,contextLossSupported:lossSupported,contextLossStopsAudioAndShowsError:lossSupported,browserErrors:errors,videoEncoded:false,humanApproved:false};
 await fs.writeFile(path.join(dir,'review/presentation-check.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
}finally{await browser.close();}
