import {T,group,box,tube,segment,ball,curve,C} from './common.js';
export function harbourWater(parent){
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0}},vertexShader:`varying vec3 p;varying float eyeDistance;void main(){p=position;vec4 view=modelViewMatrix*vec4(position,1.);eyeDistance=length(view.xyz);gl_Position=projectionMatrix*view;}`,
 fragmentShader:`uniform float time;varying vec3 p;varying float eyeDistance;
 void main(){
  float wave=sin(p.x*5.7+p.y*7.1+time*.7)*.5+sin(p.x*13.3-p.y*3.6-time*.9)*.24+sin(p.x*29.+p.y*11.+time*1.2)*.1;
  float ribbon=pow(max(0.,sin(p.x*.27+sin(p.y*.18+time*.04)*.6)),12.);
  float green=exp(-pow((p.y-3.)*.055,2.))*ribbon;
  vec3 c=vec3(.035,.10,.15)+vec3(.022,.042,.044)*wave;
  c+=vec3(.04,.15,.10)*green*(.55+.45*sin(p.y*8.+wave));
  c+=vec3(.13,.025,.055)*pow(max(0.,sin(p.x*.2+1.2)),18.)*.24;
  float edge=smoothstep(0.,6.,50.-abs(p.x))*smoothstep(0.,4.,12.5-abs(p.y));
  gl_FragColor=vec4(c,edge*.65*(1.-smoothstep(90.,250.,eyeDistance)));
 }`});
 const mesh=new T.Mesh(new T.PlaneGeometry(100,25),material);mesh.rotation.x=-Math.PI/2;mesh.position.set(0,-.032,-13);mesh.name='harbour-fine-ripple-reflections';parent.add(mesh);
 return {mesh,update(t){material.uniforms.time.value=t;}};
}
export function quayDetail(parent){
 const r=group(parent);r.name='quay-mooring-hardware';
 for(const x of [-33,-18,-3,12,27]){
  for(const side of [-1,1])tube(r,0x465b5b,[x+side*.16,.22,-3.08],.12,.44);
  segment(r,0x465b5b,[x-.32,.42,-3.08],[x+.32,.42,-3.08],.10);
  // Rope coils are attached to the quay beside each bollard.
  for(let j=0;j<3;j++){const coil=new T.Mesh(new T.TorusGeometry(.22+j*.06,.018,5,28),new T.MeshStandardMaterial({color:0x8d8161}));coil.rotation.x=Math.PI/2;coil.position.set(x+.7,.09,-2.6);r.add(coil);}
  for(let y=-.8;y<.6;y+=.32)segment(r,0x71817a,[x-1,y,-3.45],[x-.4,y,-3.45],.025);
  for(const xx of [x-1,x-.4])segment(r,0x71817a,[xx,-1.0,-3.45],[xx,.65,-3.45],.035);
 }
 for(const x of [-25,23]){box(r,0x715a43,[x,.45,1.5],[1.8,.9,1.1]);for(const dx of [-.5,.5])box(r,0x4e4b3c,[x+dx,.45,1.5],[.07,.95,1.13]);}
 return r;
}
