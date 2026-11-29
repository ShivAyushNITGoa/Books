import {THREE,C} from './geometry.js';
import {createWorld,ease,mix} from './world.js';
import {makeDirection} from './direction.js';
import {captionAt,captionFrame} from './captions.js';
import {createLiveCaptions} from './live-captions.js';
const get=async n=>{const r=await fetch(n);if(!r.ok)throw Error(n+': '+r.status);return r.json();};
try{
 const [project,timeline,audio,captionTrack]=await Promise.all(['project.json','timeline.json','audio-settings.json','caption-cues.json'].map(get));
 const captureMode=new URLSearchParams(location.search).has('capture'),out=document.getElementById('out'),ctx=out.getContext('2d');out.width=project.width;out.height=project.height;ctx.setTransform(project.width/540,0,0,project.height/960,0,0);if(captureMode)out.style.width=project.width+'px';
 await document.fonts.load('800 30px Cap');await document.fonts.ready;
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:captureMode});renderer.setPixelRatio(1);renderer.setSize(captureMode?project.width:540,captureMode?project.height:960,false);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.domElement.id='view';
 if(!captureMode){out.before(renderer.domElement);out.classList.add('overlay');}
 const w=createWorld(),camera=new THREE.PerspectiveCamera(46,540/960,.08,500),direction=makeDirection(timeline,project.durationFrames),vo=document.getElementById('vo');
 const waterColor=new THREE.Color(0xa8c1bd),nightColor=new THREE.Color(0x263d4a);let liveCaptions=null;let currentState,currentFrame=0,currentCaptionFrame=0,renderWidth=captureMode?project.width:540,renderHeight=captureMode?project.height:960;
 const gpu=renderer.getContext(),ext=gpu.getExtension('WEBGL_debug_renderer_info'),software=/swiftshader|llvmpipe/i.test(ext?gpu.getParameter(ext.UNMASKED_RENDERER_WEBGL):'');
 const clamp=f=>Math.max(0,Math.min(project.durationFrames-1,f));
 function pose(frame){
  const s=direction.state(frame),t=frame/30,p=s.paragraph;currentState=s;currentFrame=frame;
  w.nancy.root.position.fromArray(s.position);w.nancy.root.rotation.set(0,p>=8&&p<17?.12*Math.sin(t*.12):0,p>=8&&p<32?.018*Math.sin(t*.7):-.06*s.sink*(1-s.recovery));
  w.nancy.upper.visible=s.burn<.985;w.nancy.upper.scale.y=Math.max(.01,1-ease((s.burn-.15)/.85)*.95);w.nancy.hullMaterial.color.set(C.wood).lerp(new THREE.Color(C.char),s.burn);w.nancy.guns.visible=p>=12&&p<=33;
  w.island.scale.setScalar(Math.max(.001,s.deposit));w.vegetation.scale.setScalar(Math.max(.001,ease((s.deposit-.6)/.4)));w.vegetation.visible=s.deposit>.6;
  const digging=direction.phase(frame,59,61);
  for(const {mesh,base} of w.terrain){const v=mesh.geometry.attributes.position;for(let i=0;i<v.count;i++){const x=base[i*3],y=base[i*3+1],z=base[i*3+2];const notch=ease((-.14-x)/.3)*(1-ease((Math.abs(z)-.38)/.22));v.setY(i,mix(y,Math.min(y,-2.6),notch*digging));}v.needsUpdate=true;}
  w.excavation.visible=p>=59&&p<=62;w.discoveryBoat.root.visible=p>=58&&p<=60;
  const flight=((frame/30)*.6)%1;w.projectile.visible=p>=24&&p<=26;w.projectile.position.set(mix(-15,-23,flight),1+Math.sin(flight*Math.PI)*18,mix(65,-1,flight));
  w.shelter.visible=p>=63;w.shelter.scale.y=p>=63?Math.max(.001,direction.phase(frame,63,64)):1;
  w.supports.visible=p>=60;w.cradle.visible=p===61;w.cradle.position.copy(w.nancy.root.position);w.lifting.visible=p>=60&&p<=62;
  w.block.scale.y=1-.7*direction.phase(frame,27,34);w.blockFire.visible=p>=27&&p<=33;w.blockFire.scale.y=.8+.2*Math.sin(t*8);w.defenders.visible=p<35;
  const darkness=direction.phase(frame,42,44)*(1-direction.phase(frame,47,49));w.scene.background.copy(waterColor).lerp(nightColor,darkness);w.scene.fog.color.copy(w.scene.background);w.sun.intensity=mix(3.2,.65,darkness);w.sun.color.set(darkness>.5?0x9bb8dc:0xffdc9e);
  for(let i=0;i<3;i++){
   const e=w.enemies[i];e.root.visible=p>=17&&p<=47;e.root.position.y=.05*Math.sin(t*.7+i);e.root.rotation.z=.012*Math.sin(t*.55+i);e.root.position.x=-15+i*16;e.root.position.z=65+i*15;
  }
  for(let i=0;i<w.boats.length;i++){
   const b=w.boats[i];b.root.visible=p>=35&&p<=47;
   const journey=direction.phase(frame,36,41);b.root.position.set(-4+i*2.6,.06*Math.sin(t*2+i),mix(14,64,journey)+i*1.8);
   if(p>=43){const approach=direction.phase(frame,43,45);b.root.position.x=mix(-6+i*1.8,i<2?-15:1,approach);b.root.position.z=mix(54,(i<2?63:79)+(i%2)*1.5,approach);}
   for(let j=0;j<b.oars.length;j++)b.oars[j].rotation.y=Math.sin(t*2.4+i)*.6*(j?1:-1);
  }
  w.fire.visible=s.burn>.02&&s.burn<.99&&s.sink<.75;
  w.fire.position.set(s.position[0],s.position[1]+.8,s.position[2]);
  for(let i=0;i<w.flames.length;i++){const a=i*2.4,f=w.flames[i],height=(.7+Math.sin(t*7+i)*.3)*Math.min(1,s.burn*3);f.position.set(Math.sin(a)*.9,.4+height,Math.cos(a)*4.5);f.scale.set(.6,height*2.8,.7);}
  for(let i=0;i<w.smoke.length;i++){const age=(t*.3+i/24)%1;w.smoke[i].position.set(age*5+Math.sin(i)*1.2,2+age*13,Math.cos(i*2)*3);w.smoke[i].scale.setScalar(.5+age*2);w.smoke[i].material.opacity=(1-age)*.4;}
  w.silt.visible=(s.sink>.7&&s.recovery===0);w.silt.rotation.y=t*.013;w.silt.position.y=-4.5+Math.sin(t*.15)*.3;
  w.wake.visible=p>=8&&p<=16;w.wake.position.copy(w.nancy.root.position);w.waterMat.uniforms.time.value=t;
  // Transparent water stays physically present even when the camera submerges.
  w.waterMat.uniforms.opacity.value=s.camera.eye[1]<0?.25:.77;
  w.details.update(s,t,direction.phase,frame);w.story.update(s,t,direction.phase,frame);w.craft.update(s,t);
  camera.position.fromArray(s.camera.eye);camera.lookAt(new THREE.Vector3(...s.camera.aim));camera.updateMatrixWorld(true);w.scene.updateMatrixWorld(true);w.waterExclusion.update();return s;
 }
 function caption(frame){
  const cue=captionAt(captionTrack.cues,frame);if(!cue)return;
  ctx.save();ctx.textAlign='center';ctx.font='800 30px Cap, sans-serif';ctx.fillStyle='#fff';ctx.strokeStyle='rgba(0,0,0,.9)';ctx.lineWidth=4;ctx.lineJoin='round';ctx.shadowColor='#0008';ctx.shadowBlur=4;
  // Never accumulate/fade adjacent cues: 2–3 words total, one lower-middle line.
  ctx.strokeText(cue.text,270,960*.82,468);ctx.fillText(cue.text,270,960*.82,468);ctx.restore();
 }
 function paint(frame,composite=captureMode,native=false){const clockStart=performance.now(),mediaTime=vo.currentTime;pose(frame);const scale=captureMode||native||!software||vo.paused?1:.5;const width=(captureMode||native?project.width:540)*scale,height=(captureMode||native?project.height:960)*scale;if(width!==renderWidth||height!==renderHeight){renderer.setSize(width,height,false);renderWidth=width;renderHeight=height;}renderer.render(w.scene,camera);ctx.clearRect(0,0,540,960);if(composite)ctx.drawImage(renderer.domElement,0,0,540,960);currentCaptionFrame=captionFrame(frame,mediaTime,!vo.paused&&!vo.seeking&&vo.readyState>=3,captureMode||composite||native,project.durationFrames,performance.now()-clockStart);caption(currentCaptionFrame);}
 function draw(t,samples=1){if(!Number.isFinite(t)||t<0||t>=project.durationFrames/30||samples!==1)throw Error('Invalid frame time');paint(clamp(Math.floor(t*30+1e-4)));}
 function inspect(f){const s=pose(f),failures=[];let checks=0;w.scene.traverse(o=>{checks++;if(!o.matrixWorld.elements.every(Number.isFinite))failures.push('Nonfinite transform '+o.name);});if(s.recovery>0&&s.rigIntact)failures.push('Recovered vessel must remain a lower hull');return {frame:f,checks,failures,warnings:[],paragraph:s.paragraph,camera:s.camera,shipPosition:s.position,deposit:s.deposit,recovery:s.recovery,worldCount:1};}
 window.animations={version:1,style:project.style,duration:project.durationFrames/30,draw,inspect,snapshot(f){pose(f);const rows=[['frame',f],['camera',...camera.matrixWorld.elements]];w.root.traverse(o=>{if(o.isMesh)rows.push([o.name,...o.matrixWorld.elements,o.visible]);});return rows;},capture(t,samples=1){if(samples!==1)throw Error('one sample required');paint(clamp(Math.floor(t*30+1e-4)),true,true);const image=out.toDataURL('image/jpeg',.94);if(!captureMode)paint(currentFrame);return image;},cues(){return{dur:project.durationFrames/30,events:[],beds:[],music:{on:false}};},liveCaptionIDs(){return liveCaptions?.inspect()??[];},liveCaptionEvidence(){return liveCaptions?.status()??null;},state(){const displayedCaptionFrame=liveCaptions&&!vo.paused?clamp(Math.floor(vo.currentTime*30+1e-4)):currentCaptionFrame;return{frame:currentFrame,...currentState,softwareRenderer:software,triangles:renderer.info.render.triangles,drawCalls:renderer.info.render.calls,details:w.details.stats,story:w.story.stats,craft:w.craft.stats,waterInteriors:w.waterExclusion.stats(),liveCaptionMode:Boolean(liveCaptions),captionFrame:displayedCaptionFrame,caption:captionAt(captionTrack.cues,displayedCaptionFrame),renderWidth,renderHeight,exportWidth:project.width,exportHeight:project.height};}};
 paint(0);window.animationsReady=true;
 if(captureMode){document.body.classList.add('capture');}else{
  const audioBytes=await(await fetch(audio.audioURL)).arrayBuffer();const digest=[...new Uint8Array(await crypto.subtle.digest('SHA-256',audioBytes))].map(b=>b.toString(16).padStart(2,'0')).join('');if(digest!==audio.audioSHA256)throw Error('Narration bytes changed');vo.src=URL.createObjectURL(new Blob([audioBytes],{type:'audio/mpeg'}));vo.playbackRate=1;vo.volume=1;let raf=null;const play=document.getElementById('play'),seek=document.getElementById('seek'),clock=document.getElementById('clock'),message=document.getElementById('message');
  liveCaptions=await createLiveCaptions({picture:out.parentElement,media:vo,cues:captionTrack.cues,durationSeconds:audio.durationSeconds});if(liveCaptions)out.style.visibility='hidden';
  const stamp=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  const{Soundtrack}=await import('./soundtrack.js');const fx=new Soundtrack(vo,timeline,audio.durationSeconds);
  // Web Audio look-ahead must not wait for a potentially slow graphics RAF.
  // tick() is a no-op while paused/disabled; the page owns this timer's lifetime.
  setInterval(()=>fx.tick(),25);
  function tick(){liveCaptions?.sync();fx.tick();draw(Math.min(vo.currentTime,(project.durationFrames-1)/30));seek.value=vo.currentTime;clock.textContent=stamp(vo.currentTime)+' / '+stamp(audio.durationSeconds);if(!vo.paused)raf=requestAnimationFrame(tick);}
  play.onclick=async()=>{try{if(vo.paused){await fx.prepare();await vo.play();liveCaptions?.sync(true);play.textContent='Pause';tick();}else{vo.pause();liveCaptions?.sync(true);fx.stop();play.textContent='Play';cancelAnimationFrame(raf);paint(currentFrame);}}catch(e){message.textContent=e.message;}};
  const go=t=>{vo.pause();fx.stop();cancelAnimationFrame(raf);vo.currentTime=Math.max(0,Math.min(audio.durationSeconds,t));liveCaptions?.sync(true);play.textContent='Play';draw(Math.min(Math.max(0,t),(project.durationFrames-1)/30));seek.value=vo.currentTime;clock.textContent=stamp(vo.currentTime)+' / '+stamp(audio.durationSeconds);};
  seek.max=audio.durationSeconds;seek.oninput=()=>go(Number(seek.value));document.getElementById('start').onclick=()=>go(0);document.getElementById('sfx').onchange=e=>{fx.enabled=e.target.checked;if(!fx.enabled)fx.stop();};
  vo.addEventListener('ended',()=>{liveCaptions?.sync(true);fx.stop();play.textContent='Play';paint(project.durationFrames-1);});
  const ready=()=>{play.disabled=false;clock.textContent='0:00 / '+stamp(audio.durationSeconds);message.textContent='';window.reviewReady=true;};
  vo.addEventListener('loadedmetadata',ready);if(vo.readyState>=1)ready();
  vo.addEventListener('error',()=>{message.textContent='Narration could not load.';});
  renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();vo.pause();fx.stop();cancelAnimationFrame(raf);message.textContent='Graphics context lost. Reload to continue.';});
  window.mailReview={seek:go,pause:()=>go(vo.currentTime),state:()=>({time:vo.currentTime,playing:!vo.paused,voice:audio.voiceId,effectiveRate:audio.effectiveRateFactor,playerRate:vo.playbackRate,frame:currentFrame,sfx:fx.state()})};
 }
}catch(e){window.animationsError=String(e.stack||e);window.reviewError=window.animationsError;document.getElementById('message').textContent=window.animationsError;console.error(e);}
