import {T,group,box,ball,tube,segment,batch,material} from '../engine/geometry.js';
import {seedRandom} from '../engine/math.js';
export const SEAT={top:.62,hip:.76,torso:1.11,head:1.93,ankleZ:.37};
const groundTextures=new Map();
export function groundTexture(kind='sand'){
 if(groundTextures.has(kind))return groundTextures.get(kind);
 const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d'),r=seedRandom(kind==='salt'?52:91);
 x.fillStyle=kind==='salt'?'#c7b99a':'#bd9f72';x.fillRect(0,0,1024,1024);
 for(let i=0;i<18000;i++){const a=r()*1024,b=r()*1024;x.fillStyle=`rgba(${r()>.5?'255,246,213':'86,64,43'},${r()*.13})`;x.fillRect(a,b,r()*3+1,r()*2+1);}
 if(kind==='salt')for(let i=0;i<160;i++){
  const a=r()*1024,b=r()*1024,rad=12+r()*60;x.beginPath();
  for(let j=0;j<7;j++){const v=j/6*Math.PI*2,rr=rad*(.7+r()*.5);const xx=a+Math.cos(v)*rr,yy=b+Math.sin(v)*rr;if(j)x.lineTo(xx,yy);else x.moveTo(xx,yy);}
  x.strokeStyle='rgba(109,87,61,.23)';x.lineWidth=1+r()*2;x.stroke();
 }
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(12,12);texture.anisotropy=4;groundTextures.set(kind,texture);return texture;
}
export function terrain(parent,kind='sand',size=180){
 const m=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshStandardMaterial({color:0xffffff,map:groundTexture(kind),roughness:1}));m.rotation.x=-Math.PI/2;m.position.y=-.08;parent.add(m);
 const rng=seedRandom(31),far=group(parent);
 for(let i=0;i<70;i++){
  const angle=i/70*Math.PI*2,distance=55+rng()*40;
  ball(far,i%3?0xb59b78:0xc4aa82,[Math.cos(angle)*distance,-1.2,Math.sin(angle)*distance],[9+rng()*17,1.8+rng()*4,7+rng()*16]);
 }
 for(let i=0;i<200;i++){
  const a=(rng()-.5)*105,b=(rng()-.5)*105;if(Math.abs(a)<19&&Math.abs(b)<22)continue;
  const s=.1+rng()*.25;ball(far,i%4?0x927d54:0x747452,[a,s*.5,b],[s*1.3,s,s]);
  if(i%4===0)for(let k=0;k<3;k++)segment(far,0x8b7954,[a,0,b],[a+(rng()-.5)*.4,.3+rng()*.3,b+(rng()-.5)*.4],.022);
 }
 batch(far);return m;
}
export function house(parent,x,z,w=6,color=0xc0ac86){
 const g=group(parent,[x,0,z]);box(g,color,[0,1.7,0],[w,3.4,4.4]);
 box(g,0x746e5d,[0,3.5,0],[w+.5,.22,4.9]);box(g,0xd8c8a5,[0,.16,0],[w+.3,.32,4.7]);
 // All front openings sit on the facade facing the open street, z negative.
 for(const xx of [-w*.3,w*.3]){
  box(g,0xe3d3af,[xx,1.9,-2.23],[1.15,1.4,.12]);box(g,0x48616a,[xx,1.9,-2.31],[.94,1.18,.04]);
  segment(g,0xb5aa8c,[xx-.5,1.9,-2.35],[xx+.5,1.9,-2.35],.028);segment(g,0xb5aa8c,[xx,1.3,-2.35],[xx,2.5,-2.35],.028);
 }
 box(g,0x6a776e,[0,1.12,-2.27],[.95,2.15,.12]);ball(g,0xd4b26c,[.31,1.06,-2.36],.045);
 box(g,0x8d8069,[w*.3,3.95,.6],[.5,1.1,.6]);return g;
}
export function crate(parent,x,y,z){const g=group(parent,[x,y,z]);box(g,0x92714c,[0,.32,0],[.9,.64,.7]);for(const q of [-.28,0,.28]){box(g,0xb39766,[q,.32,-.36],[.08,.6,.035]);}box(g,0x69563b,[0,.38,0],[.95,.075,.75]);return g;}
export function fish(parent,x,y,z,scale=.3){const g=group(parent,[x,y,z]);ball(g,0x9bb8b6,[0,0,0],[scale,scale*.28,scale*.16]);const tail=new T.Mesh(new T.ConeGeometry(scale*.4,scale*.6,3),material(0x718f95));tail.rotation.z=Math.PI/2;tail.position.x=-scale;g.add(tail);ball(g,0x293d42,[scale*.65,scale*.05,-scale*.15],scale*.05);return g;}
export function dust(parent,count=650,seed=9){
 const r=seedRandom(seed),a=new Float32Array(count*3),base=[];
 for(let i=0;i<count;i++)base.push([(r()-.5)*100,r()*9+.2,(r()-.5)*75]);
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(a,3));
 const mat=new T.PointsMaterial({color:0xe8c897,size:.07,transparent:true,opacity:.45,depthWrite:false});
 const points=new T.Points(geometry,mat);parent.add(points);
 return {update(t,strength=.3){for(let i=0;i<count;i++){a[i*3]=((base[i][0]+t*(.8+strength*4)+100)%100)-50;a[i*3+1]=base[i][1]*(.3+strength*.7);a[i*3+2]=base[i][2]+Math.sin(t*.3+i)*.15;}geometry.attributes.position.needsUpdate=true;mat.opacity=.16+strength*.45;},points};
}
// --- Animated shader sea -------------------------------------------------------
// A shared registry so the render loop can advance every water surface once.
const _waterMeshes=[];
export function updateAllWater(t,camera){
 for(const m of _waterMeshes){
  const u=m.material.uniforms;if(!u)continue;
  u.uTime.value=t;
  if(camera)u.uCamera.value.set(camera.position.x,camera.position.y,camera.position.z);
  u.uOpacity.value=m.material.opacity;
 }
}
function _waterMaterial(color){
 const c=new T.Color(color);
 return new T.ShaderMaterial({
  uniforms:{
   uTime:{value:0},uCamera:{value:new T.Vector3(0,6,12)},uOpacity:{value:.91},
   uColor:{value:c},uDeep:{value:c.clone().multiplyScalar(.5)},uShallow:{value:c.clone().multiplyScalar(1.3)},uAmp:{value:.16},
  },
  vertexShader:`
   uniform float uTime;uniform float uAmp;
   varying vec3 vWorld;varying vec3 vN;
   void main(){
    vec3 p=position;
    float w=sin(p.x*.25+uTime*1.1)*uAmp
           +sin(p.y*.42+uTime*.8)*uAmp*.6
           +sin((p.x+p.y)*.15+uTime*.5)*uAmp*.4;
    float dx=.25*cos(p.x*.25+uTime*1.1)*uAmp+.15*cos((p.x+p.y)*.15+uTime*.5)*uAmp*.4;
    float dy=.42*cos(p.y*.42+uTime*.8)*uAmp*.6+.15*cos((p.x+p.y)*.15+uTime*.5)*uAmp*.4;
    p.z+=w;
    vN=normalize(normalMatrix*vec3(-dx,-dy,1.0));
    vec4 wp=modelMatrix*vec4(p,1.0);
    vWorld=wp.xyz;
    gl_Position=projectionMatrix*viewMatrix*wp;
   }`,
  fragmentShader:`
   uniform vec3 uColor;uniform vec3 uDeep;uniform vec3 uShallow;uniform float uOpacity;uniform vec3 uCamera;
   varying vec3 vWorld;varying vec3 vN;
   void main(){
    vec3 V=normalize(uCamera-vWorld);
    vec3 N=normalize(vN);
    float fres=pow(1.0-max(dot(N,V),0.0),3.0);
    vec3 col=mix(uDeep,uShallow,fres);
    vec3 H=normalize(V+vec3(.4,1.0,.3));
    float spec=pow(max(dot(N,H),0.0),90.0);
    col+=vec3(spec)*.9;
    col=mix(col,uColor,.35);
    gl_FragColor=vec4(col,uOpacity);
   }`,
  transparent:true,side:T.DoubleSide,depthWrite:false,
 });
}
export function water(parent,w,h,x=0,z=0,color=0x327d8d){
 const segX=Math.max(40,Math.round(w/3)),segY=Math.max(30,Math.round(h/3));
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h,segX,segY),_waterMaterial(color));
 mesh.rotation.x=-Math.PI/2;mesh.position.set(x,.22,z);parent.add(mesh);
 _waterMeshes.push(mesh);return mesh;
}
export function flowParticles(parent,paths,count=85){
 const array=new Float32Array(count*3),geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(array,3));
 const points=new T.Points(geometry,new T.PointsMaterial({color:0xd4f5ed,size:.085,transparent:true,opacity:.7,depthWrite:false}));parent.add(points);
 return {points,update(t){for(let i=0;i<count;i++){
  const path=paths[i%paths.length],f=(t*.075+i*.618033)%1,seg=f*(path.length-1),j=Math.floor(seg),u=seg-j,a=path[j],b=path[Math.min(j+1,path.length-1)];
  for(let k=0;k<3;k++)array[i*3+k]=a[k]+(b[k]-a[k])*u;
 }geometry.attributes.position.needsUpdate=true;}};
}
export function barrel(parent,x,z,color=0x7a6a48,scale=1){
 const g=group(parent,[x,0,z]);
 const body=new T.Mesh(new T.CylinderGeometry(.34*scale,.34*scale,.8*scale,18),material(color));body.position.y=.4*scale;g.add(body);
 for(const y of [.22,.45,.68]){const ring=new T.Mesh(new T.TorusGeometry(.345*scale,.03*scale,6,20),material(0x4a3a24));ring.rotation.x=Math.PI/2;ring.position.y=y*scale;g.add(ring);}
 return g;
}
export function windmill(parent,x,z){
 const g=group(parent,[x,0,z]);
 box(g,0x8a7a56,[0,.6,0],[2.2,.4,2.2]);
 for(const sx of [-.8,.8])for(const sz of [-.8,.8])box(g,0x6a5a3e,[sx,1.0,sz],[.2,1.6,.2]);
 const blades=group(g,[0,2.6,0]);
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2;segment(blades,0x6a5a3e,[0,0,0],[Math.cos(a)*1.7,Math.sin(a)*1.7,0],.09);}
 segment(blades,0x5a4a30,[0,0,0],[0,2.4,0],.12);
 return {group:g,blades};
}
export function fence(parent,x0,z0,length,count=14,color=0x8d896e){
 for(let i=0;i<count;i++){const x=x0+length/2-i*length/(count-1);box(parent,color,[x,0,z0],[.08,2.0,.08]);}
 segment(parent,color,[x0-length/2,1.0,z0],[x0+length/2,1.0,z0],.04);segment(parent,color,[x0-length/2,1.7,z0],[x0+length/2,1.7,z0],.04);
}

