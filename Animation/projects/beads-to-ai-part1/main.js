/**
 * From Beads to AI, part 1 (0:00 to 1:30). Engine: renderer, shot timeline, HUD.
 *
 * Everything is a pure function of time. window.setT(seconds) draws exactly one
 * frame, so frames can be rendered or sought in any order. The final render is
 * 2560x1440 (2K); add ?scale=0.5 for fast 1280x720 review frames.
 *
 * Query options for review only:
 *   ?t=12.5            draw at absolute time
 *   ?shot=ID&u=0.5     draw shot ID at fraction u of its length
 *   ?scale=0.5         preview scale (default 1 = 2560x1440)
 *   ?export=1          no interactive player
 */
import * as THREE from '../../engine/vendor/three.module.js';
import {sampleKeys} from '../../asset-library/camera/keyframes.js';
import {buildSets} from './sets/index.js';
import {SHOTS,TOTAL} from './shots.js';
import {SENTENCES} from './narration.js';

export const FPS=30,BASE_W=2560,BASE_H=1440;
const params=new URLSearchParams(location.search);
const SCALE=parseFloat(params.get('scale')||'1');
const W=Math.round(BASE_W*SCALE),H=Math.round(BASE_H*SCALE);
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=k=>{k=clamp(k);return k*k*(3-2*k);};

const canvas=document.getElementById('film');
canvas.width=W;canvas.height=H;
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(1);renderer.setSize(W,H,false);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;

/* Procedural studio environment so bronze, brass and glass have something to reflect. */
function buildEnvironment(){
  const env=new THREE.Scene();
  const dome=new THREE.Mesh(new THREE.SphereGeometry(50,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,
    uniforms:{},vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 p;void main(){vec3 top=vec3(.62,.72,.9),mid=vec3(.92,.86,.76),low=vec3(.18,.14,.11);float h=p.y;vec3 c=h>0.?mix(mid,top,smoothstep(0.,.8,h)):mix(mid,low,smoothstep(0.,-.5,h));gl_FragColor=vec4(c,1.);}'}));
  env.add(dome);
  const panel=(x,y,z,w,h,c,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m);};
  panel(-18,16,12,16,10,0xfff1d6,6);panel(20,10,-14,12,8,0xdfeaff,4);panel(0,30,0,24,24,0xffffff,2.5);
  const pm=new THREE.PMREMGenerator(renderer);const rt=pm.fromScene(env,.02);pm.dispose();return rt.texture;
}
const scene=new THREE.Scene();
scene.environment=buildEnvironment();
const camera=new THREE.PerspectiveCamera(40,W/H,.03,9000);scene.add(camera);

const ctx={THREE,renderer,scene,camera,W,H,params};
const sets=await buildSets(ctx);
for(const s of Object.values(sets)){s.group.visible=false;scene.add(s.group);}

/* ---------------------------------------------------------------- HUD */
const hud=document.createElement('canvas');hud.width=W;hud.height=H;
const hx=hud.getContext('2d');
const hudTex=new THREE.CanvasTexture(hud);hudTex.colorSpace=THREE.SRGBColorSpace;
const hudMesh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:hudTex,transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false}));
hudMesh.renderOrder=1000;hudMesh.frustumCulled=false;camera.add(hudMesh);
try{const f=new FontFace('Inter','url(../../engine/fonts/Inter.ttf)',{weight:'100 900'});await f.load();document.fonts.add(f);}catch{}
const U=H/1440;                    // all HUD sizes are authored at 1440 px height
const SANS='Inter,system-ui,sans-serif',MONO='"DejaVu Sans Mono",ui-monospace,monospace';

function wrapLines(c,text,maxW){const out=[];let line='';for(const w of text.split(' ')){const t=line?line+' '+w:w;if(c.measureText(t).width>maxW&&line){out.push(line);line=w;}else line=t;}out.push(line);return out;}
function drawSubtitle(t){
  const s=SENTENCES.find(x=>t>=x.s-.05&&t<=x.e+.35);if(!s)return;
  const a=Math.min(clamp((t-s.s+.05)/.18),clamp((s.e+.35-t)/.25));
  hx.save();hx.globalAlpha=a;hx.font=`600 ${40*U}px ${SANS}`;hx.textAlign='center';hx.textBaseline='alphabetic';
  const lines=wrapLines(hx,s.text,W*.62),lh=54*U;let y=H-110*U-(lines.length-1)*lh;
  hx.lineJoin='round';hx.lineWidth=9*U;hx.strokeStyle='rgba(6,8,12,.82)';hx.fillStyle='#f6f3ea';
  for(const l of lines){hx.strokeText(l,W/2,y);hx.fillText(l,W/2,y);y+=lh;}
  hx.restore();
}
function drawTitles(t){
  // main title
  let a=Math.min(clamp((t-29.5)/.7),clamp((32.7-t)/.6));
  if(a>0){
    hx.save();hx.globalAlpha=a;hx.textAlign='center';
    {const gr=hx.createRadialGradient(W/2,H/2,H*.1,W/2,H/2,H*.75);gr.addColorStop(0,'rgba(0,0,0,.62)');gr.addColorStop(1,'rgba(0,0,0,0)');hx.fillStyle=gr;hx.fillRect(0,0,W,H);}
    hx.fillStyle='#f3d9a4';hx.font=`500 ${28*U}px ${MONO}`;hx.fillText('A 3D DOCUMENTARY',W/2,H*.5-120*U);
    hx.fillStyle='#fff7e6';hx.font=`800 ${170*U}px ${SANS}`;hx.shadowColor='rgba(0,0,0,.6)';hx.shadowBlur=40*U;hx.fillText('From Beads to AI',W/2,H*.5+40*U);
    hx.shadowBlur=0;hx.fillStyle='#d6c7a4';hx.font=`400 ${44*U}px ${SANS}`;hx.fillText('The Incredible History of Computers',W/2,H*.5+130*U);
    hx.restore();
  }
  // chapter card
  a=Math.min(clamp((t-41.0)/.5),clamp((44.2-t)/.6));
  if(a>0){
    const lift=(1-a)*18*U;hx.save();hx.globalAlpha=a;
    {const gr=hx.createLinearGradient(0,0,W*.7,0);gr.addColorStop(0,'rgba(0,0,0,.7)');gr.addColorStop(1,'rgba(0,0,0,0)');hx.fillStyle=gr;hx.fillRect(0,0,W*.7,H*.5);}
    hx.fillStyle='#f2c26b';hx.font=`500 ${26*U}px ${MONO}`;hx.fillText('CHAPTER 01',120*U,170*U+lift);
    hx.fillStyle='#fff7e6';hx.font=`800 ${88*U}px ${SANS}`;hx.shadowColor='rgba(0,0,0,.55)';hx.shadowBlur=30*U;hx.fillText('The first computers',120*U,262*U+lift);
    hx.restore();
  }
}
function drawTransition(shot,lt){
  const tr=shot.trans;if(!tr||tr.type==='cut')return;
  const k=1-clamp(lt/tr.d);if(k<=0)return;
  const e=k*k;hx.fillStyle=tr.type==='flash'?`rgba(255,247,230,${e.toFixed(3)})`:`rgba(4,5,8,${e.toFixed(3)})`;hx.fillRect(0,0,W,H);
}
function fitHud(){const h=2*Math.tan(THREE.MathUtils.degToRad(camera.fov)/2);hudMesh.position.set(0,0,-1);hudMesh.scale.set(h*camera.aspect,h,1);}

/* ---------------------------------------------------------------- frame */
const shake=(t,amp)=>[Math.sin(t*1.7)*amp+Math.sin(t*3.1+1.3)*amp*.5,Math.sin(t*1.3+.4)*amp*.8+Math.sin(t*2.6)*amp*.4];
const _tgt=new THREE.Vector3();
let lastShot=null;
function shotAt(t){for(const s of SHOTS)if(t>=s.a&&t<s.b)return s;return SHOTS[SHOTS.length-1];}
function draw(t){
  t=clamp(t,0,TOTAL-1/FPS/2);
  const shot=params.has('shot')?SHOTS.find(s=>s.id===params.get('shot')):shotAt(t);
  if(params.has('shot')&&params.has('u'))t=shot.a+parseFloat(params.get('u'))*(shot.b-shot.a);
  const lt=t-shot.a,dur=shot.b-shot.a;
  for(const [k,s] of Object.entries(sets))s.group.visible=(k===shot.set);
  const S=sets[shot.set];
  scene.background=S.bg;scene.fog=S.fog||null;scene.environmentIntensity=S.env??1;renderer.toneMappingExposure=S.exposure??1;
  if(shot.bg){scene.background=new THREE.Color(shot.bg);scene.fog=shot.fog?new THREE.Fog(shot.bg,shot.fog[0],shot.fog[1]):null;}
  if(shot.env!=null)scene.environmentIntensity=shot.env;
  if(shot.exposure!=null)renderer.toneMappingExposure=shot.exposure;
  if(shot.update)shot.update(lt,lt/dur,sets,t);
  S.update(t,lt,shot);
  // camera
  const keys=shot.cam;
  const p=sampleKeys(keys,Math.min(lt,keys[keys.length-1][0]),1,3),q=sampleKeys(keys,Math.min(lt,keys[keys.length-1][0]),4,3),f=sampleKeys(keys,Math.min(lt,keys[keys.length-1][0]),7,1)[0];
  const sh=shake(t,shot.shake??.0025);
  camera.position.set(p[0]+sh[0],p[1]+sh[1],p[2]);_tgt.set(q[0],q[1],q[2]);camera.lookAt(_tgt);
  if(params.has('cam')){const v=params.get('cam').split(',').map(Number);camera.position.set(v[0],v[1],v[2]);camera.lookAt(v[3],v[4],v[5]);camera.fov=v[6]||40;}
  else camera.fov=f;
  camera.near=S.near??.03;camera.far=S.far??400;camera.updateProjectionMatrix();fitHud();
  // HUD
  hx.clearRect(0,0,W,H);
  if(shot.hud)shot.hud({c:hx,W,H,U,lt,u:lt/dur,t,sets,SANS,MONO,clamp,ease});
  drawTitles(t);drawSubtitle(t);drawTransition(shot,lt);
  const fadeOut=clamp((t-(TOTAL-.7))/.7);if(fadeOut>0){hx.fillStyle=`rgba(0,0,0,${ease(fadeOut).toFixed(3)})`;hx.fillRect(0,0,W,H);}
  hudTex.needsUpdate=true;
  renderer.render(scene,camera);
  window.frameInfo={t,shot:shot.id,set:shot.set,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,W,H};
  lastShot=shot;
}
window.setT=t=>draw(t);window.DURATION=TOTAL;window.FPS=FPS;window.SHOT_LIST=SHOTS.map(s=>({id:s.id,a:s.a,b:s.b,set:s.set}));
window.renderSafe=true;

if(!params.has('export')&&!params.has('t')&&!params.has('shot')){
  const play=document.getElementById('play'),scrub=document.getElementById('scrub'),out=document.getElementById('time');
  scrub.max=TOTAL;let playing=true,t=0,last=performance.now();
  const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  play.onclick=()=>{if(t>=TOTAL-.05){t=0;playing=true;}else playing=!playing;last=performance.now();};
  scrub.oninput=()=>{t=parseFloat(scrub.value)||0;};
  const tick=now=>{const dt=Math.min(.1,(now-last)/1000);last=now;if(playing){t+=dt;if(t>=TOTAL){t=TOTAL;playing=false;}}
    draw(t);scrub.value=t;out.textContent=fmt(t)+' / '+fmt(TOTAL);play.textContent=t>=TOTAL-.05?'Replay':playing?'Pause':'Play';requestAnimationFrame(tick);};
  requestAnimationFrame(tick);
}else draw(parseFloat(params.get('t')||'0'));
