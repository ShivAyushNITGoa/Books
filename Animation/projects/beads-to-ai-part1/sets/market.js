/**
 * World C: a Mediterranean market ~1500 BC (zone x=0), the counting-devices studio (x=60)
 * and the Earth-in-space globe (x=120). The merchant's abacus is driven by sets.market.state
 * (set from the shot's update hook): {values:[..], hx:-1..1, row:int}.
 */
import * as THREE from '../../../engine/vendor/three.module.js';
import {createCartoonCharacter} from '../../../asset-library/characters/cartoon-humanoid.js';
import {createParticleField} from '../../../asset-library/effects/particles.js';
import {TAU,clamp,lerp,ease,rng,canvasTexture,stoneTexture,paverTexture,woodTexture,stripeTexture,bronze,brass,std,box,cyl,amphora,grainBasket,sack,glowSprite,createAbacus} from '../kit.js';
import {earthTexture} from './tech.js';

export const Z={market:0,devices:60,globe:120};
export const TABLE={x:0,y:.92,z:-.45};

const at=(o,x,y,z)=>{o.position.set(x,y,z);return o;};
export async function build(ctx){
  const group=new THREE.Group(),updaters=[];
  const state={values:[0,0,0,0,0],hx:0,row:2};
  /* ---------------------------------------------------------- market */
  const mk=new THREE.Group();group.add(mk);
  const sandM=std('#fff',.95,0,{map:paverTexture({base:'#c9ad82',repeat:[14,14]})});
  const ground=box(60,.2,60,sandM,0,-.1,0);mk.add(ground);
  const stone=std('#fff',.9,0,{map:stoneTexture({base:'#d9c49b',repeat:[6,2]})});
  // arcade back wall with arches
  mk.add(box(40,5,.6,stone,0,2.5,-9));
  const arch=new THREE.Shape();arch.moveTo(-1.3,0);arch.lineTo(-1.3,2.4);arch.absarc(0,2.4,1.3,Math.PI,0,true);arch.lineTo(1.3,0);
  for(let i=-3;i<=3;i++){const sh=new THREE.Shape();sh.moveTo(-1.2,0);sh.lineTo(-1.2,2.2);sh.absarc(0,2.2,1.2,Math.PI,0,true);sh.lineTo(1.2,0);
    const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.2,bevelEnabled:false}),std('#2a1d14',1));m.position.set(i*5.2,0,-8.65);mk.add(m);
    for(const s of [-1,1])mk.add(box(.5,3.9,.7,stone,i*5.2+s*1.5,1.95,-8.9));}
  mk.add(box(40,.4,1.2,stone,0,5.1,-8.8));
  // side buildings
  for(const s of [-1,1]){mk.add(box(6,6,16,stone,s*14,3,-2));mk.add(box(.3,1,3,std('#5a3a22',.9),s*10.9,2,-3));}
  // sun + sky
  const sun=new THREE.DirectionalLight('#fff0d0',3.1);sun.position.set(-9,14,7);sun.target.position.set(0,0,-2);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);
  const sc=sun.shadow.camera;sc.left=-14;sc.right=14;sc.top=12;sc.bottom=-12;sc.near=1;sc.far=40;sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;mk.add(sun,sun.target);
  mk.add(new THREE.HemisphereLight('#bfd9ff','#8a6a44',.8));
  // stalls
  const awn=(c)=>std('#fff',.85,0,{map:stripeTexture(c,'#efe3c4',10),side:THREE.DoubleSide});
  function stall(x,z,c,goods){
    const g=new THREE.Group();g.position.set(x,0,z);mk.add(g);const w=std('#5a3a22',.85,0,{map:woodTexture({base:'#6b4a2f'})});
    for(const sx of [-1.5,1.5])for(const sz of [-.8,.8])g.add(box(.1,2.6,.1,w,sx,1.3,sz));
    const roof=new THREE.Mesh(new THREE.PlaneGeometry(3.4,2.1),awn(c));roof.position.set(0,2.62,0);roof.rotation.x=-Math.PI/2+.22;roof.castShadow=true;g.add(roof);
    g.add(box(3.1,.1,1.0,w,0,.9,.1),box(3.0,.9,.9,w,0,.45,.1));
    goods(g);return g;}
  stall(-6.5,-5,'#c5543b',g=>{for(let i=0;i<3;i++){const b=grainBasket({radius:.32,height:.3,grain:['#d8b24c','#b9803a','#e4d29a'][i],seed:i+1});b.position.set(-1+i*1,.95,.1);g.add(b);}g.add(at(sack({scale:.8}),1.9,0,.7));});
  stall(6.5,-5,'#3a74a0',g=>{for(let i=0;i<4;i++){const a=amphora({height:.62,color:['#b8663a','#a4552d','#c97a45','#9a4f2a'][i],seed:i});a.position.set(-1.1+i*.75,.95,.1);g.add(a);}});
  stall(-1.5,-6.4,'#7c8f3a',g=>{for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.14,12,10),std(['#c8402e','#e0a02e','#7a9a38'][i%3],.6));m.position.set(-1+i*.5,1.07,.1);m.castShadow=true;g.add(m);}});
  // ground props
  for(const [x,z,s] of [[-3.8,-1.8,1],[4.2,-2.4,1.15],[8.5,-.8,.9],[-9,-2.5,1.1]]){const a=amphora({height:1.1*s,color:'#b8663a',seed:Math.floor(x*7)});a.position.set(x,0,z);mk.add(a);}
  for(const [x,z] of [[-5,0.4],[3.3,-.2],[6.5,1.5],[-8,-.3]]){const b=grainBasket({radius:.42,height:.38,seed:Math.abs(x*3|0)});b.position.set(x,0,z);mk.add(b);}
  for(const [x,z,s] of [[-2.8,-3.1,1],[2.6,-3.4,1.1],[-7.4,-1.6,.9],[8.2,-3,1]])mk.add(at(sack({scale:s}),x,0,z));
  // merchant table (the hero set)
  const mtM=std('#fff',.7,0,{map:woodTexture({base:'#8a6038',repeat:[2,1],plank:true})});
  mk.add(box(2.0,.08,.95,mtM,TABLE.x,TABLE.y-.04,TABLE.z));
  for(const sx of [-.9,.9])for(const sz of [-.35,.35])mk.add(box(.08,.88,.08,mtM,sx,.44,TABLE.z+sz));
  // little props on the table: a clay token bowl and a wax tablet
  const bowl=new THREE.Mesh(new THREE.SphereGeometry(.14,16,10,0,TAU,Math.PI/2,Math.PI/2),std('#b8663a',.8,0,{side:THREE.DoubleSide}));bowl.position.set(-.8,TABLE.y+.12,TABLE.z-.12);bowl.castShadow=true;mk.add(bowl);
  mk.add(box(.34,.025,.24,std('#8f6a3a',.8),.8,TABLE.y+.012,TABLE.z-.1));
  // abacus on the table (tilted flat)
  const ab=createAbacus({rows:5,beadsPerRow:10,width:1.3,rowGap:.16,scale:.9});ab.root.position.set(0,TABLE.y+.05,TABLE.z+.02);ab.root.rotation.x=-1.12;ab.root.visible=true;mk.add(ab.root);
  // people
  const people=[];
  function person(x,z,yaw,o={}){
    const c=createCartoonCharacter(mk,{shirt:o.shirt||'#c8b58d',pants:o.pants||'#a58f68',shoes:'#5a4026',hair:o.hair||'#3a2a1d',skin:o.skin||'#b97a52',hairStyle:o.hairStyle||'clustered',hat:o.hat||null});
    c.root.scale.setScalar(o.scale||1);people.push({c,x,z,yaw,o});return c;}
  const merchant=person(0,-1.0,0,{shirt:'#7a2f2f',pants:'#d9c9a0',hair:'#2a1e16'});
  person(-1.9,.6,-2.5,{shirt:'#3e6f8f',hair:'#5a3a22'});person(2.2,.9,2.6,{shirt:'#c9a24a',pants:'#6a4a2a',hair:'#1e1e1e'});person(4.4,-1.5,-.8,{shirt:'#6b8f4a'});
  person(-5,-3.4,.5,{shirt:'#b46a8a',hair:'#2a1e16'});person(7.2,-3.1,-.5,{shirt:'#d9a84a',hair:'#4a3020'});person(-3.8,-1.3,1.6,{shirt:'#8a6aa8'});person(5.6,1.8,3,{shirt:'#4a8f8a',scale:.8});
  const idleHands=[[.28,.98,.18],[-.28,.98,.18]],foot=s=>[s*.155,.095,.065];
  const _v=new THREE.Vector3();
  function pose(t){
    ab.setValues(state.values);
    people.forEach((p,i)=>{
      const ph=i*1.7,isM=p.c===merchant;let hands=[[-idleHands[0][0],idleHands[0][1],idleHands[0][2]],[-idleHands[1][0],idleHands[1][1],idleHands[1][2]]];
      let yaw=p.yaw+Math.sin(t*.4+ph)*.12;
      if(isM){ // right hand (rig index 0 = character's right: mirrored x) chases the active bead
        ab.root.updateWorldMatrix(true,false);const rowY=(2-state.row)*.16,x=lerp(-.55,.55,(state.hx+1)/2);
        _v.set(x,rowY,.08);ab.root.localToWorld(_v);const base=[0,0,-1.0];
        const hand=[_v.x-base[0],_v.y+.03-base[1],_v.z-base[2]];
        hands=[[-hand[0]*1,hand[1],hand[2]],[-.3,1.02,.22]];yaw=0;}
      else if(i%3===1){hands[0]=[ -.3+Math.sin(t*1.6+ph)*.1,1.15+Math.sin(t*2.1+ph)*.08,.35];}
      p.c.updatePose({position:[p.x,0,p.z],yaw,expression:i%2?'smile':'neutral',blink:((t*.7+i*.31)%1)>.95,torsoBob:Math.sin(t*1.3+ph)*.006,
        headRotation:[isM?.45:.05,Math.sin(t*.6+ph)*.15,0],hands,feet:[foot(-1),foot(1)]});
    });
  }
  // goats
  const goats=[];
  function goat(x,z,dir){const g=new THREE.Group();const m=std('#e7dfd0',.95);g.add(box(.7,.38,.3,m,0,.55,0));const h=box(.2,.2,.18,m,.42,.78,0);g.add(h);g.add(box(.08,.2,.05,std('#555',.9),.46,.95,.05),box(.08,.2,.05,std('#555',.9),.46,.95,-.05));
    const legs=[];for(const lx of [-.25,.25])for(const lz of [-.1,.1]){const l=box(.06,.4,.06,m,lx,.2,lz);g.add(l);legs.push(l);}
    mk.add(g);goats.push({g,x,z,dir,legs});}
  goat(-8,3.2,1);goat(9,4.2,-1);goat(-2,6,1);
  const dust=createParticleField(mk,{kind:'dust',count:380,seed:5,spread:[22,5,16],speed:.5,wind:[.1,0,.04],size:.02,opacity:.55,color:0xffe9bb});dust.points.position.set(0,2.4,-1);
  updaters.push(t=>{pose(t);dust.update(t,1);
    goats.forEach((o,i)=>{const sp=.35,px=((o.x+o.dir*t*sp+14)%28)-14;o.g.position.set(px,0,o.z);o.g.rotation.y=o.dir>0?0:Math.PI;
      o.legs.forEach((l,k)=>{l.rotation.z=Math.sin(t*5+k*Math.PI*.5+i)*.35;});});});

  /* ---------------------------------------------------------- devices */
  const dv=new THREE.Group();dv.position.x=Z.devices;group.add(dv);
  dv.add(box(30,.1,20,std('#17120f',.35,.3),5,-.05,0),box(30,8,.1,std('#241a14',.9),5,4,-6));
  const stoneSlab=std('#fff',.9,0,{map:stoneTexture({base:'#a89f8e',repeat:[2,1]})});
  const spot=(x,c='#ffe2b0')=>{const s=new THREE.SpotLight(c,90,16,.45,.6,1.4);s.position.set(x+1,5,3);s.target.position.set(x,.9,0);s.castShadow=true;s.shadow.mapSize.set(1024,1024);dv.add(s,s.target);};
  const tbl=(x)=>dv.add(box(2.2,.9,1.3,std('#fff',.7,0,{map:woodTexture({base:'#6e4a2c',repeat:[2,1]})}),x,.45,0));
  // tally stick
  {const x=0;tbl(x);const st=box(1.1,.07,.16,std('#e0cf9f',.7,0,{map:woodTexture({base:'#d9c590',repeat:[1,1]})}),x,.97,0);st.rotation.y=.2;dv.add(st);const r=rng(2);
    for(let i=0;i<22;i++){const n=box(.012,.05,.02,std('#4a3520',.9),x-.5+i*.047,1.0,.0,{cast:false});n.rotation.y=.2;n.position.x=x-.5*Math.cos(.2)+i*.047*Math.cos(.2);n.position.z=.5*Math.sin(.2)-i*.047*Math.sin(.2);dv.add(n);}spot(x);}
  // knotted cord (quipu)
  {const x=4;tbl(x);const r=rng(4);dv.add(cyl(.02,.02,1.4,std('#5a3a22',.8),x,1.0,-.1,10)).rotation;dv.children[dv.children.length-1].rotation.z=Math.PI/2;
    for(let i=0;i<14;i++){const cx=x-.62+i*.095,len=.35+r()*.35,col=['#a8452e','#e2b84a','#3f6fb0','#f0e6cc','#4a8f56'][i%5];
      const s=cyl(.007,.007,len,std(col,.9),cx,1.0-len/2,-.1,6);dv.add(s);for(let k=0;k<2+Math.floor(r()*4);k++){const kn=new THREE.Mesh(new THREE.SphereGeometry(.018,8,6),std(col,.9));kn.position.set(cx,1.0-.06-k*.07,-.1);dv.add(kn);}}spot(x);}
  // counting board with pebbles
  {const x=8;tbl(x);dv.add(box(1.3,.08,.9,stoneSlab,x,.94,0));for(let i=0;i<5;i++)dv.add(box(1.2,.012,.012,std('#2a2218',.9),x,.985,-.35+i*.175,{cast:false}));
    const r=rng(8);for(let i=0;i<26;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(.035,10,8),std(['#e8e2d4','#3f3a34','#c8b890'][i%3],.6));p.scale.y=.6;p.position.set(x-.55+r()*1.1,1.0,-.35+Math.floor(r()*5)*.175);p.castShadow=true;dv.add(p);}spot(x);}
  // abacus (the hero device)
  {const x=12;tbl(x);const a=createAbacus({rows:5,beadsPerRow:10,width:1.3,rowGap:.16,scale:.95});a.root.position.set(x,1.16,0);a.root.rotation.x=-.25;dv.add(a.root);
    updaters.push(t=>{const k=t*.5;a.setValues([5+Math.sin(k)*4,3+Math.sin(k+1)*3,6+Math.sin(k+2)*3,2+Math.sin(k+3)*2,7+Math.sin(k+4)*3]);});spot(x);}

  /* ---------------------------------------------------------- globe in space */
  const gl=new THREE.Group();gl.position.x=Z.globe;group.add(gl);
  const globe=new THREE.Mesh(new THREE.SphereGeometry(2,96,64),std('#fff',.55,0,{map:earthTexture()}));globe.castShadow=true;gl.add(globe);
  const atm=new THREE.Mesh(new THREE.SphereGeometry(2.06,64,48),new THREE.MeshBasicMaterial({color:'#6aa8ff',transparent:true,opacity:.14,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false}));gl.add(atm);
  const sl=new THREE.DirectionalLight('#fff2dc',3.2);sl.position.set(6,3,5);gl.add(sl);gl.add(new THREE.AmbientLight('#2a3a66',.7));
  const r2=rng(3),sp=new Float32Array(900*3);for(let i=0;i<900;i++){const a=r2()*TAU,b=Math.acos(2*r2()-1),R=60;sp[i*3]=R*Math.sin(b)*Math.cos(a);sp[i*3+1]=R*Math.cos(b);sp[i*3+2]=R*Math.sin(b)*Math.sin(a);}
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));gl.add(new THREE.Points(sg,new THREE.PointsMaterial({color:'#ffffff',size:.18,sizeAttenuation:true,fog:false})));
  const pins=[];const pinM=new THREE.MeshBasicMaterial({color:'#ffd27a',toneMapped:false});
  for(let i=0;i<14;i++){const lat=(r2()-.5)*2.0,lon=r2()*TAU;const p=new THREE.Mesh(new THREE.SphereGeometry(.05,10,8),pinM.clone());
    p.position.set(Math.cos(lat)*Math.cos(lon),Math.sin(lat),Math.cos(lat)*Math.sin(lon)).multiplyScalar(2.04);globe.add(p);pins.push(p);
    const s=glowSprite('#ffc066',.55,.8);s.position.copy(p.position);globe.add(s);p.userData.s=s;}
  updaters.push(t=>{globe.rotation.y=t*.12;const q=state.pin??0;pins.forEach((p,i)=>{const k=clamp((q*pins.length)-i+1)*(.55+.45*Math.sin(t*3+i));p.scale.setScalar(.2+k*1.3);p.userData.s.material.opacity=k*.8;p.userData.s.scale.setScalar(.15+k*.55);});});

  function update(t){updaters.forEach(f=>f(t));}
  return{group,update,state,ab,bg:new THREE.Color(0xa6c8e8),fog:new THREE.Fog(0xbfd4e4,26,70),env:.6,exposure:.88,near:.02,far:200,
    zones:Z,setZoneBg(zone){}};
}
