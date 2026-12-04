import{T,mat,mesh,box,ball,rod,fin,batch,arrow}from'./geometry.js';
export const C={sky:0x9db9c4,skyHigh:0x35608b,tarmac:0x6f7379,tarmacDark:0x4c5156,grass:0x5e7d4f,fuselage:0xf1ede2,belly:0xdcd6c6,accent:0x2b777b,gold:0xe9b65c,engine:0xcfd4d6,engineDark:0x3a4448,steel:0x8f9aa0,hot:0xe8833c,flame:0xff8c3a,blue:0x7fb3d6,concrete:0x8a8d90,ink:0x263d44,cream:0xf4e2be,red:0xb84f42,wood:0x79523a,paper:0xf0d9a8};
export const M=Object.fromEntries(Object.entries(C).map(([k,v])=>[k,mat(v,k==='gold'?.35:.8,k==='gold'?.5:.07)]));
export function label(parent,text,pos,size=1.0,color='#f5e5c6'){const c=document.createElement('canvas');c.width=1024;c.height=192;const x=c.getContext('2d');x.fillStyle=color;x.textAlign='center';x.textBaseline='middle';x.font='700 72px Film';x.fillText(text,512,96,980);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const o=mesh(parent,new T.PlaneGeometry(size*5.33,size),new T.MeshBasicMaterial({map:tex,transparent:true,side:T.DoubleSide,depthWrite:false}),pos);o.userData.screenText=text;return o;}
// Giant airliner. +X is the nose. Wheels, fan discs and gear pivots stay
// unbatched so they can spin and retract; everything else merges per material.
export function airliner(parent,{scale=1,skipWindows=[]}={}){
 const root=new T.Group();parent.add(root);root.scale.setScalar(scale);
 const body=new T.Group();root.add(body);body.position.y=2.87;
 const white=mat(C.fuselage),darkM=mat(0x2a3540),accentM=mat(C.accent),goldM=mat(C.gold);
 const tube=mesh(body,new T.CylinderGeometry(1.02,1.02,12.6,18,1,true),white,[0,0,0]);tube.rotation.z=Math.PI/2;tube.material=white.clone();tube.material.side=T.DoubleSide;
 mesh(body,new T.SphereGeometry(1.02,18,12),white,[6.3,0,0],[1.7,1,1]);
 mesh(body,new T.SphereGeometry(1.02,16,12),white,[-6.2,0,0],[2.6,1,1]);
 box(body,mat(C.belly),[0,-.72,0],[12.2,.62,1.85]);
 box(body,darkM,[7.15,.48,0],[.58,.44,1.52]);
 for(const s of[-1,1]){
  for(let i=0;i<26;i++)if(!skipWindows.includes(i%20))box(body,darkM,[5.05-i*.42,.24,s*1.03],[.095,.15,.04]);
  for(const dx of[3.05,-1.35])box(body,mat(0xa9a49a),[dx,.24,s*1.04],[.52,.66,.035]);}
 box(body,accentM,[0,.02,0],[12.4,.10,2.06]);
 for(const s of[-1,1])for(const x of[3.4,-3.2])box(body,mat(0xd8d3c6),[x,.1,s*1.035],[.30,.72,.05]);
 for(const s of[-1,1]){const wing=new T.Group();body.add(wing);wing.position.set(-.6,-.5,s*1.0);wing.rotation.y=s*-.38;wing.rotation.z=s*-.06;
  box(wing,mat(0xe4ded0),[0,0,s*2.9],[2.6,.20,6.2]);box(wing,mat(0xd8d3c6),[0,.10,s*1.2],[2.2,.14,3.0]);box(wing,accentM,[0,.02,s*5.9],[.5,.18,.9]);box(wing,accentM,[.34,.42,s*5.9],[.07,.62,.44]);}
 const fanDiscs=[];
 for(const s of[-1,1])box(body,mat(0xe4ded0),[-1.1,-.60,s*3.35],[.42,.72,.36]);
 for(const s of[-1,1]){const nac=new T.Group();body.add(nac);nac.position.set(-1.1,-1.05,s*3.35);
  const cyl=mesh(nac,new T.CylinderGeometry(.5,.44,2.2,14,1,true).rotateZ(Math.PI/2),mat(C.engine),[0,0,0]);cyl.material=cyl.material.clone();cyl.material.side=T.DoubleSide;
  mesh(nac,new T.TorusGeometry(.5,.055,6,16).rotateY(Math.PI/2),M.engineDark,[1.1,0,0]);
  const fan=new T.Group();nac.add(fan);fan.position.x=1.0;
  ball(fan,mat(0x39434a),[0,0,0],.16);
  for(let i=0;i<9;i++){const b=new T.Group();fan.add(b);b.rotation.x=i/9*Math.PI*2;const blade=box(b,mat(0x5c6a70),[0,.3,0],[.05,.42,.02]);blade.rotation.y=.6;}
  const tailCone=mesh(nac,new T.ConeGeometry(.34,.5,10),mat(C.engine),[-1.35,0,0]);tailCone.rotation.z=Math.PI/2;
  box(nac,mat(0x9aa4a8),[-.1,.62,0],[.5,.5,.10]);
  fanDiscs.push(fan);}
 const tailFin=fin(body,[[-5.8,-.55],[-8.35,-.55],[-7.7,2.35],[-6.1,2.35]],.18,accentM);tailFin.position.set(-.15,0,-.09);
 box(body,goldM,[-6.95,2.42,0],[1.35,.15,.20]);
 for(const s of[-1,1]){const st=new T.Group();body.add(st);st.position.set(-6.4,.5,s*1.1);st.rotation.y=s*-.3;box(st,mat(0xe4ded0),[0,0,0],[1.5,.12,2.3]);}
 box(body,darkM,[-.5,1.10,0],[.16,.20,.04]);box(body,darkM,[-2.2,-1.14,0],[.14,.16,.04]);
 box(body,darkM,[-7.55,.30,0],[.16,.12,.42]);
 box(body,new T.MeshBasicMaterial({color:0xfff2c8}),[5.9,-.52,0],[.10,.13,.5]);
 const wheels=[],gearPivots=[];
 for(const[x,z,n]of[[4.6,0,1],[-.4,.95,2],[-.4,-.95,2]]){
  const pivot=new T.Group();body.add(pivot);pivot.position.set(x,-1.02,z);gearPivots.push(pivot);
  rod(pivot,mat(0x9aa4a8),[0,0,0],[0,-1.45,0],.07);
  for(let i=0;i<n;i++){const w=new T.Group();pivot.add(w);w.position.set(i?.55:0,-1.55,(n===2?(i?-.35:.35):0));
   mesh(w,new T.CylinderGeometry(.30,.30,.18,12).rotateX(Math.PI/2),darkM,[0,0,0]);
   mesh(w,new T.CylinderGeometry(.13,.13,.20,10).rotateX(Math.PI/2),mat(0xd8d3c6),[0,0,0]);
   wheels.push(w);}}
 batch(body);
 return{root,body,wheels,fanDiscs,gearPivots,
  update(t,{roll=0,spin=1}={}){for(const w of wheels)w.rotation.z=-roll/.30;for(const f of fanDiscs)f.rotation.x=t*1.2*spin;}};
}
// Cutaway high-bypass turbofan on a test stand. +X is the exhaust direction.
// The camera-facing (+Z) half of the casings is open so the interior reads.
export function turbofan(parent,{scale=1}={}){
 const root=new T.Group();parent.add(root);root.scale.setScalar(scale);root.position.y=3.0;
 // Museum-cutaway palette after the reference model: bright orange case with
 // bolted flange rings, near-black wide-chord fan on a white-swirl spinner,
 // silver compressor rows on a gray tapered drum, green annular combustor
 // liner behind a dark case, steel-blue expanding turbine rows, black tail
 // cone with rear mounting struts, curved black display cradle.
 const caseM=mat(0xe8862a),ringM=mat(0xc96f1f),linerM=mat(0x9aa1a7),grayM=mat(0xaab1b6);
 const fanM=mat(0x23292d),leM=mat(0xd7dde0),compA=mat(0xb9c2c6),compB=mat(0x8d979c),drumM=mat(0x969ea3);
 const combM=mat(0x394046),greenM=mat(0x4f8f5f),greenD=mat(0x356844),gold=mat(C.gold);
 const turbA=mat(0x8fa6b0),turbB=mat(0xc7d4da),ngvM=mat(0x5c6e78),blackM=mat(0x16191c),cradleM2=mat(0x111417);
 const hotM=new T.MeshBasicMaterial({color:C.flame,transparent:true,opacity:.85});
 // Outer case: orange half-shell over a gray inner liner, inlet lip and the
 // tall fan-case rim around the blades.
 const nac=mesh(root,new T.CylinderGeometry(2.55,2.55,9.4,24,1,true,Math.PI/2,Math.PI).rotateZ(Math.PI/2),caseM,[-.5,0,0]);nac.material=caseM.clone();nac.material.side=T.DoubleSide;
 const innerM=mat(0xefa35c);const inner=mesh(root,new T.CylinderGeometry(2.44,2.44,9.2,24,1,true,Math.PI/2,Math.PI).rotateZ(Math.PI/2),innerM,[-.5,0,0]);inner.material=innerM.clone();inner.material.side=T.DoubleSide;
 mesh(root,new T.TorusGeometry(2.55,.16,8,24,Math.PI).rotateY(Math.PI/2),caseM,[-5.2,0,0]);
 mesh(root,new T.TorusGeometry(2.55,.20,8,24,Math.PI).rotateY(Math.PI/2),caseM,[-4.35,0,0]);
 mesh(root,new T.CylinderGeometry(2.36,2.36,.8,24,1,true).rotateZ(Math.PI/2),mat(0x22282c),[-5.0,0,0]).material.side=T.DoubleSide;
 // Orange flange rings at the section joints; bolt bumps along the cut edge
 // of the combustor and turbine case flanges.
 for(const[x,r,t]of[[-3.3,2.56,.13],[-1.15,2.5,.12],[1.7,.95,.10],[3.3,.98,.10],[4.1,2.52,.12]])
  mesh(root,new T.TorusGeometry(r,t,8,22,Math.PI).rotateY(Math.PI/2),ringM,[x,0,0]);
 for(const[x,r]of[[1.7,.95],[3.3,.98]])for(let i=0;i<8;i++){const a=Math.PI+i/8*Math.PI;box(root,ringM,[x,Math.cos(a)*r,Math.sin(a)*r],[.08,.08,.08]);}
 // Core casing half-shell, bypass duct wall, splitter, outlet guide vanes.
 const core=mesh(root,new T.CylinderGeometry(.92,.92,7.8,20,1,true,Math.PI/2,Math.PI).rotateZ(Math.PI/2),caseM,[1.1,0,0]);core.material=caseM.clone();core.material.side=T.DoubleSide;
 const ogv=new T.Group();root.add(ogv);ogv.position.x=-3.15;
 for(let i=0;i<30;i++){const b=new T.Group();ogv.add(b);b.rotation.x=i/30*Math.PI*2;box(b,compB,[0,1.5,0],[.05,1.02,.075]);}
 mesh(root,new T.TorusGeometry(2.04,.09,6,20,Math.PI).rotateY(Math.PI/2),ngvM,[-3.45,0,0]);
 const duct=mesh(root,new T.CylinderGeometry(2.08,2.08,8.4,20,1,true,Math.PI/2,Math.PI).rotateZ(Math.PI/2),grayM,[.6,0,0]);duct.material=grayM.clone();duct.material.side=T.DoubleSide;
 rod(root,gold,[2.35,-2.42,.34],[2.0,-.52,.12],.05);box(root,ngvM,[2.18,-1.5,.24],[.16,.16,.16]);
 // Thick cut-edge rails along the half-shell rims (the reference model's
 // machined cut faces), plus structural mount bosses and an accessory
 // gearbox under the core.
 for(const zz of[2.55,-2.55])rod(root,ringM,[-5.2,0,zz],[4.2,0,zz],.085);
 for(const zz of[.92,-.92])rod(root,ringM,[-2.8,0,zz],[5.0,0,zz],.06);
 box(root,ringM,[-4.35,2.66,0],[.5,.14,.4]);rod(root,ringM,[-4.35,2.74,0],[-4.35,3.15,0],.09);
 box(root,ringM,[4.1,2.6,0],[.44,.14,.36]);rod(root,ringM,[4.1,2.68,0],[4.1,3.05,0],.085);
 for(const sy of[1,-1])box(root,ngvM,[1.7,sy*1.0,0],[.3,.14,.5]);
 box(root,ngvM,[.45,-1.14,0],[.8,.3,.52]);
 ball(root,leM,[.2,-1.14,.18],[.09,.09,.05]);ball(root,leM,[.72,-1.14,.18],[.09,.09,.05]);
 rod(root,ngvM,[.1,-1.0,0],[.1,-.62,0],.045);rod(root,ngvM,[.8,-1.0,0],[.8,-.6,0],.045);
 for(const zz of[.45,-.45])rod(root,cradleM2,[6.05,-.52,zz],[7.05,-2.85,zz*1.5],.10);
 // Fan: 18 wide-chord near-black blades with silver leading edges; black
 // spinner cone with one painted white rotation swirl.
 const fan=new T.Group();root.add(fan);fan.position.x=-4.1;
 const spinTex=(()=>{const c=document.createElement('canvas');c.width=256;c.height=256;const x=c.getContext('2d');x.fillStyle='#17191c';x.beginPath();x.arc(128,128,128,0,7);x.fill();x.strokeStyle='#f2f4f5';x.lineWidth=30;x.beginPath();x.arc(128,128,70,.6,3.3);x.stroke();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;})();
 const spinner=mesh(fan,new T.ConeGeometry(.34,.62,16),new T.MeshStandardMaterial({map:spinTex,roughness:.5}),[.31,0,0]);spinner.rotation.z=Math.PI/2;
 for(let i=0;i<18;i++){const b=new T.Group();fan.add(b);b.rotation.x=i/18*Math.PI*2;
  const blade=box(b,fanM,[0,1.02,0],[.07,1.5,.26]);blade.rotation.y=.58;
  const le=box(b,leM,[0,1.02,-.145],[.075,1.44,.05]);le.rotation.y=.58;}
 ball(fan,mat(0x1c2125),[-.12,0,0],[.42,.42,.14]);
 mesh(fan,new T.TorusGeometry(.4,.07,8,18).rotateY(Math.PI/2),leM,[-.05,0,0]);
 mesh(fan,new T.TorusGeometry(1.16,.05,8,20).rotateY(Math.PI/2),drumM,[.05,0,0]);
 // Two-spool core: gray tapered drum carrying 3 LP booster rows and nine HP
 // rows, alternating silver and graphite for the serpentine look.
 const lp=[],hp=[];
 const drum=mesh(root,new T.CylinderGeometry(.52,.34,4.2,16,1,true).rotateZ(Math.PI/2),drumM,[-.4,0,0]);drum.material=drumM.clone();drum.material.side=T.DoubleSide;
 const rows=[[-2.3,.82,lp,compA],[-1.7,.72,lp,compB],[-1.1,.62,lp,compA]];
 for(let i=0;i<9;i++)rows.push([-.35+i*.21,.52-.028*i,hp,i%2?compB:compA]);
 for(const[x,r,list,material]of rows){
  const d=new T.Group();root.add(d);d.position.x=x;
  mesh(d,new T.CylinderGeometry(r*.3,r*.3,.11,14).rotateZ(Math.PI/2),drumM,[0,0,0]);
  for(let i=0;i<16;i++){const b=new T.Group();d.add(b);b.rotation.x=i/16*Math.PI*2;const blade=box(b,material,[0,r*.66,0],[.05,r*.62,.045]);blade.rotation.y=.5;}
  list.push(d);}
 // Static stator vane rings between every rotor row: compressor stators
 // (fixed; rotors spin, stators stand) and turbine nozzle rings ahead of
 // each turbine row.
 const stator=(x,r,mt)=>{const g=new T.Group();root.add(g);g.position.x=x;
  for(let i=0;i<14;i++){const b=new T.Group();g.add(b);b.rotation.x=i/14*Math.PI*2;const v=box(b,mt,[0,r*.68,0],[.045,r*.6,.07]);v.rotation.y=.62;}
  mesh(g,new T.TorusGeometry(r*.98,.035,6,18).rotateY(Math.PI/2),mt,[0,0,0]);return g;};
 for(const[x,r]of[[-2.0,.76],[-1.4,.67]])stator(x,r,compB);
 for(let i=0;i<8;i++)stator(-.245+i*.21,.505-.028*i,i%2?compA:compB);
 for(const[x,r]of[[3.28,.52],[3.79,.63],[4.26,.685],[4.73,.72],[5.2,.76]])stator(x,r,ngvM);
 // Annular combustor: dark case, green liner rings, gold manifold with 14
 // swirl nozzles, two igniters, flame ring.
 const diff=mesh(root,new T.CylinderGeometry(.9,.84,.5,18,1,true,Math.PI/2,Math.PI).rotateZ(Math.PI/2),grayM,[1.72,0,0]);diff.material=grayM.clone();diff.material.side=T.DoubleSide;
 const comb=new T.Group();root.add(comb);comb.position.x=2.0;
 const combCase=mesh(comb,new T.CylinderGeometry(.88,.88,1.3,18,1,true,Math.PI/2,Math.PI).rotateZ(Math.PI/2),combM,[0,0,0]);combCase.material=combM.clone();combCase.material.side=T.DoubleSide;
 mesh(comb,new T.TorusGeometry(.66,.13,10,22).rotateY(Math.PI/2),greenM,[-.05,0,0]);
 mesh(comb,new T.TorusGeometry(.40,.10,8,18).rotateY(Math.PI/2),greenD,[-.05,0,0]);
 mesh(comb,new T.TorusGeometry(.95,.035,6,20).rotateY(Math.PI/2),gold,[-.12,0,0]);
 const flames=[];
 for(let i=0;i<14;i++){const a=i/14*Math.PI*2;mesh(comb,new T.CylinderGeometry(.042,.042,.3,8).rotateZ(Math.PI/2),gold,[Math.cos(a)*.95,Math.sin(a)*.95,0]);
  const cup=mesh(comb,new T.ConeGeometry(.085,.14,8),combM,[Math.cos(a)*.78,Math.sin(a)*.78,0]);cup.rotation.z=Math.PI/2;}
 for(let i=0;i<6;i++){const a=(i/6+.08)*Math.PI*2;const f=mesh(comb,new T.ConeGeometry(.11,.5,8),hotM,[.35,Math.sin(a)*.6,Math.cos(a)*.6]);f.rotation.z=-Math.PI/2;flames.push(f);}
 mesh(comb,new T.TorusGeometry(.5,.11,8,20).rotateY(Math.PI/2),hotM,[0,0,0]);
 for(const s of[-1,1])mesh(comb,new T.CylinderGeometry(.05,.05,.34,8).rotateX(Math.PI/2),leM,[0,.98,s*.28]);
 // Turbines: nozzle guide vane ring, single HP stage, five expanding LP
 // stages with dark inter-stage vane rings.
 const ngv=new T.Group();root.add(ngv);ngv.position.x=2.72;
 for(let i=0;i<12;i++){const b=new T.Group();ngv.add(b);b.rotation.x=i/12*Math.PI*2;box(b,ngvM,[0,.45,0],[.05,.5,.06]);}
 const hpt=new T.Group();root.add(hpt);hpt.position.x=3.0;
 mesh(hpt,new T.CylinderGeometry(.15,.15,.11,14).rotateZ(Math.PI/2),turbA,[0,0,0]);
 for(let i=0;i<16;i++){const b=new T.Group();hpt.add(b);b.rotation.x=i/16*Math.PI*2;const blade=box(b,turbB,[0,.35,0],[.05,.55,.045]);blade.rotation.y=-.5;}
 const lpt=[];for(const[x,r]of[[3.55,.58],[4.02,.66],[4.49,.70],[4.96,.73],[5.43,.78]]){const d=new T.Group();root.add(d);d.position.x=x;
  mesh(d,new T.CylinderGeometry(r*.3,r*.3,.11,14).rotateZ(Math.PI/2),turbA,[0,0,0]);
  for(let i=0;i<16;i++){const b=new T.Group();d.add(b);b.rotation.x=i/16*Math.PI*2;const blade=box(b,turbB,[0,r*.66,0],[.05,r*.62,.045]);blade.rotation.y=-.5;}
  lpt.push(d);}
 for(const[x,r]of[[3.78,.62],[4.25,.68],[4.72,.715],[5.19,.755]])mesh(root,new T.TorusGeometry(r,.05,6,18).rotateY(Math.PI/2),ngvM,[x,0,0]);
 rod(root,mat(0xc9a24a),[-4.1,0,0],[5.43,0,0],.065);
 rod(root,compB,[1.45,0,0],[3.0,0,0],.09);
 // Exhaust: black core nozzle with small chevrons, tail plug, orange rear
 // ring and eight rear mounting struts (the reference model's "fingers").
 mesh(root,new T.CylinderGeometry(.82,.55,1.1,16,1,true).rotateZ(Math.PI/2),blackM,[6.0,0,0]).material.side=T.DoubleSide;
 const bullet=mesh(root,new T.ConeGeometry(.30,.7,12),blackM,[6.5,0,0]);bullet.rotation.z=-Math.PI/2;
 mesh(root,new T.TorusGeometry(.8,.08,8,18).rotateY(Math.PI/2),ngvM,[6.55,0,0]);
 mesh(root,new T.TorusGeometry(2.5,.10,8,24,Math.PI).rotateY(Math.PI/2),caseM,[4.2,0,0]);
 for(let i=0;i<12;i++){const a=Math.PI+(i+.5)/12*Math.PI;const c=new T.Mesh(new T.ConeGeometry(.10,.34,4),blackM);c.position.set(6.18,Math.cos(a)*.78,Math.sin(a)*.78);c.rotation.z=-Math.PI/2;root.add(c);}
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2;rod(root,ringM,[5.6,Math.cos(a)*.6,Math.sin(a)*.6],[6.35,Math.cos(a)*1.02,Math.sin(a)*1.02],.07);}
 // Curved black display cradle: two side plates wrapping under the engine
 // plus a base slab (local floor is y=-3.0).
 const cradleM=mat(0x111417);
 for(const sd of[-1,1]){const plate=mesh(root,new T.RingGeometry(2.60,2.92,24,1,4.22,1.62),cradleM,[0,0,sd*.62]);plate.material=cradleM.clone();plate.material.side=T.DoubleSide;
 rod(root,cradleM,[4.9,-2.72,sd*.66],[5.72,-.72,sd*.34],.15);}
 box(root,cradleM,[0,-2.87,0],[5.8,.36,2.0]);
 batch(root);
 return{root,fan,lp,hp,hpt,lpt,flames,
  update(t,{power=1}={}){const lw=t*2.6*power,hw=t*5.4*power;fan.rotation.x=lw;for(const d of lp)d.rotation.x=lw;for(const d of hp)d.rotation.x=hw;hpt.rotation.x=hw;for(const d of lpt)d.rotation.x=lw;
   const pulse=1+.05*Math.sin(t*5);for(const f of flames)f.scale.setScalar(pulse);}};}

// Instanced airflow puffs along a curve: one draw call, pure function of t.
// `along(u)` scales puff size along the path (compressor squeeze, exhaust
// expansion); `color2` tints puffs toward a second colour along the path.
const X=new T.Vector3(1,0,0),_d=new T.Object3D(),_p=new T.Vector3(),_tan=new T.Vector3(),_q=new T.Quaternion(),_c=new T.Color(),_c2=new T.Color();
export function flow(parent,curve,{count=60,color=0x9cc8e8,color2=null,size=.09,rate=.12,spread=.16,seed=1,opacity=.85,along=null}={}){
 const m=new T.MeshStandardMaterial({color,roughness:.4,metalness:.05,emissive:color2??color,emissiveIntensity:.28,transparent:true,opacity});
 const inst=new T.InstancedMesh(new T.SphereGeometry(1,8,6),m,count);inst.frustumCulled=false;parent.add(inst);
 if(color2)_c2.set(color2);
 return{mesh:inst,update(t,visible=true){inst.visible=visible;if(!visible)return;
  for(let i=0;i<count;i++){const u=((i/count)+t*rate)%1;curve.getPoint(u,_p);curve.getTangent(u,_tan);
   const wob=Math.sin((i*7+seed)*1.7+t*2)*spread;
   _d.position.set(_p.x,_p.y+wob*.6,_p.z+wob*.6);
   _q.setFromUnitVectors(X,_tan.normalize());_d.quaternion.copy(_q);
   const k=along?along(u):1;
   _d.scale.set(size*k*(1+.35*Math.sin(i*3+seed)),size*k*.62,size*k*.62);_d.updateMatrix();inst.setMatrixAt(i,_d.matrix);
   if(color2){_c.set(color).lerp(_c2,Math.min(1,u*1.15));inst.setColorAt(i,_c);}}
  inst.instanceMatrix.needsUpdate=true;if(color2&&inst.instanceColor)inst.instanceColor.needsUpdate=true;}};
}
export function sun(parent,pos,r=2.4){const g=new T.Group();parent.add(g);g.position.set(...pos);ball(g,new T.MeshBasicMaterial({color:0xffe3a3,transparent:true,opacity:.35}),[0,0,0],r*1.6);ball(g,new T.MeshBasicMaterial({color:0xffd98a}),[0,0,0],r);batch(g);return g;}
export function cloud(parent,pos,s=1,color=0xffffff){const g=new T.Group();parent.add(g);g.position.set(...pos);g.scale.setScalar(s);const m=mat(color,.95,0);
 for(const[x,y,z,r]of[[0,0,0,1.6],[1.3,.1,.3,1.1],[-1.4,.05,-.2,1.15],[.5,.5,-.4,1.0],[-.6,.4,.4,.95]])ball(g,m,[x,y,z],r);batch(g);return g;}
