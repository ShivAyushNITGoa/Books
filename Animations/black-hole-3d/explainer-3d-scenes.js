// Illustrative teaching cutaways, not geodesics, an image of an event horizon,
// or a gas simulation. Time and motion are deterministic on the narration clock.
import * as THREE from 'three';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,t)=>{const x=clamp((t-a)/(b-a),0,1);return x*x*(3-2*x);};
const TAU=Math.PI*2;
function glowTexture(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.09,'rgba(255,255,255,.9)');g.addColorStop(.30,'rgba(255,255,255,.2)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c);}
export function makeExplainer3D(renderer){
 const glow=glowTexture(),scene=new THREE.Scene();scene.background=new THREE.Color(0x030915);
 const camera=new THREE.PerspectiveCamera(38,16/9,.1,150);camera.position.set(0,0,17);camera.lookAt(0,0,0);camera.updateMatrixWorld();
 const light=new THREE.HemisphereLight(0xd9eaff,0x172237,1.4);scene.add(light);const key=new THREE.PointLight(0xffb879,55,80);key.position.set(-3,3,6);scene.add(key);
 const bg=new THREE.BufferGeometry(),v=[];for(let i=0;i<900;i++){const hash=(n)=>{let x=Math.sin(n*127.13+32.9)*43758.5453;return x-Math.floor(x);};let z=hash(i+21)*2-1,a=hash(i+53)*TAU,r=40,q=Math.sqrt(1-z*z);v.push(r*q*Math.cos(a),r*z,r*q*Math.sin(a));}bg.setAttribute('position',new THREE.Float32BufferAttribute(v,3));scene.add(new THREE.Points(bg,new THREE.PointsMaterial({color:0x7298af,size:.09,transparent:true,opacity:.58})));
 const mat=(color)=>new THREE.MeshBasicMaterial({color});
 function halo(group,x,y,z,color,size){const p=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,color,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));p.position.set(x,y,z);p.scale.set(size,size,1);group.add(p);return p;}
 const starGeo=new THREE.SphereGeometry(.16,24,16),black=new THREE.MeshBasicMaterial({color:0x010306});
 function star(group,x,y,z,color=0xffdfa6,r=.16){const m=new THREE.Mesh(starGeo,mat(color));m.scale.setScalar(r/.16);m.position.set(x,y,z);group.add(m);halo(group,x,y,z,color,r*8);return m;}
 // Sky view: two apparent images of one source, not two physical stars.
 const sky=new THREE.Group();sky.scale.setScalar(.8);sky.position.y=.35;scene.add(sky);const skyHole=new THREE.Mesh(new THREE.SphereGeometry(1.45,64,32),black);sky.add(skyHole);
 const skyRim=new THREE.Mesh(new THREE.TorusGeometry(1.51,.026,8,96),new THREE.MeshBasicMaterial({color:0x799cac,transparent:true,opacity:.5}));sky.add(skyRim);
 const imageA=new THREE.Group(),imageB=new THREE.Group();sky.add(imageA,imageB);imageA.position.set(0,2.24,.1);imageB.position.set(0,-2.24,.1);star(imageA,0,0,0);star(imageB,0,0,0);
 const auras=[];for(let i=0;i<2;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(2.24,.025,8,80,Math.PI*.48),new THREE.MeshBasicMaterial({color:0xffd6a4,transparent:true,opacity:.7}));r.rotation.z=i?Math.PI*.35:Math.PI*1.35;sky.add(r);auras.push(r);}
 // Explanatory source/lens/observer geometry. Tubes are authored, not rays.
 const lens=new THREE.Group();scene.add(lens);star(lens,-4.65,0,0,0xffc879,.21);
 const hole=new THREE.Mesh(new THREE.SphereGeometry(1.14,64,32),black);lens.add(hole);
 const rim=new THREE.Mesh(new THREE.TorusGeometry(1.19,.022,8,96),new THREE.MeshBasicMaterial({color:0x7794a1,transparent:true,opacity:.5}));lens.add(rim);
 const glass=new THREE.Mesh(new THREE.SphereGeometry(1,48,32),new THREE.MeshPhysicalMaterial({color:0x8bd7ed,transparent:true,opacity:.35,roughness:.16,metalness:.12,side:THREE.DoubleSide,depthWrite:false}));glass.scale.set(.38,1.65,.8);lens.add(glass);
 const edge=new THREE.Mesh(new THREE.TorusGeometry(1,.018,8,96),new THREE.MeshBasicMaterial({color:0x8ed6ee,transparent:true,opacity:.75}));edge.scale.set(.38,1.65,1);lens.add(edge);
 const observer=new THREE.Mesh(new THREE.SphereGeometry(.21,24,16),mat(0xa6e4f6));observer.position.set(4.65,0,0);lens.add(observer);halo(lens,4.65,0,0,0x79d8ff,1.1);
 const paths=[],glassPaths=[];for(const side of [1,-1]){
  const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(-4.55,0,0),new THREE.Vector3(-2.65,side*.42,0),new THREE.Vector3(-1.2,side*1.32,0),new THREE.Vector3(0,side*1.55,0),new THREE.Vector3(1.2,side*1.32,0),new THREE.Vector3(2.65,side*.42,0),new THREE.Vector3(4.55,0,0)]);
  const tube=new THREE.TubeGeometry(curve,100,.024,6,false),color=side>0?0xffc587:0x7dd7f1;const line=new THREE.Mesh(tube,new THREE.MeshBasicMaterial({color,transparent:true,opacity:.78}));lens.add(line);let particle=new THREE.Group();lens.add(particle);star(particle,0,0,0,color,.095);const tip=new THREE.Mesh(new THREE.ConeGeometry(.105,.27,12),new THREE.MeshBasicMaterial({color}));lens.add(tip);tip.position.copy(curve.getPointAt(.78));tip.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),curve.getTangentAt(.78).normalize());paths.push({curve,line,particle,tip});
  const gc=new THREE.CurvePath();gc.add(new THREE.LineCurve3(new THREE.Vector3(-4.55,0,0),new THREE.Vector3(0,side*.50,0)));gc.add(new THREE.LineCurve3(new THREE.Vector3(0,side*.50,0),new THREE.Vector3(4.55,0,0)));const gl=new THREE.Mesh(new THREE.TubeGeometry(gc,80,.022,6,false),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.75}));lens.add(gl);const gp=new THREE.Group();lens.add(gp);star(gp,0,0,0,color,.08);glassPaths.push({curve:gc,line:gl,particle:gp});
 }
 // Planar disk: one exaggerated parcel leaves a trail as it spirals inward.
 const disk=new THREE.Group();disk.scale.setScalar(.68);disk.position.y=.45;scene.add(disk);
 const dm=new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,depthWrite:false,uniforms:{clock:{value:0}},vertexShader:'varying vec2 p; void main(){p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 p;uniform float clock;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}void main(){float r=length(p),a=atan(p.y,p.x);float rot=clock*.18+1.2*log(r);vec2 z=vec2(cos(rot)*p.x-sin(rot)*p.y,sin(rot)*p.x+cos(rot)*p.y);float tex=n(z*2.3)*.68+n(z*4.7)*.32;float glow=(.32+.8*tex)*pow(2.1/r,.6);vec3 c=mix(vec3(.40,.075,.018),vec3(1.,.62,.25),clamp((5.-r)/3.5,0.,1.));float edge=smoothstep(1.45,1.8,r)*(1.-smoothstep(4.5,5.,r));gl_FragColor=vec4(c*glow*1.6,edge*.96);}`});
 disk.add(new THREE.Mesh(new THREE.RingGeometry(1.4,5,160,32),dm));
 const centre=new THREE.Mesh(new THREE.CircleGeometry(1.35,64),black);centre.position.z=.03;disk.add(centre);
 const marker=new THREE.Group();disk.add(marker);star(marker,0,0,.08,0xfff2cb,.13);const trailGeometry=new THREE.BufferGeometry();trailGeometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(121*3),3));const trail=new THREE.Line(trailGeometry,new THREE.LineBasicMaterial({color:0xffe5ae,transparent:true,opacity:.9}));disk.add(trail);
 const parcelPosition=q=>{const angle=.55+q*TAU*2.2,r=4.4-2.2*q;return new THREE.Vector3(Math.cos(angle)*r,Math.sin(angle)*r,.10);};
 function screen(p){const q=p.clone().project(camera);return {x:(q.x+1)*640,y:(1-q.y)*360};}
 function mode(t){return (t>=66.4&&t<74.79)||(t>=96.73&&t<103.14)?'sky':t>=74.79&&t<96.73?'paths':t>=114.21&&t<=122.89?'gas':null;}
 function render(t){let m=mode(t);if(!m)return false;sky.visible=m==='sky';lens.visible=m==='paths';disk.visible=m==='gas';
  if(m==='sky'){camera.position.set(0,0,16);camera.lookAt(0,0,0);const returning=t>=96.73,appear=returning?1:smooth(66.4,68.4,t);imageA.scale.setScalar(appear);imageB.scale.setScalar(returning?1:t<69.31?0:smooth(69.31,70.5,t));imageA.visible=true;imageB.visible=returning||t>=69.31;auras.forEach(a=>a.visible=!returning&&t>=71.6);}
  if(m==='paths'){camera.position.set(.45*Math.sin(t*.12),1.25,16.7);camera.lookAt(0,0,0);const glassPhase=t<78.92;glass.visible=edge.visible=glassPhase;hole.visible=rim.visible=!glassPhase;for(let i=0;i<2;i++){for(const [list,isGlass] of [[paths,false],[glassPaths,true]]){const path=list[i],on=isGlass?glassPhase:(!glassPhase&&(i===0||t>=90.85));path.line.visible=on;path.particle.visible=on;if(path.tip)path.tip.visible=on;const q=((t-(glassPhase?74.79:80.89))*.20+i*.25)%1;path.particle.position.copy(path.curve.getPointAt(Math.max(0,q)));path.particle.position.z=.14;}}}
  if(m==='gas'){camera.position.set(0,-5.7,12.8);camera.lookAt(0,0,0);dm.uniforms.clock.value=t;const q=clamp((t-114.21)/(122.89-114.21),0,1);marker.position.copy(parcelPosition(q));const arr=trailGeometry.attributes.position;for(let i=0;i<=120;i++){const p=parcelPosition(q*i/120);arr.setXYZ(i,p.x,p.y,p.z);}arr.needsUpdate=true;}
  camera.updateProjectionMatrix();camera.updateMatrixWorld();renderer.setRenderTarget(null);renderer.clear();renderer.render(scene,camera);return true;
 }
 function labels(ctx,t){const m=mode(t);if(!m)return;ctx.save();ctx.textAlign='center';ctx.font='600 17px system-ui';ctx.fillStyle='#e4eef5';
  if(m==='sky'){ctx.fillText(t>=96.73?'ONE STAR CAN APPEAR TWICE':'APPARENT IMAGES OF ONE STAR',640,124);ctx.font='500 13px system-ui';ctx.fillStyle='#a8c5d2';ctx.fillText(t>=71.6&&t<74.79?'Arcs depend on alignment · illustrative view':'Observer view · illustrative alignment',640,151);}
  if(m==='paths'){const a=screen(new THREE.Vector3(-4.65,0,0)),b=screen(new THREE.Vector3(4.65,0,0));ctx.fillStyle='#ffd2a1';ctx.fillText('DISTANT STAR',a.x,a.y-43);ctx.fillStyle='#b4e9fa';ctx.fillText('OBSERVER',b.x,b.y-43);ctx.fillStyle='#e3edf1';ctx.fillText(t<78.92?'GLASS LENS · ANALOGY':t<80.89?'NO GLASS — JUST GRAVITY':t<90.85?'GRAVITY BENDS LIGHT':'ONE STAR · TWO ROUTES',640,135);ctx.font='500 13px system-ui';ctx.fillStyle='#a8c5d2';ctx.fillText(t<78.92?'A comparison — no glass in space':'Schematic paths · not calculated rays',640,161);}
  if(m==='gas'){ctx.fillStyle='#fff2cc';ctx.fillText('FOLLOW ONE PARCEL OF GAS',640,115);ctx.font='600 15px system-ui';ctx.fillStyle='#ffe7c8';ctx.fillText(t<117.55?'TURBULENCE + COMPRESSION → HEAT':'ORBITS WHILE DRIFTING INWARD',640,480);ctx.font='500 13px system-ui';ctx.fillStyle='#b6c9d1';ctx.fillText('Inward motion exaggerated · not a gas simulation',640,145);}
  ctx.restore();}
 function inspect(){return {skyVisible:sky.visible,firstImage:imageA.visible,secondImage:imageB.visible,arcsVisible:auras[0].visible,glass:glass.visible,hole:hole.visible,paths:paths.map(p=>p.line.visible),glassPaths:glassPaths.map(p=>p.line.visible),parcel:marker.position.toArray(),shipIndependent:true};}
 return {mode,render,labels,parcelPosition,inspect};
}
