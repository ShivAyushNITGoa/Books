import {T,group,box,ball,tube,segment,batch,material} from '../engine/geometry.js';
import {seedRandom} from '../engine/math.js';
export const SEAT={top:.62,hip:.76,torso:1.11,head:1.93,ankleZ:.37};
const groundTextures=new Map();
export function groundTexture(kind='tundra'){
 if(groundTextures.has(kind))return groundTextures.get(kind);
 const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d'),r=seedRandom(kind==='snow'?37:kind==='sand'?52:91);
 const palettes={tundra:['#9aa890','#5e6b4f','#3f4a38'],snow:['#eef3f2','#cfd8d4','#a9b6b0'],sand:['#d8c9a0','#b89a64','#7a6238'],grass:['#7e8a55','#5c6a3e','#3f4a2a'],ice:['#cfe3ea','#a8c4ce','#7fa6b2']};
 const p=palettes[kind]||palettes.tundra;
 x.fillStyle=p[0];x.fillRect(0,0,1024,1024);
 for(let i=0;i<18000;i++){const a=r()*1024,b=r()*1024;x.fillStyle=`rgba(${r()>.5?p[1]:p[2]},${r()*.18})`;x.fillRect(a,b,r()*3+1,r()*2+1);}
 if(kind==='snow')for(let i=0;i<220;i++){const a=r()*1024,b=r()*1024;x.fillStyle=`rgba(255,255,255,${r()*.4})`;x.beginPath();x.arc(a,b,r()*4+1,0,6.28);x.fill();}
 if(kind==='sand')for(let i=0;i<160;i++){const a=r()*1024,b=r()*1024,rad=12+r()*60;x.beginPath();for(let j=0;j<7;j++){const v=j/6*Math.PI*2,rr=rad*(.7+r()*.5);const xx=a+Math.cos(v)*rr,yy=b+Math.sin(v)*rr;if(j)x.lineTo(xx,yy);else x.moveTo(xx,yy);}x.strokeStyle='rgba(120,90,50,.23)';x.lineWidth=1+r()*2;x.stroke();}
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(12,12);texture.anisotropy=4;groundTextures.set(kind,texture);return texture;
}
export function terrain(parent,kind='tundra',size=180){
 const m=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshStandardMaterial({color:0xffffff,map:groundTexture(kind),roughness:1}));m.rotation.x=-Math.PI/2;m.position.y=-.08;parent.add(m);
 const rng=seedRandom(31),far=group(parent);
 for(let i=0;i<70;i++){const angle=i/70*Math.PI*2,distance=55+rng()*40;ball(far,i%3?0x9a8866:0xa89670,[Math.cos(angle)*distance,-1.2,Math.sin(angle)*distance],[9+rng()*17,1.8+rng()*4,7+rng()*16]);}
 for(let i=0;i<200;i++){const a=(rng()-.5)*105,b=(rng()-.5)*105;if(Math.abs(a)<19&&Math.abs(b)<22)continue;const s=.1+rng()*.25;ball(far,i%4?0x6a7550:0x4a5238,[a,s*.5,b],[s*1.3,s,s]);if(i%4===0)for(let k=0;k<3;k++)segment(far,0x5a6038,[a,0,b],[a+(rng()-.5)*.4,.3+rng()*.3,b+(rng()-.5)*.4],.022);}
 batch(far);return m;
}
export function house(parent,x,z,w=6,color=0x9a8a6a){
 const g=group(parent,[x,0,z]);box(g,color,[0,1.7,0],[w,3.4,4.4]);box(g,0x6a6255,[0,3.5,0],[w+.5,.22,4.9]);box(g,0xc8b890,[0,.16,0],[w+.3,.32,4.7]);
 for(const xx of [-w*.3,w*.3]){box(g,0xd8c8a5,[xx,1.9,-2.23],[1.15,1.4,.12]);box(g,0x3a4a52,[xx,1.9,-2.31],[.94,1.18,.04]);segment(g,0xa59878,[xx-.5,1.9,-2.35],[xx+.5,1.9,-2.35],.028);segment(g,0xa59878,[xx,1.3,-2.35],[xx,2.5,-2.35],.028);}
 box(g,0x5a6860,[0,1.12,-2.27],[.95,2.15,.12]);ball(g,0xc4a060,[.31,1.06,-2.36],.045);
 box(g,0x7a6a49,[w*.3,3.95,.6],[.5,1.1,.6]);return g;
}
export function crate(parent,x,y,z){const g=group(parent,[x,y,z]);box(g,0x82603c,[0,.32,0],[.9,.64,.7]);for(const q of [-.28,0,.28])box(g,0xa38766,[q,.32,-.36],[.08,.6,.035]);box(g,0x5a4630,[0,.38,0],[.95,.075,.75]);return g;}
export function boulder(parent,x,z,scale=1,color=0x7a7468){const g=group(parent,[x,0,z]);ball(g,color,[0,scale*.6,0],[scale*1.3,scale,scale*1.1]);return g;}
// --- Animated shader water (shared registry) -----------------------------------
const _waterMeshes=[];
export function updateAllWater(t,camera){for(const m of _waterMeshes){const u=m.material.uniforms;if(!u)continue;u.uTime.value=t;if(camera)u.uCamera.value.set(camera.position.x,camera.position.y,camera.position.z);u.uOpacity.value=m.material.opacity;}}
function _waterMaterial(color){
 const c=new T.Color(color);
 return new T.ShaderMaterial({
  uniforms:{uTime:{value:0},uCamera:{value:new T.Vector3(0,6,12)},uOpacity:{value:.91},uColor:{value:c},uDeep:{value:c.clone().multiplyScalar(.5)},uShallow:{value:c.clone().multiplyScalar(1.3)},uAmp:{value:.16}},
  vertexShader:`
   uniform float uTime;uniform float uAmp;varying vec3 vWorld;varying vec3 vN;
   void main(){vec3 p=position;float w=sin(p.x*.25+uTime*1.1)*uAmp+sin(p.y*.42+uTime*.8)*uAmp*.6+sin((p.x+p.y)*.15+uTime*.5)*uAmp*.4;float dx=.25*cos(p.x*.25+uTime*1.1)*uAmp+.15*cos((p.x+p.y)*.15+uTime*.5)*uAmp*.4;float dy=.42*cos(p.y*.42+uTime*.8)*uAmp*.6+.15*cos((p.x+p.y)*.15+uTime*.5)*uAmp*.4;p.z+=w;vN=normalize(normalMatrix*vec3(-dx,-dy,1.0));vec4 wp=modelMatrix*vec4(p,1.0);vWorld=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`,
  fragmentShader:`
   uniform vec3 uColor;uniform vec3 uDeep;uniform vec3 uShallow;uniform float uOpacity;uniform vec3 uCamera;varying vec3 vWorld;varying vec3 vN;
   void main(){vec3 V=normalize(uCamera-vWorld);vec3 N=normalize(vN);float fres=pow(1.0-max(dot(N,V),0.0),3.0);vec3 col=mix(uDeep,uShallow,fres);vec3 H=normalize(V+vec3(.4,1.0,.3));float spec=pow(max(dot(N,H),0.0),90.0);col+=vec3(spec)*.9;col=mix(col,uColor,.35);gl_FragColor=vec4(col,uOpacity);}`,
  transparent:true,side:T.DoubleSide,depthWrite:false,
 });
}
export function water(parent,w,h,x=0,z=0,color=0x2d5a6a){
 const segX=Math.max(40,Math.round(w/3)),segY=Math.max(30,Math.round(h/3));
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h,segX,segY),_waterMaterial(color));
 mesh.rotation.x=-Math.PI/2;mesh.position.set(x,.22,z);parent.add(mesh);
 _waterMeshes.push(mesh);return mesh;
}
export function flowParticles(parent,paths,count=85,color=0xd4f5ed,size=.085){
 const array=new Float32Array(count*3),geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(array,3));
 const points=new T.Points(geometry,new T.PointsMaterial({color,size,transparent:true,opacity:.7,depthWrite:false}));parent.add(points);
 return {points,update(t){for(let i=0;i<count;i++){const path=paths[i%paths.length],f=(t*.075+i*.618033)%1,seg=f*(path.length-1),j=Math.floor(seg),u=seg-j,a=path[j],b=path[Math.min(j+1,path.length-1)];for(let k=0;k<3;k++)array[i*3+k]=a[k]+(b[k]-a[k])*u;}geometry.attributes.position.needsUpdate=true;}};
}
export function dust(parent,count=650,seed=9,color=0xe8e8e8){
 const r=seedRandom(seed),a=new Float32Array(count*3),base=[];
 for(let i=0;i<count;i++)base.push([(r()-.5)*100,r()*9+.2,(r()-.5)*75]);
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(a,3));
 const mat=new T.PointsMaterial({color,size:.07,transparent:true,opacity:.4,depthWrite:false});
 const points=new T.Points(geometry,mat);parent.add(points);
 return {update(t,strength=.3){for(let i=0;i<count;i++){a[i*3]=((base[i][0]+t*(.8+strength*4)+100)%100)-50;a[i*3+1]=base[i][1]*(.3+strength*.7);a[i*3+2]=base[i][2]+Math.sin(t*.3+i)*.15;}geometry.attributes.position.needsUpdate=true;mat.opacity=.16+strength*.4;},points};
}
export function snow(parent,count=700,seed=17){
 return dust(parent,count,seed,0xffffff);
}
export function fire(parent,x,z,t0=0){
 const g=group(parent,[x,0,z]);
 const log1=segment(g,0x5a3a22,[-.3,.1,-.3],[.3,.18,.3],.06);const log2=segment(g,0x5a3a22,[-.25,.1,.3],[.25,.16,-.3],.06);
 const flame=ball(g,0xff7a2a,[0,.4,0],[.28,.55,.28]);
 const core=ball(g,0xffd060,[0,.3,0],[.14,.28,.14]);
 return {group:g,update(t){const u=Math.max(0,t-t0);flame.scale.setScalar(.9+Math.sin(u*12)*.1);flame.position.y=.4+Math.sin(u*9)*.05;core.scale.setScalar(.8+Math.sin(u*15)*.15);}};
}
// --- Megafauna ----------------------------------------------------------------
export function mammoth(parent,x,z,scale=1,facing=0){
 const g=group(parent,[x,0,z]);g.rotation.y=facing;g.scale.setScalar(scale);
 const body=ball(g,0x8a6a4a,[0,2.4,0],[2.4,2.0,1.8]);
 const head=ball(g,0x7a5a3e,[2.2,2.8,0],[1.1,1.0,.95]);
 // Tusks curve forward and down
 const tuskL=segment(g,0xe8e0d0,[2.6,2.3,-.4],[3.6,1.5,-.5],.07);
 const tuskR=segment(g,0xe8e0d0,[2.6,2.3,.4],[3.6,1.5,.5],.07);
 // Thick woolly coat silhouette
 for(let i=0;i<8;i++){const a=i/8*6.28;ball(g,0x6a4a32,[Math.cos(a)*2.2,2.4+Math.sin(a)*1.8,Math.sin(a)*1.6],[.5,.6,.5]);}
 // Legs (columnar)
 for(const [lx,lz] of [[-1.4,-1.1],[1.4,-1.1],[-1.4,1.1],[1.4,1.1]])tube(g,0x6a4a32,[lx,1.2,lz],.4,2.4);
 // Tail
 const tail=segment(g,0x6a4a32,[-2.2,2.6,0],[-3.0,3.0,0],.05);
 batch(g);
 return {group:g,update(t){const s=Math.sin(t*.6)*.03;body.scale.y=1+s;}};
}
export function bison(parent,x,z,scale=1,facing=0){
 const g=group(parent,[x,0,z]);g.rotation.y=facing;g.scale.setScalar(scale);
 const body=ball(g,0x5a4230,[0,1.5,0],[2.0,1.2,1.0]);
 const head=ball(g,0x4a3624,[1.7,1.7,0],[.8,.7,.6]);
 ball(g,0x3a2818,[1.5,1.3,.3],.18); // horn
 ball(g,0x3a2818,[1.5,1.3,-.3],.18);
 for(const [lx,lz] of [[-1,-.7],[1,-.7],[-1,.7],[1,.7]])tube(g,0x4a3624,[lx,.6,lz],.22,1.4);
 const tail=segment(g,0x4a3624,[-1.8,1.4,0],[-2.4,1.2,0],.04);
 batch(g);
 return {group:g,update(t){body.scale.y=1+Math.sin(t*.8)*.02;}};
}
export function horse(parent,x,z,scale=1,facing=0){
 const g=group(parent,[x,0,z]);g.rotation.y=facing;g.scale.setScalar(scale);
 const body=ball(g,0x6a5238,[0,1.4,0],[1.6,1.0,.75]);
 const head=ball(g,0x5a4428,[1.4,1.7,0],[.7,.6,.45]);
 for(const [lx,lz] of [[-.8,-.5],[.8,-.5],[-.8,.5],[.8,.5]])tube(g,0x5a4428,[lx,.5,lz],.16,1.3);
 const tail=segment(g,0x4a3a28,[-1.5,1.3,0],[-2.1,.9,0],.05);
 batch(g);
 return {group:g,update(t){body.scale.y=1+Math.sin(t*1.0)*.02;}};
}
export function direWolf(parent,x,z,scale=1,facing=0){
 const g=group(parent,[x,0,z]);g.rotation.y=facing;g.scale.setScalar(scale);
 const body=ball(g,0x4a4038,[0,1.0,0],[1.3,.7,.6]);
 const head=ball(g,0x3a322a,[1.2,1.2,0],[.55,.5,.45]);
 ball(g,0x2a2218,[1.2,1.3,.2],.1);ball(g,0x2a2218,[1.2,1.3,-.2],.1);
 for(const [lx,lz] of [[-.6,-.4],[.6,-.4],[-.6,.4],[.6,.4]])tube(g,0x3a322a,[lx,.4,lz],.12,.9);
 const tail=segment(g,0x3a322a,[-1.2,1.0,0],[-1.8,.8,0],.04);
 batch(g);
 return {group:g,update(t){body.scale.y=1+Math.sin(t*1.4)*.02;}};
}
export function sabertooth(parent,x,z,scale=1,facing=0){
 const g=group(parent,[x,0,z]);g.rotation.y=facing;g.scale.setScalar(scale);
 const body=ball(g,0x6a5848,[0,1.1,0],[1.5,.8,.7]);
 const head=ball(g,0x5a4838,[1.3,1.3,0],[.6,.55,.5]);
 // Saber teeth
 segment(g,0xe8e0d0,[1.5,1.1,.15],[1.8,.7,.15],.04);
 segment(g,0xe8e0d0,[1.5,1.1,-.15],[1.8,.7,-.15],.04);
 for(const [lx,lz] of [[-.7,-.45],[.7,-.45],[-.7,.45],[.7,.45]])tube(g,0x5a4838,[lx,.4,lz],.13,1.0);
 const tail=segment(g,0x5a4838,[-1.4,1.1,0],[-2.0,.9,0],.045);
 batch(g);
 return {group:g,update(t){body.scale.y=1+Math.sin(t*1.2)*.02;}};
}
export function kelp(parent,x,z,height=8,count=1){
 const g=group(parent,[x,0,z]);
 const strands=[];
 for(let i=0;i<count;i++){
  const sx=(i-(count-1)/2)*.6;
  const strand=segment(g,0x4a7a4a,[sx,0,0],[sx,height,0],.12);
  const top=ball(g,0x5a8a5a,[sx,height,0],.18);
  strands.push({strand,top,sx,base:height});
 }
 return {group:g,update(t){for(let i=0;i<strands.length;i++){const s=strands[i];const sway=Math.sin(t*1.2+i*1.7)*.4;s.strand.rotation.z=sway*.04;s.top.position.x=s.sx+sway*.15;}}}
}
export function rock(parent,x,z,scale=1){const g=group(parent,[x,0,z]);ball(g,0x6a6258,[0,scale*.5,0],[scale*1.4,scale,scale*1.2]);batch(g);return g;}
export function bone(parent,x,z,scale=1){const g=group(parent,[x,.2,z]);g.scale.setScalar(scale);segment(g,0xd8c8a0,[0,0,0],[1,0,0],.05);segment(g,0xd8c8a0,[.2,.1,0],[.2,.3,0],.04);batch(g);return g;}
