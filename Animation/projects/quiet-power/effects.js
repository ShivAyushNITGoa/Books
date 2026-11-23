/* Procedural preview SFX and graphics. Cues are attached to the editorial
 * timeline, not a claim of word-level alignment. No third-party audio assets. */
export function createEffects(shots){
 let context,master,enabled=true,lastTime=null,triggered=0;
 const cues=[];
 for(const shot of shots){
  if(shot.angle){cues.push({time:shot.start,type:'swish'});continue}
  const a=shot.action,d=shot.beatEnd-shot.beatStart;
  if(['overExplain','noise','interrupt','hook'].includes(a)){
   cues.push({time:shot.start+.18,type:'pop'});if(d>3)cues.push({time:shot.start+Math.min(1.25,d*.45),type:'pop'});
  }else if(['solution','agree','clarity','clearAnswer','choice'].includes(a))cues.push({time:shot.start+.18,type:'chime'});
  else if(['reply','homeTalk'].includes(a)){cues.push({time:shot.start+.3,type:'notification'});if(d>4)cues.push({time:shot.start+d*.58,type:'notification'})}
  else if(['think','boundary','pause'].includes(a)){cues.push({time:shot.start+.4,type:'step'});if(d>3)cues.push({time:shot.start+1.05,type:'step'})}
  else cues.push({time:shot.start+.12,type:'soft'});
 }
 cues.sort((a,b)=>a.time-b.time);
 async function unlock(){if(!context){context=new AudioContext();master=context.createGain();master.gain.value=enabled?.7:0;master.connect(context.destination)}if(context.state==='suspended')await context.resume()}
 function enabledSet(on){enabled=on;if(master)master.gain.setTargetAtTime(on?.7:0,context.currentTime,.015)}
 function tone(freq,end,duration,volume,type='sine',delay=0){const now=context.currentTime+delay,o=context.createOscillator(),g=context.createGain();o.type=type;o.frequency.setValueAtTime(freq,now);o.frequency.exponentialRampToValueAtTime(end,now+duration);g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(volume,now+.01);g.gain.exponentialRampToValueAtTime(.0001,now+duration);o.connect(g).connect(master);o.start(now);o.stop(now+duration+.01)}
 function noise(duration,vol){const length=Math.ceil(context.sampleRate*duration),buffer=context.createBuffer(1,length,context.sampleRate),samples=buffer.getChannelData(0);for(let i=0;i<length;i++)samples[i]=(Math.random()*2-1)*(1-i/length);const src=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();src.buffer=buffer;filter.type='bandpass';filter.frequency.value=1100;filter.Q.value=.7;gain.gain.value=vol;src.connect(filter).connect(gain).connect(master);src.start()}
 function play(type){if(!enabled||!context||context.state!=='running')return;triggered++;
  if(type==='swish'){noise(.10,.025);tone(300,170,.1,.012,'sine')}
  if(type==='pop')tone(470,240,.11,.028,'sine');
  if(type==='soft')tone(260,180,.10,.016,'sine');
  if(type==='step')tone(150,90,.09,.022,'sine');
  if(type==='notification'){tone(760,710,.17,.023);tone(1040,920,.23,.014,'sine',.08)}
  if(type==='chime'){tone(620,600,.27,.022);tone(930,900,.3,.014,'sine',.065)}
 }
 function advance(t){if(lastTime!==null&&t>lastTime&&t-lastTime<.4){for(const c of cues)if(c.time>lastTime&&c.time<=t)play(c.type)}lastTime=t}
 function reset(t=null){lastTime=t}
 return {unlock,setEnabled:enabledSet,advance,reset,get cueCount(){return cues.length},get triggered(){return triggered},get enabled(){return enabled}};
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
