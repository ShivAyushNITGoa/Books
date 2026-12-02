// Full-story 3D teaching models. Every layout and trajectory is an authored
// qualitative illustration, not a measured system or a view inside a hole.
import * as THREE from 'three';
const sat=x=>Math.max(0,Math.min(1,x));const mix=(a,b,t)=>a+(b-a)*t;const TAU=2*Math.PI;
export function makeFullExplainer(renderer){
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x030915);
 const camera=new THREE.PerspectiveCamera(38,16/9,.1,150);camera.position.set(0,0,18);camera.lookAt(0,0,0);
 scene.add(new THREE.HemisphereLight(0xbfe8ff,0x182432,1.5));const warm=new THREE.PointLight(0xffac72,50,80);warm.position.set(-2,5,8);scene.add(warm);
 const material=(c)=>new THREE.MeshBasicMaterial({color:c});const blue=material(0x7cd8ee),gold=material(0xffbf83),white=material(0xe7f4f6),dark=material(0x010306),muted=material(0x365668);
 const sphere=new THREE.SphereGeometry(1,24,16),box=new THREE.BoxGeometry(1,1,1),torus=new THREE.TorusGeometry(1,.025,8,96),cyl=new THREE.CylinderGeometry(1,1,1,16);
 const group=()=>{const g=new THREE.Group();scene.add(g);return g;};
 function add(g,geo,mat,p,s=[1,1,1]){const x=new THREE.Mesh(geo,mat);x.position.set(...p);x.scale.set(...s);g.add(x);return x;}
 function line(g,pts,color=0x7dd9ef,opacity=.75){const o=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map(a=>new THREE.Vector3(...a))),new THREE.LineBasicMaterial({color,transparent:true,opacity}));g.add(o);return o;}
 function arrow(g,x,y,dir,len,color){const a=new THREE.ArrowHelper(new THREE.Vector3(...dir).normalize(),new THREE.Vector3(x,y,.15),len,color,.20,.13);g.add(a);return a;}
 const stars=[];for(let i=0;i<700;i++){const h=x=>{let v=Math.sin(x*127.3+19)*43758.5453;return v-Math.floor(v)};let z=h(i+3)*2-1,a=h(i+20)*TAU,r=45;stars.push(r*Math.sqrt(1-z*z)*Math.cos(a),r*z,r*Math.sqrt(1-z*z)*Math.sin(a));}let bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(stars,3));scene.add(new THREE.Points(bg,new THREE.PointsMaterial({color:0x64889f,size:.075,transparent:true,opacity:.55})));
 // A vertical marker represents a boundary on a radial diagram: not a wall.
 const horizon=group();line(horizon,[[0,-2.4,0],[0,2.4,0]],0xfbc186,.95);for(let i=0;i<10;i++)line(horizon,[[-5,-2.15+i*.48,-.3],[5,-2.15+i*.48,-.3]],0x31576b,.20);
 const faller=new THREE.Group();horizon.add(faller);faller.position.set(-3,0,.1);
 const hSuit=new THREE.MeshStandardMaterial({color:0xc9dce1,roughness:.5,metalness:.25});
 add(faller,sphere,hSuit,[0,.36,0],[.20,.22,.18]);add(faller,sphere,material(0x1b4154),[0,.38,.16],[.15,.12,.05]);add(faller,box,hSuit,[0,0,0],[.35,.43,.21]);
 for(const side of [-1,1]){let arm=add(faller,cyl,hSuit,[side*.27,.04,0],[.055,.35,.055]);arm.rotation.z=side*.65;add(faller,cyl,hSuit,[side*.10,-.35,0],[.065,.36,.065]);}
 const fallHalo=add(horizon,torus,blue,[-3,0,0],[.65,.65,.65]);
 const future=new THREE.Group();horizon.add(future);for(let i=0;i<3;i++){let yy=-1.2+i*.75;line(future,[[.75,yy,0],[1.65,yy+.35,0],[3.1,yy+.45,0],[4.4,yy+.65,0]],i%2?0xffbe82:0x7fd8ed,.85);arrow(future,3.55,yy+.53,[1,.16,0],.65,i%2?0xffbe82:0x7fd8ed);}
 // Two locations with light packets moving from traveller to remote observer.
 const signals=group();const friend=add(signals,sphere,blue,[-4.2,0,0],[.29,.29,.29]);const traveller=add(signals,sphere,gold,[4.2,0,0],[.29,.29,.29]);line(signals,[[-3.75,0,0],[3.75,0,0]],0x799ead,.35);
 const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(181*3),3));const wc=[];for(let i=0;i<=180;i++){let u=i/180;wc.push(1,.82-.53*u,.85-.69*u);}wg.setAttribute('color',new THREE.Float32BufferAttribute(wc,3));const wave=new THREE.Line(wg,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.85}));signals.add(wave);
 const packets=[];for(let i=0;i<8;i++){const m=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:1});let p=add(signals,sphere,m,[0,0,.12],[.10,.10,.10]);packets.push(p);}
 const clocks=new THREE.Group();signals.add(clocks);const clockHand=[];for(const x of [-4.2,4.2]){add(clocks,torus,white,[x,1.55,0],[.55,.55,.55]);let hand=new THREE.Group();hand.position.set(x,1.55,.1);clocks.add(hand);add(hand,box,x<0?blue:gold,[0,.19,0],[.035,.37,.035]);clockHand.push(hand);}
 // A light-access example: a path must reach the traveller in time.
 const access=group();add(access,sphere,gold,[-4,1.1,0],[.22,.22,.22]);add(access,sphere,muted,[-4,-1.1,0],[.22,.22,.22]);add(access,sphere,blue,[4,0,0],[.31,.31,.31]);line(access,[[-3.6,1.1,0],[3.55,.15,0]],0x8bdced,.75);line(access,[[-3.6,-1.1,0],[1.4,-.45,0]],0x6a7f88,.5);const arriving=add(access,sphere,blue,[-3.6,1.1,.1],[.11,.11,.11]),late=add(access,sphere,muted,[-3.6,-1.1,.1],[.10,.10,.10]);
 // Body axis horizontal, feet toward the hole at right. Elongation and
 // compression are teaching exaggerations and not biomechanical predictions.
 const tides=group();add(tides,sphere,dark,[4,0,-.2],[1.1,1.1,1.1]);add(tides,torus,muted,[4,0,0],[1.16,1.16,1.16]);const body=new THREE.Group();body.position.set(-1,0,0);tides.add(body);
 const suit=new THREE.MeshStandardMaterial({color:0xc3d6dc,roughness:.55,metalness:.35});add(body,sphere,suit,[-.85,0,0],[.40,.40,.34]);add(body,sphere,material(0x1c4054),[-.90,.03,.29],[.28,.20,.08]);add(body,box,suit,[-.15,0,0],[.95,.58,.35]);for(const side of [-1,1]){let arm=add(body,cyl,suit,[-.10,side*.45,0],[.08,.60,.08]);arm.rotation.z=side*.8;let leg=add(body,cyl,suit,[.67,side*.18,0],[.10,.80,.10]);leg.rotation.z=Math.PI/2;}
 const pullFar=arrow(tides,-2.3,1.25,[1,0,0],.7,0x79d8f0),pullNear=arrow(tides,.85,1.25,[1,0,0],1.5,0xffbd82);const stretch=new THREE.Group();tides.add(stretch);arrow(stretch,-2.2,-.9,[-1,0,0],.8,0xffbc84);arrow(stretch,.4,-.9,[1,0,0],.8,0xffbc84);arrow(stretch,-1,1.65,[0,-1,0],.55,0x79d8f0);arrow(stretch,-1,-1.7,[0,1,0],.55,0x79d8f0);
 const mass=group();for(const [x,r] of [[-2.7,.55],[2.7,1.18]]){add(mass,sphere,dark,[x,0,0],[r,r,r]);add(mass,torus,x<0?gold:blue,[x,0,.1],[r*1.22,r*1.22,1]);}const sm=add(mass,sphere,white,[-4.0,0,.15],[.15,.15,.15]),lg=add(mass,sphere,white,[.9,0,.15],[.15,.15,.15]);
 // Limits of the classical model and unresolved quantum gravity.
 const limit=group();const central=add(limit,sphere,dark,[-2.65,0,0],[1,1,1]);const limitRim=add(limit,torus,gold,[-2.65,0,.1],[1.08,1.08,1]);const question=new THREE.Group();question.position.set(2.5,0,0);limit.add(question);add(question,torus,blue,[0,0,0],[1,1,1]);const dots=[];for(let i=0;i<36;i++){let a=i*2.39996,r=1.3+(i%4)*.18;dots.push(add(question,sphere,i%2?gold:blue,[r*Math.cos(a),r*Math.sin(a),0],[.045,.045,.045]));}
 // Symbolic information and predicted radiation. No particle-pair story or
 // asserted resolution of the information problem is implied.
 const info=group();const iblack=add(info,sphere,dark,[0,0,0],[1.18,1.18,1.18]);const irim=add(info,torus,gold,[0,0,.1],[1.24,1.24,1]);const inputA=add(info,box,blue,[-4,1,0],[.42,.42,.42]),inputB=add(info,box,gold,[-4,-1,0],[.42,.42,.42]);const radiation=[];for(let i=0;i<12;i++)radiation.push(add(info,sphere,i%2?gold:blue,[0,0,0],[.08,.08,.08]));
 const groups=[horizon,signals,access,tides,mass,limit,info];
 function mode(t){if((t>=141.28&&t<198.05)||(t>=530.06&&t<533.92))return 'horizon';if((t>=198.05&&t<258.4)||(t>=533.92&&t<538))return 'signals';if((t>=258.4&&t<271.36)||(t>=424.86&&t<448.97))return 'access';if((t>=274.64&&t<314.79)||(t>=538&&t<543.98))return 'tides';if(t>=314.79&&t<337.85)return 'mass';if((t>=345.4&&t<398.96)||(t>=543.98&&t<554.82))return 'limit';if(t>=457.79&&t<519.74)return 'information';return null;}
 function render(t){const m=mode(t);if(!m)return false;groups.forEach(g=>g.visible=false);camera.position.set(0,.5,18);camera.lookAt(0,0,0);
  if(m==='horizon'){horizon.visible=true;let q=t>=530?1:sat((t-141.28)/(182.5-141.28));faller.position.x=fallHalo.position.x=mix(-3,2,q);future.visible=t>=171.96&&t<198.05;faller.visible=fallHalo.visible=!future.visible;}
  if(m==='signals'){signals.visible=true;let local=t>=533?230+(t-533.92):t;const compare=local>=230.5;clocks.visible=compare;wave.visible=local>=217&&local<225;let wa=wg.attributes.position;for(let j=0;j<=180;j++){let u=j/180;wa.setXYZ(j,mix(3.75,-3.75,u),.38*Math.sin(TAU*(9*u-3*u*u)-local*3)*(1-.45*u),.12);}wa.needsUpdate=true;clockHand[1].rotation.z=-local*1.4;clockHand[0].rotation.z=-3*(1-Math.exp(-.18*Math.max(0,local-230.5)));const sent=[199,201,203,205,207,209,211,213],received=[200.5,202.8,205.3,208,210.9,214,217.4,221.2];packets.forEach((p,i)=>{const phase=(local-sent[i])/(received[i]-sent[i]);p.visible=local<230.5&&phase>=0&&phase<1;p.position.set(mix(3.75,-3.75,sat(phase)),.25*Math.sin(i*1.7),.12);p.material.color.setRGB(1,Math.max(.12,.83-i*.075),Math.max(.08,.68-i*.08));p.material.opacity=Math.max(.18,1-i*.10);});}
  if(m==='access'){access.visible=true;let q=(((t*.16)%1)+1)%1;arriving.position.set(mix(-3.6,3.55,q),mix(1.1,.15,q),.1);late.position.set(mix(-3.6,1.4,q),mix(-1.1,-.45,q),.1);}
  if(m==='tides'){tides.visible=true;let q=t>=538?sat((t-538)/5.98):sat((t-287.9)/16);body.scale.set(1+q*.7,1-q*.28,1-q*.28);pullFar.visible=pullNear.visible=t<287.9;stretch.visible=t>=287.9;}
  if(m==='mass'){mass.visible=true;let q=sat((t-316)/7),r=sat((t-328.75)/5);sm.position.x=mix(-4,-3.5,q);sm.scale.set(.15+q*.13,.15-q*.05,.15);lg.position.x=mix(.9,2,r);}
  if(m==='limit'){limit.visible=true;let q=t>=543.98?1:sat((t-349.93)/18);central.scale.setScalar(1-.74*q);limitRim.scale.setScalar(1.08-.8*q);question.rotation.z=t*.035;}
  if(m==='information'){info.visible=true;let q=sat((t-475.63)/5);inputA.position.x=inputB.position.x=mix(-4,-1.6,q);inputA.visible=inputB.visible=t<480.59;let evap=sat((t-491.24)/8);iblack.scale.setScalar(1.18*(1-.55*evap));irim.scale.setScalar(1.24*(1-.55*evap));radiation.forEach((p,i)=>{let a=i*2.39996,phase=(((t-484.38)*.12+i*.11)%1+1)%1,r=1.5+phase*2.6;p.position.set(Math.cos(a)*r,Math.sin(a)*r,.1);p.visible=t>=484.38;});}
  camera.updateProjectionMatrix();camera.updateMatrixWorld();renderer.setRenderTarget(null);renderer.clear();renderer.render(scene,camera);return true;
 }
 function labels(ctx,t){const m=mode(t);if(!m)return;ctx.save();ctx.textAlign='center';ctx.font='600 17px system-ui';ctx.fillStyle='#e7f1f4';const title=(x,y,s,c='#e7f1f4')=>{ctx.fillStyle=c;ctx.fillText(s,x,y);};ctx.font='600 16px system-ui';
  if(m==='horizon'){title(380,170,'OUTSIDE','#a8e3f1');title(640,155,'EVENT HORIZON','#ffd0a0');title(900,170,'INSIDE','#ffd0a0');title(640,472,t>=171.96&&t<198.05?'FUTURE PATHS GO INWARD':'BOUNDARY · NOT A SOLID WALL');}
  if(m==='signals'){title(330,190,t>=230.5?'RECEIVED SIGNALS':'DISTANT FRIEND','#a8e3f1');title(950,190,t>=230.5?'YOUR CLOCK':'FALLING TRAVELLER','#ffd0a0');title(640,465,t>=217&&t<225?'LONGER WAVELENGTH · REDDER':t<230.5?'SIGNALS ← DELAYED AND REDDER':'YOUR CLOCK TICKS NORMALLY');}
  if(m==='access'){title(325,200,'DISTANT EVENTS','#ffd0a0');title(955,200,'TRAVELLER','#a8e3f1');title(640,466,'ONLY LIGHT THAT ARRIVES CAN BE SEEN');}
  if(m==='tides'){title(285,185,'HEAD · FARTHER','#a8e3f1');title(700,185,'FEET · CLOSER','#ffd0a0');title(1000,250,'TOWARD THE HOLE →');title(470,475,t<287.9?'CLOSER PART: STRONGER PULL':'STRETCH LENGTHWISE · SQUEEZE SIDEWAYS');}
  if(m==='mass'){title(450,185,'SMALLER BLACK HOLE','#ffd0a0');title(830,185,'SUPERMASSIVE BLACK HOLE','#a8e3f1');title(640,475,t<323.01?'STRONG TIDES CAN BEGIN BEFORE THE HORIZON':'TIDES AT A LARGE HORIZON CAN BE WEAKER');}
  if(m==='limit'){title(440,180,t>=369.1&&t<384.66?'GRAVITY':'CLASSICAL MODEL','#ffd0a0');title(840,180,t>=369.1&&t<384.66?'QUANTUM PHYSICS':'WHAT REALLY HAPPENS?','#a8e3f1');title(640,475,t<369.1?'THE EQUATIONS REACH THEIR LIMIT':t<384.66?'HOW DO THESE THEORIES FIT TOGETHER?':'DEEPEST INTERIOR IS UNKNOWN');}
  if(m==='information'){title(640,160,t<475.63?'INFORMATION DESCRIBES A PHYSICAL STATE':t<484.38?'WHAT HAPPENS TO THAT INFORMATION?':t<499.14?'PREDICTED HAWKING RADIATION':'HOW IS INFORMATION PRESERVED?');title(640,475,t<484.38?'SYMBOLIC EXAMPLES':'ISOLATED HOLE · TIME GREATLY EXAGGERATED');}
  ctx.font='500 13px system-ui';ctx.fillStyle='#9cb6c2';ctx.fillText(m==='information'?'Conceptual illustration · not a particle model':'Schematic · not an interior camera view',640,95);ctx.restore();}
 function inspect(){return {modeVisible:groups.filter(g=>g.visible).length,shipShown:false,fall:faller.position.x,bodyScale:body.scale.toArray(),small:sm.position.x,large:lg.position.x,radiation:radiation.filter(p=>p.visible).length};}
 return {mode,render,labels,inspect};
}
