/* Preview sound and graphic direction. Events are editorial, not word-aligned.
 * Original sounds and their licenses/hashes are listed in sfx/sources.json. */
export const samples={swish:'whoosh-phaser-down-2',swishHigh:'whoosh-high-down-1',swishSoft:'whoosh-phaser-down-1',
 pop:'ui-pluck-2',popLight:'ui-pluck-1',chime:'ui-glass-2',chimeBright:'ui-glass-1',
 notification:'ui-confirm-1',notificationAlt:'ui-confirm-2',thud:'impact-soft-thud-1',thudAlt:'impact-soft-thud-2',
 soft:'ui-select-3',open:'ui-open-1',close:'ui-close-1',question:'ui-question-1',drop:'ui-drop-2',
 idea:'music-jingle-pizzi-1',bong:'ui-bong-1',switch:'ui-switch-2',
 foot1:'rpg-footstep-0',foot2:'rpg-footstep-1',foot3:'rpg-footstep-2',cloth:'rpg-cloth-1',clothAlt:'rpg-cloth-2',
 paper:'rpg-book-flip-1',book:'rpg-book-place-1',creak:'rpg-creak-1',click:'ui-click-1',tick:'ui-tick-1',scratch:'ui-scratch-1'};
// Quiet events intentionally leave room for the voice. Gains are per sample,
// then multiplied by the adjustable effects bus; there is no limiter or final mix.
const volumes={swish:.065,swishHigh:.055,swishSoft:.055,pop:.11,popLight:.10,chime:.12,chimeBright:.10,
 notification:.10,notificationAlt:.09,thud:.07,thudAlt:.07,soft:.07,open:.07,close:.07,question:.08,drop:.08,
 idea:.08,bong:.08,switch:.07,foot1:.09,foot2:.09,foot3:.09,cloth:.07,clothAlt:.07,paper:.07,book:.07,creak:.045,click:.08,tick:.07,scratch:.07};
export function buildCues(shots){
 const cues=[];let prevPlace='';
 for(const shot of shots){
  if(shot.angle)continue; // Most angle changes are silent: do not accent every edit.
  const d=shot.beatEnd-shot.beatStart, a=shot.action;
  const add=(fraction,type)=>cues.push({time:shot.beatStart+d*fraction,type,beat:shot.beatIndex,action:a});
  if(prevPlace&&prevPlace!==shot.place)add(.015,shot.beatIndex%2?'swishSoft':'swish');
  prevPlace=shot.place;
  if(['overExplain','noise','interrupt'].includes(a)){
   add(.12,'popLight');add(.38,'pop');if(a==='interrupt')add(.58,'drop');
  }else if(['clarity','clearAnswer','solution','agree','choice'].includes(a)){
   add(.27,a==='solution'?'paper':a==='choice'?'tick':'chime');
   if(a==='solution')add(.57,'idea');if(a==='agree')add(.53,'book');if(a==='choice'){add(.43,'scratch');add(.65,'chimeBright')}
  }else if(a==='reply'){
   add(.11,'notification');add(.25,'click');add(.45,'tick');add(.65,'click');add(.72,'notificationAlt');
  }else if(a==='homeTalk')add(.35,'creak');
  else if(a==='pause'){add(.08,'notificationAlt');add(.60,'clothAlt')}
  else if(a==='boundary'){add(.34,'cloth');add(.55,'close')}
  else if(a==='question')add(.35,'question');
  else if(a==='meeting')add(.37,'paper');
  else if(a==='balance')add(.42,'soft');
  // The studio thinker is stationary. Footfalls only accompany moving B in
  // the corridor and A's exit; samples land on the rig's sin(time*4) zeroes.
  if((a==='think'&&shot.clip!==7)||a==='boundary'){
   const from=shot.beatStart+(a==='boundary'?.58:0)*d,to=shot.beatEnd-.12;
   let n=Math.ceil(from/(Math.PI/4));for(;n*Math.PI/4<to;n++)cues.push({time:n*Math.PI/4,type:['foot1','foot2','foot3'][n%3],beat:shot.beatIndex,action:a});
  }
 }
 return cues.sort((a,b)=>a.time-b.time);
}
export function createEffects(shots){
 let context,master,enabled=true,level=.7,lastTime=null,triggered=0,loadPromise;
 const bytes=Object.fromEntries(Object.entries(samples).map(([type,name])=>[type,fetch(`./sfx/${name}.mp3`).then(r=>{if(!r.ok)throw Error(`Missing sound effect: ${name}`);return r.arrayBuffer()})]));
 for(const promise of Object.values(bytes))promise.catch(()=>{});
 const buffers={},playing=new Set(),cues=buildCues(shots),missing=[];
 async function unlock(){
  if(!context){context=new AudioContext();master=context.createGain();master.gain.value=enabled?level:0;master.connect(context.destination)}
  if(context.state==='suspended')await context.resume();
  loadPromise??=Promise.all(Object.entries(bytes).map(async([type,data])=>{try{buffers[type]=await context.decodeAudioData((await data).slice(0))}catch{missing.push(samples[type])}}));
  await loadPromise;return missing;
 }
 function stopAll(){for(const source of playing){try{source.stop()}catch{}}playing.clear()}
 function setLevel(value){level=Math.max(0,Math.min(1,Number(value)));if(master)master.gain.setTargetAtTime(enabled?level:0,context.currentTime,.015)}
 function enabledSet(on){enabled=on;if(master)master.gain.setTargetAtTime(on?level:0,context.currentTime,.015);if(!on)stopAll()}
 function play(type){if(!enabled||!context||context.state!=='running'||!buffers[type])return;
  const source=context.createBufferSource(),gain=context.createGain();source.buffer=buffers[type];gain.gain.value=volumes[type];source.connect(gain).connect(master);playing.add(source);source.onended=()=>playing.delete(source);source.start();triggered++;
 }
 function advance(t){if(lastTime!==null&&t>lastTime&&t-lastTime<.4){for(const c of cues)if(c.time>lastTime&&c.time<=t)play(c.type)}lastTime=t}
 function reset(t=null){lastTime=t;stopAll()}
 return {unlock,setEnabled:enabledSet,setLevel,advance,reset,get missing(){return [...missing]},get cueCount(){return cues.length},get cues(){return cues},get triggered(){return triggered},get enabled(){return enabled},get level(){return level},get loaded(){return Object.keys(buffers).length},get cueTypes(){return [...new Set(cues.map(c=>c.type))]}};
}

function star(ctx,x,y,r,rotation=0){ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,rad=i%2?r*.25:r;ctx.lineTo(Math.cos(a)*rad,Math.sin(a)*rad)}ctx.closePath();ctx.fill();ctx.restore()}
// Anchor is a projected world point, already clipped by the caller. Accents sit
// beside it, never over the face; all animation is a deterministic function of t.
export function drawVisualEffects(ctx,shot,t,anchors){
 const d=shot.beatEnd-shot.beatStart,p=Math.max(0,Math.min(1,(t-shot.beatStart)/d));
 const fade=Math.max(0,Math.min(1,p*8,(1-p)*8)),a=shot.action;
 const preferred='B';
 const target=anchors[preferred]||(['agree','clarity','balance'].includes(a)?anchors[preferred==='A'?'B':'A']:null);
 if(!target)return;
 const margin=target.radius+36,side=target.x<270?1:-1;
 let x=target.x+side*margin,y=Math.max(65,Math.min(680,target.y-26));
 if(['reply','pause','boundary'].includes(a)){x=target.x;y=Math.max(65,Math.min(680,target.y))}
 // On extreme close-ups there may be no safe room beside the face.
 if(x<32||x>508)return;
 ctx.save();ctx.globalAlpha=fade*.78;ctx.lineCap='round';ctx.lineJoin='round';
 if(['solution','agree','clarity','clearAnswer','choice'].includes(a)){
  const swell=.75+.25*Math.sin(p*Math.PI);ctx.fillStyle='#ffe394';ctx.strokeStyle='#fff4ca';ctx.lineWidth=2;
  for(let i=0;i<4;i++){let ang=i*Math.PI/2+p*.8;star(ctx,x+Math.cos(ang)*26,y+Math.sin(ang)*19,3+swell*3,ang)}
  ctx.beginPath();ctx.arc(x,y,12+4*swell,-.5,1.0);ctx.stroke();ctx.globalAlpha*=.55;ctx.beginPath();ctx.arc(x,y,21+4*swell,2.2,4.0);ctx.stroke();
 }else if(['reply','pause','boundary'].includes(a)){
  // Visualized notification/decision beats: no persistent halo during the pause.
  if(a==='pause'&&p>.55){ctx.restore();return}
  let pulse=(p*2)%1;ctx.strokeStyle='#f8e4ad';ctx.lineWidth=2;ctx.globalAlpha*=1-pulse;
  ctx.beginPath();ctx.arc(x,y,21+pulse*23,-1.0,.8);ctx.stroke();ctx.beginPath();ctx.arc(x,y,25+pulse*23,2.15,3.8);ctx.stroke();
  ctx.globalAlpha=fade*.65*(1-pulse);ctx.fillStyle='#ffe8bd';star(ctx,x+28+pulse*15,y-24,4,p);
 }else if(['overExplain','noise','interrupt'].includes(a)){
  ctx.strokeStyle='#ffe8c8';ctx.lineWidth=3;for(let i=0;i<3;i++){let yy=y+(i-1)*11;let len=8+8*Math.max(0,Math.sin(p*10+i));ctx.beginPath();ctx.moveTo(x-10,yy);ctx.lineTo(x-10+len,yy-3);ctx.stroke()}
 }else if(['think','question'].includes(a)){
  ctx.fillStyle='#fff0bf';for(let i=0;i<3;i++){let s=Math.max(0,Math.min(1,(p-i*.09)*5));ctx.beginPath();ctx.arc(x+side*i*11,y-i*10,(2+i)*s,0,Math.PI*2);ctx.fill()}
  ctx.strokeStyle='#fff0bf';ctx.lineWidth=1.5;ctx.globalAlpha*=Math.min(1,p*4);ctx.beginPath();ctx.arc(x+side*32,y-29,11,0,Math.PI*2);ctx.stroke();
  ctx.font='bold 15px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(a==='question'?'?':'·',x+side*32,y-29);
 }else if(['listen','meetingListen'].includes(a)){
  ctx.strokeStyle='#c9e9e2';ctx.lineWidth=2;for(let i=0;i<2;i++){ctx.beginPath();ctx.arc(x,y,11+i*6,-.9,.9);ctx.stroke()}
 }
 ctx.restore();
}

// Small cinematic insert graphics follow the projected tabletop, not the
// screen corner. They illustrate visual pressure or the emergence of a plan;
// they are not extra dialogue or a claim that the papers are being touched.
export function drawInsertEffects(ctx,shot,t,anchor){
 if(shot.insert!=='papers'||!anchor||shot.story.visual==='observe')return;
 const p=Math.max(0,Math.min(1,(t-shot.beatStart)/(shot.beatEnd-shot.beatStart)));
 const fade=Math.max(0,Math.min(1,p*7,(1-p)*7));
 const x=Math.max(110,Math.min(430,anchor.x)),y=Math.max(65,Math.min(560,anchor.y-140));
 ctx.save();ctx.globalAlpha=fade*.72;ctx.lineWidth=2;ctx.lineCap='round';ctx.strokeStyle='#f5e5c3';ctx.fillStyle='#f5e5c3';
 if(shot.story.visual==='clutter'){
  for(let i=0;i<4;i++){const dx=(i-1.5)*19,dy=Math.sin(t*3+i)*3;ctx.beginPath();ctx.moveTo(x+dx-5,y+dy+5);ctx.lineTo(x+dx+4,y+dy-5);ctx.stroke()}
 }else{
  ctx.globalAlpha*=.75;ctx.beginPath();ctx.moveTo(x-55,y);ctx.lineTo(x+55,y);ctx.stroke();
  for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(x-55+i*55,y,4+(p>i/3?1.8:0),0,Math.PI*2);ctx.fill()}
  ctx.fillStyle='#e5c17d';star(ctx,x-55+110*p,y,5,p*.7);
 }
 ctx.restore();
}
