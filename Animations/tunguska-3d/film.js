// TUNGUSKA — procedural 3D documentary reconstruction; no image plates or models.
// Animation state is a pure function of absolute time, including out-of-order seeks.
import {THREE, run, rng, renderer} from 'engine/core.js';
const P=window.__animationsProject, random=rng(1908), scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(42,P.width/P.height,.1,500);
const stage={scene,camera,mood:{paint:false},moodName:'day',frame(){}};
renderer.shadowMap.enabled=false;
scene.fog=new THREE.FogExp2(0x596d76,.006);
const sky=new THREE.Mesh(new THREE.SphereGeometry(230,28,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{night:{value:0}},
 vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:'varying vec3 v; uniform float night; void main(){float h=clamp(normalize(v).y*1.7+.25,0.,1.); vec3 day=mix(vec3(.68,.48,.32),vec3(.045,.11,.19),h); vec3 dark=mix(vec3(.08,.13,.20),vec3(.006,.012,.035),h);gl_FragColor=vec4(mix(day,dark,night),1.);}'
}));scene.add(sky);
const hemi=new THREE.HemisphereLight(0xb5d9ef,0x3a3529,2.2);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffd2a0,2.8);sun.position.set(-25,55,20);scene.add(sun);
const mat=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.88,flatShading:true,...extra});
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const mix=(a,b,u)=>a+(b-a)*u;
const forest=new THREE.Group();scene.add(forest);
const earthMat=mat(0x59624d),rockMat=mat(0x596a69),wood=mat(0x65513a);
function mesh(g,m,p,parent=forest){const o=new THREE.Mesh(g,m);o.position.set(...p);parent.add(o);return o;}
mesh(new THREE.CylinderGeometry(70,71,1.6,64),earthMat,[0,-.8,0]);
// Distant terrain and a few foreground boulders, all solid geometry.
for(let i=0;i<30;i++){
 const a=i*Math.PI*2/30,r=52+random()*7,h=5+random()*11;
 const hill=mesh(new THREE.ConeGeometry(5+random()*7,h,5),rockMat,[Math.cos(a)*r,h*.3,Math.sin(a)*r]);hill.rotation.y=random()*6;
}
for(let i=0;i<55;i++){
 const a=random()*Math.PI*2,r=4+random()*35, s=.2+random()*.6;
 const stone=mesh(new THREE.DodecahedronGeometry(s,0),rockMat,[Math.cos(a)*r,s*.4,Math.sin(a)*r]);stone.scale.set(1.3,.6,.9);
}
// Shared instance meshes create a layered conifer canopy. Each tree responds to
// an outward-moving wave; central trunks stay upright and become stripped.
const N=720, trees=[];
const trunks=new THREE.InstancedMesh(new THREE.CylinderGeometry(.105,.18,1,7),wood,N);
const leaf1=new THREE.InstancedMesh(new THREE.ConeGeometry(1,2,8),mat(0x244e40),N);
const leaf2=new THREE.InstancedMesh(new THREE.ConeGeometry(1,2,8),mat(0x37634d),N);
for(const o of [trunks,leaf1,leaf2]){o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);forest.add(o);}
for(let i=0;i<N;i++){
 const r=2+Math.sqrt(random())*42,a=random()*Math.PI*2;
 trees.push({x:Math.cos(a)*r,z:Math.sin(a)*r,r,a,h:2.7+random()*2.9,lean:.9+random()*.08});
}
const dummy=new THREE.Object3D(),up=new THREE.Vector3(0,1,0),axis=new THREE.Vector3(),dir=new THREE.Vector3(),v=new THREE.Vector3();
function treeMatrix(d,tilt,part,remain){
 dir.set(Math.cos(d.a),0,Math.sin(d.a));axis.crossVectors(up,dir).normalize();dummy.quaternion.setFromAxisAngle(axis,tilt);
 const fraction=part===0?.5:part===1?.59:.80;
 v.set(0,d.h*fraction,0).applyQuaternion(dummy.quaternion);dummy.position.set(d.x+v.x,v.y,d.z+v.z);
 if(part===0)dummy.scale.set(1,d.h,1);
 else {const size=Math.max(.001,remain);dummy.scale.set(d.h*(part===1?.28:.22)*size,d.h*(part===1?.48:.38)*size,d.h*(part===1?.28:.22)*size);}
 dummy.updateMatrix();return dummy.matrix;
}
function setForest(phase){
 for(let i=0;i<N;i++){
  const d=trees[i],fall=smooth((phase-d.r*.06)/2.1), center=d.r<3.7;
  const tilt=center?fall*.06:fall*d.lean*Math.PI*.5;
  const foliage=1-smooth((phase-d.r*.06-.25)/1.4);
  trunks.setMatrixAt(i,treeMatrix(d,tilt,0,1));
  leaf1.setMatrixAt(i,treeMatrix(d,tilt,1,foliage));leaf2.setMatrixAt(i,treeMatrix(d,tilt,2,foliage));
 }
 for(const o of [trunks,leaf1,leaf2])o.instanceMatrix.needsUpdate=true;
}
// Period-coded surveyors are stylised geometric figures, not archival likenesses.
const investigators=new THREE.Group();forest.add(investigators);
function person(x,z,colour){
 const g=new THREE.Group();g.position.set(x,0,z);investigators.add(g);
 const coat=mat(colour), skin=mat(0xcba789),dark=mat(0x252f30);
 mesh(new THREE.CylinderGeometry(.34,.46,1.35,8),coat,[0,1.08,0],g);
 mesh(new THREE.SphereGeometry(.27,12,8),skin,[0,1.94,0],g);
 mesh(new THREE.CylinderGeometry(.34,.4,.12,12),dark,[0,2.15,0],g);
 mesh(new THREE.CylinderGeometry(.23,.27,.25,12),dark,[0,2.31,0],g);
 for(const side of [-1,1]){
  const leg=mesh(new THREE.CylinderGeometry(.12,.13,.8,7),dark,[side*.18,.38,0],g);leg.rotation.z=side*.09;
  const arm=mesh(new THREE.CylinderGeometry(.1,.13,1,7),coat,[side*.44,1.12,0],g);arm.rotation.z=side*.25;
 }
 return g;
}
const scout1=person(-1,3,0x4c5044),scout2=person(1.2,2.6,0x77694d);scout2.rotation.y=-.35;
const survey=mesh(new THREE.CylinderGeometry(.03,.05,1.4,6),mat(0xb48b53),[2,0.7,1],investigators);
const marker=mesh(new THREE.BoxGeometry(.8,.48,.06),mat(0xe5d9b6),[2,1.52,1],investigators);marker.rotation.y=-.3;
// A meteor made from moving faceted stone, overlapping glowing volumes and particles.
const meteor=new THREE.Group();forest.add(meteor);
const rock=mesh(new THREE.IcosahedronGeometry(.85,2),mat(0x4d3026,{emissive:0xea5315,emissiveIntensity:1.6}),[0,0,0],meteor);
const hot=mesh(new THREE.SphereGeometry(1.18,16,12),new THREE.MeshBasicMaterial({color:0xffa03d,transparent:true,opacity:.45,depthWrite:false}),[0,0,0],meteor);
const tail=mesh(new THREE.ConeGeometry(.85,7,16,1,true),new THREE.MeshBasicMaterial({color:0xffa23f,transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false}),[2.8,1.8,0],meteor);tail.rotation.z=-1.02;
const blast=mesh(new THREE.IcosahedronGeometry(1,2),new THREE.MeshBasicMaterial({color:0xffd493,transparent:true,opacity:.7,depthWrite:false}),[0,10,0]);
// Small glowing fragments separate after the atmospheric burst.
const fragments=new THREE.Group();forest.add(fragments);const fragmentsData=[];
for(let i=0;i<22;i++){
 const a=random()*Math.PI*2,rad=.25+random()*.9;
 const part=mesh(new THREE.IcosahedronGeometry(.08+random()*.16,0),new THREE.MeshBasicMaterial({color:i%3?0xffaf49:0xffe2a4}),[0,0,0],fragments);
 fragmentsData.push({part,a,rad,dy:random()*1.4-.2});
}
const shock=new THREE.Mesh(new THREE.RingGeometry(.93,1,80),new THREE.MeshBasicMaterial({color:0xffd8a5,transparent:true,opacity:.7,side:THREE.DoubleSide,depthWrite:false}));shock.rotation.x=-Math.PI/2;shock.position.y=.09;forest.add(shock);
const dust=new THREE.Group();forest.add(dust);const dustP=[];
for(let i=0;i<80;i++){
 const a=random()*6.283,r=random()*9,s=.15+random()*.5;
 const m=mesh(new THREE.IcosahedronGeometry(s,0),new THREE.MeshBasicMaterial({color:0xc8ab83,transparent:true,opacity:.25,depthWrite:false}),[0,0,0],dust);
 dustP.push({m,a,r,seed:random()});
}
// A separate period village: cottage geometry and animated shutters, no photos.
const village=new THREE.Group();village.position.x=100;scene.add(village);
mesh(new THREE.CylinderGeometry(27,28,1,48),mat(0x69664f),[0,-.5,0],village);
const cabinMat=mat(0x73553c),roofMat=mat(0x3d3b36),windowMat=mat(0xd6bb83,{emissive:0xd99b48,emissiveIntensity:.22});
function cottage(x,z,s){
 const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);village.add(g);
 mesh(new THREE.BoxGeometry(4,2.7,3),cabinMat,[0,1.35,0],g);
 const roof=mesh(new THREE.ConeGeometry(3.2,1.9,4),roofMat,[0,3.55,0],g);roof.rotation.y=Math.PI/4;
 mesh(new THREE.BoxGeometry(.95,1.15,.06),windowMat,[-1,1.6,1.53],g);
 mesh(new THREE.BoxGeometry(.8,1.9,.08),mat(0x3c3028),[.7,.95,1.54],g);
 const gable=mesh(new THREE.BoxGeometry(.45,1,.45),cabinMat,[1,3.7,-.3],g);return g;
}
cottage(0,0,1);cottage(-7,-5,.68);cottage(7,-7,.72);
for(let i=0;i<38;i++){
 const a=random()*6.28,r=10+random()*13,g=new THREE.Group();g.position.set(Math.cos(a)*r,0,Math.sin(a)*r);village.add(g);
 mesh(new THREE.CylinderGeometry(.1,.16,3.8,6),wood,[0,1.9,0],g);
 mesh(new THREE.ConeGeometry(1.05,3.2,7),mat(0x335c49),[0,3.55,0],g);
}
const villageFlash=mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshBasicMaterial({color:0xffdd91,transparent:true,opacity:.7,depthWrite:false}),[-3,10,-7],village);
// Asteroid/atmosphere diagram: actual shaded geometry, not an image.
const space=new THREE.Group();space.position.x=200;scene.add(space);
const planet=mesh(new THREE.SphereGeometry(10,56,36),new THREE.ShaderMaterial({
 vertexShader:'varying vec3 p; void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:'varying vec3 p;void main(){float land=sin(p.x*8.+sin(p.z*7.))*cos(p.y*8.+p.z*5.)+0.45*sin(p.z*18.+p.x*9.);vec3 ocean=vec3(.035,.20,.31);vec3 earth=vec3(.22,.34,.23);vec3 c=mix(ocean,earth,smoothstep(.25,.45,land));float light=.55+.45*max(0.,dot(normalize(p),normalize(vec3(-.4,.8,.7))));gl_FragColor=vec4(c*light,1.);}'
}),[0,-10,0],space);
// Starfield is geometry in space, never an image backdrop.
const stars=[];for(let i=0;i<520;i++)stars.push((random()-.5)*150,random()*70-15,-50-random()*55);
const starGeo=new THREE.BufferGeometry();starGeo.setAttribute('position',new THREE.Float32BufferAttribute(stars,3));
space.add(new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xe4ecf0,size:.19,sizeAttenuation:true})));
const atmos=mesh(new THREE.SphereGeometry(10.35,36,24),new THREE.MeshBasicMaterial({color:0x7cc4ed,transparent:true,opacity:.18,side:THREE.BackSide,depthWrite:false}),[0,-10,0],space);
const spaceRock=mesh(new THREE.IcosahedronGeometry(1.1,2),mat(0x70594c,{emissive:0xc74812,emissiveIntensity:.9}),[0,8,0],space);
const spaceGlow=mesh(new THREE.SphereGeometry(1.5,16,12),new THREE.MeshBasicMaterial({color:0xffa34e,transparent:true,opacity:.35,depthWrite:false}),[0,8,0],space);
const trail=mesh(new THREE.ConeGeometry(1,8,14,1,true),new THREE.MeshBasicMaterial({color:0xffb050,transparent:true,opacity:.42,side:THREE.DoubleSide,depthWrite:false}),[0,10,0],space);trail.rotation.z=-1.05;
// 3D city silhouette for the clearly labelled hypothetical ending.
const city=new THREE.Group();city.position.x=300;scene.add(city);
mesh(new THREE.BoxGeometry(40,.8,30),mat(0x38454c),[0,-.4,0],city);
const builds=[];
for(let i=0;i<82;i++){
 const x=(random()-.5)*32,z=(random()-.5)*22,h=3+Math.pow(random(),1.5)*14,w=.8+random()*1.4,d=.9+random()*1.5;
 const b=mesh(new THREE.BoxGeometry(w,h,d),mat(i%2?0x344450:0x435565),[x,h/2,z],city);builds.push({x,z,h,w,d});
}
const wins=[];for(const b of builds)for(let y=1;y<b.h-.5;y+=1.05)for(let x=-b.w*.25;x<=b.w*.26;x+=Math.max(.35,b.w*.5))wins.push([b.x+x,y,b.z+b.d/2+.015]);
const winmesh=new THREE.InstancedMesh(new THREE.PlaneGeometry(.17,.32),new THREE.MeshBasicMaterial({color:0xe9b472}),wins.length);
wins.forEach(([x,y,z],i)=>{dummy.position.set(x,y,z);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();winmesh.setMatrixAt(i,dummy.matrix);});city.add(winmesh);
const durations=P.shots.map(s=>[s.startFrame/P.fps,s.endFrame/P.fps]);
const title={hook:['SIBERIA','SOMETHING EXPLODED'],mystery:['THE MYSTERY','NO GIANT CRATER'],date:['30 JUNE 1908','THE SIBERIAN TAIGA'],fireball:['EYEWITNESS ACCOUNTS','A FIREBALL IN THE SKY'],village:['THE FLASH','A VILLAGE FAR BELOW'],shockwave:['THE BLAST','A SHOCKWAVE THROUGH THE FOREST'],expedition:['YEARS LATER','SCIENTISTS REACH THE SITE'],fallen:['THE AFTERMATH','~2,000 KM² OF FOREST'],stripped:['AT THE CENTRE','TREES STRIPPED BARE'],question:['THE QUESTION','WHERE WAS THE METEORITE?'],search:['THE INVESTIGATION','NO GIANT IMPACT CRATER'],vanished:['THE INVESTIGATION','NO MASSIVE ROCK'],space:['THE EXPLANATION','A ROCK ENTERS THE ATMOSPHERE'],burst:['THE EXPLANATION','AN AIRBURST ABOVE THE GROUND'],wave:['THE SHOCKWAVE','A FOREST FLATTENED'],legacy:['1908','THE TUNGUSKA EVENT'],size:['ESTIMATED SIZE','~50–100 METRES'],city:['HYPOTHETICAL','WHAT IF IT HAPPENED ABOVE A CITY?']};
const views={
 hook:[[14,12,24],[10,11,21],[0,7,0]], mystery:[[12,8,22],[9,7,18],[0,2,0]],
 date:[[29,25,33],[25,22,28],[0,3,0]],fireball:[[19,10,27],[16,10,23],[0,7,0]],village:[[109,6,16],[106,5,12],[100,3,-1]],shockwave:[[28,24,31],[23,20,25],[0,2,0]],
 expedition:[[8,5.5,16],[6,4.8,13],[0,1.8,2]],fallen:[[23,25,29],[18,22,24],[0,1,0]],stripped:[[7,5,15],[5,4.7,11],[0,2.2,0]],
 question:[[6,4,13],[5,3.8,10],[0,1.7,2]],search:[[17,18,23],[12,15,18],[0,1,0]],vanished:[[7,7,14],[4,6,11],[0,1,0]],
 space:[[210,8,27],[207,7,24],[200,2,0]],burst:[[15,12,24],[11,11,21],[0,8,0]],wave:[[25,21,30],[19,18,24],[0,2,0]],
 legacy:[[18,18,25],[13,15,21],[0,2,0]],size:[[207,7,23],[205,6,20],[200,5,0]],city:[[319,15,29],[313,13,23],[300,5,0]]
};
function update(t,i){
 const id=P.shots[i].id,[a,b]=durations[i],local=t-a,u=Math.max(0,Math.min(1,local/(b-a)));
 const inVillage=id==='village',inSpace=id==='space'||id==='size',inCity=id==='city';
 forest.visible=!inVillage&&!inSpace&&!inCity;village.visible=inVillage;space.visible=inSpace;city.visible=inCity;sky.material.uniforms.night.value=inSpace?1:inCity?.78:0;
 let phase=20;
 if(id==='hook')phase=local-3.3;
 else if(id==='date'||id==='fireball')phase=-12;
 else if(id==='shockwave')phase=local-.4;
 else if(id==='burst')phase=local-1.8;
 else if(id==='wave')phase=local+1.2;
 if(forest.visible)setForest(phase);
 investigators.visible=['expedition','question','search'].includes(id);
 if(investigators.visible){scout1.rotation.y=.18*Math.sin(t*.5);scout2.rotation.y=-.35+.12*Math.sin(t*.4);}
 const approach=(id==='fireball');
 const fireActive=forest.visible&&(approach||(phase>=-5.5&&phase<.7));meteor.visible=fireActive;
 if(fireActive){const q=approach?u:smooth((phase+5.5)/6.2);meteor.position.set(7*(1-q),9+8*(1-q),0);meteor.rotation.y=t*.5;}
 blast.visible=forest.visible&&phase>-.3&&phase<2.2;
 if(blast.visible){const q=Math.max(0,phase+.3);blast.scale.setScalar(1+q*4);blast.material.opacity=.7*(1-smooth(q/2.5));}
 fragments.visible=forest.visible&&phase>0&&phase<3;
 if(fragments.visible){const p=Math.max(0,phase);for(const d of fragmentsData){d.part.position.set(Math.cos(d.a)*p*d.rad*2,10+d.dy*p-p*p*.35,Math.sin(d.a)*p*d.rad*2);d.part.scale.setScalar(1-smooth(p/3));}}
 shock.visible=forest.visible&&phase>.15&&phase<4.8;
 if(shock.visible){const q=(phase-.15)/4.65;shock.scale.setScalar(1+q*45);shock.material.opacity=.7*(1-q);}
 dust.visible=forest.visible&&phase>.2&&phase<8;
 if(dust.visible){const p=Math.max(0,phase-.2);for(const d of dustP){const r=d.r+p*(1+d.seed*1.5);d.m.position.set(Math.cos(d.a)*r,.2+p*.32*d.seed,Math.sin(d.a)*r);d.m.material.opacity=.24*(1-smooth(p/8));}}
 villageFlash.visible=inVillage&&u>.44&&u<.72;if(villageFlash.visible){let q=1-Math.abs((u-.58)/.14);villageFlash.scale.setScalar(2+q*4);villageFlash.material.opacity=.25+q*.45;}
 if(inSpace){const q=id==='space'?u:.25;spaceRock.position.set(5-5*q,9-5*q,0);spaceRock.rotation.set(t*.2,t*.55,t*.12);spaceGlow.position.copy(spaceRock.position);trail.position.copy(spaceRock.position).add(new THREE.Vector3(3,1.8,0));trail.visible=id==='space';spaceGlow.visible=id==='space';}
 const [from,to,target]=views[id];camera.position.set(mix(from[0],to[0],u),mix(from[1],to[1],u)+Math.sin(t*.23)*.08,mix(from[2],to[2],u));
 camera.lookAt(...target);camera.updateMatrixWorld();sky.position.copy(camera.position);
}
const shots=P.shots.map((s,i)=>({start:s.startFrame/P.fps,end:s.endFrame/P.fps,stage,type:'tracking',marks:{subject:{get:()=>{const id=s.id;return new THREE.Vector3(id==='village'?100:id==='space'||id==='size'?200:id==='city'?300:0,2,0);},size:2,caption:false}},update(t){update(t,i);}}));
function overlay(ctx,t){
 let i=durations.findIndex(([a,b])=>t>=a&&t<b);if(i<0)i=durations.length-1;
 const id=P.shots[i].id,[start,end]=durations[i],alpha=Math.min(1,(t-start)*2.5,(end-t)*2.5),w=P.width,h=P.height;
 ctx.save();const g=ctx.createLinearGradient(0,h*.64,0,h);g.addColorStop(0,'rgba(6,13,20,0)');g.addColorStop(1,'rgba(6,13,20,.9)');ctx.fillStyle=g;ctx.fillRect(0,h*.64,w,h*.36);
 ctx.globalAlpha=Math.max(0,alpha);ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillStyle='#edb977';ctx.font=`700 ${Math.round(w*.028)}px sans-serif`;ctx.letterSpacing='2px';ctx.fillText(title[id][0],w/2,h*.782,w*.88);
 ctx.fillStyle='#fff9ef';ctx.font=`700 ${Math.round(w*.042)}px sans-serif`;ctx.letterSpacing='0px';ctx.fillText(title[id][1],w/2,h*.826,w*.89);
 if(id==='size'){
  ctx.strokeStyle='rgba(255,225,177,.85)';ctx.lineWidth=Math.max(2,w*.003);const y=h*.69,x1=w*.25,x2=w*.75;
  ctx.beginPath();ctx.moveTo(x1,y);ctx.lineTo(x2,y);ctx.moveTo(x1,y-7);ctx.lineTo(x1,y+7);ctx.moveTo(x2,y-7);ctx.lineTo(x2,y+7);ctx.stroke();
 }
 ctx.globalAlpha=.65;ctx.fillStyle='#e7dfd1';ctx.font=`${Math.round(w*.019)}px sans-serif`;ctx.fillText('STYLIZED 3D RECONSTRUCTION',w/2,h*.96);ctx.restore();
}
run({shots,overlay,captions:[],music:{on:false}});
