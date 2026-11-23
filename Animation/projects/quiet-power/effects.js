/* CC0 external preview SFX and procedural graphics. Cues are attached to the
 * editorial timeline, not a claim of word-level alignment. See sfx/sources.json. */
export function createEffects(shots){
 let context,master,enabled=true,lastTime=null,triggered=0,loadPromise;
 const samples={swish:'whoosh-phaser-down-2',pop:'ui-pluck-2',chime:'ui-glass-2',notification:'ui-confirm-1',step:'impact-soft-thud-1',soft:'ui-select-3',open:'ui-open-1'};
 const bytes=Object.fromEntries(Object.entries(samples).map(([type,name])=>[type,fetch(`./sfx/${name}.mp3`).then(r=>{if(!r.ok)throw Error(`Missing sound effect: ${name}`);return r.arrayBuffer()})]));
 // Observe rejection immediately, while retaining it for unlock to report.
 for(const promise of Object.values(bytes))promise.catch(()=>{});
 const buffers={},playing=new Set();
 const cues=[];
 for(const shot of shots){
  if(shot.angle){cues.push({time:shot.start,type:'swish'});continue}
  const a=shot.action,d=shot.beatEnd-shot.beatStart;
  if(['overExplain','noise','interrupt','hook'].includes(a)){
   cues.push({time:shot.start+.18,type:'pop'});if(d>3)cues.push({time:shot.start+Math.min(1.25,d*.45),type:'pop'});
  }else if(['solution','agree','clarity','clearAnswer','choice'].includes(a))cues.push({time:shot.start+.18,type:'chime'});
  else if(['reply','homeTalk'].includes(a)){cues.push({time:shot.start+.3,type:'notification'});if(d>4)cues.push({time:shot.start+d*.58,type:'notification'})}
  else if(['think','boundary','pause'].includes(a)){cues.push({time:shot.start+.4,type:'step'});if(d>3)cues.push({time:shot.start+1.05,type:'step'})}
  else if(a==='question')cues.push({time:shot.start+.16,type:'open'});
  else cues.push({time:shot.start+.12,type:'soft'});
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
  const volume={swish:.11,pop:.18,chime:.18,notification:.15,step:.16,soft:.10,open:.10}[type];
  const source=context.createBufferSource(),gain=context.createGain();source.buffer=buffers[type];gain.gain.value=volume;source.connect(gain).connect(master);playing.add(source);source.onended=()=>playing.delete(source);source.start();triggered++;
 }
 function advance(t){if(lastTime!==null&&t>lastTime&&t-lastTime<.4){for(const c of cues)if(c.time>lastTime&&c.time<=t)play(c.type)}lastTime=t}
 function reset(t=null){lastTime=t;stopAll()}
 return {unlock,setEnabled:enabledSet,advance,reset,get cueCount(){return cues.length},get triggered(){return triggered},get enabled(){return enabled},get loaded(){return Object.keys(buffers).length}};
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
