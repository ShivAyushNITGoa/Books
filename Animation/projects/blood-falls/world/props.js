// Blood Falls world palette + reusable stage props (Antarctic set).
// Stylized teaching models, not engineering drawings of the real site.
import{T}from'./geometry.js';
import{mat,mesh,box,ball,rod,arrow,batch}from'./geometry.js';
export const C={sky:0xa9c2d4,iceBlue:0x9fc4dd,ice:0xdfeef4,iceDeep:0x7fa6c2,iceShadow:0x5e82a0,
 blood:0x9e2f1e,bloodBright:0xd2452a,bloodDark:0x6e1f14,bloodFresh:0xe2593a,
 rock:0x5a5048,rockDark:0x443c36,moraine:0x6e6257,snow:0xf4f8fa,
 lake:0xcfe6ef,lakeDeep:0x9cc4d6,brine:0xd8e8ec,tent:0xd8734a,tentDark:0xa85436,
 gear:0x31424e,gold:0xe9b65c,ink:0x263d44,cream:0xf4e2be,paper:0xf0d9a8,
 micro:0x58e0c8,microDeep:0x1f6e64,sulfur:0xe9d65c};
export const M=Object.fromEntries(Object.entries(C).map(([k,v])=>[k,mat(v,k==='gold'?.35:k==='bloodBright'?.5:.8,k==='gold'?.5:.07)]));
export function label(parent,text,pos,size=1.0,color='#f5e5c6'){const c=document.createElement('canvas');c.width=1024;c.height=192;const x=c.getContext('2d');x.fillStyle=color;x.textAlign='center';x.textBaseline='middle';x.font='700 72px Film';x.fillText(text,512,96,980);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const o=mesh(parent,new T.PlaneGeometry(size*5.33,size),new T.MeshBasicMaterial({map:tex,transparent:true,side:T.DoubleSide,depthWrite:false}),pos);o.userData.screenText=text;return o;}
export function cloud(parent,pos,scale=1){const g=new T.Group();const m=M.snow;ball(g,m,[0,0,0],[1.6,.8,1]);ball(g,m,[1.5,.15,0],[1.2,.65,1]);ball(g,m,[-1.5,.1,0],[1.1,.6,1]);ball(g,m,[.5,.35,0],[1.1,.7,1]);g.position.fromArray(pos);g.scale.setScalar(scale);g.userData.kind='cloud';parent.add(g);return g;}
export function sun(parent,pos){const o=ball(parent,new T.MeshBasicMaterial({color:0xffe9b8}),pos,[2.4,2.4,2.4]);o.userData.kind='sun';return o;}
// Deterministic particle drift field (snow). Pure function of absolute time.
export function snowField(parent,{count=140,spread=[160,26,160],origin=[0,10,-40],speed=[.7,.55,.4]}={}){
 const g=new T.Group();const m=new T.MeshBasicMaterial({color:0xf7fbfd});const drops=[];
 for(let i=0;i<count;i++){const o=ball(g,m,[0,0,0],[.09,.09,.09]);
  o.userData.seed=[((i*127)%97)/97,((i*211)%89)/89,((i*83)%101)/101];drops.push(o);}
 g.userData.drops=drops;g.userData.spread=spread;g.userData.origin=origin;g.userData.speed=speed;parent.add(g);return g;}
export function skua(parent,pos,phase){const g=new T.Group();
 const m=new T.MeshBasicMaterial({color:0x3d3630});
 const L=rod(g,m,[0,0,0],[.9,.22,.12],.05),R=rod(g,m,[0,0,0],[-.9,.22,.12],.05);
 const body=ball(g,M.rock,[0,-.08,0],[.16,.12,.26]);
 g.position.fromArray(pos);g.userData={kind:'skua',phase,wings:[L,R]};
 parent.add(g);return g;}
