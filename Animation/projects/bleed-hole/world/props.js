// Palette, materials and shared props for the bleed-hole world.
import{T,mat,mesh,ball,rod,arrow}from'./geometry.js';
export const C={
 cabinWall:0xd7dce1,cabinLower:0x9fb0bc,trim:0x8a959e,trimDark:0x39434b,
 rubber:0x232b31,alum:0xcdd5db,alumDark:0xaab4bc,
 outerPane:0xa9d9ef,midPane:0x9ccfe6,scratchPane:0xeaf4f8,
 seat:0x3d4f60,seatDark:0x2b3947,seatHead:0x516878,
 fuselage:0xe8edf1,fuselageBelly:0xc3cdd5,engine:0xb6c0c8,wing:0xdde4e9,
 cloud:0xf5f9fc,sky:0x9db8cc,skyHigh:0x7699b4,
 red:0xd94f3d,cyan:0x5fc9dc,gold:0xe8b968,deep:0x0a2530,
 holeRim:0x51616c,flow:0xbfe9f4,mist:0xdcebf2};
export const M={
 cabinWall:mat(C.cabinWall,.85,.05),cabinLower:mat(C.cabinLower,.9,.05),
 trim:mat(C.trim,.5,.6),trimDark:mat(C.trimDark,.6,.4),
 rubber:mat(C.rubber,.95,0),alum:mat(C.alum,.35,.85),alumDark:mat(C.alumDark,.45,.7),
 outerPane:new T.MeshPhysicalMaterial({color:C.outerPane,roughness:.08,metalness:0,transparent:true,opacity:.3,depthWrite:false}),
 midPane:new T.MeshPhysicalMaterial({color:C.midPane,roughness:.1,metalness:0,transparent:true,opacity:.28,depthWrite:false}),
 scratchPane:new T.MeshPhysicalMaterial({color:C.scratchPane,roughness:.25,metalness:0,transparent:true,opacity:.24}),
 seat:mat(C.seat,.9,0),seatDark:mat(C.seatDark,.9,0),seatHead:mat(C.seatHead,.85,0),
 fuselage:mat(C.fuselage,.4,.45),fuselageBelly:mat(C.fuselageBelly,.5,.4),
 engine:mat(C.engine,.45,.6),wing:mat(C.wing,.4,.5),
 cloud:mat(C.cloud,.95,0),flat:new T.MeshBasicMaterial({color:0xffffff}),
 red:mat(C.red,.5,.2),cyan:mat(C.cyan,.5,.2),gold:mat(C.gold,.5,.3),
 holeDark:mat(0x10161b,.9,0),holeRim:mat(C.holeRim,.4,.7),
 // R02c drilled bore: frosted acrylic wall + a fine bright chamfer (not a dark tube)
 holeBore:new T.MeshStandardMaterial({color:0xcfe6ef,roughness:.55,metalness:0,transparent:true,opacity:.62,side:T.DoubleSide,depthWrite:false}),
 holeLip:new T.MeshStandardMaterial({color:0xf2fafd,roughness:.3,metalness:0,transparent:true,opacity:.85,side:T.DoubleSide,depthWrite:false}),
 flow:new T.MeshBasicMaterial({color:C.flow,transparent:true,opacity:.85}),
 mist:new T.MeshBasicMaterial({color:C.mist,transparent:true,opacity:.34,depthWrite:false}),
 floor:mat(0x54626e,.92,0),ceiling:mat(0xe4e8ec,.85,.05),
 // R02 vast world: airport, hangar, airliner livery, landscape, sky set
 carpet:mat(0x3e4c63,.95,0),seatCover:mat(0xdfe6ea,.85,0),binM:mat(0xe9edf0,.6,.05),psu:mat(0xc3ccd3,.6,.1),
 lampOn:new T.MeshBasicMaterial({color:0xfff3d1}),ledCool:new T.MeshBasicMaterial({color:0xd8f3ff}),
 grille:mat(0x2a333a,.8,.2),xRed:new T.MeshBasicMaterial({color:0xe2483b}),
 goldGlow:new T.MeshBasicMaterial({color:0xffcf6a,transparent:true,opacity:.92,depthWrite:false}),
 teal:mat(0x1f7f86,.45,.35),liveryGold:mat(0xe8b968,.4,.45),glassDark:mat(0x1d2a33,.15,.6),
 grass:mat(0x7e9b63,1,0),grassDark:mat(0x6a8653,1,0),concrete:mat(0xbcc0bb,.95,0),asphalt:mat(0x4b5258,.95,0),
 paintW:new T.MeshBasicMaterial({color:0xf2f2ea}),paintY:new T.MeshBasicMaterial({color:0xf0c24a}),
 sea:mat(0x3d7ea6,.25,.2),sand:mat(0xdcca9c,1,0),rock:mat(0x7b8a93,1,0),rockDark:mat(0x5f6d76,1,0),snow:mat(0xf1f5f8,.9,0),
 tree:mat(0x4f7a46,1,0),treeDark:mat(0x3f6339,1,0),trunk:mat(0x6b5134,1,0),
 building:mat(0xcfd6db,.8,.05),buildingWarm:mat(0xd9cfbf,.85,0),facade:mat(0x5f8aa3,.15,.6),roofM:mat(0x8d969c,.8,.2),
 steel:mat(0x8e9ba4,.5,.7),steelDark:mat(0x55616a,.6,.6),jig:mat(0xe2b23b,.6,.3),robot:mat(0xe07a2e,.5,.3),
 hangarFloor:mat(0xa9aea9,.9,0),bench:mat(0x6d7a82,.6,.4),
 cabinGlow:new T.MeshBasicMaterial({color:0xffc773,transparent:true,opacity:.22,depthWrite:false}),
 air:new T.MeshBasicMaterial({color:0xe8f7ff,transparent:true,opacity:.85}),
 airflowM:new T.MeshBasicMaterial({color:0x8fe6f5,transparent:true,opacity:.9})};
export function label(parent,text,pos,size=1.0,color='#f5e5c6'){const c=document.createElement('canvas');c.width=1024;c.height=192;const x=c.getContext('2d');x.fillStyle=color;x.textAlign='center';x.textBaseline='middle';x.font='700 72px Film';x.fillText(text,512,96,980);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const o=mesh(parent,new T.PlaneGeometry(size*5.33,size),new T.MeshBasicMaterial({map:tex,transparent:true,side:T.FrontSide,depthWrite:false}),pos);o.userData.screenText=text;return o;}
export function cloud(parent,pos,scale=1){const g=new T.Group();const m=M.cloud;ball(g,m,[0,0,0],[1.6,.8,1]);ball(g,m,[1.5,.15,0],[1.2,.65,1]);ball(g,m,[-1.5,.1,0],[1.1,.6,1]);ball(g,m,[.5,.35,0],[1.1,.7,1]);g.position.fromArray(pos);g.scale.setScalar(scale);g.userData.kind='cloud';parent.add(g);return g;}
export function particleFlow(parent,count,path,speed,r=.05,spread=.09,mat=M.flow){const g=new T.Group();parent.add(g);const dots=[];for(let i=0;i<count;i++){const o=ball(g,mat,[0,0,0],[r,r,r]);dots.push(o);}return{group:g,mat,update(t){const L=path.length-1;for(let i=0;i<dots.length;i++){const u0=(t*speed+i/count*.999)%1,u=u0*L,e=Math.min(1,u0/.05,(1-u0)/.05);dots[i].scale.setScalar(r*e);const k=Math.min(L-1,Math.floor(u));const f=u-k;const a=path[k],b=path[k+1];dots[i].position.set(a[0]+(b[0]-a[0])*f+(Math.sin(i*7.3+t*2.1)*spread),a[1]+(b[1]-a[1])*f+(Math.cos(i*5.1+t*1.7)*spread),a[2]+(b[2]-a[2])*f);dots[i].material=mat;}}};}
export function arrowRow(parent,color,specs,r=.12){const g=new T.Group();parent.add(g);const arrs=specs.map(f=>arrow(g,color,[f[0],f[1],f[2]],[f[3],f[4],f[5]],r));g.userData.arrows=arrs;return g;}
