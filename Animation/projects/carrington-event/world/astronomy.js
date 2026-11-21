import {T,group,ball,box,segment,material,ring,line,curve,glow,C,sign,base,staticLayer} from './common.js';
import {seedRandom,TAU,clamp,mix,smooth} from '../engine/math.js';
import {dipolePoints,EARTH_RADIUS,SUN_RADIUS,SUN_POSITION,GLOBE_EAST,GLOBE_UP,GLOBE_NORTH,GEOGRAPHIC_AXIS} from './spatial.js';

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
 // Localized active-region loops: BOTH feet land on the photosphere.
 const loops=[],n=new T.Vector3(.91,.15,.385).normalize(),u=new T.Vector3(-n.z,0,n.x).normalize(),v=new T.Vector3().crossVectors(n,u);
 for(let i=0;i<5;i++){
  const pts=[];
  for(let j=0;j<=48;j++){
   const q=j/48,angle=(q-.5)*(.16+i*.025),radial=n.clone().multiplyScalar(Math.cos(angle)).addScaledVector(u,Math.sin(angle));
   const pt=radial.multiplyScalar(radius+Math.sin(q*Math.PI)*radius*(.08+i*.018)).addScaledVector(v,(i-2)*radius*.012);
   // Reproject endpoints, including cross-loop offset, exactly onto the surface.
   if(j===0||j===48)pt.normalize().multiplyScalar(radius*1.002);
   pts.push(pt.toArray());
  }
  loops.push(curve(root,pts,0xff9c50,radius*.003).mesh);
 }
 const flare=group(root,n.clone().multiplyScalar(radius*1.006).toArray());
 flare.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),n);
 for(const dx of [-.027,.027])ball(flare,glow(0xfff6dc,3),[dx*radius,0,0],[radius*.029,radius*.012,radius*.007]);
 return {root,flare,loops,update(t,strength=0){mat.uniforms.time.value=t;sun.rotation.y=t*.0015;flare.visible=strength>.01;flare.scale.setScalar(.5+strength);}};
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
 const orient=new T.Matrix4().set(...GLOBE_EAST,0,...GLOBE_UP,0,...GLOBE_NORTH.map(x=>-x),0,0,0,0,1);
 surface.quaternion.setFromRotationMatrix(orient);
 return {root,surface,update(t){/* Surface and terrestrial world rotate together: fixed reconstruction frame. */}};
}
export function magnetosphere(parent,earthCenter=[0,0,0],radius=EARTH_RADIUS) {
 const root=group(parent,earthCenter),lines=[],arrows=[];root.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...GEOGRAPHIC_AXIS));
 for(const L of [radius*1.8,radius*2.7,radius*3.6])for(let i=0;i<10;i++){
  const phi=(i+.25)/10*TAU,pts=dipolePoints(L,phi,0,radius);
  const geometry=new T.BufferGeometry().setFromPoints(pts.map(p=>new T.Vector3(...p)));
  const mesh=new T.Line(geometry,new T.LineBasicMaterial({color:0x6bbada,transparent:true,opacity:.58}));root.add(mesh);
  const arrow=new T.Mesh(new T.ConeGeometry(.65,2,5),glow(C.cyan,.5));root.add(arrow);
  lines.push({mesh,L,phi,pts});arrows.push(arrow);
 }
 return {root,lines,update(strength=0,t=0){
  lines.forEach((l,i)=>{
   l.pts=dipolePoints(l.L,l.phi,strength,radius);const a=l.mesh.geometry.attributes.position;
   l.pts.forEach((p,j)=>a.setXYZ(j,...p));a.needsUpdate=true;l.mesh.geometry.computeBoundingSphere();
   // External terrestrial field heads toward geographic magnetic north.
   const k=70-Math.floor((t*.05+i*.071)%1*44),p=new T.Vector3(...l.pts[k]),q=new T.Vector3(...l.pts[k-1]);
   arrows[i].position.copy(p);arrows[i].quaternion.setFromUnitVectors(new T.Vector3(0,1,0),q.sub(p).normalize());
  });
 }};
}
export function makeCosmos(parent,{opening,eruption,star}={}){
 // No ground/platform in space. One persistent Sun, Earth and magnetosphere
 // shared by opening, eruption, orbit and final star chapters.
 const sun=makeSun(parent,SUN_POSITION,SUN_RADIUS),earth=makeEarth(parent,[0,0,0],EARTH_RADIUS),field=magnetosphere(parent);
 const ejection=group(parent),positions=[],indices=[],rings=18,sectors=48;
 // Hollow angular shell / expanding CME front, not a solid planet-sized ball.
 for(let j=0;j<=rings;j++)for(let k=0;k<=sectors;k++){
  const angle=.12+j/rings*1.05,phi=k/sectors*TAU;
  positions.push(Math.cos(angle),Math.sin(angle)*Math.cos(phi),Math.sin(angle)*Math.sin(phi));
  if(j<rings&&k<sectors){const a=j*(sectors+1)+k;indices.push(a,a+1,a+sectors+1,a+1,a+sectors+2,a+sectors+1);}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals();
 const shell=new T.Mesh(geo,new T.MeshBasicMaterial({color:0xefac76,side:T.DoubleSide,transparent:true,opacity:.10,depthWrite:false,blending:T.AdditiveBlending}));ejection.add(shell);
 const strands=[];
 for(let i=0;i<16;i++){
  const phi=i/16*TAU,pts=[];
  for(let j=0;j<=32;j++){const angle=.12+j/32*1.05;pts.push([Math.cos(angle),Math.sin(angle)*Math.cos(phi),Math.sin(angle)*Math.sin(phi)]);}
  strands.push(curve(ejection,pts,0xf6b77d,.003).mesh);
 }
 const particles=[],rng=seedRandom(99);
 for(let i=0;i<90;i++)particles.push({o:ball(ejection,glow(0xf8bd83,.8),[0,0,0],.008),phi:rng()*TAU,a:.12+rng(),offset:rng()*.12});
 const wind=group(parent);
 for(let z=-100;z<=100;z+=50)for(const y of [-75,75]){
  segment(wind,0x64818d,[-230,y,z],[-170,y,z],.12);
  const arrow=new T.Mesh(new T.ConeGeometry(1.6,6,5),material(0x9fb7b6));arrow.rotation.z=-Math.PI/2;arrow.position.set(-168,y,z);wind.add(arrow);
 }
 return {kind:'cosmos',actors:[],sun,earth,field,focus:[0,0,0],update(t,p){
  const ep=clamp((t-(eruption?.start||56))/(eruption?eruption.end-eruption.start:15));
  const travel=smooth(clamp((ep-.12)/.64)),active=smooth(clamp((ep-.68)/.23));
  const inEruption=eruption&&t>=eruption.start&&t<=eruption.end;
  const inOpening=opening&&t<opening.end;
  const strength=inEruption?Math.sin(clamp(ep/.33)*Math.PI):inOpening?.8:star&&t>=star.start?.65:.06;
  sun.update(t,Math.max(0,strength));earth.update(t);field.update(inEruption?active:.15,t);
  ejection.visible=Boolean(inEruption&&ep>.12&&ep<.96);
  const front=mix(-950+SUN_RADIUS,-50,travel),size=mix(14,115,travel);
  // Leading front approaches the magnetopause from −X. Visible shell cannot
  // pass through Earth's surface; aftermath is field compression, not impact fire.
  ejection.position.set(front-size,0,0);ejection.scale.setScalar(size);
  shell.material.opacity=.09*(1-smooth(clamp((ep-.8)/.16)));
  particles.forEach(d=>{const a=d.a+(t*.01+d.offset)*.02;d.o.position.set(Math.cos(a),Math.sin(a)*Math.cos(d.phi),Math.sin(a)*Math.sin(d.phi));});
  return {cmeProgress:travel,physicalScale:false,flareIsNotPlasma:true,fieldSurfaceAnchored:true,windDirection:'+X',earthDestroyed:false};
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
 for(let i=0;i<6500;i++){const a=rng()*TAU,u=rng()*2-1,r=2500000,s=Math.sqrt(1-u*u);p.push(r*Math.cos(a)*s,r*u,r*Math.sin(a)*s);}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
 const stars=new T.Points(geo,new T.PointsMaterial({color:0xe1edff,size:480,sizeAttenuation:true,transparent:true,opacity:.8,fog:false}));stars.name='starfield';scene.add(stars);
}
