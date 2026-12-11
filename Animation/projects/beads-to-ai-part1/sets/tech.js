/**
 * World B: the modern world. Four zones in one scene, separated along x:
 *   room    (x=0)    dusk apartment, phone on a desk
 *   chip    (x=60)   the processor as a lit silicon city
 *   studio  (x=120)  books, globe, picture, music, and the "desk of eras" pedestals
 * Cameras simply aim at a zone.
 */
import * as THREE from '../../../engine/vendor/three.module.js';
import {createParticleField} from '../../../asset-library/effects/particles.js';
import {TAU,clamp,lerp,ease,rng,canvasTexture,woodTexture,bronze,brass,std,box,cyl,glowSprite,createAbacus,createGearTrain} from '../kit.js';

export const Z={room:0,chip:60,studio:120};

function cityTexture(){
  return canvasTexture(256,256,(g,w,h)=>{
    const r=rng(11);g.fillStyle='#000';g.fillRect(0,0,w,h);
    for(let y=6;y<h-4;y+=12)for(let x=6;x<w-4;x+=12)if(r()<.55){g.fillStyle=r()<.8?'#ffc66b':'#9fd8ff';g.fillRect(x,y,6,7);}
  },{repeat:[1,1]});
}
function dusk(){
  return canvasTexture(1024,512,(g,w,h)=>{
    const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#1b2347');gr.addColorStop(.55,'#8a5a78');gr.addColorStop(.8,'#f0a35e');gr.addColorStop(1,'#2a2236');
    g.fillStyle=gr;g.fillRect(0,0,w,h);const r=rng(4);
    for(let i=0;i<90;i++){const bw=14+r()*40,bh=40+r()*150;g.fillStyle=`rgb(${18+r()*14|0},${16+r()*12|0},${34+r()*16|0})`;g.fillRect(i*w/90*1.0-10,h-bh,bw,bh);}
    for(let i=0;i<700;i++){g.fillStyle=r()<.7?'#ffcf80':'#a8dcff';g.fillRect(r()*w,h*.55+r()*h*.45,2,2);}
  });
}
function phoneScreen(){
  return canvasTexture(512,1024,(g,w,h)=>{
    const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#1d4fd8');gr.addColorStop(1,'#a43bd1');g.fillStyle=gr;g.fillRect(0,0,w,h);
    const cols=['#ff6b5b','#ffcc4d','#49d28a','#4dc3ff','#fff','#c58bff'];let k=0;
    for(let y=0;y<6;y++)for(let x=0;x<4;x++){g.fillStyle=cols[k++%6];g.beginPath();g.roundRect(34+x*118,150+y*128,92,92,22);g.fill();}
    g.fillStyle='#fff';g.font='700 92px sans-serif';g.textAlign='center';g.fillText('21:07',w/2,100);
  });
}
export function earthTexture(){
  return canvasTexture(1024,512,(g,w,h)=>{
    g.fillStyle='#1f5f96';g.fillRect(0,0,w,h);const r=rng(21);g.fillStyle='#4f8f4a';
    for(let i=0;i<70;i++){const x=r()*w,y=h*.18+r()*h*.64,s=14+r()*60;g.beginPath();g.ellipse(x,y,s,s*.6,r()*3,0,TAU);g.fill();}
    g.fillStyle='#e9eef2';g.fillRect(0,0,w,18);g.fillRect(0,h-18,w,18);
  });
}

export async function build(ctx){
  const {THREE:T}=ctx;
  const group=new THREE.Group();
  const update=[];
  const light=(c,i,x,y,z,d=0,dec=2)=>{const l=new THREE.PointLight(c,i,d,dec);l.position.set(x,y,z);group.add(l);return l;};

  /* ---------------------------------------------------------- room */
  {
    const o=Z.room;const room=new THREE.Group();room.position.x=o;group.add(room);
    const wall=std('#3a3350',.9),floor=std('#2b2018',.55,0,{map:woodTexture({base:'#6a4a32',repeat:[4,3],plank:true})});
    room.add(box(8,.1,7,floor,0,-.05,0),box(8,3.2,.1,wall,0,1.6,-3),box(.1,3.2,7,wall,-4,1.6,0),box(.1,3.2,7,wall,4,1.6,0),box(8,.1,7,std('#2a2540',1),0,3.2,0));
    // window
    const win=new THREE.Mesh(new THREE.PlaneGeometry(3.4,1.9),new THREE.MeshBasicMaterial({map:dusk(),toneMapped:false}));win.position.set(0,1.75,-2.93);room.add(win);
    for(const dx of [-1.72,1.72])room.add(box(.08,2,.1,std('#1c1824',.6),dx,1.75,-2.92));
    room.add(box(3.5,.08,.12,std('#1c1824',.6),0,2.72,-2.92),box(3.5,.08,.12,std('#1c1824',.6),0,.78,-2.92));
    // desk
    const deskM=std('#d4b48a',.5,0,{map:woodTexture({base:'#7a5a3a',repeat:[2,1],plank:true})});
    room.add(box(2.6,.06,1.0,deskM,0,.74,-2.2));for(const sx of [-1.2,1.2])for(const sz of [-2.55,-1.85])room.add(box(.07,.72,.07,std('#2b2b30',.4,.6),sx,.36,sz));
    // phone
    const phone=new THREE.Group();phone.position.set(.15,.78,-2.1);phone.rotation.set(-Math.PI/2+.28,0,.18);room.add(phone);
    phone.add(box(.075,.155,.008,std('#15151a',.25,.8),0,0,0));
    const scr=new THREE.Mesh(new THREE.PlaneGeometry(.068,.147),new THREE.MeshBasicMaterial({map:phoneScreen(),toneMapped:false}));scr.position.z=.0045;phone.add(scr);
    light('#6aa0ff',.25,.15,.95,-1.9,4);
    // mug, plant, lamp
    room.add(cyl(.04,.035,.09,std('#e9e3d8',.4),-.7,.82,-2.1,20));
    const lamp=new THREE.Group();lamp.position.set(-1.0,.77,-2.45);room.add(lamp);lamp.add(cyl(.09,.11,.02,std('#222',.4,.5),0,0,0),cyl(.012,.012,.38,std('#222',.4,.5),0,.2,0));
    const shade=cyl(.08,.14,.14,std('#f3d9a4',.6,0,{emissive:'#ffb866',emissiveIntensity:.9}),0,.43,0);lamp.add(shade);
    light('#ffb866',1.1,-1.0,1.25,-2.3,6);
    light('#ff9bb0',1.0,-3.4,1.6,0,9);
    // rug, sofa blocks
    room.add(box(3,.02,2.2,std('#58406a',1),0,.01,-.2));
    room.add(box(2.2,.5,.9,std('#2e3a5c',.9),-2.2,.25,1.6),box(2.2,.5,.2,std('#2e3a5c',.9),-2.2,.7,2.0));
    const plant=new THREE.Group();plant.position.set(3.3,0,-2.4);room.add(plant);plant.add(cyl(.2,.15,.35,std('#b66b45',.8),0,.18,0));
    for(let i=0;i<9;i++){const l=new THREE.Mesh(new THREE.SphereGeometry(.18,10,8),std('#2f7d4f',.7));l.scale.set(.5,1.4,.15);l.position.set(Math.cos(i*2.4)*.12,.8+i*.04,Math.sin(i*2.4)*.12);l.rotation.set(Math.sin(i)*.4,i,Math.cos(i*3)*.4);plant.add(l);}
    group.userData.phone=phone;
  }

  /* ---------------------------------------------------------- chip: silicon city */
  {
    const o=Z.chip;const chip=new THREE.Group();chip.position.x=o;group.add(chip);
    const base=std('#06121c',.35,.7);chip.add(box(90,.2,90,base,0,-.1,0));
    const r=rng(77),tex=cityTexture();
    const heights=[.6,1,1.6,2.4,3.4,5];
    const N=18,pitch=2.6;
    const mats=heights.map(h=>{const g=new THREE.BoxGeometry(1.7,h,1.7);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*h*.9);return g;});
    const mat=new THREE.MeshStandardMaterial({color:'#101c2a',metalness:.6,roughness:.4,emissive:'#ffffff',emissiveMap:tex,emissiveIntensity:.9});
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    const lists=heights.map(()=>[]);
    for(let i=-N;i<=N;i++)for(let j=-N;j<=N;j++){if(Math.abs(i)<1&&Math.abs(j)<=N)continue;if(Math.abs(j)<1)continue;
      const d=Math.hypot(i,j);const k=Math.min(5,Math.floor(r()*3+ (d<6?2.5:d<12?1.2:0)));lists[k].push([i*pitch*1,j*pitch,heights[k]]);}
    const m4=new THREE.Matrix4();
    lists.forEach((L,k)=>{const im=new THREE.InstancedMesh(mats[k],mat,Math.max(1,L.length));im.castShadow=true;im.receiveShadow=true;
      L.forEach((p,n)=>{m4.makeTranslation(p[0],p[2]/2,p[1]);im.setMatrixAt(n,m4);});im.count=L.length;chip.add(im);});
    // glowing traces along the avenues
    const trace=(c)=>new THREE.MeshBasicMaterial({color:c,toneMapped:false});
    chip.add(box(90,.03,.12,trace('#42d9ff'),0,.02,0,{cast:false}),box(.12,.03,90,trace('#ffb24d'),0,.02,0,{cast:false}));
    for(let k=1;k<=6;k++){chip.add(box(90,.025,.06,trace('#2a8fb0'),0,.02,k*pitch*2.6*.5,{cast:false}),box(.06,.025,90,trace('#b87a2c'),k*pitch*2.6*.5,.02,0,{cast:false}));}
    // data pulses (deterministic)
    const pulses=[];const pg=new THREE.SphereGeometry(.09,8,6);
    for(let i=0;i<46;i++){const m=new THREE.Mesh(pg,trace(i%2?'#7df0ff':'#ffd37a'));m.userData={ax:i%4,off:r()*90,sp:6+r()*10,lane:(Math.floor(r()*7)-3)*pitch*1.3,y:.12};chip.add(m);pulses.push(m);}
    update.push(t=>{for(const p of pulses){const d=p.userData,s=((d.off+t*d.sp)%90)-45;
      if(d.ax===0)p.position.set(s,d.y,0);else if(d.ax===1)p.position.set(0,d.y,s);else if(d.ax===2)p.position.set(-s,d.y,d.lane*.0);else p.position.set(d.lane*.0,d.y,-s);
      p.scale.setScalar(1.4);}});
    // central core
    const core=new THREE.Mesh(new THREE.BoxGeometry(2.2,.5,2.2),new THREE.MeshStandardMaterial({color:'#0b1420',emissive:'#4fc3ff',emissiveIntensity:1.4,metalness:.8,roughness:.25}));core.position.set(0,.25,0);chip.add(core);
    chip.add(glowSprite('#4fc3ff',9,.7));chip.children[chip.children.length-1].position.set(0,1.2,0);
    light('#6bd6ff',90,0,6,0,60,1.4);light('#ff9a3c',60,15,5,-15,50,1.6);
    const motes=createParticleField(chip,{kind:'dust',count:260,seed:3,spread:[40,6,40],speed:.6,wind:[.2,0,0],size:.06,opacity:.8,color:0x8fe9ff});motes.points.position.y=3;update.push(t=>motes.update(t,.6));
  }

  /* ---------------------------------------------------------- studio */
  {
    const o=Z.studio;const st=new THREE.Group();st.position.x=o;group.add(st);
    st.add(box(120,.1,40,std('#0d0f16',.18,.6),12,-.05,0));
    st.add(box(120,10,.1,std('#161826',.9),12,5,-8));
    const spot=(x,z,c='#fff1d6',i=2.4)=>{const s=new THREE.SpotLight(c,i*110,26,.55,.6,1.2);s.position.set(x+1,6,z+3);s.target.position.set(x,.8,z);s.castShadow=true;s.shadow.mapSize.set(1024,1024);st.add(s,s.target);};
    const pedestal=(x,z,h=.7,c='#454b66')=>{const p=box(1.1,h,1.1,std(c,.5,.2),x,h/2,z);st.add(p);return h;};
    // 0: books (libraries)
    {const x=0,z=0;pedestal(x,z);const r=rng(5);const cols=['#7a2b2b','#2b4a7a','#2f6b4a','#8a6a2a','#5a2f6b','#aa8e55'];
      for(let s=0;s<3;s++)for(let i=0;i<18;i++){const w=.05+r()*.04,h=.34+r()*.12;st.add(box(w,h,.25,std(cols[(i+s)%6],.7),x-.45+i*.052,.7+.04+s*.0+h/2+ (s*0),z-.3+s*.3));}
      st.add(box(1.0,.04,.9,std('#3a2a1c',.6),x,.72,z));spot(x,z);}
    // 1: globe (the world, connected)
    {const x=8,z=0;pedestal(x,z);const g=new THREE.Mesh(new THREE.SphereGeometry(.55,48,32),std('#fff',.5,0,{map:earthTexture()}));g.position.set(x,1.45,z);g.castShadow=true;st.add(g);
      const arcM=new THREE.MeshBasicMaterial({color:'#7df0ff',toneMapped:false});const arcs=[];
      for(let i=0;i<6;i++){const a=new THREE.Mesh(new THREE.TorusGeometry(.8+i*.05,.006,6,64,Math.PI*.6),arcM);a.position.set(x,1.45,z);a.rotation.set(i*.9,i*1.3,i);st.add(a);arcs.push(a);}
      update.push(t=>{g.rotation.y=t*.3;arcs.forEach((a,i)=>a.rotation.z=i+t*.5*(i%2?1:-1));});spot(x,z,'#cfe6ff');}
    // 2: picture frame (images)
    {const x=16,z=0;pedestal(x,z);const tex=canvasTexture(512,384,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#ffb26b');gr.addColorStop(.5,'#e2557a');gr.addColorStop(1,'#2c2f6e');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='#16182e';g.beginPath();g.moveTo(0,h);g.lineTo(150,200);g.lineTo(260,300);g.lineTo(380,150);g.lineTo(w,h);g.fill();g.fillStyle='#ffe9a8';g.beginPath();g.arc(360,110,40,0,TAU);g.fill();});
      st.add(box(1.0,.8,.06,std('#2a1c10',.5),x,1.4,z));const im=new THREE.Mesh(new THREE.PlaneGeometry(.9,.68),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));im.position.set(x,1.4,z+.035);st.add(im);spot(x,z);}
    // 3: music (waveform)
    {const x=24,z=0;pedestal(x,z);const bars=[];const bm=new THREE.MeshStandardMaterial({color:'#101018',emissive:'#ff5fa8',emissiveIntensity:1.6});
      for(let i=0;i<32;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.045,1,.06),bm);b.position.set(x-.8+i*.052,1.4,z);st.add(b);bars.push(b);}
      update.push(t=>bars.forEach((b,i)=>{const h=.1+Math.abs(Math.sin(t*3+i*.5)*.4+Math.sin(t*5.3+i*.9)*.25);b.scale.y=h;}));spot(x,z,'#ffc4e0');}
    // eras pedestals (desk of eras): abacus, gear train, vacuum tube, chip
    {const base=40;
      // abacus
      {const x=base,z=0;pedestal(x,z);const ab=createAbacus({rows:4,beadsPerRow:9,width:.9,rowGap:.14,scale:.9});ab.root.position.set(x,1.25,z+.1);ab.root.rotation.x=-.25;st.add(ab.root);ab.setValues([9,3,6,1]);spot(x,z);}
      // gears
      {const x=base+6,z=0;pedestal(x,z);const tr=createGearTrain([{id:'m',teeth:30,x:0,y:0,layer:0,omega:1},{id:'a',teeth:20,parent:'m',angle:20,layer:0},{id:'b',teeth:24,parent:'a',angle:-40,layer:0}],{module:.012,thickness:.05,material:bronze()});
        const gp=new THREE.Group();gp.position.set(x-.2,1.35,z+.1);gp.add(tr.group??tr.root??tr);st.add(gp);update.push(t=>tr.update(t*.6));spot(x,z,'#ffe3b0');}
      // vacuum tube
      {const x=base+12,z=0;pedestal(x,z);const gl=new THREE.Mesh(new THREE.CapsuleGeometry(.14,.4,8,20),new THREE.MeshPhysicalMaterial({color:'#bfd4ff',transmission:.9,roughness:.05,thickness:.1,transparent:true,opacity:.35}));gl.position.set(x,1.3,z);st.add(gl);
        st.add(cyl(.15,.15,.12,std('#1a1a1a',.5),x,1.04,z),glowSprite('#ffb866',.5,.9));st.children[st.children.length-1].position.set(x,1.3,z);}
      // microchip
      {const x=base+18,z=0;pedestal(x,z);st.add(box(.5,.05,.5,std('#10151c',.3,.5),x,.76,z));
        const die=new THREE.Mesh(new THREE.BoxGeometry(.22,.02,.22),new THREE.MeshStandardMaterial({color:'#222',emissive:'#4fc3ff',emissiveIntensity:1.4,metalness:.9,roughness:.2}));die.position.set(x,.8,z);st.add(die);
        for(let i=0;i<10;i++)for(const s of [-1,1]){st.add(box(.025,.01,.07,brass(),x-.225+i*.05,.76,z+s*.28),box(.07,.01,.025,brass(),x+s*.28,.76,z-.225+i*.05));}spot(x,z,'#bfeaff');}
    }
    light('#8fb4ff',30,6,6,6,0,1.6);
  }

  const dustField=null;
  function upd(t,lt,shot){update.forEach(f=>f(t));}
  return{group,update:upd,bg:new THREE.Color(0x07080d),fog:new THREE.Fog(0x07080d,25,110),env:.45,exposure:.95,near:.02,far:260};
}
