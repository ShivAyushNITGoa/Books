import * as T from '../../engine/vendor/three.module.js';
import {aircraft} from './world/aircraft.js';
import {atmosphere} from './world/atmosphere.js';
import {contrail} from './world/vapour.js';
import {microphysics} from './world/microphysics.js';
import {cockpit} from './world/cockpit.js';
import {directionAt,smooth,clamp,shots} from './direction.js';
const narration=await(await fetch('./narration.json')).json();
await document.fonts.load('700 32px Film');
const canvas=document.querySelector('#film'),ctx=canvas.getContext('2d',{alpha:false}),glCanvas=document.createElement('canvas');
const renderer=new T.WebGLRenderer({canvas:glCanvas,antialias:true,preserveDrawingBuffer:true,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.16;
const flight=new T.Scene();const air=atmosphere(flight),jet=aircraft(flight),trail=contrail(jet.root,{length:112,spread:1.0,strength:.9});
// Magnified water markers become visible only during the explanatory exhaust
// close-up; water vapour itself is invisible. No flames or smoke billboards.
const exhaustMarkers=new T.Group();jet.root.add(exhaustMarkers);const molecules=[];const sphere=new T.SphereGeometry(1,10,8),waterOrange=new T.MeshStandardMaterial({color:0xee9e6c,roughness:.5}),waterWhite=new T.MeshStandardMaterial({color:0xf4f3df,roughness:.6});for(let i=0;i<22;i++){const m=new T.Group(),o=new T.Mesh(sphere,waterOrange);o.scale.setScalar(.10);m.add(o);for(const side of[-1,1]){const h=new T.Mesh(sphere,waterWhite);h.position.set(side*.12,.08,0);h.scale.setScalar(.055);m.add(h);}molecules.push(m);exhaustMarkers.add(m);}
const micro=microphysics(),pilot=cockpit(),compare=new T.Scene();compare.background=new T.Color(0x1e5876);compare.add(new T.HemisphereLight(0xecf8ff,0x537b92,2.8));const sun=new T.DirectionalLight(0xffdfb1,3.2);sun.position.set(-20,35,35);compare.add(sun);
const lanes=[];for(const y of[8,-6.5]){const root=new T.Group();root.position.set(6,y,0);root.rotation.set(.20,-Math.PI/2,.035);root.scale.setScalar(.53);compare.add(root);const plane=aircraft(root),vapour=contrail(root,{length:75,spread:1.4,strength:1.15});lanes.push({root,plane,vapour});}
const camera=new T.PerspectiveCamera(44,9/16,.12,5000),audio=document.querySelector('#vo');audio.src=narration.audio;audio.playbackRate=1;
let width=540,height=960,time=0,playing=false,captions=true,ready=true;
const palette={cream:'#fff5de',orange:'#ffb37d',blue:'#b7e8fa',ink:'#0c2e46'};
function text(value,x,y,size=24,color=palette.cream,weight=750,align='left'){ctx.font=`${weight} ${size}px Film, sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(value,x,y);}
function wrap(value,max,size,weight=750){ctx.font=`${weight} ${size}px Film,sans-serif`;const lines=[];let s='';for(const w of value.split(' ')){if(ctx.measureText((s?s+' ':'')+w).width>max&&s){lines.push(s);s=w;}else s+=(s?' ':'')+w;}if(s)lines.push(s);return lines;}
function label(value,y,color=palette.blue){text(value,40,y,13,color,700);}
function pill(value,x,y,color=palette.cream,bg='#163e53'){ctx.font='700 12px Film';const w=ctx.measureText(value).width+24;ctx.fillStyle=bg;ctx.beginPath();ctx.roundRect(x,y-14,w,28,14);ctx.fill();text(value,x+12,y,12,color,700);}
function heading(lines,y,size=44,color=palette.cream){for(let i=0;i<lines.length;i++)text(lines[i],40,y+i*(size*1.04),size,color,800);}
function frost(t){const u=smooth(28.71,30.8,t);if(!u)return;ctx.strokeStyle=`rgba(190,236,250,${u*.48})`;ctx.lineWidth=1.6;for(let i=0;i<16;i++){const x=i%2?525:15,y=80+i*40,dir=i%2?-1:1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dir*(12+i%4*7),y-16);ctx.moveTo(x+dir*8,y-8);ctx.lineTo(x+dir*4,y-22);ctx.stroke();}}
function overlay(t,d){
 // All authored picture typography/captions uses the same portrait coordinate
 // system in preview and encode; none depends on browser CSS screenshots.
 ctx.save();ctx.scale(width/540,height/960);
 const shade=ctx.createLinearGradient(0,0,0,380);shade.addColorStop(0,'rgba(3,23,38,.70)');shade.addColorStop(1,'rgba(3,23,38,0)');ctx.fillStyle=shade;ctx.fillRect(0,0,540,380);
 const foot=ctx.createLinearGradient(0,660,0,900);foot.addColorStop(0,'rgba(3,23,38,0)');foot.addColorStop(1,'rgba(3,23,38,.65)');ctx.fillStyle=foot;ctx.fillRect(0,660,540,300);
 if(t<3){pill('LOOK UP',40,73,palette.ink,palette.orange);heading(['WHY IS IT','DOING THIS?!'],132,47);}
 else if(t<5.8){label('A LITTLE MYSTERY. 10 KM UP.',80);heading(['One airplane.','One white line.'],132,40);}
 else if(t<8.67){pill(t<7.2?'SMOKE?':'ENGINE TROUBLE?',40,80,palette.ink,palette.orange);}
 else if(t<11.54){label('OR… A VERY CREATIVE PILOT?',80);}
 else if(t<15.78){label('PLOT TWIST',80);heading(['Not smoke.'],138,48);}
 else if(t<21.86){const pop=1+.045*Math.exp(-(t-15.78)*5)*Math.sin((t-15.78)*17);ctx.save();ctx.translate(40,118);ctx.scale(pop,pop);text('A CLOUD.',0,0,58,palette.cream,850);ctx.restore();label('MADE OF TINY ICE CRYSTALS',183);}
 else if(t<24.739){heading(['But how?'],113,49);}
 else if(t<32.345){label('CRUISING ALTITUDE',76);heading(['The sky is','a deep freeze.'],127,38);const u=smooth(28.71,30.4,t);if(u>0){text('−'+Math.round(40*u)+'°C',40,266,69,palette.blue,750);ctx.fillStyle='#82d6f2';ctx.beginPath();ctx.roundRect(44,317,176*u,5,3);ctx.fill();}frost(t);}
 else if(t<37.89){label('INSIDE THE EXHAUST',80,palette.orange);heading(['Hot air.','Water vapour.'],134,40);if(t>34.95)label('MOLECULES SHOWN ENLARGED',225);}
 else if(t<41.5){label('MAGNIFIED · MOLECULES NOT TO SCALE',78);heading(['Warm meets','freezing.'],136,42);}
 else if(t<46.0){label('ICE BEGINS TO FORM',78);heading(['Tiny crystals.'],136,43);}
 else if(t<49.78){label('MILLIONS OF THEM',78);if(t>48.77)heading(['BOOM.'],139,68);else heading(['A cloud is born.'],138,39);}
 else if(t<57.6166){label('THERE’S A NAME FOR THAT',78);heading(['CONTRAILS'],132,45);text('condensation trails',40,188,21,palette.blue,500);}
 else if(t<60.8){heading(['But wait…'],116,47);label('WHY DO SOME TRAILS LAST?',181);}
 else if(d.scene==='compare'){
  label(t>85.8?'THE CLOUD ARTIST':'SAME PLANE. DIFFERENT AIR.',72);
  heading(t>85.8?['It makes its','own cloud.']:['Moisture makes','the difference.'],121,38);
  const a=new T.Vector3(0,11,0).project(camera),b=new T.Vector3(0,-3,0).project(camera);const topY=(1-a.y)*480,lowerY=(1-b.y)*480;
  pill('DRY AIR',40,Math.max(261,topY),palette.orange,'#204354');
  text('Ice crystals disappear',40,Math.max(291,topY+31),16,palette.cream,500);
  ctx.strokeStyle='rgba(215,240,248,.20)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(40,500);ctx.lineTo(473,500);ctx.stroke();
  pill('HUMID AIR',40,Math.max(526,lowerY),palette.blue,'#204354');
  text('Ice crystals grow + spread',40,Math.max(556,lowerY+31),16,palette.cream,500);
 }
 else if(t<85.868){label('NEXT TIME YOU LOOK UP',78);heading(['Remember…'],138,43);}
 if(captions){const c=narration.captions.find(c=>t>=c.start&&t<c.end);if(c){const lines=wrap(c.text,400,27),h=lines.length*33+18,y=785-h/2;ctx.fillStyle='rgba(5,26,41,.87)';ctx.beginPath();ctx.roundRect(36,y,428,h,12);ctx.fill();for(let i=0;i<lines.length;i++)text(lines[i],250,y+25+i*33,27,palette.cream,750,'center');}}
 ctx.restore();
}
export function setResolution(w){if(!Number.isInteger(w)||w<180||w>1440||w%9)throw Error('Width must be a multiple of 9, up to 1440');width=w;height=w*16/9;canvas.width=width;canvas.height=height;renderer.setSize(width,height,false);render(time);}
export function render(t){
 time=Math.max(0,Math.min(narration.duration,Number(t)||0));const d=directionAt(time);camera.fov=d.fov;camera.aspect=9/16;camera.position.fromArray(d.eye);camera.up.set(0,1,0);camera.lookAt(...d.aim);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 jet.root.rotation.set(.018*Math.sin(time*.3),.018*Math.sin(time*.13),-.045+.018*Math.sin(time*.4));jet.update(time);air.clouds.position.z=time*1.6;trail.update(camera,time);
 exhaustMarkers.visible=time>34.95&&time<37.89;for(let i=0;i<molecules.length;i++){const m=molecules[i],u=(i/22+time*.29)%1,fade=Math.sin(Math.PI*u)**2;m.position.set(3.25+Math.sin(i*2.4)*u*.45,-.92+Math.cos(i*2.4)*u*.4,1.4+u*4.4);m.scale.setScalar(fade);m.rotation.y=i+time*.4;}
 micro.update(time);pilot.update(time);const finale=time>=85.868,u=finale?smooth(85.868,93,time):smooth(69.45,80.7,time);
 const dry=lanes[0].vapour.material.uniforms,humid=lanes[1].vapour.material.uniforms;dry.persistence.value=.35*(1-u)+.035*u;dry.strength.value=.9*(1-u)+.12*u;dry.spread.value=1.05;humid.persistence.value=.82;humid.strength.value=1.05;humid.spread.value=1.4+u*5.5;
 for(let i=0;i<lanes.length;i++){const lane=lanes[i];lane.root.position.x=6+.35*Math.sin(time*.1);lane.plane.update(time);lane.vapour.update(camera,time);}
 renderer.render(d.scene==='micro'?micro.scene:d.scene==='cockpit'?pilot.scene:d.scene==='compare'?compare:flight,camera);
 ctx.drawImage(glCanvas,0,0,width,height);overlay(time,d);
 document.querySelector('#seek').value=time;document.querySelector('#clock').textContent=format(time)+' / '+format(narration.duration);document.querySelector('#shot').textContent=d.id.replaceAll('-',' ');
 return{time,shot:d.id,scene:d.scene,width,height,eye:camera.position.toArray(),aim:d.aim,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles};
}
function format(t){return Math.floor(t/60)+':'+Math.floor(t%60).toString().padStart(2,'0');}
function pause(){playing=false;audio.pause();document.querySelector('#play').textContent='Play with sound';}
function seek(t){pause();audio.currentTime=Math.max(0,Math.min(narration.duration,t));render(audio.currentTime);}
async function play(){if(playing){pause();return;}if(time>=narration.duration-.05)seek(0);audio.currentTime=time;audio.playbackRate=1;try{await audio.play();playing=true;document.querySelector('#play').textContent='Pause';document.querySelector('#error').textContent='';}catch(e){document.querySelector('#error').textContent='Tap Play again to enable narration. '+e.message;}}
document.querySelector('#play').onclick=play;document.querySelector('#restart').onclick=()=>seek(0);document.querySelector('#seek').max=narration.duration;document.querySelector('#seek').oninput=e=>seek(+e.target.value);
document.querySelector('#quality').onchange=e=>setResolution(+e.target.value);document.querySelector('#cc').onclick=e=>{captions=!captions;e.target.textContent=captions?'Captions on':'Captions off';render(time);};
document.querySelectorAll('[data-time]').forEach(b=>b.onclick=()=>seek(+b.dataset.time));audio.onended=()=>{pause();render(narration.duration);};audio.onpause=()=>{playing=false;document.querySelector('#play').textContent='Play with sound';};audio.onerror=()=>{pause();document.querySelector('#error').textContent='Narration could not load. Please reload.';};
window.addEventListener('keydown',e=>{if(/INPUT|SELECT/.test(e.target.tagName))return;if(e.code==='Space'){e.preventDefault();play();}if(e.code==='ArrowRight')seek(time+5);if(e.code==='ArrowLeft')seek(time-5);});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
glCanvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pause();ready=false;document.querySelector('#error').textContent='Graphics interrupted. Reload to restore the preview.';});
let last=-1;function tick(){if(playing&&Math.abs(audio.currentTime-last)>1/30){last=audio.currentTime;render(last);}requestAnimationFrame(tick);}requestAnimationFrame(tick);
window.contrails={render,seek,play,pause,setResolution,renderer,camera,scenes:{flight,micro:micro.scene,pilot:pilot.scene,compare},jet,trail,lanes,micro,audio,narration,directionAt,shots,canvas,get ready(){return ready;},setCaptions(value){captions=value;render(time);}};
setResolution(Number(new URLSearchParams(location.search).get('width'))||540);render(Number(new URLSearchParams(location.search).get('t'))||0);document.querySelector('#connection').textContent='Ready · voice 19';
