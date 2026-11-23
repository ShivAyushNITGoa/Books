/* CC0 external preview SFX and procedural graphics. Cues are attached to the
 * editorial timeline, not a claim of word-level alignment. See sfx/sources.json. */
export function createEffects(shots){
 let context,master,enabled=true,lastTime=null,triggered=0,loadPromise;
 const samples={swish:'whoosh-phaser-down-2',swishHigh:'whoosh-high-down-1',swishSoft:'whoosh-phaser-down-1',
  pop:'ui-pluck-2',popLight:'ui-pluck-1',chime:'ui-glass-2',chimeBright:'ui-glass-1',
  notification:'ui-confirm-1',notificationAlt:'ui-confirm-2',step:'impact-soft-thud-1',stepAlt:'impact-soft-thud-2',
  soft:'ui-select-3',open:'ui-open-1',close:'ui-close-1',question:'ui-question-1',drop:'ui-drop-2',
  idea:'music-jingle-pizzi-1',bong:'ui-bong-1',switch:'ui-switch-2'};
 const bytes=Object.fromEntries(Object.entries(samples).map(([type,name])=>[type,fetch(`./sfx/${name}.mp3`).then(r=>{if(!r.ok)throw Error(`Missing sound effect: ${name}`);return r.arrayBuffer()})]));
 // Observe rejection immediately, while retaining it for unlock to report.
 for(const promise of Object.values(bytes))promise.catch(()=>{});
 const buffers={},playing=new Set();
 const cues=[];
 for(const shot of shots){
  const index=shot.beatIndex;
  if(shot.angle){cues.push({time:shot.start,type:['swish','swishHigh','swishSoft'][index%3]});continue}
  const a=shot.action,d=shot.beatEnd-shot.beatStart;
  const add=(offset,type)=>{if(offset<d-.05)cues.push({time:shot.start+offset,type})};
  if(['overExplain','noise','interrupt','hook'].includes(a)){
   add(.18,index%2?'popLight':'pop');if(d>3)add(Math.min(1.25,d*.45),index%2?'pop':'popLight');
   if(a==='interrupt')add(Math.min(2,d*.62),'drop');
  }else if(['solution','agree','clarity','clearAnswer','choice'].includes(a)){
   add(.18,['chime','chimeBright','idea'][index%3]);if(a==='agree')add(Math.min(1.4,d*.5),'bong');
  }else if(['reply','homeTalk'].includes(a)){
   add(.3,index%2?'notificationAlt':'notification');if(d>4)add(d*.58,'popLight');
  }else if(['think','boundary','pause'].includes(a)){
   if(a==='think'){add(.4,'step');add(1.05,'stepAlt')}
   if(a==='pause'){add(.22,'notification');add(d*.55,'close')}
   if(a==='boundary'){add(.22,'close');add(d*.55,'stepAlt')}
  }else if(a==='question')add(.16,index%2?'question':'open');
  else if(a==='listen'||a==='meetingListen')add(.22,index%2?'soft':'switch');
  else add(.12,index%2?'soft':'open');
 }
 cues.sort((a,b)=>a.time-b.time);
 async function unlock(){
  if(!context){context=new AudioContext();master=context.createGain();master.gain.value=enabled?.7:0;master.connect(context.destination)}
  if(context.state==='suspended')await context.resume();
  loadPromise??=Promise.all(Object.entries(bytes).map(async([type,data])=>{buffers[type]=await context.decodeAudioData((await data).slice(0))}));
  await loadPromise;
 }
 function stopAll(){for(const source of playing){try{source.stop()}catch{}}playing.clear()}
 function enabledSet(on){enabled=on;if(master)master.gain.setTargetAtTime(on?.7:0,context.currentTime,.015);if(!on)stopAll()}
 function play(type){if(!enabled||!context||context.state!=='running'||!buffers[type])return;
  const volume={swish:.09,swishHigh:.08,swishSoft:.08,pop:.14,popLight:.14,chime:.16,chimeBright:.13,
   notification:.13,notificationAlt:.11,step:.12,stepAlt:.12,soft:.09,open:.09,close:.09,
   question:.09,drop:.10,idea:.10,bong:.10,switch:.09}[type];
  const source=context.createBufferSource(),gain=context.createGain();source.buffer=buffers[type];gain.gain.value=volume;source.connect(gain).connect(master);playing.add(source);source.onended=()=>playing.delete(source);source.start();triggered++;
 }
 function advance(t){if(lastTime!==null&&t>lastTime&&t-lastTime<.4){for(const c of cues)if(c.time>lastTime&&c.time<=t)play(c.type)}lastTime=t}
 function reset(t=null){lastTime=t;stopAll()}
 return {unlock,setEnabled:enabledSet,advance,reset,get cueCount(){return cues.length},get triggered(){return triggered},get enabled(){return enabled},get loaded(){return Object.keys(buffers).length},get cueTypes(){return [...new Set(cues.map(c=>c.type))]}};
}

function star(ctx,x,y,r,rotation=0){ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,rad=i%2?r*.28:r;ctx.lineTo(Math.cos(a)*rad,Math.sin(a)*rad)}ctx.closePath();ctx.fill();ctx.restore()}
export function drawVisualEffects(ctx,shot,t){
 const d=shot.beatEnd-shot.beatStart,p=Math.max(0,Math.min(1,(t-shot.beatStart)/d));
 const fade=Math.min(1,p*8,(1-p)*8),a=shot.action;ctx.save();ctx.globalAlpha=Math.max(0,fade)*.8;
 if(['solution','agree','clarity','clearAnswer','choice'].includes(a)){
  ctx.fillStyle='#ffe67c';for(let i=0;i<5;i++){const x=55+i*105,y=185+17*Math.sin(t*1.5+i*2);star(ctx,x,y,5+(i%2)*3,t*.3+i)}
 }else if(['reply','homeTalk'].includes(a)){
  const wave=(t*1.5)%1;ctx.strokeStyle='#fff0bd';ctx.lineWidth=3;ctx.globalAlpha*=1-wave;ctx.beginPath();ctx.arc(472,260,15+wave*36,0,Math.PI*2);ctx.stroke();
 }else if(['overExplain','noise','interrupt'].includes(a)){
  ctx.strokeStyle='#fff0d7';ctx.lineWidth=4;ctx.lineCap='round';for(let i=0;i<3;i++){const x=40+i*12,y=245+i*29+6*Math.sin(t*4+i);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+18,y-8);ctx.stroke()}
 }else if(['think','question','pause'].includes(a)){
  ctx.fillStyle='#fff4c9';for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(468+i*13,228-i*15,3+i*1.8,0,Math.PI*2);ctx.fill()}
 }
 ctx.restore();
}
