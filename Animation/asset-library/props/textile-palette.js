// Palette, shared materials, labels and procedural canvas textures for the
// Jacquard-loom film. Everything is generated locally (no image files) and is
// deterministic, so every seek renders the identical frame.
import{T,mat,mesh}from'./textile-geometry.js';
export const C={
 timber:0x8a5a35,timberDark:0x5e3b22,timberLight:0xb07a4a,plaster:0xe8dcc4,plasterShade:0xcdbd9e,floor:0x7a5434,
 brass:0xc99a45,iron:0x4a4f55,steel:0x9aa3aa,linen:0xf1e6cf,card:0xd9c08a,cardEdge:0xb79a5e,
 crimson:0x9c2433,cream:0xf3e3c0,ink:0x2a2320,brick:0x9a5b44,brickDark:0x7a4334,slate:0x56606a,roof:0x8c4a36,
 stone:0xcfc3ab,grass:0x7f9a5c,grassDark:0x6a8550,water:0x6c97ad,navy:0x0b1830,cyan:0x55e0ff,gold:0xffc35a,green:0x5fd38a,red:0xe0573f};
export const M={
 timber:mat(C.timber,.78,.02),timberDark:mat(C.timberDark,.8,.02),timberLight:mat(C.timberLight,.75,.02),
 plaster:mat(C.plaster,.92,0),plasterShade:mat(C.plasterShade,.92,0),floor:mat(C.floor,.85,0),
 brass:mat(C.brass,.38,.75),iron:mat(C.iron,.55,.6),steel:mat(C.steel,.35,.8),linen:mat(C.linen,.9,0),
 card:mat(C.card,.85,0),brick:mat(C.brick,.9,0),brickDark:mat(C.brickDark,.9,0),slate:mat(C.slate,.8,.05),roof:mat(C.roof,.85,0),
 stone:mat(C.stone,.9,0),grass:mat(C.grass,.95,0),grassDark:mat(C.grassDark,.95,0),water:mat(C.water,.35,.2),
 glass:new T.MeshStandardMaterial({color:0xcfe3ea,roughness:.1,metalness:0,transparent:true,opacity:.22,depthWrite:false}),
 green:new T.MeshBasicMaterial({color:C.green}),red:new T.MeshBasicMaterial({color:C.red}),gold:new T.MeshBasicMaterial({color:C.gold}),
 cyan:new T.MeshBasicMaterial({color:C.cyan}),dark:mat(0x1d1a18,.9,0),paper:mat(0xf3ead5,.95,0),
 warp:new T.LineBasicMaterial({color:0xf0e2c2}),cord:new T.LineBasicMaterial({color:0xcbb88f})};
// flat 3D text label (always a real object in the world, never a screen overlay)
export function label(parent,text,pos,size=1.0,color='#f5e5c6',bg=null){const c=document.createElement('canvas');c.width=1024;c.height=192;const x=c.getContext('2d');
 if(bg){x.fillStyle=bg;x.beginPath();x.roundRect(8,24,1008,144,40);x.fill();}
 x.fillStyle=color;x.textAlign='center';x.textBaseline='middle';x.font='800 78px Film';x.fillText(text,512,98,960);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const o=mesh(parent,new T.PlaneGeometry(size*5.33,size),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide}),pos);o.userData.screenText=text;return o;}
const hash=k=>{const s=Math.sin(k*127.1+311.7)*43758.5453;return s-Math.floor(s);};
export{hash};
function tex(c,{nearest=false,repeat=null}={}){const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
 if(nearest){t.magFilter=T.NearestFilter;t.minFilter=T.LinearMipmapLinearFilter;}
 if(repeat){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...repeat);}return t;}
// ---- woven fabric. The cloth is 64 warp threads wide: two repeats of a
// 32 x 32 motif. Every woven row is ONE punched card: card q carries the 32
// bits of row q (2 rows x 16 holes), the pins read them, the harness lifts
// exactly those warp threads and the cloth grows by exactly that row.
// Pattern A (cream roses on crimson) is woven until the card swap; pattern B
// (gold leaves on teal) after it.
export const WEAVE={cols:64,tile:32,pre:72,rows:300};
function motifRose(x,y){ // x,y in 0..1 (y down, canvas-like) -> on/off
 const cx=.5,cy=.4,dx=x-cx,dy=y-cy,r=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
 const petal=r<.27+.07*Math.cos(5*a+.6)&&r>.075,ring=Math.abs(r-.16)<.03,heart=r<.065;
 const stem=Math.abs(x-.5+.04*Math.sin(y*9))<.035&&y>.62&&y<.98;
 const leaf=(u,v,s)=>{const lx=(x-u)*Math.cos(s)-(y-v)*Math.sin(s),ly=(x-u)*Math.sin(s)+(y-v)*Math.cos(s);return(lx*lx)/.017+(ly*ly)/.0028<1;};
 const leaves=leaf(.33,.8,.55)||leaf(.67,.84,-.55);
 const dots=[[.06,.06],[.94,.06],[.06,.94],[.94,.94]].some(([u,v])=>Math.hypot(x-u,y-v)<.06);
 return petal&&!ring||heart||stem||leaves||dots;}
function motifLeaf(x,y){
 const d=(u,v,s,a,b)=>{const lx=(x-u)*Math.cos(s)-(y-v)*Math.sin(s),ly=(x-u)*Math.sin(s)+(y-v)*Math.cos(s);return(lx*lx)/a+(ly*ly)/b<1;};
 const big=d(.5,.42,0,.022,.09)&&!(Math.abs(x-.5)<.025&&y>.3);
 const side=d(.27,.62,.85,.012,.04)||d(.73,.62,-.85,.012,.04)||d(.27,.24,-.85,.01,.03)||d(.73,.24,.85,.01,.03);
 const diamond=Math.abs(x-.5)+Math.abs(y-.92)<.09||Math.abs(x)+Math.abs(y-.92)<.09||Math.abs(x-1)+Math.abs(y-.92)<.09;
 const border=Math.abs(x-.03)<.03||Math.abs(x-.97)<.03;
 return big||side||diamond||border;}
export{motifRose};
// bits of absolute row r (32 columns); rows >= swapRow are pattern B
export function rowBits(r,swapRow){const v=((r%32)+32)%32,f=r>=swapRow?motifLeaf:motifRose,b=[];for(let i=0;i<32;i++)b.push(f((i+.5)/32,1-(v+.5)/32));return b;}
// strip texture: canvas row j <-> absolute row j - pre; v=(j+.5)/rows
export function fabricTexture(swapRow){const W=WEAVE.cols,H=WEAVE.rows,px=4,c=document.createElement('canvas');c.width=W*px;c.height=H*px;const x=c.getContext('2d');
 for(let j=0;j<H;j++){const r=j-WEAVE.pre,B=r>=swapRow,bits=rowBits(r,swapRow),y=(H-1-j)*px;
  const bg=B?['#1f5f66','#1a535a']:['#9c2433','#8a1e2c'],fg=B?['#f2c463','#dcae50']:['#f6e4be','#e6d0a4'];
  for(let i=0;i<W;i++){const on=bits[i%32],tw=((i+j)%4<2)?0:1;x.fillStyle=on?fg[tw]:bg[tw];x.fillRect(i*px,y,px,px);
   x.fillStyle='rgba(0,0,0,.12)';x.fillRect(i*px,y+px-1,px,1);x.fillStyle='rgba(255,255,255,.07)';x.fillRect(i*px,y,1,px);}}
 const t=tex(c,{nearest:true});t.wrapS=T.RepeatWrapping;t.wrapT=T.ClampToEdgeWrapping;return t;}
// a static swatch (n x n texels) of one pattern, for props
export function swatchTexture(B=false,rows=32,cols=32){const px=8,c=document.createElement('canvas');c.width=cols*px;c.height=rows*px;const x=c.getContext('2d');
 for(let j=0;j<rows;j++){const bits=rowBits(B?j+100000:j,B?0:1e9);for(let i=0;i<cols;i++){const on=bits[i%32],tw=((i+j)%4<2)?0:1;
  x.fillStyle=on?(B?['#f2c463','#dcae50']:['#f6e4be','#e6d0a4'])[tw]:(B?['#1f5f66','#1a535a']:['#9c2433','#8a1e2c'])[tw];x.fillRect(i*px,(rows-1-j)*px,px,px);x.fillStyle='rgba(0,0,0,.12)';x.fillRect(i*px,(rows-1-j)*px+px-1,px,1);}}
 return tex(c,{nearest:true});}
// ---- punched cards: 2 rows x 16 holes, cut as real alpha holes
export const CARD={len:.2,width:.56};
function cardCanvas(bits,{B=false,W=512}={}){const H=Math.round(W*CARD.len/CARD.width),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 x.fillStyle=B?'#9fc4c0':'#dcc38d';x.fillRect(0,0,W,H);x.fillStyle=B?'rgba(30,70,80,.16)':'rgba(120,90,40,.16)';for(let i=0;i<14;i++)x.fillRect((i*37)%W,0,2,H);
 x.strokeStyle=B?'#5f8f8c':'#a78a52';x.lineWidth=W/100;x.strokeRect(2,2,W-4,H-4);
 // R02: lacing - linen cross-stitches along both long edges tie each card to its neighbours
 x.strokeStyle=B?'rgba(240,240,225,.95)':'rgba(250,240,215,.95)';x.lineWidth=W/170;for(const ey of[H*.06,H*.94])for(let k=0;k<6;k++){const ex=W*(.1+k*.16);x.beginPath();x.moveTo(ex-W*.018,ey-H*.05);x.lineTo(ex+W*.018,ey+H*.05);x.moveTo(ex+W*.018,ey-H*.05);x.lineTo(ex-W*.018,ey+H*.05);x.stroke();}
 x.fillStyle=B?'rgba(20,50,60,.10)':'rgba(90,60,20,.10)';for(let k=0;k<5;k++){x.beginPath();x.arc(W*(.2+.15*k)+(k*53%17),H*(.2+.6*((k*7)%3)/2),W*.03,0,Math.PI*2);x.fill();}
 x.globalCompositeOperation='destination-out';x.fillStyle='#000';const sp=(W-W*.16)/15,r=W*.0165;
 for(const ex of[W*.035,W*.965]){x.beginPath();x.arc(ex,H/2,r*.8,0,Math.PI*2);x.fill();}
 if(bits)for(let b=0;b<32;b++){if(!bits[b])continue;const i=b%16,row=b>>4;x.beginPath();x.arc(W*.08+i*sp,H*(row?.68:.32),r,0,Math.PI*2);x.fill();}
 x.globalCompositeOperation='source-over';return c;}
export const cardHole=(i,row)=>({u:(.08+i*(.84/15)),v:row?.32:.68}); // texture uv of hole (i,row)
const cardCache=new Map();
export function cardMaterial(q,swapRow){const B=q>=swapRow,key=(B?'B':'A')+(((q%32)+32)%32);
 if(!cardCache.has(key)){const t=tex(cardCanvas(rowBits(q,swapRow),{B}));cardCache.set(key,new T.MeshStandardMaterial({map:t,alphaTest:.5,side:T.DoubleSide,roughness:.85,metalness:0}));}
 return cardCache.get(key);}
export function bigCardTexture(bits,B=false){return tex(cardCanvas(bits,{B,W:1024}));}
// ---- Ada Lovelace's notes (1843): handwriting-style lines, a woven-pattern
// doodle and her famous comparison.
export function notesTexture(){const c=document.createElement('canvas');c.width=768;c.height=1024;const x=c.getContext('2d');
 const g=x.createLinearGradient(0,0,768,1024);g.addColorStop(0,'#f6ecd4');g.addColorStop(1,'#eadbb8');x.fillStyle=g;x.fillRect(0,0,768,1024);
 x.strokeStyle='rgba(120,100,70,.18)';x.lineWidth=2;for(let y=150;y<1000;y+=58){x.beginPath();x.moveTo(40,y);x.lineTo(728,y);x.stroke();}
 x.fillStyle='#2b241f';x.textBaseline='alphabetic';x.font='italic 700 46px Film';x.fillText('Note A.',50,100);
 x.font='italic 500 44px Film';
 ['\u2026the Analytical Engine','weaves algebraical','patterns just as the','Jacquard-loom weaves','flowers and leaves.'].forEach((s,i)=>x.fillText(s,56,196+i*58,660));
 x.font='italic 500 36px Film';x.fillText('\u2014 A. A. L., 1843',380,500);
 x.font='italic 500 34px Film';['B\u2087 = ?','V\u2081 \u00d7 V\u2082 = V\u2083','(n \u2212 1) \u00f7 2'].forEach((s,i)=>x.fillText(s,60,640+i*70));
 x.strokeStyle='#2b241f';x.lineWidth=3;x.beginPath();x.moveTo(355,590);x.lineTo(355,880);x.stroke();
 const ox=400,oy=590,sz=10;for(let j=0;j<28;j++)for(let i=0;i<32;i++){const on=motifRose((i+.5)/32,(j+.5)/28);if(on){x.fillStyle='#7a2230';x.fillRect(ox+i*sz,oy+j*sz,sz-1.5,sz-1.5);}}
 x.fillStyle='#2b241f';x.font='italic 500 30px Film';x.fillText('pattern \u2194 cards',430,930);
 return tex(c);}
// ---- the woven silk portrait of Jacquard (Babbage owned one; it was woven on a
// Jacquard loom from ~24,000 punched cards). Drawn coarse so it reads as woven.
export function portraitTexture(){const W=96,H=120,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#d9cfb8');g.addColorStop(1,'#b9ab8c');x.fillStyle=g;x.fillRect(0,0,W,H);
 // workshop: window, loom parts
 x.fillStyle='#a8987a';x.fillRect(6,8,26,34);x.fillStyle='#cfc4aa';x.fillRect(9,11,9,13);x.fillRect(20,11,9,13);x.fillRect(9,26,9,13);x.fillRect(20,26,9,13);
 x.fillStyle='#4a3f33';x.fillRect(62,56,30,4);x.fillRect(66,60,3,30);x.fillRect(86,60,3,30);
 // figure: coat, cravat, head, grey hair
 x.fillStyle='#3a3029';x.beginPath();x.ellipse(46,104,30,30,0,Math.PI,0);x.fill();x.fillRect(16,100,60,20);
 x.fillStyle='#efe6d2';x.beginPath();x.moveTo(40,76);x.lineTo(52,76);x.lineTo(46,96);x.closePath();x.fill();
 x.fillStyle='#d8bfa0';x.beginPath();x.ellipse(46,58,13,16,0,0,Math.PI*2);x.fill();
 x.fillStyle='#8f8a82';x.beginPath();x.ellipse(46,46,14,8,0,Math.PI,0);x.fill();x.fillRect(32,46,5,12);x.fillRect(55,46,5,12);
 x.fillStyle='#3a3029';x.fillRect(40,56,3,2);x.fillRect(49,56,3,2);x.fillRect(43,66,6,1);
 // tools on the table
 x.fillStyle='#6b5a46';x.fillRect(58,92,34,4);x.fillStyle='#8a7a62';x.fillRect(62,86,8,6);x.fillRect(74,88,10,4);
 // post-process: quantize to 6 sepia silk tones + twill
 const d=x.getImageData(0,0,W,H);for(let i=0;i<d.data.length;i+=4){const v=(d.data[i]*.3+d.data[i+1]*.59+d.data[i+2]*.11)/255,q=Math.round(v*5)/5,p=(i/4),tw=((p%W)+Math.floor(p/W))%3===0?-.05:0;
  const k=Math.max(0,Math.min(1,q+tw));d.data[i]=40+k*200;d.data[i+1]=32+k*190;d.data[i+2]=26+k*160;}
 x.putImageData(d,0,0);const big=document.createElement('canvas');big.width=W*6;big.height=H*6;const bx=big.getContext('2d');bx.imageSmoothingEnabled=false;bx.drawImage(c,0,0,W*6,H*6);
 bx.fillStyle='rgba(0,0,0,.08)';for(let j=0;j<H;j++)bx.fillRect(0,j*6+5,W*6,1);
 return tex(big,{nearest:true});}
// ---- modern code panel: the loom's own logic, written as a program
export function codeTexture(){const c=document.createElement('canvas');c.width=1024;c.height=640;const x=c.getContext('2d');
 x.fillStyle='rgba(8,20,40,.92)';x.beginPath();x.roundRect(0,0,1024,640,36);x.fill();x.strokeStyle='#55e0ff';x.lineWidth=6;x.stroke();
 const L=[[['for ','#c792ea'],['(card ','#e8f1ff'],['of ','#c792ea'],['cards) {','#e8f1ff']],
  [['  for ','#c792ea'],['(hole ','#e8f1ff'],['of ','#c792ea'],['card.row) {','#e8f1ff']],
  [['    if ','#c792ea'],['(hole) ','#e8f1ff'],['lift','#82aaff'],['(thread);','#e8f1ff']],
  [['    else ','#c792ea'],['hold','#82aaff'],['(thread);','#e8f1ff']],
  [['  }','#e8f1ff']],[['}','#e8f1ff']],[['// 1 = hole \u00b7 0 = no hole','#7fdbb0']]];
 x.font='600 50px Film';x.textBaseline='middle';L.forEach((row,i)=>{let px=60;for(const[s,col]of row){x.fillStyle=col;x.fillText(s,px,80+i*78);px+=x.measureText(s).width;}});
 return tex(c);}
export function chipTexture(){const c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d');
 x.fillStyle='#1b2430';x.fillRect(0,0,512,512);const g=x.createRadialGradient(256,256,20,256,256,300);g.addColorStop(0,'#2a3a50');g.addColorStop(1,'#141c26');x.fillStyle=g;x.fillRect(24,24,464,464);
 x.strokeStyle='rgba(120,200,255,.35)';x.lineWidth=3;for(let i=0;i<9;i++){x.strokeRect(80+i*8,80+i*8,352-i*16,352-i*16);}
 x.fillStyle='#ffd27a';x.font='800 58px Film';x.textAlign='center';x.textBaseline='middle';x.fillText('CPU',256,256);
 x.font='600 22px Film';x.fillStyle='rgba(255,210,122,.8)';x.fillText('01001100 01001111',256,312);
 return tex(c);}
export function boardTexture(){const c=document.createElement('canvas');c.width=1024;c.height=1024;const x=c.getContext('2d');
 x.fillStyle='#0b3a2c';x.fillRect(0,0,1024,1024);x.strokeStyle='rgba(255,214,120,.55)';x.lineWidth=5;x.lineCap='round';
 for(let k=0;k<70;k++){let px=512+(hash(k)-.5)*900,py=512+(hash(k+9)-.5)*900;x.beginPath();x.moveTo(px,py);
  for(let s=0;s<5;s++){if(s%2)px+=(hash(k*5+s)-.5)*260;else py+=(hash(k*7+s)-.5)*260;x.lineTo(px,py);}x.stroke();x.fillStyle='rgba(255,214,120,.8)';x.beginPath();x.arc(px,py,7,0,Math.PI*2);x.fill();}
 return tex(c,{repeat:[2,2]});}
