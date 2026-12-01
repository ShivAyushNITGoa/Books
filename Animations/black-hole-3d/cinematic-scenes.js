import * as THREE from 'three';

// Additional procedural miniature sets. They are editorial cutaways rather
// than a second relativistic renderer; apparent scale and lighting are artistic.
export function createCinematicScenes({active,part,line,seeded,box,orb,ring,metal,dark,copper,glow,gold,black}) {
 const cylinder=new THREE.CylinderGeometry(1,1,1,32);
 const white=new THREE.MeshStandardMaterial({color:0xb0c4cf,roughness:.44,metalness:.72});
 const graphite=new THREE.MeshStandardMaterial({color:0x152631,roughness:.5,metalness:.62});
 const instrument=new THREE.MeshBasicMaterial({color:0x6ccfe6});
 const orange=new THREE.MeshBasicMaterial({color:0xffac79});
 const mat=(color,opacity=1)=>new THREE.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1});
 // Generated radial sprite is merely a material for 3-D point geometry.
 const sprite=document.createElement('canvas');sprite.width=sprite.height=64;const ctx=sprite.getContext('2d');
 const radial=ctx.createRadialGradient(32,32,0,32,32,32);radial.addColorStop(0,'rgba(255,255,255,1)');radial.addColorStop(.18,'rgba(255,255,255,.8)');radial.addColorStop(.48,'rgba(255,255,255,.13)');radial.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=radial;ctx.fillRect(0,0,64,64);const pointMap=new THREE.CanvasTexture(sprite);
 function pointCloud(parent,positions,colors,size,opacity=.8){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));const obj=new THREE.Points(geo,new THREE.PointsMaterial({map:pointMap,vertexColors:true,size,transparent:true,opacity,depthWrite:false,blending:THREE.AdditiveBlending}));parent.add(obj);return obj;}
 // A consistent imagined exploration craft with engine pods, radiator panels,
 // antennae, thruster bells, surface panels, lights and docking details.
 function makeCraft(parent){const craft=new THREE.Group();parent.add(craft);
  part(craft,orb,white,[0,0,0],[.64,.45,1.9]);part(craft,orb,graphite,[0,.25,-.94],[.47,.27,.78]);part(craft,orb,mat(0x0a2539),[0,.43,-1.02],[.34,.12,.48]);
  part(craft,box,metal,[0,-.16,.65],[.88,.32,1.75]);
  for(const side of [-1,1]){
   part(craft,box,metal,[side*.9,-.05,.35],[1.05,.13,.4]);let pod=part(craft,cylinder,graphite,[side*1.48,-.08,.48],[.31,2.5,.31]);pod.rotation.x=Math.PI/2;
   for(const z of [-.75,1.7]){let cap=part(craft,cylinder,metal,[side*1.48,-.08,z],[.36,.13,.36]);cap.rotation.x=Math.PI/2;}
   part(craft,ring,white,[side*1.48,-.08,1.80],[.31,.31,.31]);part(craft,orb,instrument,[side*1.48,-.08,1.84],[.18,.18,.06]);
   for(let j=0;j<16;j++){const z=-.8+j*.16;part(craft,box,copper,[side*1.48,.25,z],[.43,.025,.025]);part(craft,box,metal,[side*2.05,-.13,z],[.44,.02,.022]);}
   for(let j=0;j<8;j++)part(craft,box,white,[side*(.23+j*.09),.32,.18],[.025,.025,1.4]);
   part(craft,box,graphite,[side*2.05,-.17,.43],[.6,.06,1.45]);part(craft,box,white,[side*2.35,-.16,.43],[.05,.04,1.5]);
   part(craft,orb,side<0?orange:instrument,[side*2.35,-.10,-.17],[.06,.06,.06]);
  }
  part(craft,ring,metal,[0,0,1.88],[.45,.45,.45]);part(craft,cylinder,metal,[0,.67,.25],[.025,.65,.025]);part(craft,orb,instrument,[0,1,.25],[.055,.055,.055]);
  for(let j=0;j<12;j++){part(craft,box,white,[-.4+j*.073,.47,.3],[.025,.026,.65]);}
  return craft;
 }
 // Unlensed black silhouette and gas particle set: a deliberately stylized
 // miniature, not the Schwarzschild ray-traced background or a measured disk.
 function miniatureHole(parent,position,scale=1){const assembly=new THREE.Group();assembly.position.set(...position);assembly.scale.setScalar(scale);parent.add(assembly);
  part(assembly,orb,black,[0,0,0],[1.05,1.05,1.05]);const p=[],c=[];
  for(let i=0;i<7600;i++){const r=1.32+4.2*Math.pow(seeded(i+401),1.3),a=i*2.399963+(r*1.3),h=(seeded(i+820)-.5)*(.08+.12*r);p.push(r*Math.cos(a),h,r*Math.sin(a));const hot=Math.max(0,1-(r-1.3)/4.2);c.push(1,.20+.60*hot,.05+.5*hot);}
  const dust=pointCloud(assembly,p,c,.18,.8);for(let i=0;i<20;i++){const pts=[];let start=seeded(i+982)*6.28,rad=1.4+seeded(i+971)*2.5;for(let j=0;j<90;j++){let a=start+j*.045,r=rad+j*.012;pts.push([r*Math.cos(a),.025,r*Math.sin(a)]);}line(assembly,pts,i%2?0xffbc85:0xff713d,.28);}
  return {assembly,dust};
 }
 // The hypothetical decision to turn away, cut to a ship and disk miniature.
 const choice=active('choice');const choiceHole=miniatureHole(choice,[2.9,.1,-5],.72),choiceCraft=makeCraft(choice);choiceCraft.position.set(-2,.15,1);choiceCraft.scale.setScalar(.75);
 // Close exterior pass for the dangerous hot gas, separate from the main ray model.
 const hazard=active('hazard');const hazardHole=miniatureHole(hazard,[.9,-1.4,-6],1.16),hazardCraft=makeCraft(hazard);hazardCraft.position.set(-1.1,.1,1.3);hazardCraft.scale.setScalar(.82);
 // A ground/station control environment: console, wall monitors, a chair and
 // an imagined operator. Screen graphics are staged, not observed telemetry.
 const control=active('control');const screen=mat(0x0b2637),screenLight=mat(0x61bfdc),screenWarm=mat(0xf4aa76);
 part(control,box,graphite,[0,-2.0,-1],[12,.35,7]);part(control,box,dark,[0,1.35,-3.5],[10,5,.22]);
 for(const side of [-1,1]){
  part(control,box,metal,[side*4.5,1.1,-3.25],[.22,4.2,.3]);part(control,box,metal,[side*3.0,-.6,-.4],[2.5,.28,1.55]);part(control,box,screen,[side*3.0,-.43,-.6],[2.15,.06,1.1]);
  for(let x=0;x<8;x++)for(let z=0;z<4;z++)part(control,box,(x+z)%4===0?screenWarm:screenLight,[side*3+(x-3.5)*.23,-.36,-1+z*.25],[.09,.03,.09]);
  part(control,box,graphite,[side*3,1.4,-3.18],[2.8,2.05,.18]);part(control,box,screen,[side*3,1.4,-3.06],[2.5,1.75,.05]);
  for(let j=0;j<8;j++)line(control,[[side*4.15,.7+j*.19,-3.01],[side*1.85,.7+j*.19,-3.01]],0x28637c,.55);
  for(let j=0;j<14;j++)part(control,box,j%3?screenLight:screenWarm,[side*3+(j-6.5)*.16,1+seeded(j+200)*.8,-2.99],[.065,.06,.02]);
 }
 part(control,box,graphite,[0,1.4,-3.17],[3.05,2.25,.18]);part(control,box,screen,[0,1.4,-3.05],[2.75,1.95,.04]);part(control,orb,black,[0,1.4,-2.99],[.48,.48,.04]);part(control,ring,gold,[0,1.4,-2.95],[.55,.55,.55]);
 for(let j=0;j<8;j++){let a=j*Math.PI/4;line(control,[[.75*Math.cos(a),1.4+.75*Math.sin(a),-3],[1.15*Math.cos(a),1.4+1.15*Math.sin(a),-3]],0x7dd7ee,.55);}
 // Seated observer is a neutral human silhouette facing the instrument wall.
 part(control,box,graphite,[-.5,-.95,1.5],[1,.75,.8]);part(control,box,graphite,[-.5,-.15,1.84],[1,1.55,.28]);part(control,orb,metal,[-.5,.42,1.45],[.31,.36,.3]);part(control,box,dark,[-.5,-.23,1.42],[.62,.95,.36]);
 for(let j=0;j<8;j++)part(control,box,metal,[-4+j*1.15,3.35,-3.25],[.65,.05,.07]);
 // The onboard clock is a local instrument rather than a claim of a changed
 // local ticking rate. It is mounted in a fabricated physical control panel.
 const onboard=active('onboard');part(onboard,box,graphite,[0,0,-.45],[8,5,.6]);part(onboard,box,metal,[0,0,-.1],[4.2,3.7,.22]);part(onboard,orb,dark,[0,.05,.08],[1.5,1.5,.20]);part(onboard,ring,white,[0,.05,.3],[1.4,1.4,1.4]);part(onboard,ring,copper,[0,.05,.32],[1.18,1.18,1.18]);
 for(let i=0;i<60;i++){const a=i*Math.PI/30,r=1.27;let tick=part(onboard,box,i%5?screenLight:screenWarm,[r*Math.sin(a),.05+r*Math.cos(a),.34],[i%5?.025:.04,i%5?.08:.16,.03]);tick.rotation.z=-a;}
 const onboardHand=new THREE.Group();onboardHand.position.set(0,.05,.38);onboard.add(onboardHand);part(onboardHand,box,orange,[0,.49,0],[.05,.95,.03]);part(onboard,orb,white,[0,.05,.4],[.08,.08,.06]);
 for(const side of [-1,1]){part(onboard,box,screen,[side*2.9,.55,.02],[1.25,1.3,.05]);for(let j=0;j<8;j++)part(onboard,box,j%3?screenLight:screenWarm,[side*2.9,.05+j*.13,.06],[.65*seeded(j+98),.035,.02]);for(let j=0;j<6;j++)part(onboard,orb,metal,[side*(2.2+j*.24),-1.1,.05],[.07,.07,.07]);}
 // A stretched 3-D suit is explicitly a geometric vignette, not a simulation.
 const strand=active('strand'),figure=new THREE.Group();strand.add(figure);
 part(figure,orb,white,[0,.15,0],[.42,.65,.28]);part(figure,box,graphite,[0,.1,-.27],[.52,.75,.2]);part(figure,orb,white,[0,1,0],[.34,.37,.32]);part(figure,orb,mat(0x0a2235),[0,1.02,.27],[.26,.19,.08]);
 for(const side of [-1,1]){let arm=part(figure,cylinder,white,[side*.62,.25,0],[.11,.55,.11]);arm.rotation.z=side*Math.PI/2;part(figure,cylinder,white,[side*.19,-.65,0],[.14,1,.14]);part(figure,orb,graphite,[side*.19,-1.2,.07],[.16,.12,.2]);part(figure,orb,graphite,[side*.94,.25,0],[.13,.13,.13]);}
 for(let i=0;i<32;i++){let a=i*2.399963,r=.5+seeded(i+120)*2.2;line(strand,[[r*Math.cos(a),-2.7,.5*r*Math.sin(a)],[r*Math.cos(a)*.35,2.7,.5*r*Math.sin(a)]],i%2?0x4c9ab3:0xd4996d,.24);}
 // A mathematical evaporation thought experiment: an icon and outbound
 // light marks, with exaggerated, authored rate. No pair mechanism is shown.
 const evaporation=active('evaporation'),holeIcon=new THREE.Group();evaporation.add(holeIcon);part(holeIcon,orb,black,[0,0,0],[1.25,1.25,1.25]);part(holeIcon,ring,gold,[0,0,.08],[1.33,1.33,1.33]);
 const quanta=[];for(let i=0;i<72;i++){const p=part(evaporation,new THREE.OctahedronGeometry(.035+seeded(i+45)*.04),i%2?glow:gold,[0,0,0]);quanta.push(p);}
 for(let j=0;j<4;j++)part(evaporation,ring,mat(0x5f9fbc,.28),[0,0,-.2],[1.8+j*.5,1.8+j*.5,1.8+j*.5]);
 // Schematic physical object approaches a black-hole icon; no claim about the
 // fate or recovery of its information is encoded in the animation.
 const falling=active('falling');const fallHole=miniatureHole(falling,[2.8,0,-4],.62);const probe=makeCraft(falling);probe.scale.setScalar(.50);probe.position.set(-2.7,0,0);
 const grid=new THREE.Group();falling.add(grid);for(let i=0;i<32;i++){const x=-2.2+(i%8)*.22,y=.95-Math.floor(i/8)*.22;part(grid,new THREE.OctahedronGeometry(.045),i%4?glow:gold,[x,y,1]);}
 // Substantially richer imagined cosmic-future scene: two 3-D particle
 // galaxies and a lit foreground planet. Orbits, times and colors are artistic.
 const galaxies=active('galaxies'),galaxyGroups=[];
 for(const [index,cx,cy,z,sc] of [[0,-2,.35,-1,1],[1,2,-.3,-2,.86]]){const g=new THREE.Group();g.position.set(cx,cy,z);g.scale.setScalar(sc);g.rotation.set(.35,index?-.25:.22,index?-.32:.2);galaxies.add(g);galaxyGroups.push(g);const p=[],c=[];for(let i=0;i<7200;i++){const r=3*Math.sqrt(seeded(i+index*3000+1291)),a=r*2.1+(i%3)*Math.PI*2/3+(seeded(i+index*2300+2849)-.5)*(.9+r*.15);p.push(r*Math.cos(a),r*Math.sin(a),(.25+(.4-r*.09))*(seeded(i+index*901)-.5));const warm=1-r/3;c.push(.62+.38*warm,.7+.18*warm,1-.30*warm);}pointCloud(g,p,c,.12,.65);part(g,orb,mat(0xffd6a4,.55),[0,0,0],[.15,.15,.15]);}
 const planetMaterial=new THREE.ShaderMaterial({uniforms:{},vertexShader:`varying vec3 vN; varying vec3 vP; void main(){vN=normalize(normalMatrix*normal);vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 vN; varying vec3 vP; void main(){float n=sin(vP.x*13.+sin(vP.y*18.))*sin(vP.z*17.+vP.y*9.);float land=smoothstep(.15,.6,n);vec3 col=mix(vec3(.015,.09,.19),vec3(.12,.21,.16),land);float light=.15+.85*max(dot(normalize(vN),normalize(vec3(-.5,.7,1.))),0.);float limb=pow(1.-abs(normalize(vN).z),3.);gl_FragColor=vec4(col*light+limb*vec3(.08,.18,.26),1.);}`});
 const planet=part(galaxies,orb,planetMaterial,[3.8,-1.0,2],[.58,.58,.58]);part(galaxies,ring,mat(0x8cc8e3,.45),[3.8,-1.0,2],[.61,.61,.61]);
 // Faint point lights represent an imagined civilization, not actual cities.
 const cityLights=new THREE.Group();planet.add(cityLights);const lightGeo=new THREE.SphereGeometry(.015,6,4);for(let i=0;i<75;i++){const z=seeded(i+1300)*2-1,a=seeded(i+1450)*Math.PI*2,r=Math.sqrt(1-z*z);part(cityLights,lightGeo,i%3?gold:glow,[r*Math.cos(a)*1.012,r*Math.sin(a)*1.012,z*1.012]);}
 // Ground-based radio array composite. The apparent shadow is a schematic
 // inserted in the sky and is not a photograph or angularly accurate view.
 const observatory=active('observatory');const ground=new THREE.MeshStandardMaterial({color:0x28333d,roughness:1});part(observatory,box,ground,[0,-2.2,-.7],[16,.3,12]);
 function dish(parent,x,y,z,size){const d=new THREE.Group();d.position.set(x,y,z);d.scale.setScalar(size);d.rotation.set(-.3,.2,.08);parent.add(d);part(d,cylinder,metal,[0,-1.25,0],[.15,2,.15]);part(d,box,graphite,[0,-2.2,0],[1.2,.2,1]);let pts=[];for(let k=0;k<=80;k++){let a=k*Math.PI*2/80;pts.push([1.3*Math.cos(a),1.3*Math.sin(a),-.22]);}line(d,pts,0x93b4c0,.9);for(let i=0;i<24;i++){let a=i*Math.PI/12;line(d,[[0,0,.45],[1.3*Math.cos(a),1.3*Math.sin(a),-.22]],0x91adbc,.75);}for(let r=.2;r<1.3;r+=.22){const curve=[];for(let j=0;j<=50;j++){let a=j*Math.PI*2/50;curve.push([r*Math.cos(a),r*Math.sin(a),.45-.67*(r/1.3)**2]);}line(d,curve,0x678696,.7);}part(d,orb,glow,[0,0,.48],[.11,.11,.11]);}
 dish(observatory,-2.8,.2,.4,1.1);dish(observatory,1.7,-.2,-2.5,.65);dish(observatory,4,-.55,-4,.42);
 for(let j=0;j<55;j++){let x=(seeded(j+200)-.5)*14,z=(seeded(j+500)-.5)*9;part(observatory,orb,ground,[x,-2.02,z],[.15+seeded(j)*.3,.04,.12]);}
 const skyHole=miniatureHole(observatory,[2.5,2.2,-8],.37);skyHole.assembly.rotation.x=.28;
 return {configure(id,t,u,cam){
  if(id==='choice'){cam.position.set(2.6-u*.7,2.0,12-u*.9);cam.lookAt(.2,.1,-1);choiceCraft.position.x=-2-.8*u;choiceCraft.rotation.set(.02,-.3+u*Math.PI,-.05);choiceHole.dust.rotation.y=t*.05;}
  if(id==='hazard'){cam.position.set(3-u*.9,2.2,9-u*.8);cam.lookAt(-.2,0,-1);hazardCraft.rotation.set(.12,-.35+u*.25,-.08);hazardHole.dust.rotation.y=t*.05;}
  if(id==='control'){cam.position.set(2-u*.5,1.05,7.8-u*.8);cam.lookAt(0,.5,-2.2);cam.fov=48;}
  if(id==='onboard'){cam.position.set(1.3-u*.5,.5,9-u*.7);cam.lookAt(0,.05,0);onboardHand.rotation.z=-t*Math.PI/30;}
  if(id==='strand'){cam.position.set(2.4-u,1,12-u);cam.lookAt(0,0,0);const k=THREE.MathUtils.smoothstep(u,0,1);figure.scale.set(.8-.1*k,1.12+.6*k,.8-.1*k);figure.rotation.y=.12+u*.25;}
  if(id==='evaporation'){cam.position.set(1-u*.7,.6,12-u);cam.lookAt(0,0,0);const radius=1-.55*THREE.MathUtils.smoothstep(u,0,1);holeIcon.scale.setScalar(radius);quanta.forEach((p,i)=>{const a=i*2.399963,q=(((u*1.1+i*.137)%1)+1)%1,r=.65+3.5*q;p.position.set(r*Math.cos(a),r*Math.sin(a),.25*Math.sin(i));p.scale.setScalar(Math.sin(Math.PI*q));});}
  if(id==='falling'){cam.position.set(2-u*.6,1.4,13-u);cam.lookAt(0,0,-1);probe.position.x=-2.7+.65*u;probe.rotation.y=-.35+u*.2;fallHole.dust.rotation.y=t*.05;grid.position.x=.65*u;grid.rotation.y=.1*Math.sin(u*Math.PI);}
  if(id==='galaxies'){cam.position.set(1.5-u,1.1,14-u);cam.lookAt(0,0,0);galaxyGroups[0].position.x=-2+u*.55;galaxyGroups[1].position.x=2-u*.55;galaxyGroups[0].rotation.z=.2+u*.12;galaxyGroups[1].rotation.z=-.32-u*.12;planet.rotation.y=u*.3;cityLights.scale.setScalar(THREE.MathUtils.smoothstep(u,.15,.55));}
  if(id==='observatory'){cam.position.set(1.2-u*.6,1.1,10-u*.8);cam.lookAt(0,0,-2);skyHole.dust.rotation.y=t*.05;}
 },inspect(id){
  if(id==='choice')return {shipX:choiceCraft.position.x,shipYaw:choiceCraft.rotation.y};
  if(id==='onboard')return {hand:onboardHand.rotation.z};
  if(id==='strand')return {stretch:figure.scale.y};
  if(id==='evaporation')return {iconRadius:holeIcon.scale.x};
  if(id==='falling')return {shipX:probe.position.x,stateX:grid.position.x};
  if(id==='galaxies')return {separation:galaxyGroups[1].position.x-galaxyGroups[0].position.x};
  return null;
 }};
}
