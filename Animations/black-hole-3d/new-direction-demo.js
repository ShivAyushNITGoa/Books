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
const scene=new THREE.Scene();scene.background=new THREE.Color('#07101b');
const camera=new THREE.PerspectiveCamera(39,16/9,.1,500);camera.position.set(0,3.9,19);camera.lookAt(0,0,0);
scene.add(new THREE.AmbientLight(0xa4bad0,1.2));const sun=new THREE.DirectionalLight(0xffba7d,2.2);sun.position.set(5,7,8);scene.add(sun);
function random(i){let x=Math.sin(i*137.47+2.13)*43758.5453;return x-Math.floor(x)}
// True 3D star positions, fixed on a large sphere; no bitmap backgrounds.
const stars=[],colors=[];for(let i=0;i<1700;i++){let z=random(i*3+1)*2-1,a=random(i*3+2)*TAU,r=Math.sqrt(1-z*z),d=90+random(i*3+3)*65;stars.push(r*Math.cos(a)*d,z*d,r*Math.sin(a)*d);let k=.45+random(i+6000)*.5;colors.push(k*.8,k*.9,k);}
const starGeo=new THREE.BufferGeometry();starGeo.setAttribute('position',new THREE.Float32BufferAttribute(stars,3));starGeo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));scene.add(new THREE.Points(starGeo,new THREE.PointsMaterial({size:.38,vertexColors:true,sizeAttenuation:true})));
// Black sphere and accretion disk are art-directed geometry, not a physical
// black-hole surface or a ray-tracing calculation.
const sphere=new THREE.Mesh(new THREE.SphereGeometry(2.12,64,40),new THREE.MeshBasicMaterial({color:0x010307}));scene.add(sphere);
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
let dustPos=new Float32Array(300*3),dustCol=[];for(let i=0;i<300;i++){let k=.6+random(i+920)*.4;dustCol.push(k,k*(.42+random(i+20)*.35),k*.2);}let dustGeo=new THREE.BufferGeometry();dustGeo.setAttribute('position',new THREE.BufferAttribute(dustPos,3));dustGeo.setAttribute('color',new THREE.Float32BufferAttribute(dustCol,3));let dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({size:.11,vertexColors:true,transparent:true,opacity:.9,depthWrite:false}));dust.rotation.x=.10;scene.add(dust);
// One identifiable parcel traces an authored inward spiral in the close-up.
const parcel=new THREE.Mesh(new THREE.SphereGeometry(.085,12,8),new THREE.MeshBasicMaterial({color:0xffdfad}));scene.add(parcel);
const capData=(await fetch('./caption-draft.json').then(r=>{if(!r.ok)throw Error('Caption draft failed to load');return r.json()})).cues;
const audio=new Audio('./exports/black-hole-voice-score-sfx.mp3?v=sfx01');audio.preload='auto';const play=document.querySelector('#play'),seek=document.querySelector('#seek'),timeEl=document.querySelector('#time'),capButton=document.querySelector('#captions');let captionsOn=true,raf=0;
function line(points,color,width=2){ctx.beginPath();ctx.moveTo(...points[0]);for(let p of points.slice(1))ctx.lineTo(...p);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
function fillRound(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
function label(s,x,y,size,color,align='center',weight=600){ctx.fillStyle=color;ctx.font=`${weight} ${size}px system-ui,sans-serif`;ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.fillText(s,x,y);}
function glowingDot(x,y,r,color){let g=ctx.createRadialGradient(x,y,0,x,y,r*4);g.addColorStop(0,color);g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*4,0,TAU);ctx.fill();ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();}
function cockpit(t){
 // Foreground frame is a second plane; the field behind is real 3D geometry.
 const g=ctx.createLinearGradient(0,0,0,720);g.addColorStop(0,'#102331');g.addColorStop(1,'#050d16');ctx.fillStyle=g;
 ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(1280,0);ctx.lineTo(1172,80);ctx.lineTo(108,80);ctx.closePath();ctx.fill();
 ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(110,80);ctx.lineTo(155,527);ctx.lineTo(0,720);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(1280,0);ctx.lineTo(1170,80);ctx.lineTo(1125,527);ctx.lineTo(1280,720);ctx.closePath();ctx.fill();
 ctx.beginPath();ctx.moveTo(0,720);ctx.lineTo(155,527);ctx.quadraticCurveTo(640,615,1125,527);ctx.lineTo(1280,720);ctx.closePath();ctx.fill();
 line([[110,80],[155,527],[0,720]],'#476474',3);line([[1170,80],[1125,527],[1280,720]],'#476474',3);line([[110,80],[1170,80]],'#4b6876',3);
 for(let i=0;i<8;i++){fillRound(195+i*22,580+i*.3,12,3,1,i%3?'#466a76':'#dbac76');fillRound(950+i*21,580-i*.3,12,3,1,i%3?'#466a76':'#dbac76');}
 // The arcs are an imagined subjective impression, not calculated lensed sky.
 let q=smooth(65,69,t);if(q>0){ctx.save();ctx.globalAlpha*=q*.9;ctx.strokeStyle='#a8dce4';ctx.lineWidth=2;for(let j=0;j<3;j++){ctx.beginPath();ctx.arc(640,320,175+j*24,-1.15+j*.7,-.65+j*.7);ctx.stroke();ctx.beginPath();ctx.arc(640,320,175+j*24,1.95+j*.7,2.45+j*.7);ctx.stroke();}ctx.restore();}
}
function drawPath(t,glass){
 // Full-frame editorial schematic on a distinct light, calm surface.
 ctx.fillStyle='#e9ece6';ctx.fillRect(0,0,W,H);
 const dark='#132d3a',cyan='#347a87',amber='#c77745';
 let reveal=smooth(69.0,70.5,t),second=smooth(71.2,72.8,t);ctx.save();ctx.globalAlpha*=reveal;
 // One source, central lensing mass, and one observer anchor.
 glowingDot(212,320,5,'#c56e3c');ctx.fillStyle='#13202b';ctx.beginPath();ctx.arc(640,320,104,0,TAU);ctx.fill();
 ctx.fillStyle=dark;ctx.beginPath();ctx.moveTo(1064,320);ctx.lineTo(1044,311);ctx.lineTo(1044,329);ctx.closePath();ctx.fill();
 ctx.beginPath();ctx.moveTo(222,320);ctx.bezierCurveTo(365,320,432,199,640,194);ctx.bezierCurveTo(848,199,915,320,1041,320);ctx.strokeStyle=cyan;ctx.lineWidth=4;ctx.stroke();
 ctx.globalAlpha*=second;ctx.beginPath();ctx.moveTo(222,320);ctx.bezierCurveTo(365,320,432,441,640,446);ctx.bezierCurveTo(848,441,915,320,1041,320);ctx.strokeStyle=amber;ctx.lineWidth=4;ctx.stroke();ctx.restore();
 // One pulse follows each authored curve: movement shows direction, not a GR solution.
 if(t>=69){let q=((t-69)*.095)%1;function pt(side,q){let x,y;if(q<.5){let p=q*2,z=1-p;x=z*z*z*222+3*z*z*p*365+3*z*p*p*432+p*p*p*640;y=z*z*z*320+3*z*z*p*320+3*z*p*p*(320+side*121)+p*p*p*(320+side*126);}else{let p=(q-.5)*2,z=1-p;x=z*z*z*640+3*z*z*p*848+3*z*p*p*915+p*p*p*1041;y=z*z*z*(320+side*126)+3*z*z*p*(320+side*121)+3*z*p*p*320+p*p*p*320;}return [x,y]};ctx.save();ctx.globalAlpha*=reveal;glowingDot(...pt(-1,q),5,'#368a98');if(second>0){ctx.globalAlpha*=second;glowingDot(...pt(1,q),5,'#d9824b');}ctx.restore();}
 if(glass>0){ctx.save();ctx.globalAlpha*=glass;ctx.strokeStyle='#669da5';ctx.fillStyle='rgba(118,191,203,.16)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(640,160);ctx.bezierCurveTo(545,215,545,425,640,480);ctx.bezierCurveTo(735,425,735,215,640,160);ctx.fill();ctx.stroke();label('GLASS LENS',640,540,16,'#396c76');ctx.restore();}
 if(t>=80.89){let p=smooth(80.89,82.5,t);ctx.save();ctx.globalAlpha*=p;label(t<88.17?'GRAVITY BENDS THE PATH':'GRAVITATIONAL LENSING',640,535,20,dark,'center',700);ctx.restore();}
 label('SCHEMATIC · LIGHT PATHS ARE ILLUSTRATIVE',640,585,12,'#677e81','center',600);
}
function imageView(t){
 // Different 2.5D stage moves from paths to the observer's image.
 // Repeated arcs are symbols, not measured or ray-traced light.
 const g=ctx.createRadialGradient(640,320,30,640,320,800);g.addColorStop(0,'#193548');g.addColorStop(1,'#07111d');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.fillStyle='#02070b';ctx.beginPath();ctx.arc(640,320,105,0,TAU);ctx.fill();
 const q=smooth(88.2,91.5,t);ctx.strokeStyle='#73b7c2';ctx.lineWidth=5;ctx.beginPath();ctx.arc(640,320,160,-2.5,-.7);ctx.stroke();
 ctx.save();ctx.globalAlpha*=q;ctx.strokeStyle='#e4a36e';ctx.beginPath();ctx.arc(640,320,160,.6,2.4);ctx.stroke();ctx.restore();
 glowingDot(640+160*Math.cos(-1.6),320+160*Math.sin(-1.6),5,'#8ed5db');
 if(q>0){ctx.save();ctx.globalAlpha*=q;glowingDot(640+160*Math.cos(1.55),320+160*Math.sin(1.55),5,'#e5b083');ctx.restore();}
 label('ONE SOURCE · DIFFERENT APPARENT IMAGES',640,530,16,'#d9e3e0','center',650);
 label('ILLUSTRATIVE · NOT RAY-TRACED',640,568,11,'#a5b9be');
}
function captionLines(text){ctx.font='600 27px system-ui,sans-serif';let words=text.trim().split(/\s+/),all=words.join(' ');if(ctx.measureText(all).width<=940)return[all];let best=null;for(let i=1;i<words.length;i++){let a=words.slice(0,i).join(' '),b=words.slice(i).join(' '),wa=ctx.measureText(a).width,wb=ctx.measureText(b).width;if(wa<=940&&wb<=940&&(!best||Math.abs(wa-wb)<best.cost))best={lines:[a,b],cost:Math.abs(wa-wb)};}return best?.lines||[all];}
function caption(t){if(!captionsOn||t>=END)return;let cue=capData.find(c=>t>=c.start&&t<c.end);if(!cue)return;ctx.save();let lines=captionLines(cue.text),w=Math.max(...lines.map(x=>ctx.measureText(x).width))+38,h=lines.length*35+18,y=720-h-30;fillRound((1280-w)/2,y,w,h,4,'rgba(2,8,14,.90)');lines.forEach((l,i)=>label(l,640,y+30+i*35,27,'#fff','center',600));ctx.restore();}
function update3D(t){
 let close=smooth(106,112,t),macro=smooth(114,121,t);camera.position.set(mix(0,5.8,macro),mix(4.1,7.5,macro),mix(19,12,close)-macro*3);camera.lookAt(mix(0,1.4,macro),0,0);camera.updateProjectionMatrix();
 diskMat.uniforms.opacity.value=mix(.09,1,smooth(105,108,t));diskMat.uniforms.time.value=t;dust.visible=t>105;for(let i=0;i<300;i++){let r=2.45+((random(i*3+55)*5.2-(t-105)*.055)%5.2+5.2)%5.2,a=random(i*4+13)*TAU+t*(.06+.18/(r-1.5));dustPos[i*3]=r*Math.cos(a);dustPos[i*3+1]=(random(i+500)-.5)*.20;dustPos[i*3+2]=r*Math.sin(a);}dustGeo.attributes.position.needsUpdate=true;
 parcel.visible=t>=114.21;let radius=mix(5.8,3.1,smooth(114.21,122.89,t)),angle=2.25+(t-114.21)*.45;parcel.position.set(radius*Math.cos(angle),.07+radius*Math.sin(angle)*-.10,radius*Math.sin(angle));renderer.render(scene,camera);
}
function render(t){t=clamp(t,START,END);update3D(t);ctx.clearRect(0,0,W,H);
 // Overlapping fades preserve the visual anchor rather than abrupt slide cuts.
 const schematic=smooth(68.6,69.5,t)*(1-smooth(95.8,97.2,t));
 const cockpitOpacity=(1-smooth(68.6,69.5,t))+(smooth(95.8,97.2,t)*(1-smooth(105.6,107,t)));
 if(cockpitOpacity>0){ctx.save();ctx.globalAlpha=cockpitOpacity;cockpit(t);ctx.restore();}
 if(schematic>0){ctx.save();ctx.globalAlpha=schematic;let glass=smooth(74.7,76,t)*(1-smooth(78.8,80.2,t));drawPath(t,glass);ctx.restore();}
 const images=smooth(88.1,89.1,t)*(1-smooth(95.8,97.2,t));if(images>0){ctx.save();ctx.globalAlpha=images;imageView(t);ctx.restore();}
 if(t>=106.55&&t<114.21){let a=smooth(108.6,110,t)*(1-smooth(113.3,114.21,t));ctx.save();ctx.globalAlpha=a;label('ACCRETION DISK',640,145,18,'#f4d7b9','center',700);ctx.restore();}
 if(t>=106.55){ctx.save();ctx.globalAlpha=smooth(106.55,108,t);label('STYLIZED · NOT A SIMULATION',640,565,11,'rgba(220,224,218,.75)');ctx.restore();}
 caption(t);let relative=t-START;seek.value=relative;timeEl.textContent=`${Math.floor(relative/60)}:${String(Math.floor(relative%60)).padStart(2,'0')} / 1:00`;
 window.demoState={time:t,relative,mode:t<69?'cockpit':t<88.1?'schematic':t<97?'apparent-image':t<106.55?'cockpit':t<114.21?'disk':'gas',caption:captionsOn&&t<END?(capData.find(c=>t>=c.start&&t<c.end)?.text||null):null};return window.demoState;
}
function tick(){if(audio.currentTime>=END||audio.ended){audio.pause();audio.currentTime=END;render(END);return;}render(audio.currentTime);if(!audio.paused)raf=requestAnimationFrame(tick);}
play.onclick=async()=>{if(audio.paused){if(audio.currentTime<START||audio.currentTime>=END-.04)audio.currentTime=START;try{await audio.play();}catch(e){console.error('Playback failed',e);}}else audio.pause();};
audio.onplay=()=>{play.textContent='Pause';cancelAnimationFrame(raf);tick();};audio.onpause=()=>{play.textContent='Play';cancelAnimationFrame(raf);render(clamp(audio.currentTime,START,END));};audio.onended=()=>{play.textContent='Play';render(END)};
seek.oninput=()=>{let t=START+Number(seek.value);audio.currentTime=t;render(t);};capButton.onclick=()=>{captionsOn=!captionsOn;capButton.textContent=`Captions: ${captionsOn?'on':'off'}`;capButton.setAttribute('aria-pressed',String(captionsOn));render(START+Number(seek.value));};
document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.pause();});
audio.currentTime=START;window.demoDraw=render;window.demoAudio=audio;window.demoReady=true;render(START);
