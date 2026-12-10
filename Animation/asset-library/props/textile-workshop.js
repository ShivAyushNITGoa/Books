// R02 set dressing: procedural surface textures (planks, plaster, damask,
// rug, paintings, the weaver's squared design paper) and detailed props for the
// Lyon workshop and the London study. Builders take {st, tx}: `st` is the static
// group that gets batch()-merged (untextured geometry only - batch drops UVs),
// `tx` holds textured or animated pieces. Everything is deterministic.
import{T,mat,mesh,box,ball,rod}from'./textile-geometry.js';
import{hash,motifRose}from'./textile-palette.js';
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')];};
function tex(c,repeat=null,aniso=8){const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=aniso;if(repeat){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...repeat);}return t;}
const rnd=(i)=>hash(i*1.37+.11);
// ---------------------------------------------------------------- textures
// wide floor planks with grain, seams and nail heads (repeat to cover a floor)
export function plankTexture({base=[122,84,52],planks=6,size=1024,seed=1}={}){const[c,x]=cv(size,size);const ph=size/planks;
 for(let p=0;p<planks;p++){const k=.84+.3*rnd(p*7+seed),y=p*ph;x.fillStyle=`rgb(${base.map(v=>Math.round(v*k)).join(',')})`;x.fillRect(0,y,size,ph);
  // grain: long wavy darker streaks
  for(let g=0;g<26;g++){const yy=y+rnd(p*31+g+seed)*ph,a=.05+.08*rnd(p*13+g);x.strokeStyle=`rgba(40,22,10,${a})`;x.lineWidth=1+2*rnd(g*3+p);x.beginPath();x.moveTo(0,yy);
   for(let s=0;s<=16;s++)x.lineTo(s*size/16,yy+Math.sin(s*.9+g+p)*ph*.05);x.stroke();}
  // knots
  for(let n=0;n<2;n++){const kx=rnd(p*5+n+seed*3)*size,ky=y+ph*(.3+.4*rnd(p*9+n));x.fillStyle='rgba(60,32,14,.28)';x.beginPath();x.ellipse(kx,ky,size*.012,ph*.12,0,0,Math.PI*2);x.fill();}
  // butt joint + seam shadow + nails
  const jx=rnd(p*17+seed)*size;x.fillStyle='rgba(25,12,6,.55)';x.fillRect(jx,y,3,ph);x.fillRect(0,y,size,3);x.fillStyle='rgba(255,230,190,.10)';x.fillRect(0,y+3,size,2);
  x.fillStyle='rgba(30,30,32,.7)';for(const nx of[jx-12,jx+15])for(const f of[.25,.75]){x.beginPath();x.arc(nx,y+ph*f,3,0,Math.PI*2);x.fill();}}
 return tex(c);}
// lime plaster: soft mottling, a few hairline cracks, darker toward the floor
export function plasterTexture({base=[232,220,196],size=512,seed=3}={}){const[c,x]=cv(size,size);x.fillStyle=`rgb(${base})`;x.fillRect(0,0,size,size);
 for(let i=0;i<260;i++){const r=size*(.02+.08*rnd(i+seed)),px=rnd(i*3+seed)*size,py=rnd(i*7+seed)*size,d=rnd(i*11)>.5?255:0;const g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,`rgba(${d},${d*.92},${d*.8},${.035+.03*rnd(i*5)})`);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px-r,py-r,2*r,2*r);}
 x.strokeStyle='rgba(90,70,50,.18)';x.lineWidth=1;for(let k=0;k<4;k++){let px=rnd(k*19+seed)*size,py=rnd(k*23+seed)*size;x.beginPath();x.moveTo(px,py);for(let s=0;s<9;s++){px+=(rnd(k*40+s)-.5)*30;py+=10+rnd(k*50+s)*16;x.lineTo(px,py);}x.stroke();}
 return tex(c,null,4);}
// Victorian damask wallpaper: repeating flourish on a deep ground
export function damaskTexture({ground='#2f4a3e',ink='rgba(214,190,120,.13)',size=512}={}){const[c,x]=cv(size,size);x.fillStyle=ground;x.fillRect(0,0,size,size);
 const motif=(cx,cy,s)=>{x.save();x.translate(cx,cy);x.scale(s,s);x.fillStyle=ink;
  for(const m of[1,-1]){x.save();x.scale(m,1);x.beginPath();x.moveTo(0,-90);x.bezierCurveTo(40,-70,60,-20,20,10);x.bezierCurveTo(55,25,45,70,0,95);x.bezierCurveTo(10,60,18,30,0,15);x.closePath();x.fill();
   x.beginPath();x.ellipse(38,-40,12,22,.6,0,Math.PI*2);x.fill();x.beginPath();x.ellipse(34,55,9,16,-.5,0,Math.PI*2);x.fill();x.restore();}
  x.beginPath();x.arc(0,0,10,0,Math.PI*2);x.fill();x.restore();};
 for(const[cx,cy]of[[128,128],[384,384],[384,-128],[-128,384],[640,384],[384,640],[128,640],[640,128]])motif(cx,cy,.95);
 for(const[cx,cy]of[[384,128],[128,384],[384,-128+256],[640,640],[0,0],[512,0],[0,512],[512,512]])motif(cx,cy,.42);
 x.fillStyle='rgba(0,0,0,.08)';for(let i=0;i<size;i+=64)x.fillRect(i,0,1,size);
 return tex(c,[1,1]);}
// a Persian-style rug: border bands, a medallion and a field of small motifs
export function rugTexture({size=1024}={}){const[c,x]=cv(size,Math.round(size*.7));const W=c.width,H=c.height;
 x.fillStyle='#6a1f26';x.fillRect(0,0,W,H);const band=(m,col,w)=>{x.strokeStyle=col;x.lineWidth=w;x.strokeRect(m,m,W-2*m,H-2*m);};
 band(18,'#2a1418',30);band(46,'#b08a4a',14);band(70,'#22303f',30);band(96,'#b08a4a',8);
 x.fillStyle='rgba(176,138,74,.9)';for(let i=0;i<40;i++){const t=i/40;for(const[px,py]of[[70+t*(W-140),70],[70+t*(W-140),H-70],[70,70+t*(H-140)],[W-70,70+t*(H-140)]]){x.beginPath();x.moveTo(px,py-8);x.lineTo(px+8,py);x.lineTo(px,py+8);x.lineTo(px-8,py);x.fill();}}
 x.save();x.translate(W/2,H/2);for(const[r,col]of[[190,'#b08a4a'],[165,'#22303f'],[120,'#8a2a30'],[70,'#d8b56a'],[30,'#22303f']]){x.fillStyle=col;x.beginPath();for(let a=0;a<=32;a++){const ang=a/32*Math.PI*2,rr=r*(1+.12*Math.cos(ang*8));x.lineTo(Math.cos(ang)*rr*1.35,Math.sin(ang)*rr*.9);}x.fill();}x.restore();
 x.fillStyle='rgba(216,181,106,.35)';for(let i=0;i<70;i++){const px=140+rnd(i)*(W-280),py=140+rnd(i*3)*(H-280);if(Math.hypot((px-W/2)/1.35,(py-H/2)/.9)<230)continue;x.beginPath();x.arc(px,py,7,0,Math.PI*2);x.fill();}
 x.fillStyle='rgba(0,0,0,.06)';for(let i=0;i<W;i+=3)x.fillRect(i,0,1,H);
 return tex(c);}
// a small oil landscape (rolling hills, sky, a river)
export function paintingTexture(seed=1){const[c,x]=cv(384,288);const g=x.createLinearGradient(0,0,0,288);g.addColorStop(0,'#9fb6c4');g.addColorStop(.55,'#e8d6b0');g.addColorStop(1,'#6c7a4a');x.fillStyle=g;x.fillRect(0,0,384,288);
 for(let l=0;l<3;l++){x.fillStyle=['#7c8f66','#5f7450','#4a5c3c'][l];x.beginPath();x.moveTo(0,288);for(let s=0;s<=12;s++)x.lineTo(s*32,150+l*35+Math.sin(s*.8+l*2+seed)*18);x.lineTo(384,288);x.fill();}
 x.fillStyle='rgba(150,180,195,.8)';x.beginPath();x.moveTo(150,288);x.bezierCurveTo(170,240,240,230,230,200);x.lineTo(240,200);x.bezierCurveTo(260,240,210,260,220,288);x.fill();
 x.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<4;i++){x.beginPath();x.ellipse(60+i*90+seed*7,40+(i%2)*20,34,10,0,0,Math.PI*2);x.fill();}
 return tex(c,null,4);}
// the weaver's squared design paper (mise-en-carte): the rose drawn cell by cell
export function designPaperTexture(){const[c,x]=cv(512,640);x.fillStyle='#efe4c8';x.fillRect(0,0,512,640);const n=32,s=14,ox=32,oy=40;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){if(motifRose((i+.5)/n,(j+.5)/n)){x.fillStyle='#b8323c';x.fillRect(ox+i*s,oy+j*s,s,s);}}
 x.strokeStyle='rgba(60,90,120,.35)';x.lineWidth=1;for(let k=0;k<=n;k++){x.beginPath();x.moveTo(ox+k*s,oy);x.lineTo(ox+k*s,oy+n*s);x.stroke();x.beginPath();x.moveTo(ox,oy+k*s);x.lineTo(ox+n*s,oy+k*s);x.stroke();}
 x.strokeStyle='rgba(60,90,120,.7)';x.lineWidth=2;for(let k=0;k<=n;k+=8){x.beginPath();x.moveTo(ox+k*s,oy);x.lineTo(ox+k*s,oy+n*s);x.stroke();x.beginPath();x.moveTo(ox,oy+k*s);x.lineTo(ox+n*s,oy+k*s);x.stroke();}
 x.fillStyle='#3a2a20';x.font='italic 600 26px Georgia, serif';x.fillText('Rose \u2014 mise en carte, 32 \u00d7 32',ox,oy+n*s+46);x.font='italic 20px Georgia, serif';x.fillText('1 square = 1 thread \u00b7 1 line = 1 card',ox,oy+n*s+80);
 return tex(c,null,4);}
export function plateTexture(lines,{w=512,h=128,bg='#c99a45',ink='#3a2512'}={}){const[c,x]=cv(w,h);const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#e6c27a');g.addColorStop(.5,bg);g.addColorStop(1,'#8a6428');x.fillStyle=g;x.fillRect(0,0,w,h);
 x.strokeStyle='rgba(60,40,15,.7)';x.lineWidth=4;x.strokeRect(8,8,w-16,h-16);x.fillStyle=ink;x.textAlign='center';x.textBaseline='middle';
 lines.forEach((s,i)=>{x.font=(i?'600 ':'800 ')+(i?h*.18:h*.3)+'px Georgia, serif';x.fillText(s,w/2,h*(lines.length===1?.5:i?.74:.38));});
 for(const[px,py]of[[22,22],[w-22,22],[22,h-22],[w-22,h-22]]){x.fillStyle='#5a4020';x.beginPath();x.arc(px,py,6,0,Math.PI*2);x.fill();}
 return tex(c,null,8);}
export function clockFaceTexture(){const[c,x]=cv(256,256);x.fillStyle='#f3ead5';x.beginPath();x.arc(128,128,124,0,Math.PI*2);x.fill();x.strokeStyle='#3a2a20';x.lineWidth=6;x.stroke();
 x.fillStyle='#3a2a20';x.font='700 30px Georgia, serif';x.textAlign='center';x.textBaseline='middle';const R=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'];
 R.forEach((s,i)=>{const a=i/12*Math.PI*2-Math.PI/2;x.font='700 '+(s.length>2?20:26)+'px Georgia, serif';x.fillText(s,128+Math.cos(a)*96,128+Math.sin(a)*96);});
 x.lineCap='round';x.lineWidth=7;x.beginPath();x.moveTo(128,128);x.lineTo(128+52*Math.cos(-2.1),128+52*Math.sin(-2.1));x.stroke();x.lineWidth=4;x.beginPath();x.moveTo(128,128);x.lineTo(128+80*Math.cos(-.5),128+80*Math.sin(-.5));x.stroke();
 return tex(c,null,4);}
// soft additive light shaft (window light in dusty air)
export function shaftTexture(){const[c,x]=cv(128,256);const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'rgba(255,236,200,.55)');g.addColorStop(1,'rgba(255,236,200,0)');x.fillStyle=g;x.fillRect(0,0,128,256);
 const h=x.createLinearGradient(0,0,128,0);h.addColorStop(0,'rgba(0,0,0,1)');h.addColorStop(.2,'rgba(0,0,0,0)');h.addColorStop(.8,'rgba(0,0,0,0)');h.addColorStop(1,'rgba(0,0,0,1)');x.globalCompositeOperation='destination-out';x.fillStyle=h;x.fillRect(0,0,128,256);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;}
// ---------------------------------------------------------------- geometry helpers
// spur gear with teeth, a hub and spoke cut-outs (extruded, centred on z)
export function gearGeo(R,teeth,depth=.06,spokes=0){const s=new T.Shape(),n=teeth;for(let i=0;i<n;i++){const a0=i/n*Math.PI*2,da=Math.PI*2/n;
  const pts=[[a0,R*.88],[a0+da*.12,R],[a0+da*.38,R],[a0+da*.5,R*.88]];for(const[a,r]of pts){const x=Math.cos(a)*r,y=Math.sin(a)*r;i||a!==a0?s.lineTo(x,y):s.moveTo(x,y);}
  s.lineTo(Math.cos(a0+da)*R*.88,Math.sin(a0+da)*R*.88);}
 const holes=[];const hub=new T.Path();hub.absarc(0,0,R*.1,0,Math.PI*2,true);holes.push(hub);
 if(spokes){for(let k=0;k<spokes;k++){const a=k/spokes*Math.PI*2+Math.PI/spokes,da=Math.PI/spokes*.62,ri=R*.3,ro=R*.72,p=new T.Path();
  p.moveTo(Math.cos(a-da)*ri,Math.sin(a-da)*ri);p.absarc(0,0,ri,a-da,a+da,false);p.lineTo(Math.cos(a+da)*ro,Math.sin(a+da)*ro);p.absarc(0,0,ro,a+da,a-da,true);p.closePath();holes.push(p);}}
 s.holes=holes;const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelThickness:depth*.15,bevelSize:R*.012,bevelSegments:1,curveSegments:6});g.translate(0,0,-depth/2);g.computeVertexNormals();return g;}
// a turned baluster/post profile (lathe) - for table legs, finials, candlesticks
export function turned(parent,m,pos,profile,segs=14){const g=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),segs);return mesh(parent,g,m,pos);}
// ---------------------------------------------------------------- props
export function spool(st,pos,color,{len=.16,r=.045,axis='y'}={}){const g=new T.Group();g.position.fromArray(pos);st.add(g);if(axis==='z')g.rotation.x=Math.PI/2;if(axis==='x')g.rotation.z=Math.PI/2;
 const wood=mat(0xb07a4a,.7,0);mesh(g,new T.CylinderGeometry(r*1.25,r*1.25,len*.12,14),wood,[0,len*.47,0]);mesh(g,new T.CylinderGeometry(r*1.25,r*1.25,len*.12,14),wood,[0,-len*.47,0]);
 mesh(g,new T.CylinderGeometry(r,r*.96,len*.84,14),mat(color,.6,.05),[0,0,0]);return g;}
// wall creel: a frame of pegs carrying silk bobbins in many colours
export function creel(st,pos,{cols=7,rows=4,w=1.6,h=1.3}={}){const g=new T.Group();g.position.fromArray(pos);st.add(g);const wood=mat(0x6a4126,.8,.02);
 for(const s of[-1,1])box(g,wood,[s*w/2,0,0],[.07,h,.07]);for(let r=0;r<=rows;r++)box(g,wood,[0,-h/2+r*h/rows,0],[w,.05,.06]);
 const silk=[0x9c2433,0xd8b25a,0x1f5f66,0xf1e6cf,0x5a3a6a,0xc85a3a,0x2f6a3a,0xe8c8a0];
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const x=-w/2+(c+.5)*w/cols,y=-h/2+r*h/rows+.13;rod(g,mat(0x3a3a3a,.5,.5),[x,y-.08,0],[x,y-.08,.12],.008);spool(g,[x,y,.07],silk[(r*3+c)%silk.length],{len:.15,r:.038});}
 return g;}
// skeins of dyed silk hanging over a wall rod
export function skeins(st,pos,{n=6,w=1.4}={}){const g=new T.Group();g.position.fromArray(pos);st.add(g);rod(g,mat(0x6a4126,.8,0),[-w/2-.1,0,0],[w/2+.1,0,0],.025);
 for(const s of[-1,1])box(g,mat(0x3a3a3a,.5,.4),[s*(w/2+.05),.05,-.03],[.03,.12,.06]);
 const cols=[0x9c2433,0xd8b25a,0x1f5f66,0xb0526a,0x5a3a6a,0xe9d7b0,0x2f6a3a];
 for(let i=0;i<n;i++){const x=-w/2+(i+.5)*w/n,m=mat(cols[i%cols.length],.85,0);
  const loop=mesh(g,new T.TorusGeometry(.12,.035,8,16),m,[x,-.12,0],[.55,1.25,.6]);loop.rotation.y=Math.PI/2*.15*(i%2?1:-1);
  box(g,m,[x,-.3,0],[.07,.05,.07]);}
 return g;}
// hanging oil lantern (brass cage, glass, flame) on a chain from the ceiling
export function lantern(st,tx,pos,drop=.8){const brass=mat(0xb58a3e,.35,.75),g=new T.Group();g.position.fromArray(pos);st.add(g);
 rod(g,mat(0x2a2a2a,.5,.6),[0,0,0],[0,-drop,0],.01);mesh(g,new T.ConeGeometry(.13,.12,8),brass,[0,-drop-.04,0]);
 for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;rod(g,brass,[Math.cos(a)*.09,-drop-.1,Math.sin(a)*.09],[Math.cos(a)*.09,-drop-.34,Math.sin(a)*.09],.008);}
 mesh(g,new T.CylinderGeometry(.11,.11,.03,10),brass,[0,-drop-.35,0]);mesh(g,new T.CylinderGeometry(.04,.06,.06,10),brass,[0,-drop-.39,0]);
 const glass=mesh(tx,new T.CylinderGeometry(.075,.08,.22,12,1,true),new T.MeshStandardMaterial({color:0xfff2d0,roughness:.15,transparent:true,opacity:.28,depthWrite:false,emissive:0xffc070,emissiveIntensity:.25}),[pos[0],pos[1]-drop-.22,pos[2]]);
 const flame=mesh(tx,new T.SphereGeometry(.025,8,6),new T.MeshBasicMaterial({color:0xffd27a,toneMapped:false}),[pos[0],pos[1]-drop-.24,pos[2]],[1,1.9,1]);
 const halo=mesh(tx,new T.SphereGeometry(.16,12,8),new T.MeshBasicMaterial({color:0xffb860,transparent:true,opacity:.12,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending}),[pos[0],pos[1]-drop-.23,pos[2]]);
 return{flame,halo,glass};}
// a great wheel bobbin winder (wheel + spokes + spindle + treadle stand)
export function winder(st,tx,pos,rotY=0){const g=new T.Group();g.position.fromArray(pos);g.rotation.y=rotY;st.add(g);const wood=mat(0x7a4a2a,.8,.02),dark=mat(0x4e2f1a,.8,.02);
 box(g,dark,[0,.08,0],[1.5,.1,.4]);for(const x of[-.55,.45])box(g,wood,[x,.55,0],[.08,1.0,.08]);box(g,wood,[-.05,.95,0],[1.2,.07,.07]);
 rod(g,wood,[.45,.15,.12],[.45,1.0,.0],.03);box(g,dark,[.62,1.05,0],[.24,.1,.1]);
 const wheel=new T.Group();wheel.position.set(pos[0],pos[1]+1.18,pos[2]);wheel.rotation.y=rotY;tx.add(wheel);const wg=new T.Group();wheel.add(wg);wg.position.x=-.55*Math.cos(0);
 mesh(wg,new T.TorusGeometry(.5,.035,8,40),wood,[0,0,0]);mesh(wg,new T.CylinderGeometry(.07,.07,.12,12),dark,[0,0,0]).rotation.x=Math.PI/2;
 for(let i=0;i<10;i++){const a=i/10*Math.PI*2;rod(wg,wood,[0,0,0],[Math.cos(a)*.48,Math.sin(a)*.48,0],.012);}
 const spindle=new T.Group();spindle.position.set(pos[0]+.6*Math.cos(rotY),pos[1]+1.16,pos[2]-.6*Math.sin(rotY));spindle.rotation.order='YXZ';spindle.rotation.y=rotY;tx.add(spindle);
 spool({add:o=>spindle.add(o)},[0,0,0],0xd8b25a,{len:.22,r:.05,axis:'x'});
 return{wheel:wg,spindle};}
export function basket(st,pos,{r=.32,h=.3,fill=0xd8b25a}={}){const g=new T.Group();g.position.fromArray(pos);st.add(g);const wick=mat(0xa07a48,.95,0);
 mesh(g,new T.CylinderGeometry(r,r*.82,h,18,1,true),wick,[0,h/2,0]);mesh(g,new T.TorusGeometry(r,.025,6,20),mat(0x7a5a30,.9,0),[0,h,0]).rotation.x=Math.PI/2;
 mesh(g,new T.CircleGeometry(r*.82,18),wick,[0,.01,0]).rotation.x=-Math.PI/2;
 for(let i=0;i<9;i++){const a=i*2.4,rr=r*.5*Math.sqrt((i+.5)/9);const s=spool(g,[Math.cos(a)*rr,h*.85+(i%3)*.02,Math.sin(a)*rr],[fill,0x9c2433,0xf1e6cf,0x1f5f66][i%4],{len:.14,r:.035,axis:i%2?'x':'z'});s.rotation.y=i;}
 return g;}
export function stool(st,pos){const g=new T.Group();g.position.fromArray(pos);st.add(g);const wood=mat(0x8a5a35,.8,.02);mesh(g,new T.CylinderGeometry(.2,.2,.05,16),wood,[0,.5,0]);
 for(let i=0;i<3;i++){const a=i/3*Math.PI*2;rod(g,wood,[Math.cos(a)*.13,.48,Math.sin(a)*.13],[Math.cos(a)*.22,0,Math.sin(a)*.22],.022);}
 mesh(g,new T.TorusGeometry(.165,.012,5,18),wood,[0,.2,0]).rotation.x=Math.PI/2;return g;}
export function crate(st,pos,{w=.7,h=.45,d=.5,rotY=0}={}){const g=new T.Group();g.position.fromArray(pos);g.rotation.y=rotY;st.add(g);const wood=mat(0x9a6a3e,.85,0),dark=mat(0x6a4426,.85,0);
 box(g,wood,[0,h/2,0],[w,h,d]);for(const y of[.05,h-.05])for(const s of[-1,1]){box(g,dark,[0,y,s*(d/2+.005)],[w+.01,.06,.01]);box(g,dark,[s*(w/2+.005),y,0],[.01,.06,d+.01]);}
 for(const s of[-1,1])box(g,dark,[s*(w/2-.04),h/2,d/2+.006],[.06,h,.01]);return g;}
export function chair(st,pos,rotY=0,{seat=0x7a2a2e}={}){const g=new T.Group();g.position.fromArray(pos);g.rotation.y=rotY;st.add(g);const wood=mat(0x4a2a1a,.6,.05);
 box(g,mat(seat,.9,0),[0,.48,0],[.46,.07,.44]);for(const sx of[-1,1])for(const sz of[-1,1])box(g,wood,[sx*.2,.24,sz*.19],[.045,.48,.045]);
 for(const sx of[-1,1])box(g,wood,[sx*.2,.82,-.2],[.045,.68,.045]);box(g,wood,[0,1.1,-.2],[.46,.08,.05]);box(g,mat(seat,.9,0),[0,.84,-.2],[.34,.36,.04]);return g;}
export function bookStack(st,pos,n=4,rotY=0){const g=new T.Group();g.position.fromArray(pos);g.rotation.y=rotY;st.add(g);let y=0;
 for(let i=0;i<n;i++){const h=.045+.02*rnd(i+pos[0]),w=.26+.06*rnd(i*3),d=.19+.04*rnd(i*5);const b=box(g,mat([0x7a2230,0x1f4f5a,0x8a6a2c,0x3a3a5a,0x5a3a2a][i%5],.8,0),[0,y+h/2,0],[w,h,d]);b.rotation.y=(rnd(i*7)-.5)*.4;
  box(g,mat(0xefe4c8,.9,0),[0,y+h/2,0],[w-.02,h*.8,d+.004]).rotation.y=b.rotation.y;y+=h;}return g;}
// draped curtains (a row of vertical folds), with tie-backs and a pelmet
export function curtains(st,pos,{w=2.1,h=3.4,color=0x6a1f26}={}){const g=new T.Group();g.position.fromArray(pos);st.add(g);const m=mat(color,.95,0);
 for(const s of[-1,1]){for(let i=0;i<5;i++){const x=s*(w/2-.08-i*.09);mesh(g,new T.CylinderGeometry(.06,.07,h,8),m,[x,-h/2,0],[1,1,.6]);}
  mesh(g,new T.TorusGeometry(.12,.02,6,12),mat(0xc99a45,.4,.7),[s*(w/2-.25),-h*.62,.05]).rotation.y=Math.PI/2;}
 box(g,m,[0,.05,0],[w+.2,.32,.16]);box(g,mat(0xc99a45,.4,.7),[0,-.12,.08],[w+.2,.04,.02]);
 for(let i=0;i<12;i++)ball(g,mat(0xc99a45,.4,.7),[-w/2+i*w/11,-.17,.08],[.02,.03,.02]);
 return g;}
// gas chandelier with candles; returns the flames for flicker
export function chandelier(st,tx,pos,{arms=6,r=.42}={}){const brass=mat(0xc99a45,.32,.8),g=new T.Group();g.position.fromArray(pos);st.add(g);
 rod(g,brass,[0,0,0],[0,-.7,0],.015);ball(g,brass,[0,-.75,0],[.08,.12,.08]);mesh(g,new T.TorusGeometry(r,.015,6,32),brass,[0,-.82,0]).rotation.x=Math.PI/2;
 const flames=[];for(let i=0;i<arms;i++){const a=i/arms*Math.PI*2,x=Math.cos(a)*r,z=Math.sin(a)*r;rod(g,brass,[0,-.78,0],[x,-.82,z],.01);
  mesh(g,new T.CylinderGeometry(.035,.025,.04,10),brass,[x,-.8,z]);mesh(g,new T.CylinderGeometry(.014,.014,.12,8),mat(0xf3ead5,.9,0),[x,-.72,z]);
  flames.push(mesh(tx,new T.SphereGeometry(.016,8,6),new T.MeshBasicMaterial({color:0xffd27a,toneMapped:false}),[pos[0]+x,pos[1]-.64,pos[2]+z],[1,1.8,1]));}
 return flames;}
export function frame(st,tx,map,pos,w,h,{gold=0xc99a45,depth=.06,rotY=0}={}){const g=new T.Group();g.position.fromArray(pos);g.rotation.y=rotY;st.add(g);const m=mat(gold,.35,.75);
 const b=.08;for(const[x,y,ww,hh]of[[0,h/2+b/2,w+2*b,b],[0,-h/2-b/2,w+2*b,b],[-w/2-b/2,0,b,h],[w/2+b/2,0,b,h]])box(g,m,[x,y,0],[ww,hh,depth]);
 const pic=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.6,metalness:0}));pic.position.set(pos[0],pos[1],pos[2]+.005);pic.rotation.y=rotY;
 if(rotY){const o=new T.Vector3(0,0,.005).applyAxisAngle(new T.Vector3(0,1,0),rotY);pic.position.set(pos[0]+o.x,pos[1],pos[2]+o.z);}tx.add(pic);return pic;}
export function lightShaft(tx,pos,{w=1.6,h=5,rot=[0,0,0],opacity=.18}={}){const m=new T.MeshBasicMaterial({map:shaftTexture(),transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,opacity,toneMapped:false});
 const o=mesh(tx,new T.PlaneGeometry(w,h),m,pos);o.rotation.set(...rot);o.renderOrder=3;return o;}
// textured box whose UVs are in world units / `scale` (texture keeps its size on any face)
export function tbox(parent,m,pos,size,scale=1){const[sx,sy,sz]=size,g=new T.BoxGeometry(sx,sy,sz),uv=g.attributes.uv,dims=[[sz,sy],[sz,sy],[sx,sz],[sx,sz],[sx,sy],[sx,sy]];
 for(let f=0;f<6;f++)for(let v=0;v<4;v++){const i=f*4+v;uv.setXY(i,uv.getX(i)*dims[f][0]/scale,uv.getY(i)*dims[f][1]/scale);}
 return mesh(parent,g,m,pos);}
export function repeatMat(map,{roughness=.9,metalness=0,color=0xffffff}={}){map.wrapS=map.wrapT=T.RepeatWrapping;return new T.MeshStandardMaterial({map,roughness,metalness,color});}
// perforated board texture (comber board / reading box): rows of small holes
export function perforatedTexture({cols=64,rows=8,bg='#9a6a40'}={}){const[c,x]=cv(1024,160);x.fillStyle=bg;x.fillRect(0,0,1024,160);
 for(let g=0;g<14;g++){x.strokeStyle='rgba(50,28,12,.12)';x.lineWidth=2;x.beginPath();x.moveTo(0,rnd(g)*160);x.lineTo(1024,rnd(g*3)*160);x.stroke();}
 x.fillStyle='#24160c';for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){x.beginPath();x.arc(16+i*(992/(cols-1)),20+j*(120/(rows-1)),3.2,0,Math.PI*2);x.fill();}
 return tex(c,null,8);}

// ---------------- R02 costume pieces (character body space: chest centre y 1.13, front z ~.20)
// A bell skirt turned on a lathe, its surface rippled into soft gathered folds that deepen
// toward the hem; two trim flounces, a sash with a bow at the back, a lace bertha collar.
export function gown(body,{color=0x5b3b6e,trim=0x3f2950,lace=0xf3eee2,folds=14}={}){
 const prof=[];for(let i=0;i<=12;i++){const u=i/12,y=.98-u*.94,r=.2+.3*Math.pow(u,1.35);prof.push(new T.Vector2(r,y));}
 prof.reverse();// bottom-to-top so the lathe faces point outward
 const g=new T.LatheGeometry(prof,folds*6),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),u=Math.max(0,(.98-y)/.94),k=1+Math.sin(a*folds)*.06*Math.pow(u,1.2);p.setX(i,x*k);p.setZ(i,z*k);}
 g.computeVertexNormals();const sk=mesh(body,g,mat(color,.82,0),[0,0,0]);
 const fl=(y,r,h)=>{const q=[];for(let i=0;i<=4;i++){const v=i/4;q.push(new T.Vector2(r*(1+.03*Math.sin(v*Math.PI))+.012,y+h*(v-.5)));}
  const fg=new T.LatheGeometry(q,folds*6),fp=fg.attributes.position;for(let i=0;i<fp.count;i++){const x=fp.getX(i),z=fp.getZ(i),a=Math.atan2(z,x),k=1+Math.sin(a*folds)*.06*Math.pow((.98-y)/.94,1.2);fp.setX(i,x*k);fp.setZ(i,z*k);}
  fg.computeVertexNormals();return mesh(body,fg,mat(trim,.8,0),[0,0,0]);};
 const ru=y=>.2+.3*Math.pow((.98-y)/.94,1.35);fl(.1,ru(.1),.07);fl(.34,ru(.34),.035);
 mesh(body,new T.CylinderGeometry(.215,.215,.06,24),mat(trim,.6,0),[0,.97,0]);
 for(const s of[-1,1]){const b=ball(body,mat(trim,.6,0),[s*.07,.98,-.22],[.07,.045,.03]);b.rotation.z=s*.35;box(body,mat(trim,.6,0),[s*.035,.82,-.215],[.04,.24,.012]).rotation.z=s*.12;}
 ball(body,mat(trim,.6,0),[0,.98,-.225],[.03,.03,.025]);
 const bert=new T.Mesh(new T.CylinderGeometry(.215,.29,.08,28,1,true),new T.MeshStandardMaterial({color:lace,roughness:.8,side:T.DoubleSide}));bert.position.set(0,1.31,0);bert.scale.z=.82;body.add(bert);
 for(let i=0;i<14;i++){const a=i/14*Math.PI*2;ball(body,mat(lace,.8,0),[Math.cos(a)*.29,1.27,Math.sin(a)*.29*.82],[.028,.02,.028]);}
 ball(body,mat(0xc9a14a,.35,.7),[0,1.24,.205],[.03,.035,.016]);// cameo brooch
 return sk;}
// A tailcoat for the gentlemen: shawl lapels, a waistcoat with brass buttons, a watch chain,
// pocket flaps and split tails.
export function tailcoat(body,{coat=0x22303f,vest=0x6e5a3a,button=0xc9a14a,tails=true,watch=true}={}){
 const cm=mat(coat,.75,0),vm=mat(vest,.7,0),bm=mat(button,.3,.8);
 box(body,vm,[0,1.12,.188],[.15,.32,.03]);for(let i=0;i<4;i++)ball(body,bm,[0,1.24-i*.07,.207],[.014,.014,.01]);
 for(const s of[-1,1]){const l=box(body,cm,[s*.095,1.2,.2],[.065,.25,.03]);l.rotation.z=s*.32;l.rotation.x=-.08;
  box(body,mat(coat,.6,0),[s*.15,.98,.15],[.1,.025,.04]).rotation.y=s*.5;// pocket flaps
  if(tails){const t=box(body,cm,[s*.08,.66,-.15],[.13,.42,.04]);t.rotation.x=.12;t.rotation.z=s*.06;ball(body,bm,[s*.07,.95,-.2],[.014,.014,.01]);}}
 if(watch){const pts=[[-.07,1.06],[-.04,1.04],[0,1.035],[.04,1.04],[.07,1.06]];for(let i=0;i<pts.length-1;i++)rod(body,bm,[pts[i][0],pts[i][1],.205],[pts[i+1][0],pts[i+1][1],.205],.005);ball(body,bm,[.075,1.05,.2],[.022,.022,.012]);}
}
