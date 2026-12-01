import * as THREE from 'three';
import {createCinematicScenes} from './cinematic-scenes.js';

// Illustrative, independent cutaways: these are not additional geodesic or
// hydrodynamic simulations. The exterior ray-traced scene remains separate.
export function makeStoryInserts(renderer) {
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(42,16/9,.1,500);
 scene.background=new THREE.Color(0x030711);
 scene.add(new THREE.HemisphereLight(0xa4d9ff,0x15111c,1.2));
 const lamp=new THREE.DirectionalLight(0xb5d8ff,2.3);lamp.position.set(4,7,9);scene.add(lamp);
 const amber=new THREE.PointLight(0xffa360,60,80);amber.position.set(-4,2,4);scene.add(amber);
 const groups=[]; const active=(id)=>{const g=new THREE.Group();g.visible=false;scene.add(g);groups[id]=g;return g;};
 const basic=(c,opacity=1)=>new THREE.MeshBasicMaterial({color:c,transparent:opacity<1,opacity,depthWrite:opacity===1});
 const metal=new THREE.MeshStandardMaterial({color:0x607789,metalness:.75,roughness:.4});
 const dark=new THREE.MeshStandardMaterial({color:0x162332,metalness:.6,roughness:.55});
 const glow=basic(0x83d4f0), gold=basic(0xffb77b), black=basic(0x020408);
 const copper=new THREE.MeshStandardMaterial({color:0xa66d50,metalness:.75,roughness:.5});
 const box=new THREE.BoxGeometry(1,1,1), orb=new THREE.SphereGeometry(1,24,16), ring=new THREE.TorusGeometry(1,.024,8,100);
 function part(g,geo,mat,pos,scale=[1,1,1]){const m=new THREE.Mesh(geo,mat);m.position.set(...pos);m.scale.set(...scale);g.add(m);return m;}
 function line(g,pts,c=0x6eafca,opacity=.7){const m=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map(p=>new THREE.Vector3(...p))),new THREE.LineBasicMaterial({color:c,transparent:true,opacity,depthWrite:false}));g.add(m);return m;}
 function seeded(i){let x=Math.sin(i*127.1+31.7)*43758.5453;return x-Math.floor(x);}
 // Distant procedural stars: decorative, not a map of the real sky.
 const stars=[];for(let i=0;i<1600;i++){let z=seeded(i+2)*2-1,a=seeded(i+17)*Math.PI*2,r=110+25*seeded(i+93),q=Math.sqrt(1-z*z);stars.push(r*q*Math.cos(a),r*z,r*q*Math.sin(a));}
 const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(stars,3));scene.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0xa8cce9,size:.3,sizeAttenuation:true})));
 // Flight deck insert: a constructed spacecraft interior, not a real vehicle.
 const cockpit=active('cockpit');
 part(cockpit,box,dark,[0,-2.05,0],[11,1.2,3]);
 part(cockpit,box,metal,[0,-1.1,-.7],[8,.12,2.8]);
 for(const s of [-1,1]){let beam=part(cockpit,box,metal,[s*4.0,1,-1],[.24,6,.22]);beam.rotation.z=s*.35;part(cockpit,box,dark,[s*2.8,-.95,-.3],[2.3,.2,1.4]);for(let x=0;x<6;x++)for(let y=0;y<3;y++)part(cockpit,box,(x+y)%3===0?gold:glow,[s*2.8+(x-2.5)*.28,-.82,-.8+y*.35],[.11,.04,.12]);}
 const display=part(cockpit,box,basic(0x0a2638),[0,-.63,-.4],[2.5,.08,1.5]);for(let i=0;i<6;i++)line(cockpit,[[-1.1,-.57,-.95+i*.17],[1.1,-.57,-.95+i*.17]],0x4293a7,.5);
 part(cockpit,box,dark,[0,2.9,-1],[8.5,.35,.35]);
 // Conceptual lensing: curvature grid is a pedagogical graphic, not spacetime itself.
 const lens=active('lens');part(lens,orb,black,[0,0,0],[1.3,1.3,1.3]);let lr=part(lens,ring,gold,[0,0,.03],[1.38,1.38,1.38]);
 for(let j=-7;j<=7;j++)for(const axis of [0,1]){let pts=[];for(let k=-40;k<=40;k++){let u=k*.18,v=j*.42,r=Math.sqrt(u*u+v*v),bend=.85*Math.exp(-r*.65);pts.push(axis?[v,u,-bend]:[u,v,-bend]);}line(lens,pts,0x4f9bb6,.48);}
 // Gas close-up: seeded point clouds in a thick, rotating disk around a dark sphere.
 const disk=active('disk');part(disk,orb,black,[0,0,0],[1.05,1.05,1.05]);const dust=[],colors=[];for(let i=0;i<4200;i++){let r=1.4+5.4*Math.pow(seeded(i+100),1.4),a=i*2.399963,y=(seeded(i+500)-.5)*.24*(r/2);dust.push(r*Math.cos(a),y,r*Math.sin(a));let hot=1-(r-1.4)/5.4;colors.push(1,.26+.53*hot,.08+.55*hot);}const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.Float32BufferAttribute(dust,3));dg.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));const diskDust=new THREE.Points(dg,new THREE.PointsMaterial({vertexColors:true,size:.075,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));disk.add(diskDust);
 // Broken spiral streamers give the disk structure without claiming fluid accuracy.
 for(let j=0;j<42;j++){let pts=[];const phase=seeded(j+301)*Math.PI*2,r0=1.35+seeded(j+312)*3.9;for(let k=0;k<=90;k++){const a=phase+k*.042,r=r0+k*.012;pts.push([r*Math.cos(a),.015*(j%4-2),r*Math.sin(a)]);}line(disk,pts,j%3?0xff9960:0xffdbb1,.18+seeded(j+9)*.28);}
 // Horizon causal diagram: arrows indicate future directions qualitatively.
 const horizon=active('horizon');part(horizon,orb,black,[0,0,0],[1.6,1.6,1.6]);for(let j=0;j<3;j++){let h=part(horizon,ring,basic(0x7fc9e7,.8),[0,0,0],[1.65,1.65,1.65]);h.rotation.set(j===1?Math.PI/2:0,j===2?Math.PI/2:0,0);}
 for(let j=0;j<14;j++){let a=j*Math.PI*2/14,dir=new THREE.Vector3(-Math.cos(a),-Math.sin(a),0),origin=new THREE.Vector3(Math.cos(a)*3.5,Math.sin(a)*3.5,0);horizon.add(new THREE.ArrowHelper(dir,origin,1.1,0xe7ad78,.22,.13));}
 // Observer/faller comparison: clock faces, light packets and distance.
 const clocks=active('clocks');const hands=[];for(const x of [-2.5,2.5]){part(clocks,orb,dark,[x,0,0],[1.45,1.45,.16]);part(clocks,ring,glow,[x,0,.19],[1.35,1.35,1]);for(let j=0;j<12;j++){let a=j*Math.PI/6;part(clocks,orb,glow,[x+1.16*Math.sin(a),1.16*Math.cos(a),.2],[.045,.045,.035]);}const hand=new THREE.Group();hand.position.set(x,0,.23);clocks.add(hand);part(hand,box,gold,[0,.42,0],[.07,.84,.04]);hands.push(hand);}for(let j=0;j<7;j++)part(clocks,orb,basic(0xffbd83),[-1.15+j*.38,-2,0],[.05,.05,.05]);
 // Unknown interior: wireframe forms mark limits of the theory only.
 const theory=active('theory');for(let j=0;j<9;j++){const rr=1+j*.25;const h=part(theory,ring,basic(j%2?0x66a8d0:0xe4aa79,.6),[0,0,0],[rr,rr,rr]);h.rotation.set(j*.38,j*.47,j*.12);}const nodes=[];for(let i=0;i<90;i++){let a=seeded(i+2)*Math.PI*2,b=seeded(i+20)*Math.PI*2,r=2.5+seeded(i+9)*2;nodes.push(r*Math.cos(a)*Math.sin(b),r*Math.cos(b),r*Math.sin(a)*Math.sin(b));}let ng=new THREE.BufferGeometry();ng.setAttribute('position',new THREE.Float32BufferAttribute(nodes,3));theory.add(new THREE.Points(ng,new THREE.PointsMaterial({color:0x85cbe6,size:.08})));
 // Imagined galaxies, stars and a planetary silhouette: not future predictions.
 const future=active('future');for(const [cx,cy,s,seed] of [[-2.3,.3,1.2,1],[1.8,-.4,.95,2]]){let p=[],col=[];for(let i=0;i<1600;i++){let r=2.4*Math.sqrt(seeded(i+seed*100)),a=r*2.2+(i%3)*Math.PI*2/3+(seeded(i+seed*200)-.5)*.8;p.push(cx+s*r*Math.cos(a),cy+s*r*Math.sin(a)*.5,(seeded(i+500)-.5)*.25);col.push(1,.65+seeded(i+30)*.3,.45+seeded(i+30)*.5);}let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));future.add(new THREE.Points(geo,new THREE.PointsMaterial({size:.06,vertexColors:true,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false})));}part(future,orb,dark,[3,-2,1],[.55,.55,.55]);
 // Information and evaporation: abstract packets, not a pair-production model.
 const info=active('info');part(info,orb,black,[0,0,0],[1.3,1.3,1.3]);part(info,ring,gold,[0,0,.05],[1.4,1.4,1.4]);const bits=[];for(let i=0;i<70;i++){let a=i*2.399963,r=1.8+seeded(i+8)*2.8;bits.push(part(info,new THREE.OctahedronGeometry(.065),i%3?glow:gold,[r*Math.cos(a),r*Math.sin(a),.5*(seeded(i)-.5)]));}
 // Telescope and lensed shadow: the disk is a stylized model, not a photograph.
 const observation=active('observation');part(observation,orb,black,[2,1,-2],[1.1,1.1,1.1]);let obring=part(observation,ring,gold,[2,1,-1.9],[1.2,1.2,1.2]);for(let i=0;i<18;i++){let a=i*Math.PI*2/18;line(observation,[[-3,-1,0],[-3+1.3*Math.cos(a),-1+1.3*Math.sin(a),-.3],[-3+.5*Math.cos(a),-1+.5*Math.sin(a),1]],0x7195a7,.8);}part(observation,ring,metal,[-3,-1,-.3],[1.3,1.3,1.3]);part(observation,orb,glow,[-3,-1,1],[.18,.18,.18]);part(observation,box,metal,[-3,-2.2,0],[.22,2.3,.22]);
 // Thruster visualizes a failed escape attempt only as a narrative schematic;
 // an engine alone is not evidence of an actual trajectory across a horizon.
 const engine=active('engine');part(engine,box,metal,[0,0,0],[3,2.0,2.7]);
 const cylinder=new THREE.CylinderGeometry(1,1,1,32);
 for(const x of [-.85,.85]){let pod=part(engine,cylinder,dark,[x,0,1.3],[.54,2.8,.54]);pod.rotation.x=Math.PI/2;let rim=part(engine,ring,metal,[x,0,2.75],[.52,.52,.52]);let nozzle=part(engine,orb,glow,[x,0,2.8],[.32,.32,.08]);for(let j=0;j<10;j++){let a=j*Math.PI/5;part(engine,box,copper,[x+.5*Math.cos(a),.5*Math.sin(a),1.6],[.05,.05,1.5]);}}
 for(let i=0;i<55;i++){let x=i%2?-.85:.85,z=3+seeded(i+51)*2.4;part(engine,orb,basic(i%3?0x81c9ee:0xffc68a,.65),[x+(seeded(i)-.5)*.6,(seeded(i+7)-.5)*.6,z],[.03,.03,.1]);}
 const station=active('station');part(station,box,metal,[0,0,0],[2.4,1.5,1.6]);part(station,box,dark,[0,.85,0],[1.7,.25,1.2]);for(const x of [-1,1]){part(station,box,metal,[x*1.6,0,0],[1,.13,.2]);part(station,box,dark,[x*3.15,0,0],[2.2,.12,1.5]);for(let j=0;j<9;j++)part(station,box,glow,[x*(2.12+j*.25),.07,0],[.015,.015,1.45]);for(let j=0;j<4;j++)part(station,box,metal,[x*3.15,.08,-.6+j*.4],[2.15,.02,.02]);}part(station,ring,metal,[0,0,1.05],[.65,.65,.65]);part(station,orb,glow,[0,0,1.1],[.18,.18,.08]);for(let j=0;j<16;j++){let a=j*Math.PI/8;line(station,[[0,1.2,0],[.7*Math.cos(a),2+.18*Math.sin(a),.7*Math.sin(a)]],0x80b2ce,.65);}
 const masses=active('masses');for(const [x,r] of [[-2,.56],[2,1.15]]){part(masses,orb,black,[x,0,0],[r,r,r]);part(masses,ring,x<0?gold:glow,[x,0,.05],[r,r,r]);let len=x<0?1:.4;for(const sign of [-1,1])masses.add(new THREE.ArrowHelper(new THREE.Vector3(0,sign,0),new THREE.Vector3(x,sign*(r+.13),0),len,x<0?0xffb77b:0x83d4f0,.18,.1));}
 // Build out the original cutaways with hardware and layered detail.
 // Decorative instrument readouts are not telemetry.
 for(const side of [-1,1]){
  part(cockpit,box,dark,[side*3.35,-.62,-1.12],[1.25,.13,.8]);
  for(let j=0;j<14;j++){part(cockpit,box,j%3?glow:gold,[side*3.35+(j-6.5)*.072,-.54,-1.15],[.03,.025,.35*seeded(j+51)]);}
  for(let j=0;j<6;j++){part(cockpit,ring,j%2?glow:gold,[side*(.5+j*.35),-.89,-1.95],[.09,.09,.09]).rotation.x=-Math.PI/2;}
  for(let j=0;j<8;j++){part(cockpit,box,metal,[side*(3.5+j*.10),.6,-1],[.025,2.5,.025]);}
  let brace=part(cockpit,box,metal,[side*3.4,-.05,-1.05],[.12,3.2,.12]);brace.rotation.z=side*.65;
 }
 for(let j=0;j<10;j++){part(engine,box,dark,[-1.25+j*.28,.99,-.3],[.19,.03,1.95]);part(engine,box,copper,[-1.25+j*.28,-1.01,-.3],[.025,.03,2.1]);}
 for(const side of [-1,1]){for(let j=0;j<7;j++)part(engine,box,metal,[side*1.51,-.72+j*.24,-.45],[.03,.08,1.7]);for(let j=0;j<5;j++)part(engine,orb,glow,[side*1.53,-.65+j*.32,.7],[.035,.035,.035]);}
 for(const side of [-1,1]){for(let j=0;j<6;j++){part(station,box,copper,[side*.85,-.62+j*.24,.83],[.17,.025,.03]);}for(let j=0;j<5;j++)part(station,orb,glow,[side*(2.2+j*.45),.10,.68],[.035,.035,.035]);}
 // Additional story cutaways, separate conceptual stages. Their perspective and
 // animation are art-directed; none purport to simulate an interior viewpoint.
 const pale=basic(0xa6dbec), warmLine=basic(0xffbf8b), dimLine=basic(0x365f79,.55);
 function floorGrid(g,y=-2.7){for(let j=-9;j<=9;j++){line(g,[[-9,y,j*.65],[9,y,j*.65]],0x3d6c83,.24);line(g,[[j*.65,y,-5],[j*.65,y,5]],0x3d6c83,.24);}}
 function starGlyph(g,x,y,z,r,mat=gold){part(g,orb,mat,[x,y,z],[r,r,r]);for(let k=0;k<8;k++){let a=k*Math.PI/4;line(g,[[x+r*Math.cos(a),y+r*Math.sin(a),z],[x+r*2.5*Math.cos(a),y+r*2.5*Math.sin(a),z]],0xffc589,.7);}}
 // Qualitative source/lens/observer layout: curved strokes are conceptual,
 // rather than rays solved for a particular source and camera geometry.
 const raypaths=active('raypaths');floorGrid(raypaths,-2.9);part(raypaths,orb,black,[0,0,0],[1.15,1.15,1.15]);part(raypaths,ring,gold,[0,0,.1],[1.22,1.22,1.22]);
 starGlyph(raypaths,-4.3,.1,-.4,.18);part(raypaths,orb,metal,[4.1,.1,-.4],[.3,.3,.3]);part(raypaths,ring,glow,[4.1,.1,-.1],[.37,.37,.37]);
 const rayCurve=[];for(const side of [-1,1]){let points=[];for(let j=0;j<=90;j++){const x=-4.25+8.35*j/90,y=side*1.52*Math.exp(-x*x/5);points.push([x,y,0]);}line(raypaths,points,side>0?0xffc589:0x86d8f2,.9);const packet=part(raypaths,orb,side>0?gold:glow,[0,0,.1],[.085,.085,.085]);rayCurve.push({points,packet});}
 for(let j=0;j<5;j++){let x=-4.3+j*2.1;line(raypaths,[[x,-2.6,0],[x,-2.35,0]],0x6a99ad,.7);}
 // Causal chart uses the signs of dr/dT in the non-rotating PG chart.
 // Radius runs right, future upward. Each drawn wedge depicts null slopes at
 // one radius, not a photographic surface or a complete spacetime diagram.
 const causal=active('causal');floorGrid(causal,-2.8);for(let j=0;j<=12;j++)line(causal,[[-4+j*2/3,-2.4,0],[-4+j*2/3,2.4,0]],0x31566c,.33);for(let j=0;j<=8;j++)line(causal,[[-4,-2.4+j*.6,0],[4,-2.4+j*.6,0]],0x31566c,.33);
 line(causal,[[-1,-2.3,.04],[-1,2.3,.04]],0xffbd83,.95);line(causal,[[-3.9,-2.4,.05],[4,-2.4,.05]],0x8dc9de,.8);
 const causalDefs=[{x:-2.75,r:.55},{x:-1,r:1},{x:1.4,r:1.8}];
 for(const {x,r} of causalDefs){const vOut=1-Math.sqrt(1/r),vIn=-1-Math.sqrt(1/r),h=1.45,scale=.72;line(causal,[[x,0,.15],[x+scale*vOut*h,h,.15]],0xffc18b,1);line(causal,[[x,0,.15],[x+scale*vIn*h,h,.15]],0x85d6ef,1);part(causal,orb,pale,[x,0,.16],[.075,.075,.075]);for(let f=1;f<=4;f++){let q=f/5;line(causal,[[x+scale*vIn*h*q,h*q,.12],[x+scale*vOut*h*q,h*q,.12]],0x5189a3,.35);}}
 // Received wave train, with increasing wavelength and fading brightness as
 // a qualitative illustration only. Each segment shares no calculated orbit.
 const redshift=active('redshift');floorGrid(redshift,-2.9);const waveParts=[];
 part(redshift,orb,metal,[-4,0,0],[.30,.30,.3]);part(redshift,ring,glow,[-4,0,.03],[.47,.47,.47]);part(redshift,orb,dark,[4,0,0],[.55,.55,.18]);part(redshift,ring,metal,[4,0,.08],[.65,.65,.65]);part(redshift,orb,glow,[4,0,.12],[.12,.12,.12]);
 for(let k=0;k<5;k++){let pts=[];const x0=-3.4+k*1.32,period=.25+k*.16;for(let j=0;j<=55;j++){let x=x0+j*1.22/55;pts.push([x,.34*Math.sin((x-x0)*2*Math.PI/period),0]);}line(redshift,pts,[0x9be3ff,0xb9d7ef,0xe6c3b2,0xeea188,0xcb6c62][k],.95-k*.14);waveParts.push(part(redshift,orb,[glow,pale,gold,warmLine,gold][k],[x0,0,.1],[.07,.07,.07]));}
 for(let i=0;i<4;i++){const q=-2.2+i*1.4;part(redshift,ring,dimLine,[q,0,-.04],[.65+i*.13,.65+i*.13,.65+i*.13]);}
 // The astronaut shows deformation and force direction symbolically; the
 // material, scale, anatomy, forces and time are not a biomechanical model.
 const tidal=active('tidal');floorGrid(tidal,-2.9);let astronautCut=new THREE.Group();tidal.add(astronautCut);const suit=new THREE.MeshStandardMaterial({color:0xb5c9d5,metalness:.4,roughness:.46}),joint=new THREE.MeshStandardMaterial({color:0x283a4e,metalness:.55,roughness:.45});
 part(astronautCut,orb,suit,[0,.3,0],[.55,.76,.32]);part(astronautCut,box,joint,[0,.25,-.32],[.75,.85,.22]);part(astronautCut,orb,suit,[0,1.3,0],[.45,.49,.41]);part(astronautCut,orb,basic(0x102a40),[0,1.34,.35],[.34,.26,.1]);part(astronautCut,ring,copper,[0,.95,0],[.32,.32,.32]).rotation.x=Math.PI/2;
 const bodyCylinder=new THREE.CylinderGeometry(1,1,1,18);for(const side of [-1,1]){const arm=part(astronautCut,bodyCylinder,suit,[side*.82,.42,0],[.14,.68,.14]);arm.rotation.z=side*Math.PI/2;part(astronautCut,orb,joint,[side*1.2,.42,0],[.15,.15,.14]);part(astronautCut,bodyCylinder,suit,[side*.25,-.8,0],[.18,1.25,.18]);part(astronautCut,orb,joint,[side*.25,-1.46,.08],[.21,.14,.28]);part(astronautCut,box,copper,[side*.25,.45,.3],[.09,.25,.035]);}
 const tideArrows=new THREE.Group();tidal.add(tideArrows);for(const sign of [-1,1]){tideArrows.add(new THREE.ArrowHelper(new THREE.Vector3(0,sign,0),new THREE.Vector3(0,sign*2.25,0),.85,0xffb77b,.2,.14));tideArrows.add(new THREE.ArrowHelper(new THREE.Vector3(-sign,0,0),new THREE.Vector3(sign*2.15,0,0),.7,0x82d4ef,.18,.12));}for(let r=1;r<4.2;r+=.45){let h=part(tidal,ring,dimLine,[0,0,-.7],[r,r,r]);}
 // A classical singularity is a limit of a model, not an observed object.
 const singular=active('singular');floorGrid(singular,-2.7);for(let i=0;i<18;i++){let a=i*Math.PI/9,pts=[];for(let j=0;j<=70;j++){let r=.18+j*.065;pts.push([r*Math.cos(a),r*Math.sin(a),-.55*Math.log(1+r)]);}line(singular,pts,i%2?0x6aa8c4:0xd69468,.55);}for(let r=.5;r<3.9;r+=.42){let h=part(singular,ring,dimLine,[0,0,-.55*Math.log(1+r)],[r,r,r]);}const limit=part(singular,orb,gold,[0,0,.05],[.09,.09,.09]);
 // Abstract causal-access and information vignettes, not computed geodesics
 // nor a claim about the fate of quantum information.
 const access=active('access');floorGrid(access,-2.8);part(access,orb,metal,[3,-.1,0],[.38,.38,.38]);part(access,ring,glow,[3,-.1,.1],[.48,.48,.48]);for(let i=0;i<6;i++){let y=-1.8+i*.72;starGlyph(access,-3.7,y,0,.06,i%2?gold:glow);let pts=[];for(let k=0;k<=50;k++){let u=k/50;if(i<3){let bend=[-1.25,-1.75,1.65][i];pts.push([-3.7+6.7*u,y*(1-u)+bend*Math.sin(Math.PI*u),0]);}else{pts.push([-3.7+2.55*u,y*(1-u),0]);}}line(access,pts,i<3?0x82d4ef:0x6b7280,i<3?.75:.25);}part(access,orb,black,[-.2,-.2,-.8],[.7,.7,.7]);part(access,ring,gold,[-.2,-.2,-.72],[.75,.75,.75]);
 const state=active('state');floorGrid(state,-2.8);const stateBits=[];for(let y=0;y<5;y++)for(let x=0;x<7;x++){let p=part(state,new THREE.OctahedronGeometry(.11),((x+y)%4===0?gold:glow),[-3.1+x*.46,1.2-y*.5,0]);stateBits.push(p);if(x<6)line(state,[[-3.1+x*.46,1.2-y*.5,-.1],[-3.1+(x+1)*.46,1.2-y*.5,-.1]],0x5e9bb6,.35);if(y<4)line(state,[[-3.1+x*.46,1.2-y*.5,-.1],[-3.1+x*.46,1.2-(y+1)*.5,-.1]],0x5e9bb6,.35);}
 part(state,orb,black,[2,0,0],[1.15,1.15,1.15]);part(state,ring,gold,[2,0,.1],[1.22,1.22,1.22]);for(let i=0;i<5;i++){let y=-.9+i*.45;state.add(new THREE.ArrowHelper(new THREE.Vector3(1,0,0),new THREE.Vector3(.2,y,.1),.43,0x78bed6,.1,.08));}
 const question=active('question');floorGrid(question,-2.8);part(question,orb,black,[0,0,0],[1.1,1.1,1.1]);part(question,ring,gold,[0,0,.1],[1.18,1.18,1.18]);const qbits=[];for(let i=0;i<120;i++){let a=i*2.399963,r=1.55+seeded(i+912)*2.2;let p=part(question,new THREE.OctahedronGeometry(.045+seeded(i)*.035),i%3?glow:gold,[r*Math.cos(a),r*Math.sin(a),.5*(seeded(i+17)-.5)]);qbits.push(p);}for(let r=1.7;r<3.8;r+=.7)part(question,ring,dimLine,[0,0,-.2],[r,r,r]);

 const cinematic=createCinematicScenes({active,part,line,seeded,box,orb,ring,metal,dark,copper,glow,gold,black});
 const shots=[
  [0.2,7.5,'cockpit','FLIGHT DECK','An imagined spacecraft interior'],
  [12,17.8,'choice','THE SENSIBLE CHOICE?','Hypothetical turnaway · stylized exterior miniature'],
  [77,84,'lens','GRAVITATIONAL LENSING','Conceptual grid · not a literal spacetime surface'],
  [90,96,'raypaths','HOW LENSING REDIRECTS LIGHT','Conceptual paths · not a computed source–observer alignment'],
  [111,119,'disk','ACCRETION FLOW','Stylized hot gas · not a fluid simulation'],
  [122,128.5,'hazard','A HOSTILE NEIGHBORHOOD','Illustrative ship and hot flow · not a trajectory simulation'],
  [145,153,'horizon','EVENT HORIZON','Schematic boundary · arrows show example inward paths'],
  [168,176,'causal','FUTURE LIGHT DIRECTIONS','Schwarzschild radial light-cone schematic · not an interior view'],
  [181,188,'engine','NO ENGINE CAN REVERSE THE CROSSING','Illustrative propulsion · no simulated horizon escape'],
  [198.5,205.8,'control','THE DISTANT OBSERVER','Imagined control room · displays are illustrative'],
  [210,216,'station','THE DISTANT OBSERVER','A relay receives signals · schematic timing'],
  [216,225,'redshift','RECEIVED LIGHT REDSHIFTS','Schematic wave train · spacing and color are illustrative'],
  [229.8,235.6,'onboard','ON BOARD','A local clock ticks normally · illustrative instrument'],
  [236,243,'clocks','TWO PERSPECTIVES','Illustrative clocks · not computed rates'],
  [290,299,'tidal','TIDAL STRETCHING','Schematic deformation · not a biomechanical simulation'],
  [300,307,'strand','SPAGHETTIFICATION','Stylized deformation · not an interior view or biomechanics'],
  [320,327,'masses','BLACK HOLE SIZE & TIDES','Comparison is schematic · horizon tidal scale depends on mass'],
  [359,368,'singular','THE CLASSICAL LIMIT','Abstract mathematical motif · not an observed interior'],
  [377,385,'theory','THEORY AT ITS LIMIT','Abstract model · the deepest interior is unknown'],
  [415,423,'galaxies','AN IMAGINED COSMIC FUTURE','Galaxies and stars · not a prediction'],
  [435,443,'access','WHICH LIGHT CAN REACH YOU?','Illustrative paths · bright can arrive; dim stop short'],
  [465,474,'state','A QUESTION ABOUT INFORMATION','State pattern is symbolic · fate of information is not shown'],
  [475.8,484,'falling','WHAT HAPPENS TO INFORMATION?','Symbolic state and craft · the outcome is not shown'],
  [486,494,'info','HAWKING RADIATION','Symbolic packets · not a spectrum or particle simulation'],
  [494,499,'evaporation','A BLACK HOLE CAN EVAPORATE','Isolated-hole thought experiment · time and scale exaggerated'],
  [499,505,'question','WHERE DOES THE INFORMATION GO?','Open question · radiation symbols are illustrative'],
  [556,563,'observatory','OBSERVATION & THEORY','Illustrative observatory and shadow · not a photograph or to scale']
 ];
 function find(t){return shots.find(s=>t>=s[0]&&t<s[1]);}
 function render(t,draw=true){let shot=find(t);if(!shot)return null;for(const g of Object.values(groups))g.visible=false;const g=groups[shot[2]];g.visible=true;const u=(t-shot[0])/(shot[1]-shot[0]);
  cam.position.set(0,1,12);cam.lookAt(0,0,0);cam.fov=42;cinematic.configure(shot[2],t,u,cam);
  if(shot[2]==='cockpit'){cam.position.set(.25*Math.sin(u*1.8),1.3,5.2-u*.5);cam.lookAt(0,-.25,-2);cam.fov=55;}
  if(shot[2]==='lens'){cam.position.set(2.1-u,2,11-u);cam.lookAt(0,0,0);}
  if(shot[2]==='disk'){cam.position.set(8-u*1.5,4.1-u,9-u);cam.lookAt(0,0,0);diskDust.rotation.y=t*.06;}
  if(shot[2]==='horizon'){cam.position.set(0,0,12-u);cam.lookAt(0,0,0);}
  if(shot[2]==='engine'){cam.position.set(4-u,2,9-u);cam.lookAt(0,0,0);}
  if(shot[2]==='station'){cam.position.set(5-u,3,12-u);cam.lookAt(0,0,0);station.rotation.y=u*.35;}
  if(shot[2]==='masses'){cam.position.set(0,0,14-u);cam.lookAt(0,0,0);}
  if(shot[2]==='clocks'){cam.position.set(0,0,14-u*.7);cam.lookAt(0,0,0);hands[0].rotation.z=-t*.28;hands[1].rotation.z=-t*.19;}
  if(shot[2]==='theory'){cam.position.set(4*Math.sin(u*.4),2,12-u);cam.lookAt(0,0,0);theory.rotation.set(u*.35,u*.45,0);}
  if(shot[2]==='future'){cam.position.set(u*.6,.5,13-u);cam.lookAt(0,0,0);}
  if(shot[2]==='info'){cam.position.set(0,0,12-u);cam.lookAt(0,0,0);bits.forEach((b,i)=>{b.rotation.y=t*.5+i;b.scale.setScalar(.75+.25*Math.sin(t*2+i));});}
  if(shot[2]==='raypaths'){cam.position.set(1.2-u*.8,1.1,14-u*1.2);cam.lookAt(0,0,0);rayCurve.forEach(({points,packet},i)=>{const q=((u*1.3+i*.4)%1)*90,idx=Math.min(89,Math.floor(q));packet.position.fromArray(points[idx]).lerp(new THREE.Vector3(...points[idx+1]),q-idx);packet.position.z=.12;});}
  if(shot[2]==='causal'){cam.position.set(0,.4,14-u);cam.lookAt(0,0,0);}
  if(shot[2]==='redshift'){cam.position.set(.8-u*.6,1,14-u*.8);cam.lookAt(0,0,0);waveParts.forEach((p,i)=>{const q=(u*1.6+i*.13)%1;p.position.x=-3.4+i*1.32+q*1.2;p.scale.setScalar(.07*Math.sin(Math.PI*q));});}
  if(shot[2]==='tidal'){cam.position.set(2-u,1,13-u);cam.lookAt(0,.1,0);const k=THREE.MathUtils.smoothstep(u,0,1);astronautCut.scale.set(1-.25*k,1+.48*k,1-.25*k);tideArrows.children[0].position.y=-2.25*(1+.12*k);tideArrows.children[2].position.y=2.25*(1+.12*k);}
  if(shot[2]==='singular'){cam.position.set(2.7-u,2.4,12-u);cam.lookAt(0,0,0);limit.scale.setScalar(.075+.025*Math.sin(u*Math.PI));}
  if(shot[2]==='access'){cam.position.set(1-u,1,14-u);cam.lookAt(0,0,0);}
  if(shot[2]==='state'){cam.position.set(.8-u*.6,1,14-u);cam.lookAt(0,0,0);stateBits.forEach((p,i)=>p.rotation.set(t*.16+i,t*.11+i*.2,0));}
  if(shot[2]==='question'){cam.position.set(2-u,1,13-u);cam.lookAt(0,0,0);qbits.forEach((p,i)=>{p.rotation.set(t*.14+i,t*.12+i,0);p.scale.setScalar(.8+.2*Math.sin(t*2+i));});}
  if(shot[2]==='observation'){cam.position.set(0,1,14-u);cam.lookAt(0,0,0);}
  cam.updateProjectionMatrix();cam.updateMatrixWorld();if(draw){renderer.setRenderTarget(null);renderer.clear();renderer.render(scene,cam);}return shot;
 }
 return {render,find,shots,pose(t){const s=render(t,false);return s?{scene:s[2],position:cam.position.toArray(),rotation:cam.quaternion.toArray(),fov:cam.fov,story:cinematic.inspect(s[2])}:null;}};
}
