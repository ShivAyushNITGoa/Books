import{shotAt}from'./direction-lite.js';
import{createPicture}from'./ui/picture.js';
const[n,story,photos]=await Promise.all(['narration.json','storyboard.json','photos.json'].map(p=>fetch(p).then(r=>{if(!r.ok)throw Error(p+' unavailable');return r.json();})));
await document.fonts.load('750 32px Film');
const canvas=document.querySelector('#film'),ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
let width=540,height=960,time=0,playing=false,ready=false,cc=true,meta={};
const shots=story.shots;
const paint=createPicture(ctx,n,shots,photos);
const audio=document.querySelector('#voice');audio.src=n.audio;audio.playbackRate=1;
const play=document.querySelector('#play'),seekbar=document.querySelector('#seek'),clock=document.querySelector('#clock'),status=document.querySelector('#status');const format=t=>Math.floor(t/60)+':'+Math.floor(t%60).toString().padStart(2,'0');
function render(t,{draw=true}={}){
 time=Math.max(0,Math.min(n.duration,Number(t)||0));const shot=shotAt(shots,time);
 if(draw)paint(time,shot,width,height,cc);
 meta={time,shot:shot.id,scene:shot.scene,photoFile:paint.photoFile(time,shot),transition:shot.transition};
 seekbar.value=time;clock.textContent=format(time)+' / '+format(n.duration);document.querySelector('#shot').textContent=shot.label;document.querySelectorAll('[data-scene]').forEach(b=>b.setAttribute('aria-current',String(b.dataset.scene===shot.scene)));return meta;}
function pause(){playing=false;audio.pause();play.textContent='Play with sound';if(ready)status.textContent='R02 · live preview paused';}
function seek(t){pause();audio.currentTime=Math.max(0,Math.min(n.duration,t));return render(t);}
async function toggle(){if(!ready)return;if(playing){pause();return;}try{if(time>=n.duration-.1)seek(0);render(time);audio.currentTime=time;audio.playbackRate=1;await audio.play();playing=true;play.textContent='Pause';status.textContent='Live picture + narration';}catch(e){pause();document.querySelector('#error').textContent='Tap Play to enable audio. '+e.message;}}
function setResolution(w){if(![360,540,720,1440].includes(w))throw Error('Invalid resolution');width=w;height=w*16/9;canvas.width=w;canvas.height=height;render(time);}
play.onclick=toggle;document.querySelector('#restart').onclick=()=>seek(0);seekbar.max=n.duration;seekbar.oninput=e=>seek(+e.target.value);document.querySelector('#cc').onclick=e=>{cc=!cc;e.target.textContent=cc?'Captions on':'Captions off';render(time);};document.querySelector('#quality').onchange=e=>setResolution(+e.target.value);
const seen=new Set();for(const shot of shots){if(seen.has(shot.scene))continue;seen.add(shot.scene);const b=document.createElement('button');b.dataset.scene=shot.scene;b.innerHTML='<small>'+format(shot.start)+'</small>'+({open:'The glacier',map:'Map of the valley',falls:'The falls',event:'September 9',timelapse:'Time-lapse',sensor:'The instruments',close:'Credits'}[shot.scene]||shot.scene);b.onclick=()=>seek(shot.start+.04);document.querySelector('#chapters').append(b);}
document.querySelector('#falls-beat').onclick=()=>seek((shots.find(s=>s.scene==='falls')||shots[0]).start+.04);document.querySelector('#micro-beat').onclick=()=>seek((shots.find(s=>s.scene==='sensor')||shots.at(-1)).start+.04);
audio.onended=()=>{pause();render(n.duration);};audio.onerror=()=>{pause();document.querySelector('#error').textContent='Narration unavailable; playback stopped.';};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});window.addEventListener('keydown',e=>{if(/INPUT|SELECT|BUTTON/.test(e.target.tagName))return;if(e.code==='Space'){e.preventDefault();toggle();}if(e.code==='ArrowRight')seek(time+5);if(e.code==='ArrowLeft')seek(time-5);});
function tick(){if(playing){try{render(audio.currentTime);}catch(e){pause();ready=false;play.disabled=true;document.querySelector('#error').textContent='Picture unavailable: '+e.message;}}requestAnimationFrame(tick);}requestAnimationFrame(tick);
setResolution(Number(new URLSearchParams(location.search).get('width'))||540);render(Number(new URLSearchParams(location.search).get('t'))||0);
// Warm the painter's own photo cache (load + decode) before declaring ready:
// no fallback frames on first paint while images stream in.
const allPhotos=[...photos.stills.map(s=>s.file),...Object.values(photos.figures).map(x=>x.file)];
status.textContent='Decoding photographs…';
await paint.warm(allPhotos);
render(time);
const proof=document.createElement('canvas');proof.width=30;proof.height=54;const proofCtx=proof.getContext('2d');proofCtx.drawImage(canvas,0,0,30,54);const pixels=proofCtx.getImageData(0,0,30,54).data;let sum=0,sq=0;for(let i=0;i<pixels.length;i+=4){const v=(pixels[i]+pixels[i+1]+pixels[i+2])/3;sum+=v;sq+=v*v;}const count=pixels.length/4;if(Math.sqrt(sq/count-(sum/count)**2)<3)window.__uniformProof=sum/count;
ready=true;play.disabled=false;seekbar.disabled=false;status.textContent='R02 · live picture ready';document.querySelector('#summary').textContent=shots.length+' photo beats / '+new Set(shots.map(s=>s.scene)).size+' scene families · '+format(n.duration)+' · voice 24 · native speed';
window.bloodFalls={render,seek,pause,play:toggle,setResolution,narration:n,story,photos,paint,canvas,audio,readyFlag:()=>ready,get ready(){return ready;},get meta(){return meta;}};
