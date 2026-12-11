/**
 * World A: a Greek workshop around 100 BC. Stone walls, a sunlit arched window,
 * a long bench, and the Antikythera mechanism with a gear train that really meshes.
 * Real scale: the mechanism is 34 cm wide, so macro shots sit a few centimetres away.
 */
import * as THREE from '../../../engine/vendor/three.module.js';
import {createCartoonCharacter} from '../../../asset-library/characters/cartoon-humanoid.js';
import {createParticleField} from '../../../asset-library/effects/particles.js';
import {TAU,clamp,lerp,ease,seg,rng,canvasTexture,stoneTexture,paverTexture,woodTexture,bronze,aged,brass,std,box,cyl,lathe,amphora,glowSprite,createGearTrain} from '../kit.js';

export const MECH={x:0,y:1.03,z:-1.5};      // world position of the mechanism centre
const TRAIN=[
  {id:'m',teeth:48,x:-.025,y:-.004,layer:0,omega:1},
  {id:'a',teeth:28,parent:'m',angle:38,layer:0},
  {id:'b',ride:'a',teeth:20,layer:1,phase:.3},
  {id:'c',teeth:36,parent:'b',angle:62,layer:1},
  {id:'d',ride:'c',teeth:16,layer:2,phase:.1},
  {id:'e',teeth:40,parent:'d',angle:-28,layer:2},
  {id:'f',teeth:30,parent:'m',angle:205,layer:0},
  {id:'g',ride:'f',teeth:22,layer:-1,phase:.2},
  {id:'h',teeth:34,parent:'g',angle:150,layer:-1},
  {id:'i',ride:'h',teeth:18,layer:-2,phase:.5},
  {id:'j',teeth:26,parent:'i',angle:255,layer:-2},
  {id:'k',teeth:24,parent:'e',angle:25,layer:2},
  {id:'l',teeth:22,parent:'c',angle:118,layer:1},
  {id:'n',teeth:32,parent:'f',angle:262,layer:0},
];

function skyTexture(){
  return canvasTexture(1024,512,(g,w,h)=>{
    const sky=g.createLinearGradient(0,0,0,h*.62);sky.addColorStop(0,'#5d8fd0');sky.addColorStop(.55,'#cfe0e8');sky.addColorStop(1,'#ffe3ad');
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    const sun=g.createRadialGradient(w*.68,h*.36,0,w*.68,h*.36,h*.35);sun.addColorStop(0,'rgba(255,248,214,1)');sun.addColorStop(.12,'rgba(255,236,170,.95)');sun.addColorStop(1,'rgba(255,220,150,0)');
    g.fillStyle=sun;g.fillRect(0,0,w,h);
    const r=rng(4);g.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<14;i++){g.beginPath();g.ellipse(r()*w,h*(.12+r()*.28),50+r()*90,8+r()*12,0,0,TAU);g.fill();}
    g.fillStyle='#6d8a8e';g.beginPath();g.moveTo(0,h*.6);for(let x=0;x<=w;x+=32)g.lineTo(x,h*(.56+Math.sin(x*.012)*.03+Math.sin(x*.031)*.015));g.lineTo(w,h*.64);g.lineTo(0,h*.64);g.fill();
    const sea=g.createLinearGradient(0,h*.62,0,h);sea.addColorStop(0,'#3b86a1');sea.addColorStop(1,'#1d5878');g.fillStyle=sea;g.fillRect(0,h*.62,w,h*.38);
    g.fillStyle='rgba(255,246,210,.5)';for(let i=0;i<90;i++)g.fillRect(w*.5+r()*w*.4,h*(.64+r()*.3),6+r()*28,2);
  });
}
function starChart(){
  return canvasTexture(768,512,(g,w,h)=>{
    g.fillStyle='#d9c79b';g.fillRect(0,0,w,h);const r=rng(11);
    for(let i=0;i<2600;i++){g.fillStyle=`rgba(70,48,22,${.06+r()*.1})`;g.fillRect(r()*w,r()*h,2,2);}
    g.strokeStyle='#5a3b1c';g.lineWidth=3;g.beginPath();g.arc(w/2,h/2,h*.42,0,TAU);g.stroke();g.beginPath();g.arc(w/2,h/2,h*.28,0,TAU);g.stroke();
    for(let i=0;i<12;i++){const a=i/12*TAU;g.beginPath();g.moveTo(w/2+Math.cos(a)*h*.28,h/2+Math.sin(a)*h*.28);g.lineTo(w/2+Math.cos(a)*h*.42,h/2+Math.sin(a)*h*.42);g.stroke();}
    g.fillStyle='#3a2410';for(let i=0;i<46;i++){const a=r()*TAU,d=r()*h*.4;g.beginPath();g.arc(w/2+Math.cos(a)*d,h/2+Math.sin(a)*d,2+r()*3,0,TAU);g.fill();}
    g.strokeStyle='#3a2410';g.lineWidth=2;for(let k=0;k<4;k++){g.beginPath();let a=r()*TAU,d=r()*h*.3+20;g.moveTo(w/2+Math.cos(a)*d,h/2+Math.sin(a)*d);for(let i=0;i<4;i++){a+=r()*.5;d+=r()*40;g.lineTo(w/2+Math.cos(a)*d,h/2+Math.sin(a)*d);}g.stroke();}
  });
}
function dialTexture(){
  return canvasTexture(1024,1024,(g,w,h)=>{
    const c=w/2;g.clearRect(0,0,w,h);
    const ring=(r0,r1,col)=>{g.fillStyle=col;g.beginPath();g.arc(c,c,r1,0,TAU);g.arc(c,c,r0,0,TAU,true);g.fill('evenodd');};
    ring(0,500,'#8f7440');ring(330,500,'#a88b4f');ring(150,330,'#9a7d46');
    g.strokeStyle='#2d2008';g.lineCap='round';
    for(let i=0;i<360;i++){const a=i/360*TAU,major=i%30===0,mid=i%5===0;g.lineWidth=major?5:mid?3:1.5;const r0=major?360:mid?410:440;
      g.beginPath();g.moveTo(c+Math.cos(a)*r0,c+Math.sin(a)*r0);g.lineTo(c+Math.cos(a)*488,c+Math.sin(a)*488);g.stroke();}
    for(let i=0;i<365;i++){const a=i/365*TAU,m=i%30===0;g.lineWidth=m?3:1.2;g.beginPath();g.moveTo(c+Math.cos(a)*(m?278:300),c+Math.sin(a)*(m?278:300));g.lineTo(c+Math.cos(a)*322,c+Math.sin(a)*322);g.stroke();}
    g.fillStyle='#2d2008';g.font='bold 34px serif';g.textAlign='center';g.textBaseline='middle';
    const sym='ΚΡΙΤΑΥΔΙΣΘΜΦΧ';for(let i=0;i<12;i++){const a=(i+.5)/12*TAU;g.save();g.translate(c+Math.cos(a)*395,c+Math.sin(a)*395);g.rotate(a+Math.PI/2);g.fillText(sym[i],0,0);g.restore();}
    g.lineWidth=2;for(let r=150;r<=330;r+=60){g.beginPath();g.arc(c,c,r,0,TAU);g.stroke();}
  });
}

export async function build(ctx){
  const {THREE:_}=ctx,group=new THREE.Group();
  /* ---- shell: floor, walls (with an arched window), beams ---- */
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(14,11),std('#b9a47c',.9,0,{map:paverTexture({repeat:[5,4]})}));
  floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;group.add(floor);
  const stone=stoneTexture({base:'#cdb994',seed:6,repeat:[1/4,1/3]});stone.repeat.set(.25,.34);
  const wallMat=std('#d4c19b',.95,0,{map:stone});
  const winW=1.9,winB=1.05,winT=3.3;
  const back=new THREE.Shape();back.moveTo(-7,0);back.lineTo(7,0);back.lineTo(7,5);back.lineTo(-7,5);back.closePath();
  const hole=new THREE.Path();hole.moveTo(-winW,winB);hole.lineTo(winW,winB);hole.lineTo(winW,winT);hole.absarc(0,winT,winW,0,Math.PI,false);hole.lineTo(-winW,winB);back.holes.push(hole);
  const backWall=new THREE.Mesh(new THREE.ExtrudeGeometry(back,{depth:.45,bevelEnabled:false}),wallMat);backWall.position.set(0,0,-5.2);backWall.castShadow=backWall.receiveShadow=true;group.add(backWall);
  const sideShape=new THREE.Shape();sideShape.moveTo(-5.5,0);sideShape.lineTo(5.5,0);sideShape.lineTo(5.5,5);sideShape.lineTo(-5.5,5);
  const left=new THREE.Mesh(new THREE.ExtrudeGeometry(sideShape,{depth:.45,bevelEnabled:false}),wallMat);left.rotation.y=Math.PI/2;left.position.set(-7,0,.3);left.receiveShadow=left.castShadow=true;group.add(left);
  const right=left.clone();right.position.set(7,0,.3);right.rotation.y=-Math.PI/2;right.position.x=7.45;group.add(right);
  const woodDark=std('#4a3220',.8,0,{map:woodTexture({base:'#4a3220',repeat:[4,1]})});
  for(let i=-3;i<=3;i++)group.add(box(.28,.3,11,woodDark,i*2,4.82,0));
  group.add(box(14,.12,11,std('#6b4a2f',.85,0,{map:woodTexture({base:'#6b4a2f',repeat:[6,5],plank:true})}),0,5.03,0));
  // sky behind the window
  const sky=new THREE.Mesh(new THREE.PlaneGeometry(40,20),new THREE.MeshBasicMaterial({map:skyTexture(),toneMapped:false}));sky.position.set(0,6,-14);group.add(sky);
  // stone sill and arch trim
  group.add(box(winW*2+.5,.16,.7,std('#e3d6b6',.9),0,winB-.05,-5.0));
  const arch=new THREE.Mesh(new THREE.TorusGeometry(winW+.08,.09,8,28,Math.PI),std('#e3d6b6',.9));arch.position.set(0,winT,-4.76);group.add(arch);

  /* ---- light ---- */
  const sun=new THREE.DirectionalLight(0xffe2b0,4.4);sun.position.set(-3.5,5.6,-7.5);sun.target.position.set(0,.9,-1.6);
  sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.5,far:30});sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;
  group.add(sun,sun.target);
  group.add(new THREE.HemisphereLight(0xffe9c8,0x6b5338,.85));
  const lampLight=new THREE.PointLight(0xffa14a,3,5,1.6);lampLight.position.set(1.35,1.18,-1.3);lampLight.castShadow=false;group.add(lampLight);
  // volumetric shafts: stacked additive quads from the window to the floor
  const shaftTex=canvasTexture(64,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,230,170,.55)');gr.addColorStop(1,'rgba(255,230,170,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);const e=g.createLinearGradient(0,0,w,0);e.addColorStop(0,'rgba(0,0,0,1)');e.addColorStop(.25,'rgba(0,0,0,0)');e.addColorStop(.75,'rgba(0,0,0,0)');e.addColorStop(1,'rgba(0,0,0,1)');g.globalCompositeOperation='destination-out';g.fillStyle=e;g.fillRect(0,0,w,h);});
  const shafts=[];
  for(let i=0;i<5;i++){
    const m=new THREE.Mesh(new THREE.PlaneGeometry(.8,6.4),new THREE.MeshBasicMaterial({map:shaftTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.5,side:THREE.DoubleSide,fog:false}));
    m.position.set(-1.7+i*.8-1.0,2.6,-3.2);m.rotation.set(-.62,.0,.18);shafts.push(m);group.add(m);
  }
  const dust=createParticleField(group,{kind:'dust',count:420,seed:21,spread:[7,3.4,6.4],speed:.5,wind:[.12,.02,.05],size:.018,opacity:.65,color:0xfff0c8});
  dust.points.position.set(-1,1.4,-2.4);

  /* ---- furniture ---- */
  const bench=new THREE.Group();bench.position.set(0,0,-1.55);
  const top=box(3.4,.1,1.15,std('#7b5a38',.7,0,{map:woodTexture({base:'#7b5a38',repeat:[2,1],plank:true})}),0,.9,0);bench.add(top);
  for(const sx of [-1.5,1.5])for(const sz of [-.45,.45])bench.add(box(.12,.88,.12,woodDark,sx,.44,sz));
  bench.add(box(3.0,.06,.9,woodDark,0,.28,0));group.add(bench);
  // oil lamp
  const lamp=new THREE.Group();lamp.position.set(1.35,.95,-1.3);
  lamp.add(lathe([[0,0],[.035,0],[.06,.02],[.065,.045],[.04,.06],[0,.062]],{material:aged()}));
  const spout=cyl(.012,.012,.07,aged(),.065,.05,0,8);spout.rotation.z=-1.1;lamp.add(spout);
  const flame=glowSprite(0xffc060,.16,1);flame.position.set(.1,.085,0);lamp.add(flame);
  const flameCore=glowSprite(0xfff1c8,.07,1);flameCore.position.copy(flame.position);lamp.add(flameCore);group.add(lamp);
  // scrolls, tools, blanks
  const papyrus=std('#d8c58f',.9);
  for(let i=0;i<4;i++){const s=cyl(.03,.03,.34,papyrus,-1.25+i*.07,.98+(i%2)*.0,-1.2+i*.04,12);s.rotation.z=Math.PI/2;s.rotation.y=.2*i;group.add(s);}
  const sheet=box(.5,.004,.34,std('#e2d3a4',.9),-1.1,.953,-1.75);sheet.rotation.y=.2;group.add(sheet);
  for(let i=0;i<5;i++){const r=.02+i*.006;const blank=cyl(r,r,.003,bronze(),.55+i*.08,.956,-1.15-i*.02,20);group.add(blank);}
  const hammer=new THREE.Group();hammer.add(cyl(.008,.008,.22,std('#6b4a2f',.8),0,0,0,8));const hh=box(.07,.03,.03,std('#5a5a5e',.5,1),0,.11,0);hammer.add(hh);hammer.position.set(-.7,.97,-1.05);hammer.rotation.set(Math.PI/2,0,.5);group.add(hammer);
  const caliper=new THREE.Group();for(const s of [-1,1]){const l=box(.012,.2,.004,aged(),s*.03,0,0);l.rotation.z=s*.18;caliper.add(l);}caliper.position.set(-.35,.97,-1.05);caliper.rotation.x=-Math.PI/2;group.add(caliper);
  const ink=lathe([[0,0],[.03,0],[.032,.035],[.02,.05],[.02,.06]],{material:std('#2c2018',.4)});ink.position.set(-1.45,.95,-1.7);group.add(ink);
  // stool + amphorae + shelves
  group.add(cyl(.22,.2,.46,std('#6b4a2f',.85),.1,.23,-2.55,14));
  [[-5.4,-4.2,1.2],[-5.0,-3.9,.95],[5.6,-4.1,1.15],[5.2,-4.4,.9],[-5.6,.6,1.05]].forEach(([x,z,h],i)=>{const a=amphora({height:h,color:['#b8663a','#a85a34','#c07646'][i%3]});a.position.set(x,0,z);a.rotation.y=i;group.add(a);});
  const shelves=new THREE.Group();shelves.position.set(6.55,0,-1.2);
  for(let i=0;i<3;i++)shelves.add(box(.45,.07,3.2,woodDark,0,1.3+i*.95,0));
  for(const z of [-1.55,1.55])shelves.add(box(.08,3.1,.08,woodDark,0,1.55,z));
  const r1=rng(7);for(let i=0;i<9;i++){const sh=i%3,x=-.05,z=-1.3+r1()*2.6;if(r1()<.55){const a=amphora({height:.32+r1()*.2,color:'#b8663a'});a.position.set(x,1.33+sh*.95,z);shelves.add(a);}else{const s=cyl(.04,.04,.4,papyrus,x,1.38+sh*.95,z,10);s.rotation.x=Math.PI/2;shelves.add(s);}}
  group.add(shelves);
  // armillary sphere on the shelf and a sundial on the sill
  const arm=new THREE.Group();arm.position.set(6.55,2.5,-.4);
  for(const [rx,ry] of [[0,0],[Math.PI/2,0],[.4,.9],[1.1,.2]]){const t=new THREE.Mesh(new THREE.TorusGeometry(.17,.008,8,36),brass());t.rotation.set(rx,ry,0);arm.add(t);}
  arm.add(new THREE.Mesh(new THREE.SphereGeometry(.035,14,10),bronze()));group.add(arm);
  const chart=new THREE.Mesh(new THREE.PlaneGeometry(2.1,1.4),new THREE.MeshStandardMaterial({map:starChart(),roughness:.95}));chart.position.set(-6.74,2.4,-1.2);chart.rotation.y=Math.PI/2;chart.receiveShadow=true;group.add(chart);

  /* ---- the mechanism ---- */
  const mech=new THREE.Group();mech.position.set(MECH.x,MECH.y,MECH.z);group.add(mech);
  const train=createGearTrain(TRAIN,{thickness:.0036,material:bronze({color:'#b8894c'})});mech.add(train.group);
  // frame plates: back plate solid, front plate with a window on the right half so the gears show
  const plateMat=aged({color:'#8a6f3c',roughness:.5});
  const back2=box(.36,.2,.003,plateMat,0,0,-.03);mech.add(back2);
  const front=new THREE.Shape();front.moveTo(-.18,-.1);front.lineTo(.18,-.1);front.lineTo(.18,.1);front.lineTo(-.18,.1);front.closePath();
  const fh=new THREE.Path();fh.moveTo(.02,-.07);fh.lineTo(.15,-.07);fh.lineTo(.15,.07);fh.lineTo(.02,.07);front.holes.push(fh);
  const frontMesh=new THREE.Mesh(new THREE.ExtrudeGeometry(front,{depth:.003,bevelEnabled:false}),plateMat);frontMesh.position.z=.027;frontMesh.castShadow=true;mech.add(frontMesh);
  const dial=new THREE.Mesh(new THREE.CircleGeometry(.082,64),new THREE.MeshStandardMaterial({map:dialTexture(),transparent:true,metalness:.85,roughness:.42}));dial.position.set(-.085,0,.0305);mech.add(dial);
  for(const [x,y] of [[-.17,-.09],[.17,-.09],[-.17,.09],[.17,.09]])mech.add(cyl(.004,.004,.062,brass(),x,y,0,10)).rotation.x=Math.PI/2;
  const sunPtr=new THREE.Group();sunPtr.position.set(-.085,0,.034);sunPtr.add(box(.002,.07,.0015,brass(),0,.035,0));const sunBall=new THREE.Mesh(new THREE.SphereGeometry(.006,12,8),brass({color:'#ffd766'}));sunBall.position.y=.068;sunPtr.add(sunBall);mech.add(sunPtr);
  const moonPtr=new THREE.Group();moonPtr.position.set(-.085,0,.0345);moonPtr.add(box(.0015,.05,.0015,aged(),0,.025,0));
  const moon=new THREE.Mesh(new THREE.SphereGeometry(.007,16,10),new THREE.MeshStandardMaterial({color:'#e8e4d8',roughness:.6}));moon.position.y=.05;moonPtr.add(moon);mech.add(moonPtr);
  // hand crank on the back of the main shaft
  const crank=new THREE.Group();crank.position.set(-.025,-.004,-.06);
  crank.add(cyl(.045,.045,.006,aged({color:'#6b5430'}),0,0,0,28).rotateX(Math.PI/2));
  const shaft=cyl(.005,.005,.05,brass(),0,0,.02,10);shaft.rotation.x=Math.PI/2;crank.add(shaft);
  const handle=new THREE.Mesh(new THREE.SphereGeometry(.01,14,10),std('#4a3220',.6));handle.position.set(.035,0,-.012);crank.add(handle);mech.add(crank);
  // wooden stand
  const stand=new THREE.Group();stand.add(box(.44,.03,.2,woodDark,0,-.115,0),box(.03,.18,.16,woodDark,-.19,-.03,0),box(.03,.18,.16,woodDark,.19,-.03,0));mech.add(stand);

  /* ---- craftsman behind the bench ---- */
  const smith=createCartoonCharacter(group,{shirt:'#d7c6a2',pants:'#c8b58d',shoes:'#5a4026',hair:'#3a2a1d',skin:'#b97a52',hairStyle:'clustered'});
  smith.root.scale.setScalar(1);
  const foot=(side,t)=>[side*.155,.095,.065];
  function poseSmith(t){
    const a=t*.9,cx=MECH.x-.025,cy=MECH.y-.004,cz=MECH.z-.06,hw=[cx+Math.cos(a)*.035,cy+Math.sin(a)*.035,cz-.012];
    const base=[0,0,-2.35];
    const hand=[hw[0]-base[0],hw[1]-base[1],hw[2]-base[2]];
    const idle=[-.28,.98,.42];
    smith.updatePose({position:base,yaw:Math.PI,expression:'smile',blink:(t*.8)%1>.95,torsoBob:Math.sin(t*1.6)*.006,
      headRotation:[.28+Math.sin(t*.9)*.03,Math.sin(t*.5)*.1,0],hands:[[-hand[0],hand[1],-hand[2]],[-idle[0],idle[1],idle[2]]],feet:[foot(-1,t),foot(1,t)]});
  }

  /* ---- update ---- */
  const lampBase=lampLight.intensity;
  function update(t,lt,shot){
    const a=t*.9;
    train.update(a);
    crank.rotation.z=a;
    sunPtr.rotation.z=-a*.12;moonPtr.rotation.z=-a*.12*13.37/12;moon.rotation.y=a*.5;
    const fl=Math.sin(t*23)*.12+Math.sin(t*9.7+1)*.1+Math.sin(t*41)*.05;
    lampLight.intensity=lampBase*(1+fl*.6);flame.scale.setScalar(.16*(1+fl*.4));flameCore.scale.setScalar(.07*(1+fl*.3));
    dust.update(t,1);
    poseSmith(t);
    shafts.forEach((m,i)=>{m.material.opacity=.38+Math.sin(t*.5+i)*.06;});
  }
  return{group,update,bg:new THREE.Color(0x2b2118),fog:new THREE.Fog(0x2b2118,12,34),env:.55,exposure:1.05,train,mech,lamp};
}
