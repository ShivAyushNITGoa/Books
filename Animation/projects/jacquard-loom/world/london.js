// London study (~1840s): Charles Babbage beside a model of his proposed
// Analytical Engine (card reader feeding operation + variable cards, the
// "mill" of meshing gears and the "store" of figure-wheel columns), Ada
// Lovelace at a writing desk with her Note A, and Babbage's woven silk portrait
// of Jacquard on the wall (woven on a Jacquard loom from ~24,000 cards).
import{T,mat,mesh,box,ball,rod,batch,fin}from'./geometry.js';
import{M,C,label,hash,notesTexture,portraitTexture,cardMaterial}from'./palette.js';
import{smooth,clamp,plateau}from'./timing.js';
import{cardChain}from'./chain.js';
import{tbox,repeatMat,plankTexture,damaskTexture,rugTexture,paintingTexture,clockFaceTexture,gearGeo as gearGeo2,turned,curtains,chandelier,frame,bookStack,chair,spool,lightShaft,gown,tailcoat}from'./props.js';
import{character,SKINS}from'./characters.js';
export const STUDY=[120,0,0],ENGINE=[123.2,0,-2.1],DESK=[116.4,0,-2.6],PORTRAIT=[119.6,2.75,-4.84];
function gearGeo(R,teeth,depth=.06){const s=new T.Shape(),n=teeth*2;for(let i=0;i<=n*2;i++){const a=i/(n*2)*Math.PI*2,rr=(Math.floor(i/2)%2)?R*.86:R;const x=Math.cos(a)*rr,y=Math.sin(a)*rr;i?s.lineTo(x,y):s.moveTo(x,y);}
 const h=new T.Path();h.absarc(0,0,R*.18,0,Math.PI*2,true);s.holes=[h];const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:4});g.translate(0,0,-depth/2);return g;}
function digitTexture(){const c=document.createElement('canvas');c.width=640;c.height=64;const x=c.getContext('2d');x.fillStyle='#d8b56a';x.fillRect(0,0,640,64);
 x.fillStyle='#3a2a14';x.font='700 44px Film';x.textAlign='center';x.textBaseline='middle';for(let d=0;d<10;d++){x.fillText(String(d),d*64+32,34);x.fillRect(d*64,0,2,64);}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;}
export function buildLondon(G){
 const R=new T.Group();R.position.fromArray(STUDY);G.add(R);const st=new T.Group();R.add(st);const tx=new T.Group();R.add(tx); // tx: textured, never batched
 // ---------------- the room x[-7,7] z[-5,5] (local), open to the south; east wall has a bay
 // R02: damask wallpaper, oak boards and a patterned rug are textures (one rug plane - the
 // old three stacked rug planes 2 mm apart could z-fight at distance)
 const paperM=repeatMat(damaskTexture(),{roughness:.9}),panel=mat(0x5a3522,.75,.02),floorM=repeatMat(plankTexture({base:[106,70,46],planks:8,seed:5}),{roughness:.7});
 const paper=paperM;tbox(tx,floorM,[0,-.05,0],[14.4,.1,10.4],2.6);
 const rug=mesh(tx,new T.PlaneGeometry(6,4.2),new T.MeshStandardMaterial({map:rugTexture(),roughness:.97}),[1,.008,-.4]);rug.rotation.x=-Math.PI/2;rug.material.polygonOffset=true;rug.material.polygonOffsetFactor=-1;rug.material.polygonOffsetUnits=-1;
 const WP=(pos,size)=>tbox(tx,paperM,pos,size,1.05);
 // back wall with one tall window (west half) and the portrait (centre)
 const wx=-4.6,ww=1.7,wy0=1.2,wy1=4.2;
 WP([(-7+wx-ww/2)/2,2.8,-5],[wx-ww/2+7,5.6,.24]);WP([(wx+ww/2+7)/2,2.8,-5],[7-wx-ww/2,5.6,.24]);
 WP([wx,wy0/2,-5],[ww,wy0,.24]);WP([wx,(wy1+5.6)/2,-5],[ww,5.6-wy1,.24]);
 for(const y of[wy0,wy1,(wy0+wy1)/2])box(st,panel,[wx,y,-4.95],[ww+.1,.08,.16]);for(const s of[-1,0,1])box(st,panel,[wx+s*ww/2,(wy0+wy1)/2,-4.95],[.08,wy1-wy0,.16]);
 // R02 window: glass panes, sill, velvet curtains with a pelmet, and a soft shaft of light
 mesh(tx,new T.PlaneGeometry(ww,wy1-wy0),M.glass,[wx,(wy0+wy1)/2,-5.0]);box(st,panel,[wx,wy0-.08,-4.82],[ww+.4,.08,.34]);
 curtains(st,[wx,wy1+.35,-4.72],{w:ww+.7,h:wy1-wy0+.55,color:0x6a1f26});
 lightShaft(tx,[wx+.2,1.05,-3.4],{w:1.5,h:5,rot:[-.72,0,0],opacity:.09});
 // cornice + picture rail
 box(st,panel,[0,5.5,-4.85],[14,.14,.14]);box(st,mat(0xe8e0cc,.9,0),[0,5.4,-4.86],[14,.06,.08]);box(st,panel,[0,4.5,-4.86],[14,.04,.06]);
 box(st,panel,[-6.85,5.5,0],[.14,.14,10]);box(st,panel,[-6.86,4.5,0],[.06,.04,10]);
 // gas chandelier over the rug, paintings
 const chFl=chandelier(st,tx,[1,5.6,-.4]);
 frame(st,tx,paintingTexture(2),[-6.84,3.0,1.6],1.2,.9,{rotY:Math.PI/2});
 frame(st,tx,paintingTexture(5),[-2.5,3.05,-4.86],.8,.6);
 // dado panelling + skirting on all walls
 box(st,panel,[0,.6,-4.86],[14,1.2,.06]);box(st,panel,[0,1.22,-4.82],[14,.06,.1]);
 // west wall solid, east wall with a wide bay to the floating digital exhibit
 WP([-7,2.8,0],[.24,5.6,10]);box(st,panel,[-6.86,.6,0],[.06,1.2,10]);
 WP([7,2.8,-3.45],[.24,5.6,3.1]);WP([7,2.8,3.45],[.24,5.6,3.1]);WP([7,.35,0],[.24,.7,3.8]);WP([7,(4.6+5.6)/2,0],[.24,1,3.8]);
 for(const s of[-1,1])box(st,panel,[7,2.65,s*1.9],[.36,3.9,.16]);box(st,panel,[7,4.6,0],[.36,.16,4]);
 for(const x of[-7,7])for(const z of[-5,5])box(st,panel,[x,2.8,z],[.34,5.6,.34]);
 box(st,panel,[0,5.5,5],[14.4,.4,.36]);WP([0,5.9,5.05],[14.4,.8,.2]);
 box(st,mat(0xe8e0cc,.9,0),[0,5.62,0],[14.4,.06,10.4]); // ceiling
 const roof=fin(st,[[-5.6,0],[5.6,0],[0,2.6]],14.8,mat(0x56606a,.85,.05),[-7.4,5.66,0]);roof.rotation.y=Math.PI/2;
 for(const s of[-1,1]){const gable=fin(st,[[-5.3,0],[5.3,0],[0,2.4]],.2,mat(0x8a4f3c,.9,0),[s*7-.1,5.6,0]);gable.rotation.y=Math.PI/2;}
 // bookcases along the west wall
 for(const z of[-3.3,-1.2]){box(st,panel,[-6.6,1.8,z],[.6,3.6,1.9]);for(let r=0;r<5;r++){box(st,mat(0x3e2416,.8,0),[-6.32,.45+r*.7,z],[.04,.04,1.8]);
  for(let b=0;b<12;b++){const h=.42+hash(r*20+b+z*7)*.18;box(st,mat([0x7a2230,0x1f4f5a,0x8a6a2c,0x3a3a5a,0x5a6a3a][(b+r)%5],.85,0),[-6.4,.49+r*.7+h/2,z-.82+b*.14],[.3,h,.11]);}}}
 // fireplace on the west wall + mantel clock
 box(st,mat(0xd8d0c0,.8,0),[-6.75,.75,1.6],[.4,1.5,1.7]);box(st,mat(0x1a1614,.9,0),[-6.55,.55,1.6],[.06,.9,1.0]);box(st,mat(0xd8d0c0,.8,0),[-6.6,1.55,1.6],[.6,.1,2.0]);
 box(st,M.brass,[-6.6,1.75,1.6],[.2,.3,.16]);
 // R02 fireplace: marble surround, iron grate, glowing coals, a mantel clock with a real face, candlesticks
 for(const z of[.85,2.35])box(st,mat(0xe6dfd2,.6,0),[-6.6,.75,z],[.24,1.5,.2]);box(st,mat(0xe6dfd2,.6,0),[-6.58,1.45,1.6],[.3,.16,1.7]);
 box(st,mat(0x2a2624,.7,.4),[-6.55,.25,1.6],[.36,.06,.8]);for(let i=0;i<5;i++)rod(st,mat(0x2a2624,.7,.4),[-6.4,.25,1.28+i*.16],[-6.4,.55,1.28+i*.16],.012);
 const coals=[];for(let i=0;i<7;i++)coals.push(ball(tx,new T.MeshBasicMaterial({color:0xff7a2a,toneMapped:false}),[-6.6+(i%2)*.06,.32+(i%3)*.03,1.36+i*.08],[.05,.035,.05]));
 const fireGlow=new T.PointLight(0xff8a3a,1.2,4,1.8);fireGlow.position.set(-6.2,.5,1.6);R.add(fireGlow);
 box(st,mat(0x3a2418,.6,.05),[-6.6,1.78,1.6],[.18,.34,.3]);const cf=mesh(tx,new T.CircleGeometry(.1,24),new T.MeshStandardMaterial({map:clockFaceTexture(),roughness:.5}),[-6.505,1.82,1.6]);cf.rotation.y=Math.PI/2;
 for(const z of[.95,2.25]){turned(st,M.brass,[-6.6,1.53,z],[[.0,0],[.06,0],[.05,.02],[.02,.05],[.025,.14],[.015,.2],[.03,.22],[0,.23]]);box(st,mat(0xf3ead5,.9,0),[-6.6,1.83,z],[.03,.14,.03]);}

 // ---- Ada's writing desk with the notes, quill, ink, candle
 const D=DESK.map((v,i)=>v-STUDY[i]);
 box(st,panel,[D[0],.78,D[2]],[1.7,.08,.9]);for(const sx of[-1,1])box(st,panel,[D[0]+sx*.75,.39,D[2]],[.12,.78,.8]);
 box(st,panel,[D[0],.97,D[2]-.4],[1.6,.3,.12]); // gallery at the back of the desk
 // R02 desk detail: turned legs, a green leather top, books, a pen tray, a chair
 box(st,mat(0x2f4a3e,.85,0),[D[0],.825,D[2]+.05],[1.5,.01,.7]);
 for(const sx of[-1,1])turned(st,panel,[D[0]+sx*.75,0,D[2]+.35],[[.0,0],[.05,0],[.035,.1],[.03,.4],[.05,.55],[.035,.7],[.05,.74],[0,.74]]);
 bookStack(st,[D[0]+.55,.83,D[2]-.18],4,.3);bookStack(st,[D[0]-.5,.83,D[2]-.2],2,-.2);
 box(st,M.brass,[D[0]+.25,.84,D[2]-.25],[.3,.02,.08]);
 chair(st,[D[0]-.62,0,D[2]+.9],Math.PI+.35);
 box(st,mat(0x1a1a22,.4,.2),[D[0]+.6,.88,D[2]+.1],[.1,.12,.1]);rod(st,mat(0xf3ead5,.8,0),[D[0]+.6,.9,D[2]+.1],[D[0]+.72,1.25,D[2]+.02],.012);
 box(st,M.brass,[D[0]-.66,.86,D[2]+.15],[.14,.04,.14]);box(st,mat(0xf3ead5,.9,0),[D[0]-.66,.99,D[2]+.15],[.05,.22,.05]);
 const flame=mesh(R,new T.SphereGeometry(.03,8,6),new T.MeshBasicMaterial({color:0xffd27a,toneMapped:false}),[D[0]-.66,1.13,D[2]+.15],[1,1.8,1]);
 // the open notebook (Note A): textured, kept out of the batch
 const notesM=new T.MeshStandardMaterial({map:notesTexture(),roughness:.92,metalness:0});
 const notes=mesh(R,new T.PlaneGeometry(.6,.8),notesM,[D[0]-.02,.868,D[2]+.06]);notes.rotation.x=-Math.PI/2+.08;
 // ---- the woven portrait of Jacquard (on the back wall)
 const Pp=PORTRAIT.map((v,i)=>v-STUDY[i]);
 const pm=new T.MeshStandardMaterial({map:portraitTexture(),roughness:.7,metalness:0});
 mesh(R,new T.PlaneGeometry(1.0,1.25),pm,[Pp[0],Pp[1],Pp[2]+.05]);
 for(const[x,y,w,h]of[[0,.68,1.24,.12],[0,-.68,1.24,.12],[-.56,0,.12,1.48],[.56,0,.12,1.48]])box(st,mat(0xc99a45,.35,.75),[Pp[0]+x,Pp[1]+y,Pp[2]+.05],[w,h,.08]);
 const plaque=label(R,'WOVEN IN SILK, LYON 1839',[Pp[0],Pp[1]-.95,Pp[2]+.08],.16,'#ffe2a8','rgba(40,26,14,.85)');
 // ---------------- the Analytical Engine (model)
 const E=new T.Group();E.position.set(ENGINE[0]-STUDY[0],0,ENGINE[2]-STUDY[2]);R.add(E);const est=new T.Group();E.add(est);
 const brass=M.brass,iron=M.iron;
 box(est,mat(0x4a2c1c,.7,.02),[0,.25,0],[3.4,.5,1.5]);box(est,brass,[0,.52,0],[3.3,.04,1.4]);
 box(est,brass,[.25,2.62,0],[2.9,.05,1.3]);for(const x of[-1.2,1.7])for(const z of[-.6,.6])rod(est,iron,[x,.52,z],[x,2.62,z],.035);
 // R02: moulded plinth with inset panels and a brass maker's plate; turned column bases and capitals,
 // a cornice with finials, bearing plates and collars on every figure-wheel axis, toothed racks
 box(est,mat(0x3a2216,.7,.02),[0,.04,0],[3.6,.08,1.7]);box(est,brass,[0,.47,.755],[3.3,.03,.02]);
 for(const x of[-1.1,0,1.1])box(est,mat(0x5a3522,.65,.02),[x,.25,.755],[.9,.28,.02]);
 for(const x of[-1.2,1.7])for(const z of[-.6,.6]){turned(est,brass,[x,.54,z],[[0,0],[.08,0],[.08,.04],[.05,.07],[.045,.12],[0,.12]]);turned(est,brass,[x,2.48,z],[[0,0],[.045,0],[.05,.05],[.08,.1],[.08,.14],[0,.14]]);}
 box(est,mat(0x4a2c1c,.7,.02),[.25,2.69,0],[3.0,.1,1.4]);for(const x of[-1.2,1.7])for(const z of[-.6,.6]){turned(est,brass,[x,2.74,z],[[0,0],[.05,0],[.06,.04],[.03,.08],[.045,.13],[0,.18]]);}
 for(const y of[1.05,1.85]){box(est,iron,[-.12,y,.25],[.62,.035,.035]);for(let i=0;i<12;i++)box(est,brass,[-.4+i*.05,y+.025,.25],[.018,.02,.04]);}
 // store: 6 figure-wheel columns x 9 wheels (each wheel shows a digit)
 const digit=digitTexture(),wheelM=[new T.MeshStandardMaterial({map:digit,roughness:.4,metalness:.6}),brass,brass];
 const wheelG=new T.CylinderGeometry(.13,.13,.1,20),wheels=[];
 for(let c=0;c<6;c++){const x=.35+c*.24;rod(est,iron,[x,.54,.3],[x,2.6,.3],.012);
  for(let k=0;k<9;k++){const w=new T.Mesh(wheelG,wheelM);w.position.set(x,.75+k*.2,.3);E.add(w);wheels.push({w,c,k});if(k<8)mesh(est,new T.CylinderGeometry(.03,.03,.1,10),iron,[x,.85+k*.2,.3]);}
  box(est,brass,[x,.6,.3],[.18,.03,.18]);box(est,brass,[x,2.55,.3],[.18,.03,.18]);}
 // mill: three meshing gears on vertical axes + one big crown gear
 const gearM=new T.MeshStandardMaterial({color:0xd4a24c,roughness:.35,metalness:.8});
 const gears=[];const addGear=(R0,n,x,y,z,sp,ph)=>{const g=new T.Mesh(gearGeo2(R0,n*2,.07,R0>.3?5:0),gearM);g.position.set(x,y,z);g.rotation.x=Math.PI/2;E.add(g);gears.push({g,sp,ph});return g;};
 addGear(.42,16,-.55,1.25,.15,.6,0);addGear(.26,10,-.55+.62,1.25,.15,-.6*16/10,.15);addGear(.42,16,-.55,2.05,.15,-.6,.1);addGear(.26,10,-.55-.62,2.05,.15,.6*16/10,0);
 rod(est,iron,[-.55,.54,.15],[-.55,2.6,.15],.04);
 // crank (Babbage turns the engine) and a barrel with studs (the control "program")
 const barrel=new T.Group();barrel.position.set(-.55,.85,-.35);E.add(barrel);mesh(barrel,new T.CylinderGeometry(.18,.18,.5,18),iron).rotation.z=Math.PI/2;
 for(let i=0;i<14;i++){const a=i*.9,x=-.2+(i%5)*.1;ball(barrel,brass,[x,Math.cos(a)*.19,Math.sin(a)*.19],[.03,.03,.03]);}
 // card reader: operation cards (cream) and variable cards (teal), fed into the side
 const prismM=iron;
 const opMat=q=>cardMaterial(q+400,1e9),varMat=q=>cardMaterial(q+900,0);
 const chainOp=cardChain(E,{pos:[-1.62,2.15,.25],count:14,cardLen:.16,width:.44,prismMat:prismM,matFor:opMat});
 const chainVar=cardChain(E,{pos:[-1.62,2.15,-.32],count:14,cardLen:.16,width:.44,prismMat:prismM,matFor:varMat});
 for(const ch of[chainOp,chainVar])ch.group.scale.setScalar(1);
 box(est,iron,[-1.35,2.3,-.03],[.3,.36,1.15]);
 batch(est);
 const crank=new T.Group();crank.position.set(1.75,1.0,.75);E.add(crank);rod(crank,iron,[0,0,0],[0,0,.18],.03);rod(crank,iron,[0,0,.18],[0,.3,.18],.025);ball(crank,M.timberDark,[0,.3,.28],[.04,.04,.1]);
 // a spoked flywheel on the crank shaft
 const fw=mesh(crank,gearGeo2(.34,40,.04,6),mat(0x2e3236,.5,.65),[0,0,-.05]);
 const lab=label(R,'ANALYTICAL ENGINE \u00b7 1837 DESIGN',[ENGINE[0]-STUDY[0]+.2,3.05,ENGINE[2]-STUDY[2]+.2],.26,'#ffe2a8','rgba(40,26,14,.85)');
 // ---------------- people
 const bab=character(R,{height:1.03,skin:SKINS[0],hair:{style:'crop',color:0x9a948c},brows:'angled',iris:0x2e4a5e,mouth:'smile',
  outfit:{jacket:0x22303f,sleeve:0x22303f,pants:0x2b2b30,shoes:0x161616,vest:false,tie:false}});
 bab.root.position.set(.3,0,-.5);bab.root.rotation.y=.35;
 tailcoat(bab.head.parent,{coat:0x22303f,vest:0x5e4a2e});
 box(bab.head.parent,mat(0xf3eee2,.8,0),[0,1.34,.17],[.16,.1,.08]);for(const s of[-1,1])box(bab.head,mat(0x9a948c),[s*.29,-.03,.08],[.04,.16,.08]);
 const ada=character(R,{height:.95,skin:SKINS[6],hair:{style:'bun',color:0x2b1d18},brows:'arch',iris:0x2e4a5e,mouth:'smile',cheeks:true,
  outfit:{jacket:0x5b3b6e,sleeve:0x5b3b6e,pants:0x5b3b6e,shoes:0x22181e,vest:false,tie:false}});
 ada.root.position.set(D[0]+.95,0,D[2]+.95);ada.root.rotation.y=-.75;
 // a full skirt and lace collar for Ada; side ringlets
 gown(ada.head.parent,{color:0x5b3b6e,trim:0x3f2950});
 for(const s of[-1,1])ball(ada.head,mat(0x2b1d18),[s*.27,.02,-.1],[.06,.1,.06]);
 const sh=new T.MeshBasicMaterial({color:0,transparent:true,opacity:.22,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});
 for(const[x,z]of[[.3,-.5],[D[0]+.95,D[2]+.95]]){const m=mesh(R,new T.CircleGeometry(.42,24),sh,[x,.022,z]);m.rotation.x=-Math.PI/2;m.renderOrder=2;}
 const lamp=new T.PointLight(0xffd6a0,8,14,1.6);lamp.position.set(-1,4.4,1.5);R.add(lamp);
 function update(t,sc){
  // engine: running from the moment Babbage is introduced
  const run=Math.max(0,t-62),ph=run*1.1;
  for(const g of gears)g.g.rotation.z=g.sp*ph+g.ph;
  barrel.rotation.x=-ph*.35;crank.rotation.z=-ph*1.4;
  // figure wheels step by tenths in a carry-like ripple (pure function of t)
  for(const{w,c,k}of wheels){const rate=[.9,.45,.22,1.3,.6,.3][c]*(1+k*.07),x=run*rate+hash(c*9+k)*10,i=Math.floor(x),f=smooth((x-i-.7)/.3);w.rotation.y=-(i+f)*Math.PI/5;}
  const cs=run*1.2;chainOp.update(Math.floor(cs)+smooth((cs%1-.6)/.4));chainVar.update(Math.floor(cs*.5)+smooth(((cs*.5)%1-.6)/.4));
  flame.scale.set(1,1.8+.25*Math.sin(t*11)+.15*Math.sin(t*17.3),1);
  chFl.forEach((f,i)=>f.scale.set(1,1.8+.14*Math.sin(t*9+i*1.7),1));coals.forEach((c,i)=>c.material.color.setRGB(1,.42+.1*Math.sin(t*2.3+i*1.9),.16));fireGlow.intensity=1.1+.15*Math.sin(t*3.1)+.08*Math.sin(t*7.7);
  bab.update(t,{pose:plateau(t,67.3,67.7,69.8,70.6)>.5||plateau(t,71.8,72.2,76.0,76.6)>.5?'point':null,look:-.25});
  ada.update(t,{pose:plateau(t,80.0,80.4,87.6,88)>.5?'point':null,look:.2-.15*plateau(t,76.6,77.2,79.6,80.2),nod:t>78&&t<78.7?.1*Math.sin(Math.PI*(t-78)/.7):0});}
 return{group:R,update,notes,bab,ada};}
