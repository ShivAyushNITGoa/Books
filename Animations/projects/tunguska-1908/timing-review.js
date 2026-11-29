// Project-local PRE-RENDER listening workspace, not a production renderer.
// HTMLAudioElement.currentTime is the only playback clock. No estimated words/approvals.
import {scene} from './film.js';
import {ReviewSFX} from './review-sfx.js';
import {shots as direction} from './shot-plan.js';
import {initialCues,validateCueList,editCue,cuePose,exportDraft,importDraft,bound} from './cue-review-model.js';
const $=id=>document.getElementById(id);
const controls=['play','restart','back','forward','seek','jump','edit-shot','mark','goto','cue-time','apply','download','reset','import'];
let sfx;
const vo=$('vo');let inputs,config,cues,editing=0,active=-1,raf=null,history=[],storageKey,objectURL;
let waveBase=null,waveDirty=true,lastPaintedFrame=-1,lastUIStamp=-Infinity;
const playbackStats={paintedFrames:0,duplicatePaintsAvoided:0,lastPaintMs:0,maxPaintMs:0};
const seconds=t=>Math.max(0,t).toFixed(3)+' s';
const stamp=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0');
function message(text,error=false){$('message').textContent=text;$('message').classList.toggle('error',error);}
async function checkedFetch(url,kind='json'){
 const r=await fetch(url);if(!r.ok)throw Error('Cannot load '+url+' ('+r.status+').');
 return kind==='bytes'?r.arrayBuffer():r.json();
}
async function hash(bytes){if(!crypto.subtle)throw Error('A secure browser context is required to verify the existing VO.');return [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(v=>v.toString(16).padStart(2,'0')).join('');}
function currentTime(){return bound(vo.currentTime||0,0,inputs.durationSeconds);}
function pause(){sfx?.stop();vo.pause();if(raf!==null){cancelAnimationFrame(raf);raf=null;}}
function seek(t){pause();vo.currentTime=bound(t,0,inputs.durationSeconds);draw();}
function wave(time){
 const canvas=$('waveform'),r=canvas.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);
 const w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;waveDirty=true;}
 if(!waveBase||waveDirty){
  waveBase=document.createElement('canvas');waveBase.width=w;waveBase.height=h;
  const ctx=waveBase.getContext('2d');ctx.fillStyle='#0a1c28';ctx.fillRect(0,0,w,h);
  const peaks=inputs.waveform.peaks;ctx.strokeStyle='#63918f';ctx.lineWidth=Math.max(1,dpr);
  ctx.beginPath();for(let i=0;i<w;i+=2*dpr){const a=Math.floor(i/w*peaks.length),b=Math.max(a+1,Math.ceil((i+2*dpr)/w*peaks.length));let p=0;for(let k=a;k<Math.min(b,peaks.length);k++)p=Math.max(p,peaks[k]);const h1=Math.max(1,p*h*.42);ctx.moveTo(i,h/2-h1);ctx.lineTo(i,h/2+h1);}ctx.stroke();
  for(const [i,c] of cues.entries()){
   const x=c.startSeconds/inputs.durationSeconds*w;ctx.strokeStyle=c.origin==='listening-draft'?'#8de0bb':'#a7885e';ctx.lineWidth=dpr;
   ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();
   if(i%2===0&&w>650){ctx.fillStyle='#bad1c9';ctx.font=`${9*dpr}px system-ui`;ctx.fillText(c.id.toUpperCase(),x+3*dpr,11*dpr);}
  }
  waveDirty=false;
 }
 const ctx=canvas.getContext('2d');ctx.drawImage(waveBase,0,0);
 const x=time/inputs.durationSeconds*w;ctx.strokeStyle='#f4b76d';ctx.lineWidth=2*dpr;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();
}
function draw(force=false){
 if(!inputs||!cues||!window.animationsReady)return;
 const t=currentTime(),pose=cuePose(t,cues,config.shots,inputs.durationSeconds),now=performance.now();
 if(pose.frame!==lastPaintedFrame||force===true){
  const began=performance.now();window.animations.draw(pose.sourceTime);
  playbackStats.lastPaintMs=performance.now()-began;playbackStats.maxPaintMs=Math.max(playbackStats.maxPaintMs,playbackStats.lastPaintMs);playbackStats.paintedFrames++;lastPaintedFrame=pose.frame;
 }else playbackStats.duplicatePaintsAvoided++;
 const changed=active!==pose.index;
 if(changed||now-lastUIStamp>=100||force===true||vo.paused){
  $('clock').textContent=stamp(t)+' / '+stamp(inputs.durationSeconds);$('seek').value=String(t);
  $('frame-readout').textContent='Canvas frame '+pose.frame+' · source shot '+pose.id.toUpperCase()+' · '+(cues[pose.index].origin==='listening-draft'?'LISTENING DRAFT':'PAUSE-FITTED ESTIMATE')+' · not word-aligned';
  wave(t);lastUIStamp=now;
 }
 if(changed){active=pose.index;$('jump').value=String(active);$('active-shot').textContent='NOW VIEWING '+pose.id.toUpperCase()+' / '+direction[active].framing;$('active-cue').textContent='Planned VO cue: “'+direction[active].cueIn+'” → “'+direction[active].cueOut+'”';
  document.querySelectorAll('.shot-link').forEach((el,i)=>el.classList.toggle('active',i===active));
 }
}
function loop(){raf=null;sfx?.tick();draw();if(!vo.paused&&!vo.ended)raf=requestAnimationFrame(loop);}
function editPanel(){
 const s=direction[editing],c=cues[editing];$('edit-shot').value=String(editing);$('edit-framing').textContent=s.framing;
 $('edit-cue').textContent='“'+s.cueIn+'” → “'+s.cueOut+'”';$('cue-time').value=c.startSeconds.toFixed(3);
 $('edit-state').textContent=c.origin==='listening-draft'?'Listening draft — not measured word alignment or approval':'Pause-fitted editorial estimate — needs listening review';
 for(const id of ['mark','cue-time','apply'])$(id).disabled=editing===0;
 $('undo').disabled=history.length===0;
 document.querySelectorAll('.shot-link').forEach((el,i)=>el.classList.toggle('editing',i===editing));
}
function selectEdit(i,jump=false){editing=i;editPanel();if(jump)seek(cues[i].startSeconds);}
function persist(){
 try{localStorage.setItem(storageKey,JSON.stringify(exportDraft(cues,inputs)));message('Cue draft saved in this browser. Production timeline, measured words and approvals are unchanged.');}
 catch{message('Browser storage is unavailable. Use Download cue draft to keep your edits.');}
 document.querySelectorAll('.shot-link .cue-time').forEach((el,i)=>el.textContent=seconds(cues[i].startSeconds)+(cues[i].origin==='listening-draft'?' · draft':''));
 waveDirty=true;lastPaintedFrame=-1;editPanel();active=-1;draw(true);
}
function replaceCues(next){history.push(cues.map(c=>({...c})));cues=next;pause();persist();}
function applyTime(t){try{replaceCues(editCue(cues,editing,t,config.shots,inputs.durationSeconds));}catch(e){message(e.message,true);}}
function setup(){
 for(const [i,s] of direction.entries()){
  for(const id of ['jump','edit-shot']){const option=document.createElement('option');option.value=String(i);option.textContent=s.id.toUpperCase()+' · '+s.cueIn;$(id).append(option);}
  const b=document.createElement('button');b.className='shot-link';b.type='button';b.setAttribute('aria-label','Review shot '+s.id.toUpperCase());
  const first=document.createElement('div'),id=document.createElement('b'),time=document.createElement('small'),cue=document.createElement('span');
  id.textContent=s.id.toUpperCase();time.className='cue-time';time.textContent=seconds(cues[i].startSeconds);cue.textContent=s.cueIn;first.append(id);b.append(first,time,cue);b.onclick=()=>selectEdit(i,true);$('shot-list').append(b);
 }
 $('seek').max=String(inputs.durationSeconds);
 for(const id of controls)$(id).disabled=false;
 $('play').onclick=async()=>{
  if(!vo.paused){pause();return;}
  try{if(currentTime()>=inputs.durationSeconds-.02)vo.currentTime=0;await sfx.prepare();await vo.play();message('Playing narration + '+(sfx.enabled?'restrained sound effects':'VO only')+' at player rate 1×. Shot cues are still provisional.');}
  catch(e){message('Playback could not start. Click Play again or check your browser audio permissions. '+e.message,true);}
 };
 $('restart').onclick=()=>seek(0);$('back').onclick=()=>seek(currentTime()-2);$('forward').onclick=()=>seek(currentTime()+2);
 $('seek').oninput=()=>seek(Number($('seek').value));
 $('waveform').onclick=e=>{const r=$('waveform').getBoundingClientRect();seek((e.clientX-r.left)/r.width*inputs.durationSeconds);};
 $('volume').oninput=()=>{vo.volume=Number($('volume').value);sfx.updateGain();};
 $('sfx-enabled').disabled=false;$('sfx-level').disabled=false;
 $('sfx-enabled').onchange=()=>sfx.setEnabled($('sfx-enabled').checked);
 $('sfx-level').oninput=()=>sfx.setLevel(Number($('sfx-level').value));
 vo.addEventListener('playing',()=>sfx.sync());
 vo.addEventListener('waiting',()=>sfx.stop());
 vo.addEventListener('seeking',()=>sfx.stop());
 vo.addEventListener('seeked',()=>{if(!vo.paused)sfx.sync();});
 vo.addEventListener('volumechange',()=>sfx.updateGain());
 $('jump').onchange=()=>selectEdit(Number($('jump').value),true);$('edit-shot').onchange=()=>selectEdit(Number($('edit-shot').value));
 $('mark').onclick=()=>{const t=currentTime();pause();applyTime(t);};$('apply').onclick=()=>{pause();applyTime($('cue-time').value.trim()===''?NaN:Number($('cue-time').value));};$('goto').onclick=()=>seek(cues[editing].startSeconds);
 $('undo').onclick=()=>{if(history.length){pause();cues=history.pop();persist();}};
 $('reset').onclick=()=>replaceCues(initialCues(config.shots,config.fps,inputs.initialCueOrigin));
 $('download').onclick=()=>{
  const json=JSON.stringify(exportDraft(cues,inputs),null,2)+'\n',url=URL.createObjectURL(new Blob([json],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='tunguska-shot-cues-LISTENING-DRAFT.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  message('Downloaded a shot-cue listening draft only. It is not a word-timing file or render approval.');
 };
 $('import').onchange=async()=>{
  pause();const file=$('import').files[0];if(!file)return;
  try{if(file.size>65536)throw Error('Cue draft is too large (maximum 64 KB).');replaceCues(importDraft(JSON.parse(await file.text()),inputs));}
  catch(e){message('Draft not imported: '+e.message,true);}finally{$('import').value='';}
 };
 vo.addEventListener('play',()=>{$('play').textContent='Pause';$('play').setAttribute('aria-pressed','true');if(raf===null)raf=requestAnimationFrame(loop);});
 vo.addEventListener('pause',()=>{sfx.stop();$('play').textContent='Play VO + visuals';$('play').setAttribute('aria-pressed','false');if(raf!==null){cancelAnimationFrame(raf);raf=null;}draw();});
 vo.addEventListener('seeked',draw);vo.addEventListener('ended',()=>{pause();draw();message('VO ended. Review the final consonant/tail before approving any later export. Rendering is still on hold.');});
 vo.addEventListener('error',()=>{pause();message('The audio could not be decoded. No silent replacement or fake playback clock is used.',true);});
 vo.addEventListener('ratechange',()=>{if(vo.playbackRate!==1){vo.playbackRate=1;message('The requested extra 1.10× speed-up is already in this file. Player speed stays at 1×.');}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});window.addEventListener('resize',()=>{waveDirty=true;draw(true);});
 window.addEventListener('pagehide',()=>{pause();sfx?.close();if(objectURL)URL.revokeObjectURL(objectURL);});
 editPanel();draw();
 window.cueReview={state:()=>({time:currentTime(),playing:!vo.paused,pose:cuePose(currentTime(),cues,config.shots,inputs.durationSeconds),cues:cues.map(c=>({...c})),editing,playbackRate:vo.playbackRate,metadataDuration:vo.duration,durationSeconds:inputs.durationSeconds,durationFrames:config.durationFrames,effectiveRate:inputs.alreadyRetimedBy,additionalRate:inputs.additionalRateFactor,performance:{...playbackStats},soundEffects:sfx.state(),audioSHA256:inputs.audioSHA256,renderBinding:inputs.renderBinding,renderAuthorized:false,measuredWordAligned:false}),draft:()=>exportDraft(cues,inputs)};
 window.reviewReady=true;
}
async function main(){
 [inputs,config]=await Promise.all([checkedFetch('./review/timing/inputs.json'),checkedFetch('./project.json')]);
 if(inputs.kind!=='local-VO-cue-review-inputs'||config.style!=='canvas-2d'||config.fps!==30||inputs.measuredWordsAvailable!==false)throw Error('Unexpected review inputs.');
 if(JSON.stringify(inputs.shots)!==JSON.stringify(config.shots))throw Error('Review inputs are stale. Rerun prepare-review.py.');
 await Promise.all(Object.entries(inputs.sourceSHA256).map(async([file,expected])=>{if(await hash(await checkedFetch('./'+file,'bytes'))!==expected)throw Error('Scene/script changed: '+file+'. Refresh review inputs before listening.');}));
 $('speed-label').textContent='28 detailed shots · current VO +'+inputs.additionalRateFactor.toFixed(2)+'× · effective '+inputs.alreadyRetimedBy.toFixed(3)+'× original';
 const canvas=$('out');canvas.width=config.width;canvas.height=config.height;
 const {installCanvasAdapter}=await import('/engine/canvas/adapter.js');await installCanvasAdapter(config,scene);
 const bytes=await checkedFetch('./'+inputs.audioURL,'bytes');if(await hash(bytes)!==inputs.audioSHA256)throw Error('Review VO hash differs from the unchanged listening master.');
 objectURL=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));vo.src=objectURL;vo.playbackRate=1;vo.volume=.85;
 await new Promise((resolve,reject)=>{vo.addEventListener('loadedmetadata',resolve,{once:true});vo.addEventListener('error',()=>reject(Error('Cannot decode the actual VO.')),{once:true});vo.load();});
 if(!Number.isFinite(vo.duration)||Math.abs(vo.duration-inputs.durationSeconds)>.15)throw Error('Decoded MP3 duration differs from the master by more than the container tolerance.');
 cues=validateCueList(initialCues(config.shots,config.fps,inputs.initialCueOrigin),config.shots,inputs.durationSeconds);
 storageKey='tunguska-shot-cues:'+inputs.audioSHA256+':'+inputs.renderBinding;
 let restored=false,restoreError='';try{const saved=localStorage.getItem(storageKey);if(saved){cues=importDraft(JSON.parse(saved),inputs);restored=true;}}catch(e){restoreError=e.message;}
 const plan=await checkedFetch('./sfx-plan.json'),sfxBytes={};
 if(plan.kind!=='original-procedural-preview-sound-effects')throw Error('Invalid sound effects plan.');
 await Promise.all(Object.entries(plan.assets).map(async([key,a])=>{const b=await checkedFetch('./'+a.url,'bytes');if(await hash(b)!==a.sha256)throw Error('Sound effect hash mismatch: '+key);sfxBytes[key]=b;}));
 sfx=new ReviewSFX(plan,sfxBytes,vo,()=>cues,inputs.durationSeconds);
 setup();
 message(restoreError?'Saved draft ignored: '+restoreError:restored?'Matching cue draft restored locally. It remains unapproved and not word-aligned.':'Ready. Narration + 18 restrained sound effects. Use the Sound effects toggle for VO-only comparison. Player stays at 1×; no video export starts.',!!restoreError);
}
main().catch(e=>{pause();window.reviewError=String(e.stack||e);$('global-error').hidden=false;$('global-error').textContent=e.message;message(e.message,true);for(const id of controls)$(id).disabled=true;console.error(e);});
