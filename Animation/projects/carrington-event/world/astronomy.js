import {T,group,ball,box,segment,ring,line,curve,glow,C,sign,base,staticLayer} from './common.js';
import {seedRandom,TAU,clamp,mix,smooth} from '../engine/math.js';

const noiseGLSL=`
float hash(vec3 p){p=fract(p*.3183099+vec3(.1,.2,.3));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.02+4.1;a*=.5;}return s;}
`;
export function makeSun(parent,position=[0,8,0],radius=6) {
 const root=group(parent,position);
 const mat=new T.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:`varying vec3 vP;varying vec3 vN;varying vec3 vV;
 void main(){vP=position;vN=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);vV=normalize(-p.xyz);gl_Position=projectionMatrix*p;}`,
 fragmentShader:`uniform float time;varying vec3 vP;varying vec3 vN;varying vec3 vV;${noiseGLSL}
 void main(){vec3 p=normalize(vP);float n=fbm(p*38.+vec3(time*.025,0.,0.));float large=fbm(p*5.+time*.005);
 float limb=pow(max(0.,dot(normalize(vN),normalize(vV))),.3);
 vec3 c=mix(vec3(.55,.065,.008),vec3(1.,.69,.16),smoothstep(.2,.78,n));
 c*=.65+large*.65;c*=.32+.9*limb;gl_FragColor=vec4(c,1.);}`});
 const sun=new T.Mesh(new T.SphereGeometry(radius,64,40),mat);root.add(sun);
 const halo=new T.Mesh(new T.SphereGeometry(radius*1.13,40,24),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,
 vertexShader:`varying vec3 vN;varying vec3 vV;void main(){vN=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);vV=normalize(-p.xyz);gl_Position=projectionMatrix*p;}`,
 fragmentShader:`varying vec3 vN;varying vec3 vV;void main(){float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),3.);gl_FragColor=vec4(1.,.29,.035,f*.5);}`}));root.add(halo);
 const loops=[];
 for(let i=0;i<6;i++){
  const a=i*.75;const pts=[];
  for(let k=0;k<=36;k++){const u=k/36;const r=radius*(1+.48*Math.sin(u*Math.PI));pts.push([Math.cos(a+u*.65)*r,Math.sin(a+u*.65)*r,Math.sin(u*Math.PI)*1.7]);}
  loops.push(curve(root,pts,0xff9251,.045).mesh);
 }
 const flare=group(root,[radius*.3,radius*.3,radius*.9]);
 for(const dx of [-.25,.25])ball(flare,glow(0xfff5c5,3),[dx,0,0],[.45,.18,.08]);
 return {root,flare,update(t,strength=0){mat.uniforms.time.value=t;sun.rotation.y=t*.012;flare.scale.setScalar(.05+strength*2.5);loops.forEach((l,i)=>l.material.emissiveIntensity=.1);}};
}
let earthMap;
function makeEarthMap(){
 if(earthMap)return earthMap;
 const c=document.createElement('canvas');c.width=2048;c.height=1024;const x=c.getContext('2d');
 x.fillStyle='#17486a';x.fillRect(0,0,c.width,c.height);
 const continents=[
 [[-168,70],[-140,60],[-126,49],[-122,38],[-111,28],[-98,21],[-87,20],[-82,9],[-77,8],[-80,25],[-67,45],[-54,51],[-63,60],[-90,73],[-130,73]],
 [[-80,10],[-63,8],[-47,-2],[-35,-8],[-43,-24],[-53,-35],[-68,-55],[-76,-41],[-80,-10]],
 [[-51,60],[-23,66],[-20,82],[-44,84],[-62,76]],
 [[-17,35],[7,37],[35,30],[44,13],[50,10],[42,-12],[32,-30],[18,-35],[8,-22],[-1,3],[-16,15]],
 [[-10,36],[-8,58],[5,72],[30,71],[50,60],[72,71],[120,73],[170,62],[170,52],[141,46],[132,32],[119,20],[106,0],[99,10],[78,6],[67,24],[44,30],[34,41],[25,35],[10,44]],
 [[112,-11],[139,-10],[154,-25],[146,-39],[116,-34]],
 [[47,-13],[50,-17],[47,-25],[44,-20]],
 [[130,31],[141,42],[146,44],[142,34]],
 [[-180,-72],[-120,-70],[-60,-75],[0,-70],[70,-73],[130,-69],[180,-72],[180,-90],[-180,-90]],
 ];
 const xy=([lon,lat])=>[(lon+180)/360*c.width,(90-lat)/180*c.height];
 continents.forEach((poly,i)=>{x.beginPath();poly.forEach((p,k)=>{const v=xy(p);k?x.lineTo(...v):x.moveTo(...v)});x.closePath();x.fillStyle=i===8?'#d0e4df':'#628d70';x.fill();x.strokeStyle='#99a880';x.lineWidth=3;x.stroke();});
 const rng=seedRandom(1859);
 for(let i=0;i<1000;i++){const a=rng()*2048,b=rng()*1024;x.fillStyle=`rgba(221,241,239,${rng()*.1})`;x.beginPath();x.ellipse(a,b,15+rng()*35,2+rng()*4,.2,0,TAU);x.fill();}
 earthMap=new T.CanvasTexture(c);earthMap.colorSpace=T.SRGBColorSpace;return earthMap;
}
export function makeEarth(parent,position=[0,6,0],radius=4) {
 const root=group(parent,position);
 const surface=new T.Mesh(new T.SphereGeometry(radius,64,40),new T.MeshStandardMaterial({map:makeEarthMap(),roughness:.8,metalness:.12}));root.add(surface);
 const atmosphere=new T.Mesh(new T.SphereGeometry(radius*1.025,48,24),new T.MeshBasicMaterial({color:0x75bfff,transparent:true,opacity:.085,side:T.BackSide,blending:T.AdditiveBlending,depthWrite:false}));root.add(atmosphere);
 return {root,surface,update(t){surface.rotation.y=.7+t*.025;}};
}
export function magnetosphere(parent,earthCenter=[12,6,0],radius=3.3) {
 const root=group(parent,earthCenter),curves=[];
 for(let i=0;i<12;i++){
  const angle=i/12*TAU,pts=[];
  for(let j=0;j<=64;j++){
   const u=j/64*TAU;const tail=Math.max(0,Math.cos(u));
   const xx=Math.cos(u)*(5+tail*6),rr=Math.sin(u)*(radius+1.3);
   pts.push([xx,Math.cos(angle)*rr,Math.sin(angle)*rr]);
  }
  curves.push(curve(root,pts,0x6cb8e7,.019).mesh);
 }
 return {root,update(strength){root.scale.x=1+strength*.35;root.scale.y=1-strength*.13;}};
}
export function makeCosmos(parent,{final=false,arrival=false}={}){
 base(parent,78,42,0x111d30);
 const sun=makeSun(parent,[-15,9,-1],7.5);
 const earth=makeEarth(parent,[13,7,0],3.4);
 const field=magnetosphere(parent,[13,7,0]);
 const guide=curve(parent,[[-7,8,0],[0,7.5,0],[9,7,0]],0x557385,.018);
 const cmeMat=new T.MeshBasicMaterial({color:0xffa86d,wireframe:true,transparent:true,opacity:.24,depthWrite:false});
 const cme=new T.Mesh(new T.SphereGeometry(1,24,14),cmeMat);parent.add(cme);
 const dots=[];const rng=seedRandom(99);
 for(let i=0;i<72;i++)dots.push({o:ball(parent,glow(i%3?0xf8ab68:0xffe4a2,1.3),[0,0,0],.045+rng()*.045),a:rng()*TAU,r:.3+rng()*2,p:rng()});
 const front=ring(parent,[0,7,0],4,C.gold,[0,Math.PI/2,0],.04);
 sign(parent,'SUN → EARTH','MAGNETISED PLASMA · COMPRESSED SPACE / TIME',0,18,-6,24);
 return {kind:'cosmos',focus:[0,8,0],update(t,p){
  const progress=arrival?clamp(.58+p*.9):clamp((p-.12)/.65),active=final?.15:Math.sin(progress*Math.PI);
  sun.update(t,Math.max(0,Math.sin(p*Math.PI*2)));
  earth.update(t);field.update(active);
  cme.position.set(mix(-10,13,progress),8,0);cme.scale.set(1+progress*2.6,1.8+progress*2.5,1.8+progress*2.5);
  cmeMat.opacity=final?.08:.16+active*.13;
  front.position.x=mix(-9,14,progress);front.scale.setScalar(.7+progress*.8);
  dots.forEach(d=>{const u=((progress+d.p*.32)%1);d.o.position.set(mix(-9,14,u),7+Math.cos(d.a)*d.r*(1+u),Math.sin(d.a)*d.r*(1+u));});
  return {cmeProgress:progress,physicalScale:false,flareIsNotPlasma:true};
 }};
}
export function aurora(parent,width=70,position=[0,8,-20]) {
 const root=group(parent,position),materials=[];
 for(let layer=0;layer<3;layer++){
  const geo=new T.PlaneGeometry(width,13,120,18);
  const mat=new T.ShaderMaterial({uniforms:{time:{value:0},layer:{value:layer}},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:`uniform float time;uniform float layer;varying vec2 vUv;void main(){vUv=uv;vec3 p=position;
   p.z+=sin(p.x*.17+time*.17+layer)*3.+sin(p.x*.41-time*.11)*.8;
   p.y+=sin(p.x*.12+layer+time*.08)*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform float time;uniform float layer;varying vec2 vUv;void main(){
   float ray=pow(.5+.5*sin(vUv.x*260.+sin(vUv.x*43.+time*.12)*5.),3.);
   float edge=pow(sin(vUv.y*3.14159),1.8)*smoothstep(0.,.08,vUv.x)*smoothstep(1.,.92,vUv.x);
   vec3 color=mix(vec3(.07,.9,.5),vec3(.85,.09,.3),smoothstep(.25,.86,vUv.y+layer*.13));
   gl_FragColor=vec4(color,edge*(.12+ray*.4)*(.8-layer*.15));}`});
  const m=new T.Mesh(geo,mat);m.position.set(layer*3,layer*1.7,-layer*3);root.add(m);materials.push(mat);
 }
 return {root,update(t){materials.forEach(m=>m.uniforms.time.value=t);}};
}
export function starfield(scene){
 const rng=seedRandom(1701),p=[];
 for(let i=0;i<6000;i++)p.push(rng()*1650-100,35+rng()*180,-80-rng()*170);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
 const stars=new T.Points(geo,new T.PointsMaterial({color:0xe1edff,size:.14,sizeAttenuation:true,transparent:true,opacity:.65}));scene.add(stars);
}
