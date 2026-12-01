import * as THREE from 'three';
import {createStoryWorld} from './story-world.js';
import {createGraphics} from './graphics.js';
const [timeline,cues,beatSheet]=await Promise.all(['./timeline.json','./cues.json','./beats.json'].map(async url=>{const r=await fetch(url);if(!r.ok)throw Error(`Missing ${url}`);return r.json();})),canvas=document.getElementById('film');
const graphicsCanvas=document.getElementById('graphics'),drawGraphics=createGraphics(graphicsCanvas),beats=beatSheet.beats;
const cue=id=>cues.anchors[id].time;
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});renderer.setSize(canvas.width,canvas.height,false);renderer.setPixelRatio(1);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x02040b);const camera=new THREE.PerspectiveCamera(49,16/9,.035,1400);
scene.add(new THREE.AmbientLight(0x7286bc,1.0));const sun=new THREE.PointLight(0xffa55d,330,160,1.15);sun.position.set(4,4,3);scene.add(sun);const blue=new THREE.DirectionalLight(0x849be4,2.2);blue.position.set(-6,5,9);scene.add(blue);
let seed=184039;function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;}
const sphere=new THREE.SphereGeometry(1,36,24),box=new THREE.BoxGeometry(1,1,1),cylinder=new THREE.CylinderGeometry(1,1,1,18);
const m=(c,extra={})=>new THREE.MeshStandardMaterial({color:c,metalness:.55,roughness:.38,...extra});
const steel=m(0x8499aa),dark=m(0x293a50),gold=m(0xd89c57),white=m(0xd8e8ed),windowMat=m(0x52c9ff,{emissive:0x1f96ff,emissiveIntensity:1.4});
function shape(g,mat,p,s,parent=scene){const o=new THREE.Mesh(g,mat);o.position.set(...p);o.scale.set(...s);parent.add(o);return o;}
// Seeded points on a deep sphere, keeping every element in the same world.
const stars=new Float32Array(12000*3),colors=new Float32Array(stars.length);for(let i=0;i<12000;i++){let u=rand()*2-1,a=rand()*Math.PI*2,r=340+rand()*500,h=Math.sqrt(1-u*u);stars.set([r*h*Math.cos(a),r*u,r*h*Math.sin(a)],i*3);let c=new THREE.Color().setHSL(.52+rand()*.14,.15+rand()*.35,.55+rand()*.4);colors.set([c.r,c.g,c.b],i*3);}const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(stars,3));sg.setAttribute('color',new THREE.BufferAttribute(colors,3));
// Screen-space deflection is an artistic lensing cue, not a GR ray tracer.
// Only the background stars are displaced; the physical objects remain 3D.
const lensUniforms={center:{value:new THREE.Vector2()},strength:{value:0},aspect:{value:16/9}};
const starShader=new THREE.ShaderMaterial({uniforms:lensUniforms,vertexColors:true,transparent:true,depthWrite:false,vertexShader:`
 uniform vec2 center;uniform float strength;uniform float aspect;varying vec3 vColor;
 void main(){vColor=color;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.0);vec2 n=p.xy/p.w;vec2 d=n-center;d.x*=aspect;float r=length(d);float deflect=strength*exp(-r*r*3.5)/(r+0.13);vec2 v=normalize(d+vec2(.00001))*deflect;v.x/=aspect;p.xy+=v*p.w;gl_Position=p;gl_PointSize=clamp(950.0/p.w,1.1,3.0);}`,
 fragmentShader:`varying vec3 vColor;void main(){float r=length(gl_PointCoord-vec2(.5));float a=1.0-smoothstep(.15,.5,r);gl_FragColor=vec4(vColor,a);}`});
scene.add(new THREE.Points(sg,starShader));
// Black silhouette and a 3D disk: art-directed depiction, not ray-traced GR.
const hole=new THREE.Group();scene.add(hole);const horizon=shape(sphere,new THREE.MeshBasicMaterial({color:0x010105}),[0,0,0],[5,5,5],hole);
const dp=[],dc=[];for(let i=0;i<26000;i++){const r=5.65+Math.pow(rand(),1.7)*17,a=rand()*Math.PI*2,y=(rand()-.5)*(.08+r*.025);dp.push(Math.cos(a)*r,y,Math.sin(a)*r);const k=(r-5.65)/17,c=new THREE.Color().setHSL(.025+.08*(1-k),.8,.14+.36*(1-k)*rand());dc.push(c.r,c.g,c.b);}const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.Float32BufferAttribute(dp,3));dg.setAttribute('color',new THREE.Float32BufferAttribute(dc,3));
const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=32;const gx=glowCanvas.getContext('2d'),grad=gx.createRadialGradient(16,16,0,16,16,16);grad.addColorStop(0,'rgba(255,255,255,1)');grad.addColorStop(.25,'rgba(255,255,255,.7)');grad.addColorStop(1,'rgba(255,255,255,0)');gx.fillStyle=grad;gx.fillRect(0,0,32,32);const glow=new THREE.CanvasTexture(glowCanvas);
const disk=new THREE.Points(dg,new THREE.PointsMaterial({size:.35,map:glow,vertexColors:true,transparent:true,opacity:.58,blending:THREE.AdditiveBlending,depthWrite:false}));hole.add(disk);
// Smooth turbulent ribbons add depth between the physical disk particles.
// The colors and flow are art direction, not a radiative transfer simulation.
const gasUniforms={clock:{value:0}};
const gasMaterial=new THREE.ShaderMaterial({uniforms:gasUniforms,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:`varying vec2 pos;void main(){pos=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
 fragmentShader:`uniform float clock;varying vec2 pos;void main(){float r=length(pos);float a=atan(pos.y,pos.x);float inner=smoothstep(5.4,6.3,r);float outer=1.0-smoothstep(15.0,23.0,r);float lanes=.5+.5*sin(r*3.1-a*3.0+clock*.35+sin(a*5.0+clock*.2));float filaments=.5+.5*sin(r*10.0-a*9.0-clock*.28);float hot=1.0-smoothstep(6.0,15.0,r);vec3 color=mix(vec3(.55,.10,.015),vec3(1.0,.58,.18),hot);float alpha=inner*outer*(.025+.06*lanes+.035*filaments)*(0.5+hot);gl_FragColor=vec4(color,alpha);}`});
const gas=new THREE.Mesh(new THREE.RingGeometry(5.4,23,192,8),gasMaterial);gas.rotation.x=-Math.PI/2;hole.add(gas);
// Camera-facing luminous rim suggests lensed emission. This is art-directed
// and deliberately not labeled as a measured photon ring or GR simulation.
const rimMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,vertexShader:`varying vec2 q;void main(){q=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,fragmentShader:`varying vec2 q;void main(){float r=length(q);float core=exp(-pow((r-.399)/.006,2.0));float halo=exp(-pow((r-.403)/.045,2.0));float a=atan(q.y,q.x);float pulse=.7+.3*sin(a*2.0+1.4);gl_FragColor=vec4(vec3(1.0,.61,.26),min(.7,core*.48+halo*.07)*pulse);}`});
const rim=new THREE.Mesh(new THREE.PlaneGeometry(13.2,13.2),rimMat);hole.add(rim);
// A hand-authored spacecraft with hull panels, nacelles, windows and antenna.
const ship=new THREE.Group();scene.add(ship);shape(sphere,steel,[0,0,0],[1.05,.58,2.7],ship);shape(sphere,white,[0,.25,-1.1],[.72,.35,1.16],ship);shape(sphere,windowMat,[0,.52,-1.02],[.56,.08,.55],ship);shape(box,dark,[0,-.18,.45],[1.2,.4,1.7],ship);
for(const side of [-1,1]){shape(box,steel,[side*1.15,-.12,.52],[1.45,.10,1.35],ship);shape(cylinder,dark,[side*1.75,.04,.6],[.30,2.1,.30],ship).rotation.x=Math.PI/2;shape(cylinder,windowMat,[side*1.75,.04,1.72],[.22,.10,.22],ship).rotation.x=Math.PI/2;for(let j=0;j<4;j++)shape(box,gold,[side*(.47+j*.2),.15,.22],[.025,.035,1.1],ship);}
shape(cylinder,steel,[0,.7,.55],[.04,.65,.04],ship);shape(sphere,windowMat,[0,1.05,.55],[.08,.08,.08],ship);
// Layered seams, viewports, sensor plates and navigational lights reinforce
// the ship's silhouette at close range without using external models.
for(const side of [-1,1]){
 for(let j=0;j<9;j++){const z=-1.65+j*.42;shape(box,dark,[side*.77,.20,z],[.025,.05,.18],ship);shape(box,gold,[side*.82,-.08,z],[.025,.16,.04],ship);}
 for(let j=0;j<4;j++)shape(sphere,windowMat,[side*.83,.27,-.5+j*.4],[.035,.025,.055],ship);
 shape(box,dark,[side*1.38,.03,.44],[.65,.10,.65],ship);
 for(let j=0;j<5;j++)shape(box,gold,[side*(1.12+j*.14),.09,.44],[.025,.02,.58],ship);
 shape(sphere,new THREE.MeshBasicMaterial({color:side<0?0xff5060:0x76e8bd}),[side*1.9,.18,-.1],[.07,.07,.07],ship);
}
const exhaust=[];for(const x of [-1.75,1.75]){let e=shape(new THREE.ConeGeometry(.23,2.8,16,1,true),new THREE.MeshBasicMaterial({color:0x75bfff,transparent:true,opacity:.28,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}),[x,.04,3.1],[1,1,1],ship);e.rotation.x=Math.PI/2;exhaust.push(e);}
// A stylized falling figure visualizes tidal stretching; it is not an exact
// physical simulation, and no claim is made about the interior appearance.
const astronaut=new THREE.Group();scene.add(astronaut);shape(sphere,white,[0,1.0,0],[.42,.65,.26],astronaut);shape(sphere,white,[0,1.9,0],[.37,.42,.34],astronaut);shape(sphere,windowMat,[0,1.91,.30],[.27,.22,.08],astronaut);for(let side of [-1,1]){shape(cylinder,white,[side*.48,1.1,0],[.11,.8,.11],astronaut).rotation.z=side*.32;shape(cylinder,white,[side*.2,.05,0],[.12,1.1,.12],astronaut);}astronaut.visible=false;
const updateWorld=createStoryWorld(scene,ship,rand);
const labels=['THE WORST SPACE TRIP','A ONE-WAY DOOR','GRAVITATIONAL LENSING','THE ACCRETION DISK','THE EVENT HORIZON','THE DISTANT OBSERVER','TWO CLOCKS','TIDAL FORCES','THE SUPERMASSIVE CASE','WHERE THE MAP ENDS','CAN YOU SEE THE FUTURE?','NO COSMIC FAST-FORWARD','THE INFORMATION PARADOX','HAWKING RADIATION','YOUR FINAL DESTINATION'];
const captureCanvas=document.createElement('canvas');captureCanvas.width=canvas.width;captureCanvas.height=canvas.height;const captureContext=captureCanvas.getContext('2d');
// A test/render contract captures the 3D world and explanatory graphics from
// the same absolute audio time; this is not a video or approval by itself.
window.blackHoleCapture=(t,quality=.93)=>{update(t,true);captureContext.clearRect(0,0,canvas.width,canvas.height);captureContext.drawImage(canvas,0,0);captureContext.drawImage(graphicsCanvas,0,0);return captureCanvas.toDataURL('image/jpeg',quality);};
// Curved camera moves are absolute-time seekable, with no cuts between cues.
// Art-directed positions stay outside the stylized sphere; the interior is an
// explicitly illustrative overlay, not a simulated view past the horizon.
const key=[new THREE.Vector3(22,12,67),new THREE.Vector3(18,10,48),new THREE.Vector3(4,8,31),new THREE.Vector3(-18,9,30),new THREE.Vector3(-27,6,22),new THREE.Vector3(-28,10,22),new THREE.Vector3(-19,4,18),new THREE.Vector3(3,5,19),new THREE.Vector3(17,8,19),new THREE.Vector3(25,10,16),new THREE.Vector3(17,12,24),new THREE.Vector3(9,14,32),new THREE.Vector3(-8,18,34),new THREE.Vector3(-22,13,24),new THREE.Vector3(-11,8,29),new THREE.Vector3(14,13,48)];
const track=new THREE.CatmullRomCurve3(key,false,'centripetal');
// The craft has its own continuous trajectory, independent of the camera.
const vesselTrack=new THREE.CatmullRomCurve3([new THREE.Vector3(9,4,28),new THREE.Vector3(8,4,20),new THREE.Vector3(4,3,14),new THREE.Vector3(-3,3,12),new THREE.Vector3(-9,3,10),new THREE.Vector3(-9,3,9),new THREE.Vector3(-8,3,8),new THREE.Vector3(-3,3,8),new THREE.Vector3(4,3,9),new THREE.Vector3(9,4,9),new THREE.Vector3(6,4,10),new THREE.Vector3(4,4,12),new THREE.Vector3(-3,5,13),new THREE.Vector3(-8,4,11),new THREE.Vector3(-4,3,11),new THREE.Vector3(5,4,17)],false,'centripetal');
function update(t,render=true){const clips=timeline.clips;let i=clips.findIndex(c=>t>=c.start&&t<c.end);if(i<0)i=clips.length-1;const c=clips[i],u=Math.max(0,Math.min(1,(t-c.start)/(c.end-c.start))),p=(i+u)/clips.length;
 let bi=beats.findIndex(b=>t>=b.start&&t<b.end);if(bi<0)bi=t<beats[0].start?0:beats.length-1;const beat=beats[bi],previous=beats[Math.max(0,bi-1)];
 ship.position.copy(vesselTrack.getPointAt(Math.min(.99999,p)));const tangent=vesselTrack.getTangentAt(Math.min(.99999,p));ship.rotation.y=Math.atan2(tangent.x,tangent.z)+Math.PI;ship.rotation.z=.08*Math.sin(t*.2);
 const cp=track.getPointAt(Math.min(.99999,p));cp.add(new THREE.Vector3(.9*Math.sin(t*.11),.35*Math.sin(t*.15),.6*Math.cos(t*.11)));
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 const observer=smooth((t-cue('observer'))/4)*(1-smooth((t-(clips[6].start+3))/4));
 // Smoothly alternate establishing and ship-biased compositions without cuts;
 // the orbit and the ship remain separate paths in the same scene.
 const strengths={wide:.05,ship:.88,disk:.22,lens:.16,horizon:.25,observer:.10,clock:.78,tidal:.92,compare:.24,concept:.20,future:.14,information:.27,radiation:.27};
 const q=smooth((t-beat.start)/Math.min(2.8,(beat.end-beat.start)*.9)),intent=(strengths[previous.view]??.25)*(1-q)+(strengths[beat.view]??.25)*q;
 const emphasis=(.16+.60*intent+.16*(.5-.5*Math.cos(t*Math.PI/5)))*(1-observer*.85);const close=ship.position.clone().add(cp.clone().sub(ship.position).normalize().multiplyScalar(9));camera.position.copy(cp).lerp(close,.58*emphasis);
 const tgt=ship.position.clone().multiplyScalar(.15+.48*emphasis).lerp(new THREE.Vector3(-37,11,-3),observer*.72);camera.lookAt(tgt);camera.fov=49-7*emphasis+1.5*Math.sin(t*.16);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 const center=new THREE.Vector3(0,0,0).project(camera);lensUniforms.center.value.set(center.x,center.y);lensUniforms.strength.value=.06*smooth((t-cue('lensing'))/3)*(1-smooth((t-clips[3].end)/5));
 disk.rotation.y=t*.024;gasUniforms.clock.value=t;rim.quaternion.copy(camera.quaternion);exhaust.forEach((e,j)=>e.scale.y=.8+.22*Math.sin(t*2+j));
 const stretch=smooth((t-cue('tidal'))/3)*(1-smooth((t-(clips[8].start+15))/3));astronaut.visible=stretch>.01;astronaut.position.copy(ship.position).add(new THREE.Vector3(-1.8,-1,-1.2));astronaut.rotation.y=ship.rotation.y;astronaut.scale.set(1,1+smooth((t-cue('stretch'))/8)*1.4*stretch,1);
 const details=updateWorld(t,i,u,clips,cues.anchors);
 const conceptual=t>=cue('future')&&t<clips[13].end;
 let label=labels[i];if(i===5&&t<cue('observer'))label='NO ESCAPE';if(i===12&&t<cue('information'))label='THE BLACK HOLE MYSTERY';if(i===12&&t>=cue('radiation'))label='HAWKING RADIATION';
 const interior=smooth((t-cue('crossing'))/3)*(1-smooth((t-cue('observer'))/3))+smooth((t-(clips[6].start+7))/3)*(1-smooth((t-cue('future'))/3));
 if(render){renderer.render(scene,camera);drawGraphics(t,beat,Math.min(1,interior));}
 window.blackHoleInspect={clip:i+1,time:t,camera:camera.position.toArray(),rotation:camera.quaternion.toArray(),fov:camera.fov,ship:ship.position.toArray(),astronaut:astronaut.visible,lensing:lensUniforms.strength.value,observer,signals:details.signals,label,beat:bi,beatView:beat.view,beatText:beat.text,conceptual,interior};}
window.blackHolePose=t=>{update(t,false);return window.blackHoleInspect;};
const audio=new Audio('./exports/black-hole-voice-score.mp3?v=deep-01');audio.preload='metadata';const play=document.querySelector('#play'),sound=document.querySelector('#sound'),seek=document.querySelector('#seek'),select=document.querySelector('#clip'),time=document.querySelector('#time');seek.max=timeline.duration;timeline.clips.forEach((c,i)=>{const o=document.createElement('option');o.value=c.start;o.textContent=`${String(i+1).padStart(2,'0')} · ${labels[i]}`;select.append(o);});
function draw(t){t=Math.min(timeline.duration-.001,Math.max(0,t));update(t);seek.value=t;const i=timeline.clips.findIndex(c=>t>=c.start&&t<c.end);if(i>=0)select.value=timeline.clips[i].start;time.textContent=`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')} / ${Math.floor(timeline.duration/60)}:${String(Math.floor(timeline.duration%60)).padStart(2,'0')}`;}
let raf;function tick(){draw(audio.currentTime);if(!audio.paused)raf=requestAnimationFrame(tick);}play.onclick=async()=>{if(audio.paused)await audio.play();else audio.pause();};audio.onplay=()=>{play.textContent='Pause';cancelAnimationFrame(raf);tick();};audio.onpause=()=>{play.textContent='Play with audio';cancelAnimationFrame(raf);draw(audio.currentTime);};audio.onended=()=>{play.textContent='Replay';draw(0);};
sound.onclick=async()=>{const wasPlaying=!audio.paused,at=audio.currentTime,on=sound.getAttribute('aria-pressed')!=='true';audio.pause();audio.src=on?'./exports/black-hole-voice-score.mp3?v=deep-01':'./exports/narration-full.mp3?v=batch-02';audio.currentTime=at;sound.setAttribute('aria-pressed',String(on));sound.textContent=on?'Score on':'Voice only';if(wasPlaying)await audio.play();else draw(at);};
seek.oninput=()=>{audio.currentTime=Number(seek.value);draw(audio.currentTime);};select.onchange=()=>{audio.currentTime=Number(select.value);draw(audio.currentTime);};document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.pause();});window.blackHoleDraw=draw;window.blackHoleReady=true;draw(0);
