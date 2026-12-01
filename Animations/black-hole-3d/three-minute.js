import * as THREE from 'three';

// First-minute visual study. World scale: Schwarzschild radius r_s = 1.
// The background traces non-rotating Schwarzschild photon trajectories in
// their orbital planes using a leapfrog integrator. The disk emission,
// exposure, starfield, spaceship and camera are art-directed approximations.
const canvas=document.querySelector('#film'),overlay=document.querySelector('#overlay');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(1);renderer.setSize(1280,720,false);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;renderer.autoClear=false;
const camera=new THREE.PerspectiveCamera(44,16/9,.025,1000),world=new THREE.Scene();
world.add(new THREE.HemisphereLight(0xa5c5ec,0x171521,1.1));
const key=new THREE.DirectionalLight(0xbad7fb,2.0);key.position.set(4,8,12);world.add(key);
const warm=new THREE.PointLight(0xff9e5e,36,130,1.5);warm.position.set(0,1,0);world.add(warm);
const dark=new THREE.MeshStandardMaterial({color:0x1b2938,roughness:.67,metalness:.62});
const metal=new THREE.MeshStandardMaterial({color:0x9caeb6,roughness:.48,metalness:.75});
const panels=new THREE.MeshStandardMaterial({color:0x586c7a,roughness:.65,metalness:.68});
const black=new THREE.MeshStandardMaterial({color:0x101c28,roughness:.4,metalness:.65});
const copper=new THREE.MeshStandardMaterial({color:0xab7654,roughness:.55,metalness:.8});
const emissive=new THREE.MeshBasicMaterial({color:0x8ed9ef});
const ship=new THREE.Group();world.add(ship);
function mesh(geo,mat,pos,scale,parent=ship){let o=new THREE.Mesh(geo,mat);o.position.set(...pos);o.scale.set(...scale);parent.add(o);return o;}
const box=new THREE.BoxGeometry(1,1,1),sphere=new THREE.SphereGeometry(1,24,16),cyl=new THREE.CylinderGeometry(1,1,1,20),torus=new THREE.TorusGeometry(1,.035,8,48);
// Functional modular vehicle: central pressure hull, paired engine pods,
// radiator structure, docking ring, inspection lights and surface paneling.
mesh(sphere,metal,[0,0,0],[.7,.47,2.05]);
mesh(sphere,dark,[0,.21,-1.12],[.5,.30,.88]);
mesh(sphere,black,[0,.44,-1.19],[.36,.12,.49]);
mesh(box,panels,[0,-.18,.56],[.95,.36,1.7]);
for(const s of [-1,1]){
 mesh(box,metal,[s*.92,-.05,.42],[1.1,.15,.45]);
 mesh(cyl,dark,[s*1.52,-.08,.60],[.32,2.55,.32]).rotation.x=Math.PI/2;
 mesh(cyl,metal,[s*1.52,-.08,-.55],[.35,.10,.35]).rotation.x=Math.PI/2;
 mesh(cyl,metal,[s*1.52,-.08,1.73],[.38,.18,.38]).rotation.x=Math.PI/2;
 mesh(cyl,black,[s*1.52,-.08,1.83],[.27,.06,.27]).rotation.x=Math.PI/2;
 mesh(cyl,emissive,[s*1.52,-.08,1.87],[.10,.03,.10]).rotation.x=Math.PI/2;
 for(let j=0;j<7;j++){mesh(box,copper,[s*1.52,.25,-.39+j*.34],[.45,.025,.035]);mesh(box,dark,[s*(.19+j*.11),.34,.20],[.025,.035,1.4]);}
 for(let j=0;j<5;j++){mesh(box,panels,[s*2.10+j*.07,-.13,.53],[.04,.018,1.13]);}
 mesh(box,metal,[s*2.25,-.14,.53],[.55,.025,.12]);
 mesh(sphere,new THREE.MeshBasicMaterial({color:s<0?0xff7054:0x7cfaec}),[s*2.42,-.10,.07],[.048,.048,.048]);
}
mesh(torus,metal,[0,0,1.85],[.50,.50,.50]);mesh(cyl,dark,[0,0,1.86],[.44,.16,.44]).rotation.x=Math.PI/2;
mesh(cyl,metal,[0,.65,.20],[.024,.75,.024]);mesh(sphere,emissive,[0,1.02,.20],[.05,.05,.05]);
for(let j=0;j<10;j++)mesh(box,metal,[-.44+j*.10,.48,.38],[.035,.028,.52]);

// 3-D camera and ship paths are independently defined in one world. Curves
// are evaluated from absolute time, so scrubbing and frame export agree.
const camPath=new THREE.CatmullRomCurve3([[13,6,64],[9,7,71],[14,8,57],[12,7,49],[6,4,40],[-7,2.5,35],[-16,4,32],[-12,10,28],[-2,14,25],[10,10,24]].map(v=>new THREE.Vector3(...v)),false,'centripetal');
const shipPath=new THREE.CatmullRomCurve3([[2,4,61],[1,4,54],[4,3.8,46],[4,3.5,39],[2.5,3.5,33],[1,3.4,29],[-3,3.5,27],[-2,3.6,24.5],[0,3.7,22.5],[2,3.8,20]].map(v=>new THREE.Vector3(...v)),false,'centripetal');
// Independent continuations with matching position and velocity at 60s.
// Interpolating in world space keeps the original first minute unchanged.
function continuation(first,points){
 const positions=[first.getPoint(1),...points.map(p=>new THREE.Vector3(...p))],dt=10;
 const velocities=positions.map((p,i)=>i===0?first.getPoint(1).sub(first.getPoint(1-1e-5)).divideScalar(60e-5):i===positions.length-1?p.clone().sub(positions[i-1]).divideScalar(dt):positions[i+1].clone().sub(positions[i-1]).divideScalar(2*dt));
 return t=>{let k=Math.min(5,Math.max(0,Math.floor((t-60)/dt))),u=THREE.MathUtils.clamp((t-(60+k*dt))/dt,0,1),u2=u*u,u3=u2*u;
  const p=positions[k].clone().multiplyScalar(2*u3-3*u2+1).addScaledVector(velocities[k],dt*(u3-2*u2+u)).addScaledVector(positions[k+1],-2*u3+3*u2).addScaledVector(velocities[k+1],dt*(u3-u2));
  const v=positions[k].clone().multiplyScalar((6*u2-6*u)/dt).addScaledVector(velocities[k],3*u2-4*u+1).addScaledVector(positions[k+1],(-6*u2+6*u)/dt).addScaledVector(velocities[k+1],3*u2-2*u);return {p,v};};
}
const cameraNext=continuation(camPath,[[18,9,26],[23,6,20],[26,3,10],[25,4,-2],[22,8,-13],[16,12,-22]]);
const shipNext=continuation(shipPath,[[4,3.5,19],[7,3.5,16],[9.5,3.5,11],[11,3.5,4],[10,3.5,-4],[7,3.5,-10]]);
// A second Hermite segment keeps both position and velocity continuous at
// 2:00. These remain authored exterior tracks, not computed spacecraft orbits.
function followOn(state,points){
 const positions=[state.p.clone(),...points.map(p=>new THREE.Vector3(...p))],dt=10;
 const velocities=positions.map((p,i)=>i===0?state.v.clone():i===positions.length-1?p.clone().sub(positions[i-1]).divideScalar(dt):positions[i+1].clone().sub(positions[i-1]).divideScalar(2*dt));
 return t=>{let k=Math.min(5,Math.max(0,Math.floor((t-120)/dt))),u=THREE.MathUtils.clamp((t-(120+k*dt))/dt,0,1),u2=u*u,u3=u2*u;
  const p=positions[k].clone().multiplyScalar(2*u3-3*u2+1).addScaledVector(velocities[k],dt*(u3-2*u2+u)).addScaledVector(positions[k+1],-2*u3+3*u2).addScaledVector(velocities[k+1],dt*(u3-u2));
  const v=positions[k].clone().multiplyScalar((6*u2-6*u)/dt).addScaledVector(velocities[k],3*u2-4*u+1).addScaledVector(positions[k+1],(-6*u2+6*u)/dt).addScaledVector(velocities[k+1],3*u2-2*u);return {p,v};};
}
const cameraThird=followOn(cameraNext(120),[[8,14,-25],[-1,12,-24],[-10,8,-22],[-16,5,-16],[-19,4,-8],[-20,6,2]]);
const shipThird=followOn(shipNext(120),[[3.5,3.5,-12],[-3,3.5,-11],[-8,3.5,-9],[-10,3.5,-5],[-10,3.5,1],[-8,3.5,6]]);
const uni={cameraWorld:{value:new THREE.Matrix4()},cameraPositionWorld:{value:new THREE.Vector3()},aspect:{value:16/9},tanHalfFov:{value:Math.tan(THREE.MathUtils.degToRad(44)/2)},clock:{value:0}};
const rayShader=new THREE.ShaderMaterial({uniforms:uni,depthWrite:false,depthTest:false,toneMapped:false,vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
fragmentShader:`
precision highp float;
varying vec2 vUv;uniform mat4 cameraWorld;uniform vec3 cameraPositionWorld;uniform float aspect;uniform float tanHalfFov;uniform float clock;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float skyNoise(vec2 p,float period){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float x0=mod(i.x,period),x1=mod(i.x+1.,period);return mix(mix(hash(vec2(x0,i.y)),hash(vec2(x1,i.y)),f.x),mix(hash(vec2(x0,i.y+1.)),hash(vec2(x1,i.y+1.)),f.x),f.y);}
vec3 sky(vec3 d){
 vec2 uv=vec2(atan(d.z,d.x)/6.2831853+.5,asin(clamp(d.y,-1.,1.))/3.14159265+.5);
 float gal=exp(-abs(d.y+.21*sin(atan(d.z,d.x)*2.)) * 9.);
 float dust=skyNoise(uv*vec2(57.,36.),57.)*.55+skyNoise(uv*vec2(130.,85.),130.)*.26+skyNoise(uv*vec2(280.,180.),280.)*.19;
 vec3 c=vec3(.0015,.003,.007)+gal*vec3(.014,.019,.028)*pow(dust,2.);
 vec2 grid=uv*vec2(540.,270.);vec2 id=floor(grid),f=fract(grid)-.5;float h=hash(id);
 vec2 off=vec2(hash(id+19.),hash(id+71.))-.5;float r=length(f-off*.75);float star=step(.985,h)*exp(-r*r*95.)*(.25+4.*pow((h-.985)/.015,3.));
 c+=star*mix(vec3(.58,.73,1.),vec3(1.,.81,.60),hash(id+13.));return c;
}
vec3 diskColor(vec3 p,vec3 direction){
 float r=length(p.xz),a=atan(p.z,p.x);float beta=sqrt(1./(2.*max(r-1.,2.)));
 vec3 orbit=normalize(vec3(-p.z,0.,p.x));float mu=dot(orbit,normalize(-direction));float g=sqrt(max(0.,1.-1./r))*sqrt(1.-beta*beta)/(1.-beta*mu);
 float spiral=a-1.6*log(r)+clock*.12/pow(r*.18,1.5);float grain=noise(vec2(r*4.,spiral*7.))*.55+noise(vec2(r*10.,spiral*15.))*.28+noise(vec2(r*20.,spiral*26.))*.17;
 float bands=.58+.42*sin(r*4.-spiral*3.+2.*grain);float thermal=pow(3./r,.75);
 vec3 hot=mix(vec3(1.,.18,.035),vec3(1.,.78,.43),clamp((thermal-.35)*1.5,0.,1.));
 float edge=smoothstep(3.,3.65,r)*(1.-smoothstep(10.8,12.,r));float intensity=edge*(.18+1.55*grain)*(0.55+.45*bands)*pow(3./r,1.3)*pow(g,3.);
 // Art-directed substructure, advected with the differentially rotating gas.
 // A gentle onset avoids a visual cut at the one-minute seam.
 float detail=smoothstep(60.,72.,clock);float turbulent=noise(vec2(r*2.4+sin(spiral*3.)*.6,spiral*8.));float knots=pow(max(0.,(turbulent-.52)*2.),3.);
 intensity*=1.+detail*(.24*(turbulent-.5)+1.4*knots);return hot*intensity*2.6;
}
void main(){
 vec2 screen=(vUv*2.-1.)*vec2(aspect,1.)*tanHalfFov;
 vec3 direction=normalize((cameraWorld*vec4(normalize(vec3(screen,-1.)),0.)).xyz);
 vec3 pos=cameraPositionWorld;float radius=length(pos);vec3 radial=pos/radius;float f=sqrt(max(.001,1.-1./radius));
 vec3 vel=radial*dot(direction,radial)+(direction-radial*dot(direction,radial))/f;
 float L=length(cross(pos,vel));float L2=L*L;vec3 light=vec3(0.);float transmission=1.;bool captured=false;
 // Spatial null-geodesic equation d²x/dλ² = -3 r_s L² x/(2 r⁵).
 // This omits spin and disk thickness; integration error grows near the critical orbit.
 for(int i=0;i<160;i++){
  float r=length(pos);if(r<1.015){captured=true;break;}if(r>125.&&dot(pos,vel)>0.)break;
  float h=clamp(r*mix(.055,.12,smoothstep(4.,15.,r)),.025,6.);vec3 acceleration=-1.5*L2*pos/pow(r,5.);vec3 halfV=vel+acceleration*(h*.5);vec3 next=pos+halfV*h;float nr=length(next);vec3 a2=-1.5*L2*next/pow(max(nr,.5),5.);vec3 nextV=halfV+a2*(h*.5);
  if(pos.y*next.y<0.){float q=pos.y/(pos.y-next.y);vec3 hit=mix(pos,next,q);float dr=length(hit.xz);if(dr>3.&&dr<12.){vec3 emission=diskColor(hit,halfV);float opacity=smoothstep(3.,3.7,dr)*(1.-smoothstep(11.,12.,dr))*.88;light+=transmission*emission;transmission*=1.-opacity;}}
  pos=next;vel=nextV;
 }
 if(!captured)light+=transmission*sky(normalize(vel));
 // Gentle exposure compression; no false opaque sphere at the horizon.
 light=1.-exp(-light*1.1);light=pow(max(light,0.),vec3(.82));
 float vig=1.-.22*dot(vUv-.5,vUv-.5);gl_FragColor=vec4(light*vig,1.);
}`});
const rayScene=new THREE.Scene(),screenScene=new THREE.Scene(),screenCamera=new THREE.OrthographicCamera(-1,1,1,-1,0,1),quad=new THREE.PlaneGeometry(2,2);
rayScene.add(new THREE.Mesh(quad,rayShader));
// Lower-resolution GR integration is upsampled; the vehicle remains full-res.
const target=new THREE.WebGLRenderTarget(800,450,{depthBuffer:false,stencilBuffer:false});target.texture.colorSpace=THREE.SRGBColorSpace;
screenScene.add(new THREE.Mesh(quad,new THREE.MeshBasicMaterial({map:target.texture,depthWrite:false,depthTest:false,toneMapped:false})));
const ctx=overlay.getContext('2d');
function fade(t,a,b,c,d){return Math.max(0,Math.min(1,(t-a)/(b-a),(d-t)/(d-c)));}
function typography(t){ctx.clearRect(0,0,1280,720);ctx.save();let a=fade(t,8.8,10.2,12.5,14);if(a>0){ctx.globalAlpha=a;ctx.fillStyle='#dce8ef';ctx.font='500 16px system-ui';ctx.letterSpacing='4px';ctx.fillText('THE APPROACH',54,96);ctx.font='600 40px system-ui';ctx.letterSpacing='2px';ctx.fillText('A BLACK HOLE',54,146);}
 a=fade(t,34,35.5,40,41.5);if(a>0){ctx.globalAlpha=a;ctx.fillStyle='#e5eff6';ctx.font='500 14px system-ui';ctx.letterSpacing='3px';ctx.fillText('01   /   THE ONE-WAY DOOR',54,655);}
 a=fade(t,84.5,86,91,92.5);if(a>0){ctx.globalAlpha=a;ctx.fillStyle='#e5eff6';ctx.font='500 14px system-ui';ctx.letterSpacing='3px';ctx.fillText('02   /   GRAVITATIONAL LENSING',54,655);}
 a=fade(t,111,112.5,117,119);if(a>0){ctx.globalAlpha=a;ctx.fillStyle='#e5eff6';ctx.font='500 14px system-ui';ctx.letterSpacing='3px';ctx.fillText('03   /   THE ACCRETION DISK',54,655);}
 a=fade(t,141,142.5,148.5,150);if(a>0){ctx.globalAlpha=a;ctx.fillStyle='#e5eff6';ctx.font='500 14px system-ui';ctx.letterSpacing='3px';ctx.fillText('04   /   THE EVENT HORIZON',54,655);}
 a=fade(t,151,152,157,158.5);if(a>0){ctx.globalAlpha=a;ctx.fillStyle='#d7e6f1';ctx.font='500 14px system-ui';ctx.letterSpacing='2px';ctx.fillText('THE DARK SHADOW IS NOT THE HORIZON',54,655);}
 ctx.restore();drawCausalDiagram(t);}
// Schematic radial null paths in Painlevé–Gullstrand coordinates for the
// non-rotating model: dr/dT = -sqrt(r_s/r) ± 1, r_s=c=1. This chart is
// pedagogical, not a simulated view from the falling spacecraft.
function drawCausalDiagram(t){
 const a=fade(t,157,161,176,180);if(a<=0)return;
 ctx.save();ctx.globalAlpha=a;const x=44,y=48,w=390,h=270;ctx.fillStyle='rgba(3,10,18,.90)';ctx.fillRect(x,y,w,h);ctx.strokeStyle='rgba(167,193,211,.35)';ctx.strokeRect(x+.5,y+.5,w-1,h-1);ctx.letterSpacing='1px';ctx.font='600 13px system-ui';ctx.fillStyle='#e3edf4';ctx.fillText('HORIZON CROSSING · SCHEMATIC',x+18,y+25);ctx.letterSpacing='0px';ctx.fillStyle='#9cb3c4';ctx.font='11px system-ui';ctx.fillText('RADIAL LIGHT PATHS · NON-ROTATING MODEL',x+18,y+43);
 const left=x+48,right=x+w-25,top=y+65,bottom=y+212,scale=(right-left)/2.1,hor=left+scale;
 ctx.fillStyle='rgba(73,127,162,.08)';ctx.fillRect(left,top,hor-left,bottom-top);ctx.strokeStyle='rgba(150,180,200,.24)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(left,top);ctx.lineTo(left,bottom);ctx.lineTo(right,bottom);ctx.stroke();
 ctx.setLineDash([4,4]);ctx.strokeStyle='rgba(246,196,143,.65)';ctx.beginPath();ctx.moveTo(hor,top);ctx.lineTo(hor,bottom);ctx.stroke();ctx.setLineDash([]);
 // Initial radii straddle the horizon; numerically integrate both future
 // radial null directions. Curves stop at r≈0 rather than crossing it.
 const markers=[];for(const r0 of [.76,1.,1.32,1.70])for(const outward of [true,false]){
  let r=r0;const color=outward?'rgba(255,190,113,.9)':'rgba(114,198,236,.78)',marker=1+Math.floor(((t-157)*.19+r0*.23)%1*99);ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=1.35;ctx.moveTo(left+r*scale,bottom);
  for(let j=1;j<=100;j++){const dT=.012;r+=(-Math.sqrt(1/Math.max(.001,r))+(outward?1:-1))*dT;if(r<=.02||r>=2.1)break;const px=left+r*scale,py=bottom+(top-bottom)*(j/100);ctx.lineTo(px,py);if(j===marker)markers.push([px,py,color]);}ctx.stroke();
 }
 // Moving markers indicate the future direction along each null path.
 for(const [px,py,color] of markers){ctx.fillStyle=color;ctx.beginPath();ctx.arc(px,py,2.4,0,Math.PI*2);ctx.fill();}
 ctx.fillStyle='#a3bacc';ctx.font='11px system-ui';ctx.fillText('FUTURE ↑',x+18,y+62);ctx.fillText('RADIUS →',right-58,bottom+16);ctx.fillText('INSIDE',left+14,bottom+16);ctx.fillStyle='#edbc88';ctx.fillText('HORIZON',hor-25,bottom+31);ctx.fillText('OUTGOING',x+18,y+254);ctx.fillStyle='#83d2ed';ctx.fillText('INGOING LIGHT',x+118,y+254);ctx.fillStyle='#92a7b7';ctx.fillText('NOT A VIEW INSIDE',x+250,y+254);ctx.restore();
}
const tmp=new THREE.Vector3(),look=new THREE.Vector3();
function update(t,render=true){t=Math.max(0,Math.min(180,t));const p=Math.min(1,t/60);
 const nextShip=t>120?shipThird(t):t>60?shipNext(t):null;ship.position.copy(nextShip?nextShip.p:shipPath.getPoint(p));const tangent=nextShip?nextShip.v:shipPath.getTangent(p);ship.rotation.y=Math.atan2(tangent.x,tangent.z)+Math.PI;ship.rotation.z=.025*Math.sin(t*.15);
 camera.position.copy(t>120?cameraThird(t).p:t>60?cameraNext(t).p:camPath.getPoint(p));let reveal=THREE.MathUtils.smoothstep(t,4.5,10.5);look.copy(ship.position).multiplyScalar(1-.65*reveal).add(tmp.set(0,0,0));camera.lookAt(look);camera.fov=t<=60?44-2*Math.sin(Math.PI*p):t<=120?44+2*Math.sin(Math.PI*(t-60)/60):44-2*Math.sin(Math.PI*(t-120)/60);camera.updateProjectionMatrix();camera.updateMatrixWorld();uni.cameraWorld.value.copy(camera.matrixWorld);uni.cameraPositionWorld.value.copy(camera.position);uni.tanHalfFov.value=Math.tan(THREE.MathUtils.degToRad(camera.fov)/2);uni.clock.value=t;
 if(render){renderer.setRenderTarget(target);renderer.clear();renderer.render(rayScene,screenCamera);renderer.setRenderTarget(null);renderer.clear();renderer.render(screenScene,screenCamera);renderer.clearDepth();renderer.render(world,camera);typography(t);}
 window.threeMinuteInspect={time:t,camera:camera.position.toArray(),rotation:camera.quaternion.toArray(),ship:ship.position.toArray(),shipYaw:ship.rotation.y,fov:camera.fov,diagramAlpha:fade(t,157,161,176,180)};}
window.threeMinutePose=t=>{update(t,false);return window.threeMinuteInspect;};
const composite=document.createElement('canvas');composite.width=1280;composite.height=720;const cctx=composite.getContext('2d');
window.threeMinuteCapture=(t,quality=.92)=>{update(t);cctx.clearRect(0,0,1280,720);cctx.drawImage(canvas,0,0);cctx.drawImage(overlay,0,0);return composite.toDataURL('image/jpeg',quality);};
const audio=new Audio('./exports/black-hole-voice-score.mp3?v=deep-01'),play=document.querySelector('#play'),seek=document.querySelector('#seek'),time=document.querySelector('#time');audio.preload='metadata';
function draw(t){t=Math.max(0,Math.min(180,t));update(t);seek.value=t;time.textContent=`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')} / 3:00`;}
let raf;function tick(){if(audio.currentTime>=180){audio.pause();audio.currentTime=180;draw(180);return;}draw(audio.currentTime);if(!audio.paused)raf=requestAnimationFrame(tick);}
play.onclick=async()=>{if(audio.paused){if(audio.currentTime>=180)audio.currentTime=0;await audio.play();}else audio.pause();};audio.onplay=()=>{play.textContent='Pause';cancelAnimationFrame(raf);tick();};audio.onpause=()=>{play.textContent='Play';cancelAnimationFrame(raf);draw(audio.currentTime);};seek.oninput=()=>{audio.currentTime=Number(seek.value);draw(audio.currentTime);};document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.pause();});window.threeMinuteDraw=draw;window.threeMinuteReady=true;draw(0);
