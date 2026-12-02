import{directionAt}from'./direction.js';
const video=document.querySelector('#film-video'),play=document.querySelector('#play'),seek=document.querySelector('#seek'),clock=document.querySelector('#clock'),status=document.querySelector('#connection'),error=document.querySelector('#error');
const finalMode=new URLSearchParams(location.search).get('delivery')!=='review03';
const title=finalMode?'Final 2K':'Review 03';
const duration=96.31425;
let pictureReady=false;
const format=t=>Math.floor(t/60)+':'+Math.floor(t%60).toString().padStart(2,'0');
function update(){const t=video.currentTime||0;seek.value=t;clock.textContent=format(t)+' / '+format(Number.isFinite(video.duration)?video.duration:duration);document.querySelector('#shot').textContent=directionAt(t).id.replaceAll('-',' ');play.textContent=video.paused?'Play with sound':'Pause';}
function ready(){if(video.readyState<2)return;pictureReady=true;play.disabled=false;seek.disabled=false;document.querySelector('#restart').disabled=false;document.querySelectorAll('[data-time]').forEach(b=>b.disabled=false);status.textContent=title+' · video ready';error.textContent='';if(finalMode&&!document.querySelector('#download-final')){const a=document.createElement('a');a.id='download-final';a.href='../../output/contrails/cloud-artist-2k-portrait.mp4';a.download='the-cloud-artist-2k.mp4';a.textContent='Download 2K MP4';document.querySelector('.links').prepend(a);}update();}
async function toggle(){if(!pictureReady)return;if(!video.paused){video.pause();return;}try{if(video.ended)video.currentTime=0;video.muted=false;video.playbackRate=1;await video.play();}catch(e){error.textContent='Tap Play on the video to enable sound. '+e.message;}update();}
function jump(t){video.pause();video.currentTime=Math.min(duration,Math.max(0,t));update();}
play.onclick=toggle;document.querySelector('#restart').onclick=()=>jump(0);seek.max=duration;seek.oninput=e=>jump(+e.target.value);document.querySelectorAll('[data-time]').forEach(b=>b.onclick=()=>jump(+b.dataset.time));
const cc=document.querySelector('#cc');cc.textContent='Captions included';cc.disabled=true;cc.title='Captions are burned into this video.';
const quality=document.querySelector('#quality');quality.innerHTML=finalMode?'<option>Final · 1440 × 2560 · 24 fps</option>':'<option>Previous review · 360 × 640 · 12 fps</option>';quality.disabled=true;
for(const name of['loadeddata','canplay'])video.addEventListener(name,ready);
for(const name of['timeupdate','seeked','play','pause','ended','durationchange'])video.addEventListener(name,update);
video.addEventListener('playing',()=>{status.textContent=title+' · picture + sound';error.textContent='';});
video.addEventListener('waiting',()=>{status.textContent='Buffering '+title+'…';});
video.addEventListener('error',()=>{pictureReady=false;video.pause();play.disabled=true;status.textContent=title+' unavailable';error.textContent='The video could not load (media error '+(video.error?.code||'unknown')+'). Please reload; audio-only playback is disabled.';});
document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause();});
window.addEventListener('keydown',e=>{if(/INPUT|SELECT|BUTTON/.test(e.target.tagName)||!pictureReady)return;if(e.code==='Space'){e.preventDefault();toggle();}if(e.code==='ArrowRight')jump(video.currentTime+5);if(e.code==='ArrowLeft')jump(video.currentTime-5);});
window.contrailsPreview={video,get ready(){return pictureReady;},seek:jump,play:toggle,revision:finalMode?6:3,mode:finalMode?'encoded-final':'encoded-review'};
document.querySelector('.delivery p:first-child strong').textContent=finalMode?'Final 2K video':'Previous rendered review (03)';document.querySelector('.delivery p:nth-child(2)').textContent=finalMode?'1440 × 2560 · 24 fps. Complete narration, selected voice 19 at native speed, captions and original sound effects.':'Previous review copy: 360 × 640, 12 fps. This is not the latest source or the final 2K movie.';document.querySelector('header small').textContent=finalMode?'PORTRAIT FILM · FINAL 2K':'PORTRAIT FILM · PREVIOUS REVIEW 03';status.textContent='Loading '+title+'…';video.playbackRate=1;update();ready();

video.src=finalMode?'../../output/contrails/cloud-artist-2k-portrait.mp4':'assets/review03-preview-360.mp4';video.load();
