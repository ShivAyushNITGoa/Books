// Carrington-inspired WebGL -> Canvas composite. A project-local adapter keeps
// the frozen canvas-2d project/timeline descriptor readable by existing tooling;
// every scene pixel is perspective WebGL geometry, not projected Canvas polygons.
import {THREE} from './three-kit.js';
import {createContinuousWorld} from './continuous-world.js';
import {continuousCamera} from './continuous-direction.js';
import {shots} from './shot-plan.js';
const lerp=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),round=a=>a.map(x=>Math.round(x*1e8)/1e8);
export function legacyCameraState(s,frame,world){
 const track=s.camera.sharedTrack,u=Math.max(0,Math.min(1,(frame-track.startFrame)/(track.endFrame-track.startFrame-1)));
 // Nonzero endpoint speed and a single track across same-set shot boundaries.
 // Gentle one-way ease, never an alternating sine orbit or a per-shot restart.
 const q=.3*u+.7*(u*u*(3-2*u));
 const eye=lerp(...world.camera.eye,q),aim=lerp(...world.camera.aim,q),action=u*u*(3-2*u);
 // Subject-following dolly: the whole travel, not just its stationary set origin,
 // must remain visible inside a narrow portrait lens. No camera-facing billboards.
 let follow=0;if(s.kind==='cutaway')follow=-4.1+8.2*action;
 else if(s.kind==='alternatives')follow=-2+4*u;
 else if(['tube','mechanism'].includes(s.kind))follow=-1.15+2.3*action;
 else if(s.kind==='jam')follow=-.1;else if(s.kind==='repair')follow=.25;
 eye[0]+=follow*.8;aim[0]+=follow*.9;
 return {eye,aim,fov:48,track:track.id,u};
}
// Public camera API now reports the same absolute route used by live playback.
export function cameraState(s,frame){return continuousCamera(frame);}
export async function installThreePreview(config){
 const captureMode=new URLSearchParams(location.search).get('capture')==='1';
 const canvas=document.getElementById('out'),ctx=canvas.getContext('2d',{alpha:true});if(!ctx)throw Error('2D composite context unavailable');
 await document.fonts.ready;
 let softwareHint=false;if(!captureMode){const probe=document.createElement('canvas').getContext('webgl2');if(probe){const ext=probe.getExtension('WEBGL_debug_renderer_info');softwareHint=/swiftshader|llvmpipe|software/i.test(ext?probe.getParameter(ext.UNMASKED_RENDERER_WEBGL):'');probe.getExtension('WEBGL_lose_context')?.loseContext();}}
 const renderer=new THREE.WebGLRenderer({antialias:captureMode||!softwareHint,alpha:false,preserveDrawingBuffer:captureMode,powerPreference:'high-performance'});renderer.setPixelRatio(1);renderer.setSize(config.width,config.height,false);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info'),device=debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),software=/swiftshader|llvmpipe|software/i.test(device);
 let quality='auto',renderScale=1,lastFrame=0;
 if(!captureMode){renderer.domElement.id='view';renderer.domElement.setAttribute('aria-label','Live perspective 3D picture');canvas.parentElement.insertBefore(renderer.domElement,canvas);canvas.classList.add('live-overlay');}
 function chooseScale(){if(captureMode)return 1;if(quality==='native')return 1;if(quality==='economy')return .5;return software&&document.getElementById('vo')?.paused===false? .5:1;}
 function sizeFor(scale){if(renderScale===scale)return;renderScale=scale;renderer.setSize(Math.round(config.width*scale),Math.round(config.height*scale),false);}
 renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 let contextLost=false;renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();contextLost=true;window.animationsError='WebGL context lost; reload the preview. No flat fallback was substituted.';if(window.mailReview?.pause)window.mailReview.pause();else document.getElementById('vo')?.pause();const message=document.getElementById('message');if(message){message.textContent=window.animationsError;message.classList.add('error');}});
 const stage=new THREE.Scene();stage.background=new THREE.Color(0xbcc9bd);stage.fog=new THREE.Fog(0xbcc9bd,90,240);
 stage.add(new THREE.HemisphereLight(0xfff1d7,0x52616a,2));const key=new THREE.DirectionalLight(0xffdfb2,2.5);key.position.set(-35,100,65);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-110,right:110,top:90,bottom:-90,near:.1,far:260});key.shadow.bias=-.001;key.shadow.normalBias=.025;stage.add(key);const fill=new THREE.DirectionalLight(0xb5d5ff,1.1);fill.position.set(6,4,-2);stage.add(fill);
 const camera=new THREE.PerspectiveCamera(48,config.width/config.height,.04,320),duration=config.durationFrames/config.fps;
 const world=createContinuousWorld();stage.add(world.root);renderer.shadowMap.needsUpdate=true;
 let active,lastState,renderMs=0,compositeCopies=0;
 function pose(frame){
  active=shots.find(s=>frame>=s.startFrame&&frame<s.endFrame);world.update(frame);lastState=continuousCamera(frame);
  camera.position.fromArray(lastState.eye);camera.lookAt(new THREE.Vector3(...lastState.aim));camera.updateMatrixWorld(true);stage.updateMatrixWorld(true);
 }
 // The existing timed heading lines are the only on-picture text.
 // No brand, footer, technical caveat, beat counter or progress decoration.
 function hud(frame){
  const W=config.width,H=config.height;
  // Conventional lower-middle subtitles: centered, inside the bottom safe area,
  // with an outline instead of a banner covering the picture.
  const lineCount=active.headingLines.filter(Boolean).length;
  const firstBaseline=H*.82-(lineCount-1)*16.5;
  ctx.save();ctx.textAlign='center';ctx.textBaseline='alphabetic';
  ctx.fillStyle='#ffffff';ctx.strokeStyle='rgba(0,0,0,.88)';
  ctx.lineWidth=4;ctx.lineJoin='round';ctx.shadowColor='rgba(0,0,0,.6)';ctx.shadowBlur=4;
  for(let i=0;i<2;i++){
   const line=active.headingLines[i];if(!line)continue;
   ctx.font=`800 ${line.length>23?22:27}px Cap, sans-serif`;
   const y=firstBaseline+i*33;
   ctx.strokeText(line,W/2,y,W-64);ctx.fillText(line,W/2,y,W-64);
  }
  ctx.restore();
 }
 function paint(frame,{composite=captureMode,native=false}={}){
  pose(frame);sizeFor(native?1:chooseScale());const start=performance.now();renderer.render(stage,camera);renderMs=performance.now()-start;
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.clearRect(0,0,config.width,config.height);
  // Live: the GPU canvas is presented directly underneath transparent HUD.
  // Readback/compositing is intentionally restricted to explicit captures.
  if(composite){ctx.drawImage(renderer.domElement,0,0,config.width,config.height);compositeCopies++;}hud(frame);lastFrame=frame;
 }
 function draw(t,samples=1){if(!Number.isFinite(t)||t<0||t>=duration||samples!==1)throw Error('3D preview needs bounded absolute time and one sample');if(contextLost)throw Error('WebGL context lost');paint(Math.min(config.durationFrames-1,Math.floor(t*config.fps+1e-7)));}
 function inspect(frame){
  if(!Number.isSafeInteger(frame)||frame<0||frame>=config.durationFrames)throw Error('Invalid continuous-world inspection frame');
  pose(frame);return world.inspect(frame,camera);
 }
 function snapshot(frame){pose(frame);const rows=[['camera',...round(camera.matrixWorld.elements)],['world','one-persistent-postal-city'],['mode',active.mode]];world.root.traverse(o=>{if(o.isMesh)rows.push([o.name||o.type,...round(o.matrixWorld.elements),o.visible]);});return rows;}
 window.animations={version:1,style:config.style,backend:'three-webgl-continuous-city',duration,draw,inspect,snapshot,capture(t,samples=1){if(!Number.isFinite(t)||t<0||t>=duration||samples!==1)throw Error('Invalid native capture time');const f=Math.min(config.durationFrames-1,Math.floor(t*config.fps+1e-7));paint(f,{composite:true,native:true});const image=canvas.toDataURL('image/jpeg',.94);if(!captureMode)paint(f);return image;},cues(){return {dur:duration,events:[],beds:[],music:{on:false}};},setQuality(value){if(!['auto','native','economy'].includes(value))throw Error('Invalid quality');quality=value;paint(lastFrame);},threeState(){return {captureMode,softwareRenderer:software,quality,renderWidth:renderer.domElement.width,renderHeight:renderer.domElement.height,nativeWidth:config.width,nativeHeight:config.height,livePresentation:captureMode?'native-composite':'direct-WebGL-with-transparent-HUD',compositeCopies,device,kind:active?.kind,camera:lastState,renderMs,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,loadedWorlds:1,worldRoot:world.root.uuid,worldChildren:world.root.children.length,continuousWorld:true,renderer:renderer.getContext().getParameter(renderer.getContext().VERSION),colorSpace:'sRGB',toneMapping:'ACESFilmic',perspective:true};}};
 draw(0);window.animationsReady=true;
}
