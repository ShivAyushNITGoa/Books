// Narration currentTime is authoritative. No autoplay, simulated clock, words or approvals.
import {installThreePreview} from './film.js';
import {shots} from './shot-plan.js';
import {ReviewSFX} from './review-sfx.js';
const $=id=>document.getElementById(id),vo=$('vo');
let sfx;
let config,inputs,active=-1,last=-1,raf=null,lastUI=-Infinity,waveBase,objectURL;
const stats={paints:0,duplicatesAvoided:0,maxPaintMs:0,maxDrawGapMs:0};let lastDraw=null;
const stamp=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0');
const bounded=t=>Math.max(0,Math.min(inputs.audio.durationSeconds,t));
function note(s,error=false){$('message').textContent=s;$('message').classList.toggle('error',error);}
async function get(url,bytes=false){const r=await fetch(url);if(!r.ok)throw Error(url+': '+r.status);return bytes?r.arrayBuffer():r.json();}
async function sha(bytes){if(!crypto.subtle)throw Error('Secure context required for source verification');return [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(v=>v.toString(16).padStart(2,'0')).join('');}
function pause({naturalEnd=false}={}){if(naturalEnd)sfx?.finish();else sfx?.stop();vo.pause();if(raf!==null)cancelAnimationFrame(raf);raf=null;lastDraw=null;}
function seek(t){pause();vo.currentTime=bounded(t);draw(true);}
function drawWave(t){
 const c=$('wave'),w=Math.round(c.getBoundingClientRect().width*Math.min(devicePixelRatio||1,2)),h=72;
 if(!w)return;if(c.width!==w||c.height!==h){c.width=w;c.height=h;waveBase=null;}
 if(!waveBase){waveBase=document.createElement('canvas');waveBase.width=w;waveBase.height=h;const ctx=waveBase.getContext('2d');ctx.fillStyle='#10232d';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#668d87';
  const p=inputs.waveformPeaks;ctx.beginPath();for(let x=0;x<w;x+=2){const j=Math.floor(x/w*p.length),v=p[j]||0;ctx.moveTo(x,h/2-v*h*.44);ctx.lineTo(x,h/2+v*h*.44);}ctx.stroke();ctx.strokeStyle='#ab8e58';for(const s of shots){const x=s.startFrame/config.durationFrames*w;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}
 }
 const ctx=c.getContext('2d');ctx.drawImage(waveBase,0,0);const x=t/inputs.audio.durationSeconds*w;ctx.strokeStyle='#edc37a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();
}
function draw(force=false){
 if(!inputs)return;const t=bounded(vo.currentTime||0),frame=Math.min(config.durationFrames-1,Math.floor(t*30+1e-4)),s=shots.find(s=>frame>=s.startFrame&&frame<s.endFrame),i=shots.indexOf(s),now=performance.now();
 if(frame!==last||force){const b=performance.now();window.animations.draw(frame/30);stats.maxPaintMs=Math.max(stats.maxPaintMs,performance.now()-b);stats.paints++;if(lastDraw!==null)stats.maxDrawGapMs=Math.max(stats.maxDrawGapMs,b-lastDraw);lastDraw=b;last=frame;}else stats.duplicatesAvoided++;
 if(i!==active){active=i;$('shot-id').textContent='SHOT '+s.id.toUpperCase()+' / '+s.kind.replaceAll('-',' ').toUpperCase();$('framing').textContent=s.framing;$('cue').textContent='VO cue: “'+s.cueIn+'”';$('action').textContent=s.visualAction;$('caution').textContent=s.factualCaution;document.querySelectorAll('#queue button').forEach((b,j)=>b.classList.toggle('active',i===j));}
 if(now-lastUI>100||force||vo.paused){$('clock').textContent=stamp(t)+' / '+stamp(inputs.audio.durationSeconds);$('seek').value=String(t);drawWave(t);const c=window.animations.threeState().camera;$('camera').textContent='f'+frame+' · 3D eye ['+c.eye.map(x=>x.toFixed(2)).join(', ')+'] → aim ['+c.aim.map(x=>x.toFixed(2)).join(', ')+'] · '+c.track+' · ESTIMATED PHRASE TIMING';lastUI=now;}
}
function loop(){raf=null;sfx?.tick();draw();if(!vo.paused&&!vo.ended)raf=requestAnimationFrame(loop);}
async function main(){
 config=await get('./project.json');const c=$('out');c.width=config.width;c.height=config.height;
 await installThreePreview(config);
 if(new URLSearchParams(location.search).get('capture')==='1'){document.body.classList.add('capture');return;}
 inputs=await get('./review/inputs.json');
 await Promise.all(Object.entries(inputs.sourceSHA256).map(async([file,h])=>{if(await sha(await get('./'+file,true))!==h)throw Error('Changed source: '+file+'. Refresh review inputs.');}));
 const bytes=await get('./'+inputs.audioURL,true);if(await sha(bytes)!==inputs.audio.audioSHA256)throw Error('Narration hash mismatch');
 objectURL=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));vo.src=objectURL;vo.volume=1;vo.playbackRate=1;
 await new Promise((resolve,reject)=>{vo.addEventListener('loadedmetadata',resolve,{once:true});vo.addEventListener('error',()=>reject(Error('Cannot decode narration')),{once:true});vo.load();});
 if(Math.abs(vo.duration-inputs.audio.durationSeconds)>.15)throw Error('Narration duration mismatch');
 for(const [i,s] of shots.entries()){const b=document.createElement('button');b.type='button';const id=document.createElement('b'),text=document.createTextNode(s.framing),small=document.createElement('span');id.textContent=s.id.toUpperCase();small.textContent=stamp(s.startFrame/30)+' · '+s.kind.replaceAll('-',' ');b.append(id,text,small);b.onclick=()=>seek(s.startFrame/30);$('queue').append(b);}
 const plan=await get('./sfx-plan.json'),sfxBytes={};
 if(plan.kind!=='original-procedural-preview-sound-effects'||plan.project!=='pneumatic-mail')throw Error('Invalid SFX plan');
 await Promise.all(Object.entries(plan.assets).map(async([key,a])=>{const bytes=await get('./'+a.url,true);if(await sha(bytes)!==a.sha256)throw Error('Changed SFX asset '+key);sfxBytes[key]=bytes;}));
 sfx=new ReviewSFX(plan,sfxBytes,vo,()=>config.shots.map(s=>({id:s.id,startSeconds:s.startFrame/30})),inputs.audio.durationSeconds);
 for(const id of ['play','start','back','forward','seek','sfx-enabled','sfx-level'])$(id).disabled=false;
 $('sfx-enabled').onchange=()=>sfx.setEnabled($('sfx-enabled').checked);
 $('sfx-level').oninput=()=>sfx.setLevel(Number($('sfx-level').value));
 vo.addEventListener('playing',()=>sfx.sync());vo.addEventListener('waiting',()=>sfx.stop());
 vo.addEventListener('seeking',()=>sfx.stop());vo.addEventListener('seeked',()=>{if(!vo.paused)sfx.sync();});
 vo.addEventListener('volumechange',()=>sfx.updateGain());
 $('seek').max=String(inputs.audio.durationSeconds);$('seek').oninput=()=>seek(Number($('seek').value));$('wave').onclick=e=>{const r=$('wave').getBoundingClientRect();seek((e.clientX-r.left)/r.width*inputs.audio.durationSeconds);};
 $('play').onclick=async()=>{try{if(!vo.paused){pause();return;}if(vo.ended)vo.currentTime=0;await sfx.prepare();await vo.play();note('Playing the full '+inputs.audio.effectiveRateFactor.toFixed(2)+'× narration '+(sfx.enabled?'with restrained sound effects':'only')+' at player rate 1×. Phrase timing remains editorial.');}catch(e){note('Click Play to allow browser audio. '+e.message,true);}};
 $('start').onclick=()=>seek(0);$('back').onclick=()=>seek(vo.currentTime-2);$('forward').onclick=()=>seek(vo.currentTime+2);$('volume').oninput=()=>{vo.volume=Number($('volume').value);sfx.updateGain();};
 vo.addEventListener('play',()=>{lastDraw=null;$('play').textContent='Pause';if(raf===null)raf=requestAnimationFrame(loop);});vo.addEventListener('pause',()=>{if(vo.ended)sfx.finish();else sfx.stop();$('play').textContent='Play VO + visuals';if(!window.animationsError)draw(true);});vo.addEventListener('seeked',()=>draw(true));
 vo.addEventListener('ended',()=>{pause({naturalEnd:true});draw(true);note('Narration finished. Live preview only; no video export has started.');});vo.addEventListener('error',()=>{pause();note('Audio decode error; no silent fallback is substituted.',true);});
 vo.addEventListener('ratechange',()=>{if(vo.playbackRate!==1){vo.playbackRate=1;note('The file is already '+inputs.audio.effectiveRateFactor.toFixed(2)+'× original. Player rate stays 1×.');}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});window.addEventListener('pagehide',()=>{pause();sfx?.close();URL.revokeObjectURL(objectURL);});window.addEventListener('resize',()=>{waveBase=null;draw(true);});
 $('quality').onchange=()=>{window.animations.setQuality($('quality').value);draw(true);};
 const gpu=window.animations.threeState();$('gpu-status').textContent=gpu.softwareRenderer?'Software GPU: lighter playback, native paused/captures':'Direct GPU picture / native captures';
 $('audio-spec').textContent=inputs.audio.durationSeconds.toFixed(2)+' s · '+inputs.audio.effectiveRateFactor.toFixed(2)+'× original · player 1×';
 window.mailReview={state:()=>({time:bounded(vo.currentTime||0),duration:inputs.audio.durationSeconds,frame:Math.min(config.durationFrames-1,Math.floor(bounded(vo.currentTime||0)*30+1e-4)),shot:shots[active]?.id,playing:!vo.paused,ended:vo.ended,playbackRate:vo.playbackRate,voice:'voice-09',visualRevision:7,visualTreatment:'three-webgl-continuous-city',three:window.animations.threeState(),effectiveRate:inputs.audio.effectiveRateFactor,shotCount:shots.length,frames:config.durationFrames,audioSHA256:inputs.audio.audioSHA256,sourceBinding:inputs.sourceBinding,soundEffects:sfx.state(),stats:{...stats},measuredWordAligned:false,renderAuthorized:false}),seek,pause};
 draw(true);window.reviewReady=true;note('Ready. Full narration + '+plan.events.length+' scene-linked effects. Compare VO only with the Sound effects toggle. No export starts.');
}
main().catch(e=>{pause();window.reviewError=String(e.stack||e);$('fatal').hidden=false;$('fatal').textContent=e.message;note(e.message,true);console.error(e);});
