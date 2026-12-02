import * as THREE from 'three';
// A single, deterministic 60-second prototype, excerpted from the existing
// narration clock. The 3D scene and explanatory 2D layers are procedural.
// It is an artistic illustration, not a ray-traced spacetime simulation.
const START=62.89,END=122.89,LENGTH=END-START,W=1280,H=720,TAU=Math.PI*2;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const smooth=(a,b,v)=>{let q=clamp((v-a)/(b-a));return q*q*(3-2*q)};
const mix=(a,b,q)=>a+(b-a)*q;
const canvas=document.querySelector('#world'),overlay=document.querySelector('#graphics'),ctx=overlay.getContext('2d');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(1);renderer.setSize(960,540,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();scene.background=new THREE.Color('#030713');
const camera=new THREE.PerspectiveCamera(39,16/9,.1,500);camera.position.set(0,3.9,19);camera.lookAt(0,0,0);
scene.add(new THREE.HemisphereLight(0xb7d9f5,0x171a25,1.25));const sun=new THREE.DirectionalLight(0xffc68c,2.5);sun.position.set(2,5,-3);scene.add(sun);const cool=new THREE.DirectionalLight(0x8fb6d1,1.5);cool.position.set(-5,3,10);scene.add(cool);
function random(i){let x=Math.sin(i*137.47+2.13)*43758.5453;return x-Math.floor(x)}
// True 3D star positions, fixed on a large sphere; no bitmap backgrounds.
const stars=[],colors=[];for(let i=0;i<1700;i++){let z=random(i*3+1)*2-1,a=random(i*3+2)*TAU,r=Math.sqrt(1-z*z),d=90+random(i*3+3)*65;stars.push(r*Math.cos(a)*d,z*d,r*Math.sin(a)*d);let k=.45+random(i+6000)*.5;colors.push(k*.8,k*.9,k);}
const starGeo=new THREE.BufferGeometry();starGeo.setAttribute('position',new THREE.Float32BufferAttribute(stars,3));starGeo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));const glowCanvas=document.createElement('canvas');glowCanvas.width=64;glowCanvas.height=64;const gc=glowCanvas.getContext('2d'),gg=gc.createRadialGradient(32,32,0,32,32,32);gg.addColorStop(0,'rgba(255,255,255,1)');gg.addColorStop(.12,'rgba(255,255,255,.8)');gg.addColorStop(.38,'rgba(255,255,255,.16)');gg.addColorStop(1,'rgba(255,255,255,0)');gc.fillStyle=gg;gc.fillRect(0,0,64,64);const glowTexture=new THREE.CanvasTexture(glowCanvas);scene.add(new THREE.Points(starGeo,new THREE.PointsMaterial({size:1.05,vertexColors:true,map:glowTexture,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true})));
// An unobtrusive 3D dust band gives the camera a sense of depth.
const nebP=[],nebC=[];for(let i=0;i<1800;i++){let a=random(i+123)*TAU,r=65+random(i+973)*100;nebP.push(Math.cos(a)*r,(random(i+723)-.5)*17+Math.sin(a)*r*.16,Math.sin(a)*r);let k=.18+random(i+381)*.22;nebC.push(k*.60,k*.65,k);};let nebGeo=new THREE.BufferGeometry();nebGeo.setAttribute('position',new THREE.Float32BufferAttribute(nebP,3));nebGeo.setAttribute('color',new THREE.Float32BufferAttribute(nebC,3));scene.add(new THREE.Points(nebGeo,new THREE.PointsMaterial({size:4,map:glowTexture,vertexColors:true,transparent:true,opacity:.32,depthWrite:false,blending:THREE.AdditiveBlending})));
// Black sphere and accretion disk are art-directed geometry, not a physical
// black-hole surface or a ray-tracing calculation.
// A camera-facing graphic silhouette represents the apparent shadow, not a
// solid black-hole surface. It is composited above the artistic disk.
const sphere=new THREE.Mesh(new THREE.CircleGeometry(2.12,80),new THREE.MeshBasicMaterial({color:0x010307,transparent:true,depthTest:false,depthWrite:false}));sphere.renderOrder=3;scene.add(sphere);
const pos=[],col=[],idx=[];const segments=160,rings=48;
for(let j=0;j<=rings;j++){let u=j/rings,r=2.4+u*5.4;for(let i=0;i<=segments;i++){let a=i/segments*TAU;pos.push(r*Math.cos(a),0,r*Math.sin(a));let lum=(1-u)*.65+.15+random(i+Math.floor(j/3)*999)*.16;col.push(lum,lum*(.28+.31*u),lum*(.09+.13*u));}}
for(let j=0;j<rings;j++)for(let i=0;i<segments;i++){let k=j*(segments+1)+i;idx.push(k,k+segments+1,k+1,k+1,k+segments+1,k+segments+2);}
let diskGeo=new THREE.BufferGeometry();diskGeo.setIndex(idx);diskGeo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));diskGeo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));diskGeo.computeVertexNormals();
// Procedural flowing ribbons replace a flat solid disc. These patterns are
// authored, not a gas or radiative-transfer simulation.
let diskMat=new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,uniforms:{time:{value:0},opacity:{value:.1}},vertexShader:`varying vec3 vLocal; void main(){vLocal=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
 varying vec3 vLocal;uniform float time;uniform float opacity;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
 void main(){float r=length(vLocal.xz);float a=atan(vLocal.z,vLocal.x);float outer=1.-smoothstep(6.5,7.8,r);float inner=smoothstep(2.36,2.7,r);float wave=a*6.+r*3.2-time*.17;
 float n=noise(vec2(r*3.4,a*4.+time*.035))*0.55+noise(vec2(r*9.,a*13.-time*.06))*.25;
 float filament=pow(.5+.5*sin(wave+4.*n),8.);float stream=pow(.5+.5*sin(a*13.+r*6.+n*6.-time*.4),15.);
 float heat=clamp((7.8-r)/5.4,0.,1.);vec3 color=mix(vec3(.17,.045,.027),vec3(.95,.30,.085),heat);color+=vec3(1.,.60,.27)*(filament*.40+stream*.15+n*.28)*(.35+.65*heat);
 float alpha=(.14+.45*n+.26*filament+.17*stream)*outer*inner*opacity;gl_FragColor=vec4(color,alpha);
 }`});
let disk=new THREE.Mesh(diskGeo,diskMat);disk.rotation.x=.10;scene.add(disk);
// Independent, deterministic moving parcels reveal motion in actual 3D.
let dustPos=new Float32Array(300*3),dustCol=[];for(let i=0;i<300;i++){let k=.6+random(i+920)*.4;dustCol.push(k,k*(.42+random(i+20)*.35),k*.2);}let dustGeo=new THREE.BufferGeometry();dustGeo.setAttribute('position',new THREE.BufferAttribute(dustPos,3));dustGeo.setAttribute('color',new THREE.Float32BufferAttribute(dustCol,3));let dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({size:.22,map:glowTexture,vertexColors:true,transparent:true,opacity:.9,depthWrite:false,blending:THREE.AdditiveBlending}));dust.rotation.x=.10;scene.add(dust);
// One identifiable parcel traces an authored inward spiral in the close-up.
const parcel=new THREE.Mesh(new THREE.SphereGeometry(.085,12,8),new THREE.MeshBasicMaterial({color:0xffdfad}));scene.add(parcel);
// A single procedural 3D vessel grounds the opening. Its authored track,
// scale and illumination are art direction rather than a physical trajectory.
const ship=new THREE.Group();scene.add(ship);
const hull=new THREE.MeshStandardMaterial({color:0x8d9eaa,metalness:.72,roughness:.38});
const structure=new THREE.MeshStandardMaterial({color:0x263948,metalness:.7,roughness:.48});
const windowMat=new THREE.MeshStandardMaterial({color:0x0a1f2b,metalness:.85,roughness:.2});
const warmMetal=new THREE.MeshStandardMaterial({color:0xa97652,metalness:.72,roughness:.38});
const lamp=new THREE.MeshBasicMaterial({color:0x8cddf4});
const shipSphere=new THREE.SphereGeometry(1,24,16),shipBox=new THREE.BoxGeometry(1,1,1),shipCyl=new THREE.CylinderGeometry(1,1,1,20);
function part(geo,mat,pos,size,parent=ship){let m=new THREE.Mesh(geo,mat);m.position.set(...pos);m.scale.set(...size);parent.add(m);return m;}
part(shipSphere,hull,[0,0,0],[.58,.40,1.7]);part(shipSphere,structure,[0,.15,-.9],[.45,.28,.75]);part(shipSphere,windowMat,[0,.36,-1.02],[.34,.13,.47]);part(shipBox,structure,[0,-.18,.58],[.78,.25,1.34]);
for(let side of [-1,1]){
 part(shipBox,hull,[side*.84,-.05,.35],[.92,.12,.38]);let pod=part(shipCyl,structure,[side*1.36,-.04,.42],[.28,2.1,.28]);pod.rotation.x=Math.PI/2;
 for(const z of [-.54,1.39]){let rim=part(shipCyl,hull,[side*1.36,-.04,z],[.31,.10,.31]);rim.rotation.x=Math.PI/2;}
 let engine=part(shipCyl,lamp,[side*1.36,-.04,1.46],[.16,.03,.16]);engine.rotation.x=Math.PI/2;
 for(let j=0;j<7;j++)part(shipBox,warmMetal,[side*1.36,.24,-.4+j*.27],[.38,.016,.025]);
 part(shipBox,structure,[side*1.88,-.1,.3],[.48,.04,.75]);
 for(let j=0;j<4;j++)part(shipBox,hull,[side*(1.7+j*.12),-.07,.3],[.015,.02,.70]);
 let light=part(shipSphere,lamp,[side*2.1,-.07,.08],[.035,.035,.035]);light.material=lamp;
}
for(let i=0;i<8;i++)part(shipBox,hull,[-.30+i*.085,.40,.2],[.025,.015,.56]);
let mast=part(shipCyl,hull,[0,.58,.3],[.024,.65,.024]);part(shipSphere,lamp,[0,.92,.3],[.048,.048,.048]);ship.scale.setScalar(.65);
// Transparent additive glow sprites are generated by code, never image plates.
function sprite(color,size,x,y,z,opacity){const material=new THREE.SpriteMaterial({map:glowTexture,color,transparent:true,opacity,blending:THREE.AdditiveBlending,depthWrite:false});const o=new THREE.Sprite(material);o.position.set(x,y,z);o.scale.set(size,size,1);scene.add(o);return o;}
const diskGlow=sprite(0xef7136,12,0,0,0,.22);
// A deliberately artistic lensed arc suggests light from the disk behind the
// shadow. It is not a traced photon ring or the event horizon.
const arcs=[];for(let i=0;i<5;i++){let pts=[];for(let k=0;k<=80;k++){let a=Math.PI*k/80;pts.push(new THREE.Vector3(2.12*Math.cos(a),.1+(2.18+i*.055)*Math.sin(a),-.12-i*.035));}let curve=new THREE.CatmullRomCurve3(pts),m=new THREE.Mesh(new THREE.TubeGeometry(curve,80,.015+i*.006,5,false),new THREE.MeshBasicMaterial({color:i%2?0xffa263:0xffd49b,transparent:true,opacity:.08+i*.025,depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(m);arcs.push(m);}
const capData=(await fetch('./caption-draft.json').then(r=>{if(!r.ok)throw Error('Caption draft failed to load');return r.json()})).cues;
const audio=new Audio('./exports/black-hole-voice-score-sfx.mp3?v=sfx01');audio.preload='auto';const play=document.querySelector('#play'),seek=document.querySelector('#seek'),timeEl=document.querySelector('#time'),capButton=document.querySelector('#captions');let captionsOn=true,raf=0;
function line(points,color,width=2){ctx.beginPath();ctx.moveTo(...points[0]);for(let p of points.slice(1))ctx.lineTo(...p);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
function fillRound(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
function label(s,x,y,size,color,align='center',weight=600){ctx.fillStyle=color;ctx.font=`${weight} ${size}px system-ui,sans-serif`;ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.fillText(s,x,y);}
function glowingDot(x,y,r,color){let g=ctx.createRadialGradient(x,y,0,x,y,r*4);g.addColorStop(0,color);g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*4,0,TAU);ctx.fill();ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();}
function cockpit(t){
 // A near-field cockpit silhouette frames the 3D world, not a flat HUD.
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#172b38');g.addColorStop(.55,'#080f19');g.addColorStop(1,'#030910');
 ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(1280,0);ctx.lineTo(1150,68);ctx.quadraticCurveTo(640,5,130,68);ctx.closePath();ctx.fill();
 ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(130,68);ctx.lineTo(165,540);ctx.lineTo(0,720);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(1280,0);ctx.lineTo(1150,68);ctx.lineTo(1115,540);ctx.lineTo(1280,720);ctx.closePath();ctx.fill();
 ctx.beginPath();ctx.moveTo(0,720);ctx.lineTo(165,540);ctx.quadraticCurveTo(640,625,1115,540);ctx.lineTo(1280,720);ctx.closePath();ctx.fill();
 ctx.strokeStyle='rgba(139,185,201,.33)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(130,68);ctx.quadraticCurveTo(640,5,1150,68);ctx.lineTo(1115,540);ctx.stroke();
 // Seated pilot silhouette and softly illuminated instrument strip.
 ctx.fillStyle='#08131c';ctx.beginPath();ctx.ellipse(315,560,105,102,0,Math.PI,TAU);ctx.fill();ctx.beginPath();ctx.ellipse(315,499,41,52,-.08,0,TAU);ctx.fill();
 ctx.strokeStyle='#405b66';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(315,499,41,52,-.08,3.7,5.8);ctx.stroke();
 for(let i=0;i<12;i++){fillRound(550+i*23,598,13,3,1,i%4?'#496e77':'#edb578');}
}
function distortedStars(t){
 const fade=smooth(66.5,68,t)*(1-smooth(74.3,75.2,t));if(fade<=0)return;
 const centre=new THREE.Vector3(0,0,0).project(camera),edge=new THREE.Vector3(0,2.6,0).project(camera),cx=(centre.x*.5+.5)*W,cy=(-centre.y*.5+.5)*H,r=Math.abs(edge.y-centre.y)*H*.5;
 ctx.save();ctx.globalAlpha=fade;ctx.lineCap='round';for(let i=0;i<5;i++){let rad=r*(1.19+i*.18),angle=.5+i*1.15+t*.015;ctx.strokeStyle=i%2?'rgba(255,202,157,.52)':'rgba(161,222,237,.62)';ctx.shadowBlur=11;ctx.shadowColor=ctx.strokeStyle;ctx.lineWidth=2.2;ctx.beginPath();ctx.arc(cx,cy,rad,angle,angle+.33+i*.035);ctx.stroke();let a=angle+.18;glowingDot(cx+rad*Math.cos(a),cy+rad*Math.sin(a),2.5,i%2?'#ffdfb4':'#c3f1ff');}ctx.restore();
}
// Filmic overlays: a single luminous teaching gesture on top of the same 3D
// environment. Paths and sky distortions are illustrative, not calculated.
function cinematicRays(t){
 const fade=smooth(80.65,82,t)*(1-smooth(95.4,96.8,t));if(fade<=0)return;
 ctx.save();ctx.globalAlpha=fade;const cx=640,cy=300;
 const curves=[{s:-1,c:'#8acdd5'},{s:1,c:'#f1b781'}];
 for(let i=0;i<curves.length;i++){let {s,c}=curves[i],show=i===0?1:smooth(84.5,86.2,t);ctx.save();ctx.globalAlpha*=show;ctx.beginPath();ctx.moveTo(130,cy);ctx.bezierCurveTo(310,cy,390,cy+s*172,cx,cy+s*148);ctx.bezierCurveTo(890,cy+s*172,970,cy,1150,cy);ctx.strokeStyle=c;ctx.lineWidth=2.5;ctx.shadowBlur=14;ctx.shadowColor=c;ctx.stroke();ctx.restore();}
 glowingDot(130,cy,5,'#f9d39e');label('LIGHT PATHS · ILLUSTRATIVE',640,535,12,'rgba(223,232,230,.75)');ctx.restore();
}
function cinematicGlass(t){const f=smooth(74.79,76,t)*(1-smooth(78.9,80.1,t));if(f<=0)return;ctx.save();ctx.globalAlpha=f*.7;ctx.beginPath();ctx.moveTo(640,140);ctx.bezierCurveTo(524,195,524,415,640,470);ctx.bezierCurveTo(756,415,756,195,640,140);ctx.fillStyle='rgba(144,207,218,.07)';ctx.fill();ctx.strokeStyle='rgba(174,220,228,.55)';ctx.lineWidth=2;ctx.stroke();label('GLASS LENS · ANALOGY',640,528,12,'rgba(214,232,230,.8)');ctx.restore();}
function captionLines(text){ctx.font='600 27px system-ui,sans-serif';let words=text.trim().split(/\s+/),all=words.join(' ');if(ctx.measureText(all).width<=940)return[all];let best=null;for(let i=1;i<words.length;i++){let a=words.slice(0,i).join(' '),b=words.slice(i).join(' '),wa=ctx.measureText(a).width,wb=ctx.measureText(b).width;if(wa<=940&&wb<=940&&(!best||Math.abs(wa-wb)<best.cost))best={lines:[a,b],cost:Math.abs(wa-wb)};}return best?.lines||[all];}
function caption(t){if(!captionsOn||t>=END)return;let cue=capData.find(c=>t>=c.start&&t<c.end);if(!cue)return;ctx.save();let lines=captionLines(cue.text),w=Math.max(...lines.map(x=>ctx.measureText(x).width))+38,h=lines.length*35+18,y=720-h-30;fillRound((1280-w)/2,y,w,h,4,'rgba(2,8,14,.90)');lines.forEach((l,i)=>label(l,640,y+30+i*35,27,'#fff','center',600));ctx.restore();}
function update3D(t){
 // Camera cuts and subtle in-shot moves in one shared 3D world. Each cut
 // reframes the same ship, hole and disk rather than resetting their motion.
 let p=t-START,x,y,z,lookX=0,lookY=0,lookZ=0;
 if(t<66.53){x=-4.0+p*.14;y=1.7+p*.04;z=12.6-p*.20;lookX=-.9;lookY=.05;}
 else if(t<69.31){let q=t-66.53;x=-6.5+q*.18;y=1.1+q*.08;z=11.3-q*.12;lookX=-.7;lookY=.1;}
 else if(t<74.79){let q=t-69.31;x=.5+q*.10;y=2.4+q*.08;z=13.6-q*.15;}
 else if(t<80.89){let q=(t-74.79)/6.1;x=1+q*.5;y=3.0;z=15.4-q*.5;}
 else if(t<88.17){let q=(t-80.89)/7.28;x=2.0+q*.7;y=8.0;z=14.2-q*.7;}
 else if(t<96.73){let q=(t-88.17)/8.56;x=-3.2+q*1.3;y=2.1;z=13.5-q*.3;}
 else if(t<106.55){let q=(t-96.73)/9.82;x=.4+q*.35;y=3.2;z=16.2-q*.6;}
 else if(t<111.82){let q=(t-106.55)/5.27;x=2.2+q*1.1;y=1.9+q*.2;z=12.9-q*.9;}
 else if(t<114.21){let q=(t-111.82)/2.39;x=4.4+q*.5;y=5.0+q*.35;z=13.6-q*.3;}
 else{let q=smooth(114.21,122.89,t);x=mix(8.5,8.2,q);y=mix(1.7,1.0,q);z=mix(7.2,5.2,q);lookX=mix(5.3,4.2,q);lookZ=mix(3.2,2.5,q);}
 camera.position.set(x,y,z);camera.lookAt(lookX,lookY,lookZ);camera.updateProjectionMatrix();
 sphere.quaternion.copy(camera.quaternion);ship.position.set(-2.9+smooth(63,72,t)*.45,-.28,7-smooth(63,72,t)*1.1);ship.rotation.set(.04,.18+Math.sin(t*.15)*.03,-.09);ship.visible=t<75;
 diskMat.uniforms.opacity.value=mix(.44,1,smooth(105,108,t));diskMat.uniforms.time.value=t;diskGlow.material.opacity=mix(.10,.30,smooth(105,110,t));arcs.forEach((a,i)=>a.material.opacity=(.045+i*.024)*mix(.4,1,smooth(105,110,t)));
 dust.visible=t>105;for(let i=0;i<300;i++){let r=2.45+((random(i*3+55)*5.2-(t-105)*.055)%5.2+5.2)%5.2,a=random(i*4+13)*TAU+t*(.06+.18/(r-1.5));dustPos[i*3]=r*Math.cos(a);dustPos[i*3+1]=(random(i+500)-.5)*.20;dustPos[i*3+2]=r*Math.sin(a);}dustGeo.attributes.position.needsUpdate=true;
 parcel.visible=t>=114.21;let radius=mix(5.8,3.1,smooth(114.21,122.89,t)),angle=2.25+(t-114.21)*.45;parcel.position.set(radius*Math.cos(angle),.07+radius*Math.sin(angle)*-.10,radius*Math.sin(angle));renderer.render(scene,camera);
}
function render(t){t=clamp(t,START,END);update3D(t);ctx.clearRect(0,0,W,H);
 const windowView=smooth(96,97.5,t)*(1-smooth(105.5,107,t));if(windowView>0){ctx.save();ctx.globalAlpha=windowView;cockpit(t);ctx.restore();}
 distortedStars(t);cinematicGlass(t);cinematicRays(t);
 // Sparse cinematic vignette, not a repeated title card or a flat frame.
 let v=ctx.createRadialGradient(640,310,210,640,310,770);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.40)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H);
 if(t>=110.5&&t<114.21){ctx.save();ctx.globalAlpha=smooth(110.5,111.82,t)*(1-smooth(113.3,114.21,t));label('ACCRETION DISK',640,154,16,'#f4dfcc','center',700);ctx.restore();}
 if(t>=106.55){ctx.save();ctx.globalAlpha=smooth(106.55,108,t)*.7;label('STYLIZED · NOT A SIMULATION',640,565,11,'#d4dcd8');ctx.restore();}
 caption(t);let relative=t-START;seek.value=relative;timeEl.textContent=`${Math.floor(relative/60)}:${String(Math.floor(relative%60)).padStart(2,'0')} / 1:00`;
 window.demoState={time:t,relative,mode:t<75?'approach':t<81?'analogy':t<97?'light-paths':t<106.55?'cockpit':t<114.21?'disk':'gas',caption:captionsOn&&t<END?(capData.find(c=>t>=c.start&&t<c.end)?.text||null):null};return window.demoState;
}
function tick(){if(audio.currentTime>=END||audio.ended){audio.pause();audio.currentTime=END;render(END);return;}render(audio.currentTime);if(!audio.paused)raf=requestAnimationFrame(tick);}
play.onclick=async()=>{if(audio.paused){if(audio.currentTime<START||audio.currentTime>=END-.04)audio.currentTime=START;try{await audio.play();}catch(e){console.error('Playback failed',e);}}else audio.pause();};
audio.onplay=()=>{play.textContent='Pause';cancelAnimationFrame(raf);tick();};audio.onpause=()=>{play.textContent='Play';cancelAnimationFrame(raf);render(clamp(audio.currentTime,START,END));};audio.onended=()=>{play.textContent='Play';render(END)};
seek.oninput=()=>{let t=START+Number(seek.value);audio.currentTime=t;render(t);};capButton.onclick=()=>{captionsOn=!captionsOn;capButton.textContent=`Captions: ${captionsOn?'on':'off'}`;capButton.setAttribute('aria-pressed',String(captionsOn));render(START+Number(seek.value));};
document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.pause();});
audio.currentTime=START;window.demoDraw=render;window.demoAudio=audio;window.demoReady=true;render(START);
