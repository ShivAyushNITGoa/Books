import assert from'node:assert/strict';
import{chromium}from'playwright';
import{mkdir,writeFile}from'node:fs/promises';
const base=process.env.PREVIEW_URL||'http://127.0.0.1:5003',out=new URL('../../../output/carrier-launch/preview-delivery-qa/',import.meta.url);await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']});
try{
 const p=await browser.newPage({viewport:{width:1280,height:1000}}),errors=[],requests=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('request',r=>requests.push(r.url()));
 const head=await p.request.head(base+'/');assert.equal(head.status(),200);assert.match(head.headers()['cache-control'],/no-store/);
 await p.goto(base+'/');await p.waitForFunction(()=>window.carrierPreviewVerified&&window.carrierExplorer&& !document.querySelector('#show-updated-film').disabled);
 const initial=await p.evaluate(()=>({url:location.href,verified:carrierPreviewVerified,revision:carrierFilm.revision,time:carrierFilm.meta.time,scene:carrierFilm.meta.scene,phase:carrierFilm.system.state.phase,badge:document.querySelector('#preview-build').textContent,cycleStages:carrierFilm.cycleStages.length,statorSections:carrierFilm.system.segments.length,holdback:!!carrierFilm.system.holdback,videoHidden:document.querySelector('#film-video').hidden}));
 assert(initial.url.includes('/latest.html?'));assert.equal(initial.verified.build,'r05-final-polish-1');assert.equal(initial.revision,5);assert.equal(initial.time,26.5);assert.equal(initial.scene,'system');assert.equal(initial.phase,'drive');assert.match(initial.badge,/LATEST R05/);assert(initial.cycleStages===8&&initial.statorSections===19&&initial.holdback&&initial.videoHidden);
 assert(await p.locator('.screen').evaluate(el=>el.getBoundingClientRect().top<350),'updated picture starts near the top');
 await p.screenshot({path:new URL('latest-desktop.png',out).pathname,fullPage:true});
 await p.click('#show-catapult-explorer');assert(await p.evaluate(()=>carrierExplorer.opened&&carrierExplorer.time===8.8&&carrierFilm.audio.paused));await p.evaluate(()=>carrierExplorer.setView('field'));assert(await p.evaluate(()=>carrierExplorer.view==='field'));
 await p.click('#show-updated-film');await p.waitForTimeout(950);const playback=await p.evaluate(()=>({open:carrierExplorer.opened,time:carrierFilm.audio.currentTime,rate:carrierFilm.audio.playbackRate,paused:carrierFilm.audio.paused}));assert(!playback.open&&!playback.paused&&playback.rate===1&&playback.time>21.2);await p.evaluate(()=>carrierFilm.pause());
 await p.setViewportSize({width:390,height:844});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert(await p.locator('#show-catapult-explorer').isVisible());await p.screenshot({path:new URL('latest-mobile.png',out).pathname,fullPage:true});
 // During rendering, even a video query must not load a partial/older MP4.
 const policy=await(await p.request.get(base+'/projects/carrier-launch/render-policy.json')).json();
 if(!policy.deliveryReady){await p.goto(base+'/projects/carrier-launch/latest.html?mode=video&build=stale-link-test');await p.waitForFunction(()=>window.carrierPreviewVerified&&window.carrierExplorer);assert(await p.evaluate(()=>carrierPreviewVerified.live&&carrierFilm.revision===5&&document.querySelector('#film-video').hidden));}
 assert(!requests.some(u=>/\.mp4(?:\?|$)/.test(u)));assert.deepEqual(errors,[]);
 const report={passed:true,initial,noStore:true,workingTopLevelControls:true,nativeNarrationPlayback:playback,mobile390:true,pendingVideoQueryUsesLatestLive:!policy.deliveryReady,noMP4Requested:true,errors};await writeFile(new URL('latest-preview-report.json',out),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
}finally{await browser.close();}
