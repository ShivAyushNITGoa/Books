// Local preview layer only. Narration remains the authoritative HTML audio clock.
export function effectSchedule(plan,cues,duration){
 return plan.events.map(e=>{
  const i=cues.findIndex(c=>c.id===e.shot);if(i<0)throw Error('Unknown SFX shot '+e.shot);
  const end=cues[i+1]?.startSeconds??duration;
  const stopIndex=e.endShot?cues.findIndex(c=>c.id===e.endShot):-1;
  if(e.endShot&&stopIndex<i)throw Error('Invalid SFX end shot '+e.endShot);
  const stopAt=e.endShot?(cues[stopIndex+1]?.startSeconds??duration):duration;
  return {...e,start:cues[i].startSeconds+e.progress*(end-cues[i].startSeconds),stopAt};
 });
}
export class ReviewSFX{
 constructor(plan,bytes,vo,getCues,duration){
  this.plan=plan;this.bytes=bytes;this.vo=vo;this.getCues=getCues;this.duration=duration;
  this.enabled=plan.defaultEnabled;this.level=plan.defaultLevel;this.ctx=null;this.buffers={};this.sources=[];
  this.starts=0;this.stops=0;this.resyncs=0;this.lastCheck=0;this.generation=0;this.heardEvents=new Set();this.completedEvents=new Set();
 }
 async prepare(){
  if(!this.ctx){this.ctx=new AudioContext();this.gain=this.ctx.createGain();this.analyser=this.ctx.createAnalyser();this.analyser.fftSize=256;this.gain.connect(this.analyser);this.analyser.connect(this.ctx.destination);this.updateGain();}
  // Resume inside the click gesture, before decoding awaits; never autoplay narration.
  await this.ctx.resume();
  if(!this.decoding)this.decoding=Promise.all(Object.entries(this.bytes).map(async([key,bytes])=>{this.buffers[key]=await this.ctx.decodeAudioData(bytes.slice(0));}));
  await this.decoding;
 }
 updateGain(){if(this.gain)this.gain.gain.setTargetAtTime(this.enabled?this.level*this.vo.volume*(this.vo.muted?0:1):0,this.ctx.currentTime,.015);}
 stop(){
  this.finishing=false;this.generation++;for(const s of this.sources){if(this.ctx.currentTime>=s.endContext)this.completedEvents.add(s.id);s.cancelled=true;try{s.node.stop();}catch{}s.node.disconnect();s.gain.disconnect();}this.sources=[];this.stops++;
 }
 finish(){
  // Natural VO end is not a manual pause. HTMLMediaElement and AudioContext
  // clocks can differ by a render quantum/drift correction. Let only an already
  // started, nearly finished scheduled effect complete its existing fade.
  // Never start future effects, extend a buffer, or mark cancelled audio complete.
  if(this.finishing)return;this.finishing=true;this.generation++;
  const now=this.ctx?.currentTime??0,keep=[];
  for(const s of this.sources){
   if(s.startContext<=now&&s.endContext>now&&s.endContext-now<=.160){keep.push(s);continue;}
   if(now>=s.endContext)this.completedEvents.add(s.id);
   s.cancelled=true;try{s.node.stop();}catch{}s.node.disconnect();s.gain.disconnect();
  }
  this.sources=keep;
 }

 sync(){
  this.stop();if(!this.enabled||!this.ctx||this.ctx.state!=='running'||this.vo.paused||this.vo.ended||this.vo.seeking)return;
  const t=this.vo.currentTime,now=this.ctx.currentTime;
  this.anchorAudio=t;this.anchorContext=now;
  for(const e of effectSchedule(this.plan,this.getCues(),this.duration)){
   const buffer=this.buffers[e.asset];if(!buffer)continue;
   const end=Math.min(this.duration,e.start+buffer.duration,e.stopAt);if(end<=t||e.start>=this.duration)continue;
   const offset=Math.max(0,t-e.start),when=now+Math.max(0,e.start-t),length=end-Math.max(t,e.start);
   if(length<=0)continue;
   const node=this.ctx.createBufferSource(),gain=this.ctx.createGain();node.buffer=buffer;
   const level=10**(e.gainDb/20),attack=Math.min(.008,length/4),release=Math.min(.018,length/4);
   gain.gain.setValueAtTime(0,when);gain.gain.linearRampToValueAtTime(level,when+attack);
   gain.gain.setValueAtTime(level,when+length-release);gain.gain.linearRampToValueAtTime(0,when+length);
   node.connect(gain);gain.connect(this.gain);
   const item={node,gain,id:e.id,start:e.start,end,startContext:when,endContext:when+length,cancelled:false};this.sources.push(item);
   // AudioContext scheduling runs independently of slow/hidden visual ticks.
   // Track natural node completion separately from sampled RAF window visits;
   // a low-FPS tick must not falsely report that already-scheduled SFX were lost.
   node.onended=()=>{if(!item.cancelled)this.completedEvents.add(item.id);node.disconnect();gain.disconnect();this.sources=this.sources.filter(v=>v!==item);};
   node.start(when,offset,length);this.starts++;
  }
 }
 tick(){
  if(!this.ctx||this.vo.paused||!this.enabled)return;
  const now=this.ctx.currentTime;
  for(const e of this.sources)if(this.vo.currentTime>=e.start&&this.vo.currentTime<e.end)this.heardEvents.add(e.id);
  if(now-this.lastCheck<.25)return;this.lastCheck=now;
  if(this.anchorContext!==undefined&&Math.abs((now-this.anchorContext)-(this.vo.currentTime-this.anchorAudio))>.08){this.resyncs++;this.sync();}
 }
 setEnabled(v){this.enabled=v;this.updateGain();if(v)this.sync();else this.stop();}
 setLevel(v){this.level=Math.max(0,Math.min(1,v));this.updateGain();}
 state(){
  let peak=0;if(this.analyser){const a=new Float32Array(this.analyser.fftSize);this.analyser.getFloatTimeDomainData(a);for(const x of a)peak=Math.max(peak,Math.abs(x));}
  return {enabled:this.enabled,level:this.level,contextState:this.ctx?.state??'not-created',decodedAssets:Object.keys(this.buffers).length,finishing:!!this.finishing,maxNaturalTailDrainSeconds:.160,scheduledSources:this.sources.length,activeEvents:this.sources.filter(e=>this.vo.currentTime>=e.start&&this.vo.currentTime<e.end).map(e=>e.id),eventsVisited:[...this.heardEvents],completedEvents:[...this.completedEvents],completionEvidence:'natural AudioBufferSourceNode end, or scheduled context end reached before stop; not human listening',starts:this.starts,stops:this.stops,resyncs:this.resyncs,outputSamplePeak:peak,voiceUnmodified:true};
 }
 async close(){this.stop();if(this.ctx)await this.ctx.close();}
}
