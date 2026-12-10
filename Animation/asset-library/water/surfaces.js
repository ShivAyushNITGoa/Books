/**
 * Reusable stylized ocean surface with animated waves, fresnel, shore foam,
 * depth color and optional underwater tint. No story-specific coastline.
 */
import * as THREE from '../../engine/vendor/three.module.js';
const vertexShader=`
 uniform float time;
 uniform float waveHeight;
 varying vec3 vWorld;
 varying float vWave;
 void main(){
  vec3 p=position;
  float a=sin(p.x*.040+time*.72);
  float b=sin(p.z*.061-time*.48);
  float c=sin((p.x+p.z)*.112+time*.9);
  p.y+=(a*.58+b*.34+c*.08)*waveHeight;
  vWave=a*.5+b*.3+c*.2;
  vec4 world=modelMatrix*vec4(p,1.);
  vWorld=world.xyz;
  gl_Position=projectionMatrix*viewMatrix*world;
 }`;
const fragmentShader=`
 uniform float time;
 uniform float underwater;
 uniform float depthScale;
 uniform vec3 eye;
 uniform vec3 shallowColor;
 uniform vec3 deepColor;
 uniform vec3 foamColor;
 varying vec3 vWorld;
 varying float vWave;
 void main(){
  float depth=clamp((vWorld.y+depthScale)/max(1.,depthScale),0.,1.);
  vec3 color=mix(shallowColor,deepColor,depth);
  vec3 viewDir=normalize(eye-vWorld);
  float fresnel=pow(1.-abs(viewDir.y),3.);
  color=mix(color,vec3(.72,.84,.82),fresnel*.55);
  float glint=pow(max(0.,sin(vWorld.x*.19+sin(vWorld.z*.13)*2.+time*.5)*vWave),12.);
  color+=glint*vec3(.35,.4,.32);
  float shore=1.-smoothstep(0.,18.,abs(vWorld.y));
  float foam=pow(max(0.,sin(vWorld.x*.06+vWorld.z*.04-time)),10.)*shore;
  color=mix(color,foamColor,foam*.55);
  color=mix(color,vec3(.17,.39,.43),underwater*.48);
  gl_FragColor=vec4(color,mix(.94,.52,underwater));
 }`;
export function createOcean(parent,options={}){
 const cfg={width:6000,depth:6000,segments:80,waveHeight:.38,depthScale:320,
  shallowColor:'#327f76',deepColor:'#10465b',foamColor:'#dce3c9',y:0,...options};
 const uniforms={time:{value:0},underwater:{value:0},eye:{value:new THREE.Vector3()},
  waveHeight:{value:cfg.waveHeight},depthScale:{value:cfg.depthScale},
  shallowColor:{value:new THREE.Color(cfg.shallowColor)},deepColor:{value:new THREE.Color(cfg.deepColor)},
  foamColor:{value:new THREE.Color(cfg.foamColor)}};
 const material=new THREE.ShaderMaterial({uniforms,vertexShader,fragmentShader,
  transparent:true,depthWrite:false,side:THREE.DoubleSide});
 const geometry=new THREE.PlaneGeometry(cfg.width,cfg.depth,cfg.segments,cfg.segments);
 geometry.rotateX(-Math.PI/2);
 const mesh=new THREE.Mesh(geometry,material);mesh.name='Reusable stylized ocean';
 mesh.position.y=cfg.y;mesh.renderOrder=2;parent.add(mesh);
 return {mesh,uniforms,update(time,camera,underwater=0){
  uniforms.time.value=time;uniforms.underwater.value=underwater;
  if(camera)uniforms.eye.value.copy(camera.position);
 },dispose(){parent.remove(mesh);geometry.dispose();material.dispose();}};
}

/** Build a continuous river ribbon from caller-supplied XZ centreline points. */
export function createRiver(parent,points,options={}){
 const {width=8,y=0,color='#527f79',material=null}=options;
 if(!Array.isArray(points)||points.length<2)throw new TypeError('River needs at least two [x,z] points');
 const positions=[],indices=[];
 for(let i=0;i<points.length;i++){
  const p=points[i],before=points[Math.max(0,i-1)],after=points[Math.min(points.length-1,i+1)];
  const dx=after[0]-before[0],dz=after[1]-before[1],len=Math.hypot(dx,dz)||1;
  const nx=-dz/len,nz=dx/len;
  positions.push(p[0]+nx*width/2,y,p[1]+nz*width/2,p[0]-nx*width/2,y,p[1]-nz*width/2);
  if(i<points.length-1){const a=i*2;indices.push(a,a+2,a+1,a+1,a+2,a+3);}
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.setIndex(indices);geometry.computeVertexNormals();
 const mat=material||new THREE.MeshPhongMaterial({color,shininess:70,side:THREE.DoubleSide});
 const mesh=new THREE.Mesh(geometry,mat);mesh.name='Reusable river ribbon';parent.add(mesh);
 return {mesh,geometry,material:mat,dispose(){parent.remove(mesh);geometry.dispose();if(!material)mat.dispose();}};
}
