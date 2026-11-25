// Optional visual-only controls. Never mixed audio, a render command or approval UI.
import {createPlayback,validatePlayback} from './playback.js';
const installed=new WeakMap();
export function installPlayer(config){
 if(new URLSearchParams(location.search).get('capture')==='1')return null;
 const canvas=document.getElementById('out');if(installed.has(canvas))return installed.get(canvas);
 validatePlayback(config);if(!canvas||typeof window.animations?.draw!=='function')throw Error('Scene must be ready before installing preview controls');
 const element=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
 const root=element('section');root.id='animations-player';root.setAttribute('aria-label','Visual scene controls');
 const style=element('style',`#animations-player{position:fixed;bottom:0;left:0;right:0;box-sizing:border-box;padding:14px max(16px,4vw);background:#142f29;color:#e9f0e7;border-top:1px solid #4e6b5c;font:12px/1.5 system-ui,sans-serif;z-index:1000}#animations-player *{box-sizing:border-box}#animations-player strong{overflow-wrap:anywhere;min-width:0}#animations-player .ap-top,#animations-player .ap-row{display:flex;gap:9px;align-items:center;flex-wrap:wrap}#animations-player .ap-top{justify-content:space-between;margin-bottom:9px}#animations-player .ap-note{color:#adc1af;font-size:11px}#animations-player button,#animations-player select,#animations-player input[type=number]{font:inherit;padding:6px 9px;background:#25483a;color:#f3f6ef;border:1px solid #66836e;border-radius:5px}#animations-player button{cursor:pointer}#animations-player button:disabled{opacity:.45;cursor:default}#animations-player input[type=range]{width:100%;margin:10px 0;accent-color:#d9bb74}#animations-player input[type=number]{width:90px}#animations-player button:focus-visible,#animations-player input:focus-visible,#animations-player select:focus-visible{outline:3px solid #d9bb74;outline-offset:2px}#animations-player .ap-message{margin:7px 0 0;color:#b9cebb;overflow-wrap:anywhere}#animations-player .ap-error{color:#ffb4a5}@media(max-width:600px){#animations-player{padding:10px}#animations-player .ap-note{font-size:10px}#animations-player .ap-row{gap:5px}#animations-player button,#animations-player select{padding:5px 7px}#animations-player select{max-width:140px}}`);
 const top=element('div');top.className='ap-top';top.append(element('strong',config.id));const note=element('span','Visual-only playback · sound is in rendered exports');note.className='ap-note';top.append(note);root.append(top);
 const row=element('div');row.className='ap-row';
 function button(text,label){const b=element('button',text);b.type='button';b.setAttribute('aria-label',label);row.append(b);return b;}
 const first=button('Start','Go to first frame'),previous=button('−1','Previous frame'),play=button('Play','Play visual preview'),next=button('+1','Next frame'),last=button('End','Go to last frame');
 const shot=element('select');shot.setAttribute('aria-label','Jump to shot');for(const s of config.shots){const o=element('option',s.id);o.value=String(s.startFrame);shot.append(o);}row.append(shot);
 const number=element('input');number.type='number';number.min='0';number.max=String(config.durationFrames-1);number.step='1';number.setAttribute('aria-label','Frame index');row.append(number);
 const inspect=button('Inspect frame','Inspect displayed frame');root.append(row);
 const slider=element('input');slider.type='range';slider.min='0';slider.max=String(config.durationFrames-1);slider.step='1';slider.setAttribute('aria-label','Scene frame');root.append(slider);
 const readout=element('div');readout.setAttribute('role','status');readout.setAttribute('aria-live','off');root.append(readout);
 const message=element('div','Visual playback may skip displayed frames on slow machines. Export still checks every frame. No audio preview or approval is performed.');message.className='ap-message';message.setAttribute('aria-live','polite');root.append(message);
 const error=e=>{message.className='ap-message ap-error';message.textContent=e.message||String(e);};
 let displayed=null;
 const resetMessage=()=>{message.className='ap-message';message.textContent='Visual playback may skip displayed frames on slow machines. Export still checks every frame. No audio preview or approval is performed.';};
 const controller=createPlayback(config,{draw:(...args)=>window.animations.draw(...args),now:()=>performance.now(),requestFrame:fn=>requestAnimationFrame(fn),cancelFrame:id=>cancelAnimationFrame(id),onChange:s=>{
  slider.value=number.value=String(s.frame);play.textContent=s.playing?'Pause':'Play';play.setAttribute('aria-label',s.playing?'Pause visual preview':'Play visual preview');play.setAttribute('aria-pressed',String(s.playing));
  first.disabled=previous.disabled=s.frame===0;next.disabled=last.disabled=s.frame===config.durationFrames-1;
  const active=config.shots.find(v=>v.id===s.shot);if(active)shot.value=String(active.startFrame);
  readout.textContent='Frame '+s.frame+' / '+(config.durationFrames-1)+' · '+(s.frame/config.fps).toFixed(3)+' s · '+s.shot;if(s.error)error(s.error);else if(displayed!==s.frame||message.className.includes('ap-error'))resetMessage();displayed=s.frame;
 }});
 function seek(value){try{controller.seek(Number(value));}catch(e){error(e);}}
 first.onclick=()=>seek(0);last.onclick=()=>seek(config.durationFrames-1);previous.onclick=()=>seek(controller.state().frame-1);next.onclick=()=>seek(controller.state().frame+1);
 play.onclick=()=>{try{if(controller.state().playing)controller.pause();else controller.play();}catch(e){error(e);}};
 slider.oninput=()=>seek(slider.value);number.onchange=()=>seek(number.value);number.onfocus=()=>controller.pause();shot.onchange=()=>seek(shot.value);shot.onfocus=()=>controller.pause();
 inspect.onclick=()=>{controller.pause();try{const r=window.animations.inspect(controller.state().frame);message.className='ap-message'+(r.failures.length?' ap-error':'');message.textContent='Frame '+controller.state().frame+': '+r.checks+' checks · '+r.marks+' subject marks · '+r.failures.length+' failures · '+r.warnings.length+' warnings. '+[...r.failures,...r.warnings].join('; ')+' Inspection is not creative acceptance or approval.';}catch(e){error(e);}};
 const hidden=()=>{if(document.hidden)controller.pause();};document.addEventListener('visibilitychange',hidden);
 const oldHeight=canvas.style.maxHeight;canvas.style.maxHeight='calc(100dvh - 225px)';document.head.append(style);document.body.append(root);
 const api={...controller,destroy(){controller.dispose();document.removeEventListener('visibilitychange',hidden);root.remove();style.remove();canvas.style.maxHeight=oldHeight;installed.delete(canvas);}};installed.set(canvas,api);return api;
}
