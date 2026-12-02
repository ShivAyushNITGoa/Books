import * as THREE from 'three';
import {makeStoryInserts} from './story-inserts.js';
import {applyWorldCut,worldCutList} from './world-cuts.js';
import {makeExplainer3D} from './explainer-3d-scenes.js?v=teaching-1';
import {makeFullExplainer} from './full-explainer-scenes.js?v=3';
import {makeNarrativeScenes} from './narrative-scenes.js?v=2';
window.completeStudyWorldCuts=worldCutList;

// First-minute visual study. World scale: Schwarzschild radius r_s = 1.
// The background traces non-rotating Schwarzschild photon trajectories in
// their orbital planes using a leapfrog integrator. The disk emission,
// exposure, starfield, spaceship and camera are art-directed approximations.
const DURATION=581.427854; // original source timeline
const START=0, END=DURATION;
const canvas=document.querySelector('#film'),overlay=document.querySelector('#overlay');
// Export draws geometry and overlay natively at 2560×1440. The expensive
// ray-integrated exterior remains a 960×540 target, upsampled on the GPU.
const renderScale=new URLSearchParams(location.search).get('quality')==='2k'?2:1;window.fullRenderScale=renderScale;overlay.width=1280*renderScale;overlay.height=720*renderScale;
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(1);renderer.setSize(1280*renderScale,720*renderScale,false);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;renderer.autoClear=false;
const lesson=makeExplainer3D(renderer),fullLesson=makeFullExplainer(renderer),story=makeNarrativeScenes(renderer);window.demoLesson=lesson;window.fullLesson=fullLesson;window.narrativeScenes=story;
const camera=new THREE.PerspectiveCamera(44,16/9,.025,1000),world=new THREE.Scene();
world.add(new THREE.HemisphereLight(0xa5c5ec,0x171521,1.1));
const key=new THREE.DirectionalLight(0xbad7fb,2.0);key.position.set(4,8,12);world.add(key);
const warm=new THREE.PointLight(0xff9e5e,36,130,1.5);warm.position.set(0,1,0);world.add(warm);
const dark=new THREE.MeshStandardMaterial({color:0x1b2938,roughness:.67,metalness:.62});
const metal=new THREE.MeshStandardMaterial({color:0x9caeb6,roughness:.48,metalness:.75});
const panels=new THREE.MeshStandardMaterial({color:0x586c7a,roughness:.65,metalness:.68});
const black=new THREE.MeshStandardMaterial({color:0x101c28,roughness:.4,metalness:.65});
const copper=new THREE.MeshStandardMaterial({color:0xab7654,roughness:.55,metalness:.8});
const emissive=new THREE.MeshBasicMaterial({color:0x8ed9ef});
const ship=new THREE.Group();world.add(ship);
function mesh(geo,mat,pos,scale,parent=ship){let o=new THREE.Mesh(geo,mat);o.position.set(...pos);o.scale.set(...scale);parent.add(o);return o;}
const box=new THREE.BoxGeometry(1,1,1),sphere=new THREE.SphereGeometry(1,24,16),cyl=new THREE.CylinderGeometry(1,1,1,20),torus=new THREE.TorusGeometry(1,.035,8,48);
// Functional modular vehicle: central pressure hull, paired engine pods,
// radiator structure, docking ring, inspection lights and surface paneling.
mesh(sphere,metal,[0,0,0],[.7,.47,2.05]);
mesh(sphere,dark,[0,.21,-1.12],[.5,.30,.88]);
mesh(sphere,black,[0,.44,-1.19],[.36,.12,.49]);
mesh(box,panels,[0,-.18,.56],[.95,.36,1.7]);
for(const s of [-1,1]){
 mesh(box,metal,[s*.92,-.05,.42],[1.1,.15,.45]);
 mesh(cyl,dark,[s*1.52,-.08,.60],[.32,2.55,.32]).rotation.x=Math.PI/2;
 mesh(cyl,metal,[s*1.52,-.08,-.55],[.35,.10,.35]).rotation.x=Math.PI/2;
 mesh(cyl,metal,[s*1.52,-.08,1.73],[.38,.18,.38]).rotation.x=Math.PI/2;
 mesh(cyl,black,[s*1.52,-.08,1.83],[.27,.06,.27]).rotation.x=Math.PI/2;
 mesh(cyl,emissive,[s*1.52,-.08,1.87],[.10,.03,.10]).rotation.x=Math.PI/2;
 for(let j=0;j<7;j++){mesh(box,copper,[s*1.52,.25,-.39+j*.34],[.45,.025,.035]);mesh(box,dark,[s*(.19+j*.11),.34,.20],[.025,.035,1.4]);}
 for(let j=0;j<5;j++){mesh(box,panels,[s*2.10+j*.07,-.13,.53],[.04,.018,1.13]);}
 mesh(box,metal,[s*2.25,-.14,.53],[.55,.025,.12]);
 mesh(sphere,new THREE.MeshBasicMaterial({color:s<0?0xff7054:0x7cfaec}),[s*2.42,-.10,.07],[.048,.048,.048]);
}
mesh(torus,metal,[0,0,1.85],[.50,.50,.50]);mesh(cyl,dark,[0,0,1.86],[.44,.16,.44]).rotation.x=Math.PI/2;
mesh(cyl,metal,[0,.65,.20],[.024,.75,.024]);mesh(sphere,emissive,[0,1.02,.20],[.05,.05,.05]);
for(let j=0;j<10;j++)mesh(box,metal,[-.44+j*.10,.48,.38],[.035,.028,.52]);

// Small service antenna and inspection housing remain attached to the same
// craft as the camera cuts in for equipment details.
const receiver=new THREE.Group();receiver.position.set(-.47,.45,.95);ship.add(receiver);
mesh(cyl,metal,[0,.2,0],[.025,.4,.025],receiver);
mesh(sphere,dark,[0,.44,0],[.23,.09,.23],receiver);
mesh(torus,copper,[0,.49,0],[.22,.22,.22],receiver).rotation.x=Math.PI/2;
mesh(sphere,emissive,[0,.54,0],[.035,.035,.035],receiver);
for(let j=0;j<8;j++){let a=j*Math.PI/4;mesh(box,metal,[.17*Math.cos(a),.49,.17*Math.sin(a)],[.025,.025,.025],receiver);}

// Secondary exterior hardware reinforces scale and gives the camera details to
// pass: inspection panels, radiator plumbing, struts and running lights.
const trim=new THREE.MeshStandardMaterial({color:0x718995,roughness:.5,metalness:.72});
for(const side of [-1,1]){
 for(let j=0;j<18;j++){
  const z=-1.3+j*.19;
  mesh(box,trim,[side*.50,.19,z],[.035,.035,.12]);
  mesh(box,copper,[side*1.52,.31,z],[.48,.018,.018]);
  mesh(box,trim,[side*2.13,-.10,z],[.42,.018,.02]);
 }
 for(let j=0;j<8;j++){
  const z=-1.0+j*.37;
  mesh(box,dark,[side*.66,-.17,z],[.08,.30,.25]);
  mesh(sphere,emissive,[side*.72,.06,z],[.022,.022,.022]);
 }
 const boom=mesh(cyl,trim,[side*1.08,.12,-.75],[.035,1.2,.035]);boom.rotation.z=Math.PI/2;
 for(let k=0;k<4;k++)mesh(box,copper,[side*(1.80+k*.13),-.09,1.03],[.035,.05,.8]);
}
// Ringed instrument cluster and antenna feed on the dorsal hull.
for(let j=0;j<12;j++){
 const a=j*Math.PI/6;mesh(sphere,trim,[.29*Math.cos(a),.36+.14*Math.sin(a),-1.65],[.035,.035,.035]);
}
mesh(box,dark,[0,-.50,.58],[.8,.16,.95]);
for(let j=0;j<8;j++)mesh(box,trim,[-.32+j*.09,-.59,.58],[.035,.03,.85]);

// Permanent external survey hardware, mounted to the same hull. It exists at
// every time (not spawned on a cut); lights are illustrative, not measurements.
const survey=new THREE.Group();survey.position.set(.52,.38,-.62);ship.add(survey);
mesh(box,dark,[0,0,0],[.35,.16,.52],survey);
mesh(box,metal,[0,.1,0],[.30,.05,.44],survey);
mesh(cyl,metal,[0,.21,-.10],[.035,.24,.035],survey);
mesh(sphere,black,[0,.36,-.1],[.15,.11,.15],survey);
mesh(sphere,emissive,[0,.37,-.23],[.065,.055,.025],survey);
for(let i=0;i<6;i++)mesh(box,copper,[(i-2.5)*.042,.14,.12],[.018,.02,.10],survey);

// An escort survey instrument is part of the same exterior world for the
// whole timeline. Its authored formation track is illustrative, not a free
// spacecraft geodesic; it is not an additional black hole or interior view.
const probe=new THREE.Group();world.add(probe);
mesh(box,panels,[0,0,0],[.9,.55,.8],probe);
mesh(sphere,metal,[0,0,-.43],[.38,.27,.24],probe);
mesh(sphere,black,[0,.03,-.62],[.24,.16,.08],probe);
mesh(sphere,emissive,[0,.03,-.70],[.10,.07,.02],probe);
for(const side of [-1,1]){
 mesh(box,metal,[side*.66,0,0],[.45,.055,.10],probe);
 mesh(box,panels,[side*1.06,0,0],[.65,.04,.50],probe);
 for(let i=0;i<4;i++)mesh(box,metal,[side*(.79+i*.17),.025,0],[.012,.015,.48],probe);
 mesh(sphere,emissive,[side*1.38,.02,0],[.035,.035,.035],probe);
}
mesh(cyl,metal,[0,.48,.12],[.02,.65,.02],probe);
mesh(sphere,emissive,[0,.82,.12],[.045,.045,.045],probe);
mesh(torus,emissive,[0,0,.42],[.22,.22,.22],probe);
mesh(sphere,emissive,[0,0,.43],[.10,.10,.025],probe);

// A distant, stationary observer station shares the same coordinate world.
// It is a narrative device rather than an exact satellite orbit simulation.
const relay=new THREE.Group();relay.position.set(45,9,60);world.add(relay);
mesh(box,panels,[0,0,0],[2.5,1.5,1.8],relay);mesh(box,metal,[0,.9,0],[1.5,.24,1.3],relay);
mesh(cyl,metal,[0,0,1.08],[.75,.25,.75],relay).rotation.x=Math.PI/2;
mesh(torus,copper,[0,0,1.22],[.68,.68,.68],relay);
mesh(sphere,emissive,[0,0,1.27],[.18,.18,.08],relay);
for(const side of [-1,1]){
 mesh(box,metal,[side*1.9,0,0],[1.4,.13,.25],relay);
 mesh(box,dark,[side*3.8,0,0],[3.0,.10,1.7],relay);
 for(let j=0;j<7;j++)mesh(box,metal,[side*(2.55+j*.4),.065,0],[.018,.02,1.62],relay);
 for(let j=0;j<4;j++)mesh(box,metal,[side*3.8,.065,-.6+j*.4],[2.9,.02,.018],relay);
 mesh(sphere,emissive,[side*5.2,.10,0],[.06,.06,.06],relay);
}
mesh(cyl,metal,[0,1.6,0],[.04,1.4,.04],relay);mesh(sphere,emissive,[0,2.35,0],[.08,.08,.08],relay);
// The observer relay has a permanent communications truss and dishes; these
// are the same hardware from every angle, not a separately modeled cutaway.
mesh(box,metal,[0,-1.15,-.25],[.18,1.4,.18],relay);
mesh(box,panels,[0,-1.9,-.25],[2.4,.18,.22],relay);
for(const side of [-1,1]){
 mesh(cyl,metal,[side*.85,-2.2,-.25],[.035,.65,.035],relay);
 mesh(sphere,dark,[side*.85,-2.55,-.25],[.42,.16,.42],relay);
 mesh(torus,copper,[side*.85,-2.67,-.25],[.40,.40,.40],relay).rotation.x=Math.PI/2;
 mesh(sphere,emissive,[side*.85,-2.73,-.25],[.055,.055,.055],relay);
}
// A small schematic dial is attached to the ship as the narrative returns
// to proper time; it is not a literal interior cockpit or a physical clock test.
const clock3d=new THREE.Group();clock3d.position.set(0,1.05,.4);ship.add(clock3d);
mesh(cyl,black,[0,0,0],[.58,.10,.58],clock3d).rotation.x=Math.PI/2;
mesh(torus,metal,[0,0,.07],[.55,.55,.55],clock3d);
for(let j=0;j<12;j++){let a=j*Math.PI/6;let tick=mesh(box,emissive,[.45*Math.sin(a),.45*Math.cos(a),.09],[.022,.09,.02],clock3d);tick.rotation.z=-a;}
const clockHand=new THREE.Group();clock3d.add(clockHand);mesh(box,emissive,[0,.16,.105],[.025,.30,.018],clockHand);clock3d.scale.setScalar(0);
const signalGroup=new THREE.Group();world.add(signalGroup);const packets=[];
for(let j=0;j<7;j++){const material=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9,depthWrite:false});const point=new THREE.Mesh(new THREE.SphereGeometry(.28,12,8),material);signalGroup.add(point);packets.push(point);}
const signalLineGeometry=new THREE.BufferGeometry();signalLineGeometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));const signalLineMaterial=new THREE.LineBasicMaterial({color:0x82b9d8,transparent:true,opacity:0,depthWrite:false});const signalLine=new THREE.Line(signalLineGeometry,signalLineMaterial);signalLine.frustumCulled=false;signalGroup.add(signalLine);

// An astronaut and vector arrows form an explicitly schematic 3-D tidal
// vignette. They illustrate radial extension and transverse compression;
// neither the model's scale nor its movement is a biomechanical simulation.
const astronaut=new THREE.Group();world.add(astronaut);const human=new THREE.Group();astronaut.add(human);
const suit=new THREE.MeshStandardMaterial({color:0xb1c3c9,roughness:.67,metalness:.3}),suitDark=new THREE.MeshStandardMaterial({color:0x344c5c,roughness:.55,metalness:.4}),visor=new THREE.MeshStandardMaterial({color:0x0a1f34,roughness:.17,metalness:.75});
mesh(sphere,suit,[0,.16,0],[.40,.55,.27],human);mesh(box,suitDark,[0,.10,-.28],[.50,.65,.24],human);
mesh(sphere,suit,[0,.89,0],[.34,.37,.31],human);mesh(sphere,visor,[0,.92,.255],[.25,.19,.08],human);
mesh(torus,copper,[0,.61,0],[.25,.25,.25],human).rotation.x=Math.PI/2;
for(const side of [-1,1]){
 let arm=mesh(cyl,suit,[side*.66,.28,0],[.10,.64,.10],human);arm.rotation.z=side*Math.PI/2;
 mesh(sphere,suitDark,[side*.99,.28,0],[.12,.13,.11],human);
 mesh(cyl,suit,[side*.20,-.65,0],[.13,.90,.13],human);
 mesh(sphere,suitDark,[side*.20,-1.12,.07],[.15,.11,.21],human);
 mesh(box,copper,[side*.22,.29,.24],[.07,.20,.025],human);
}
const forceGroup=new THREE.Group();astronaut.add(forceGroup);
const radialColor=0xf3ae69,transverseColor=0x7ed5ee;
forceGroup.add(new THREE.ArrowHelper(new THREE.Vector3(0,1,0),new THREE.Vector3(0,1.28,0),.72,radialColor,.18,.13));
forceGroup.add(new THREE.ArrowHelper(new THREE.Vector3(0,-1,0),new THREE.Vector3(0,-1.30,0),.72,radialColor,.18,.13));
forceGroup.add(new THREE.ArrowHelper(new THREE.Vector3(-1,0,0),new THREE.Vector3(1.28,.12,0),.55,transverseColor,.15,.12));
forceGroup.add(new THREE.ArrowHelper(new THREE.Vector3(1,0,0),new THREE.Vector3(-1.28,.12,0),.55,transverseColor,.15,.12));
astronaut.scale.setScalar(0);

// A persistent traveller in the exterior world. This is a staged imagining
// of falling toward the hole, not a calculated geodesic or a horizon crossing.
const traveller=new THREE.Group();world.add(traveller);
const travellerBody=new THREE.Group();traveller.add(travellerBody);
const accent=new THREE.MeshStandardMaterial({color:0xe28a54,metalness:.5,roughness:.42});
mesh(sphere,suit,[0,.08,0],[.38,.54,.26],travellerBody);
mesh(box,suitDark,[0,.05,.28],[.53,.66,.26],travellerBody);
mesh(box,metal,[0,.06,.43],[.38,.46,.06],travellerBody);
for(let j=0;j<4;j++)mesh(box,accent,[-.13+j*.085,.07,.47],[.045,.06,.02],travellerBody);
mesh(sphere,suit,[0,.86,0],[.33,.37,.31],travellerBody);
mesh(sphere,visor,[0,.89,-.25],[.25,.20,.10],travellerBody);
mesh(torus,metal,[0,.60,0],[.25,.25,.25],travellerBody).rotation.x=Math.PI/2;
mesh(box,accent,[0,.22,-.25],[.22,.15,.03],travellerBody);
mesh(sphere,new THREE.MeshBasicMaterial({color:0x98d9e8}),[-.17,.18,-.275],[.035,.035,.015],travellerBody);
mesh(box,metal,[0,-.25,-.25],[.48,.06,.03],travellerBody);
mesh(torus,copper,[0,.86,0],[.33,.33,.33],travellerBody).rotation.x=Math.PI/2;
const travellerArms=[],travellerLegs=[];
for(const side of [-1,1]){
 const arm=new THREE.Group();arm.position.set(side*.38,.34,0);arm.rotation.z=side*.65;travellerBody.add(arm);travellerArms.push(arm);
 mesh(sphere,suit,[0,0,0],[.14,.14,.14],arm);
 mesh(cyl,suit,[side*.11,-.27,0],[.10,.55,.10],arm);mesh(sphere,suitDark,[side*.19,-.55,0],[.12,.14,.11],arm);
 const leg=new THREE.Group();leg.position.set(side*.19,-.35,0);leg.rotation.z=side*.16;travellerBody.add(leg);travellerLegs.push(leg);
 mesh(cyl,suit,[0,-.38,0],[.13,.75,.13],leg);mesh(sphere,suitDark,[0,-.78,-.08],[.16,.13,.22],leg);
 mesh(torus,accent,[0,-.57,0],[.13,.13,.13],leg).rotation.x=Math.PI/2;
}

// A ship-attached holographic comparison: both spheres represent horizons of
// non-rotating holes. Size, spacing and arrows are schematic, not to scale.
const comparison=new THREE.Group();comparison.position.set(0,2.55,.25);ship.add(comparison);
const holoDark=new THREE.MeshBasicMaterial({color:0x03070c}),holoBlue=new THREE.MeshBasicMaterial({color:0x82c5e3,transparent:true,opacity:.7}),holoGold=new THREE.MeshBasicMaterial({color:0xe9b479,transparent:true,opacity:.75});
const comparePoints=[];for(const [x,r] of [[-1.35,.32],[1.35,.68]]){
 const icon=new THREE.Group();icon.position.x=x;comparison.add(icon);comparePoints.push(icon);
 mesh(sphere,holoDark,[0,0,0],[r,r,r],icon);mesh(torus,x<0?holoGold:holoBlue,[0,0,.01],[r,r,r],icon);
 const length=x<0?.76:.30;icon.add(new THREE.ArrowHelper(new THREE.Vector3(0,1,0),new THREE.Vector3(0,r+.14,0),length,x<0?0xf2b379:0x89cce5,.13,.10));
 icon.add(new THREE.ArrowHelper(new THREE.Vector3(0,-1,0),new THREE.Vector3(0,-r-.14,0),length,x<0?0xf2b379:0x89cce5,.13,.10));
}
const framePoints=[[-2.4,-1.8,0],[2.4,-1.8,0],[2.4,1.8,0],[-2.4,1.8,0],[-2.4,-1.8,0]].map(v=>new THREE.Vector3(...v));
comparison.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(framePoints),new THREE.LineBasicMaterial({color:0x678ca3,transparent:true,opacity:.55,depthWrite:false})));comparison.scale.setScalar(0);

// 3-D camera and ship paths are independently defined in one world. Curves
// are evaluated from absolute time, so scrubbing and frame export agree.
const camPath=new THREE.CatmullRomCurve3([[13,6,64],[9,7,71],[14,8,57],[12,7,49],[6,4,40],[-7,2.5,35],[-16,4,32],[-12,10,28],[-2,14,25],[10,10,24]].map(v=>new THREE.Vector3(...v)),false,'centripetal');
const shipPath=new THREE.CatmullRomCurve3([[2,4,61],[1,4,54],[4,3.8,46],[4,3.5,39],[2.5,3.5,33],[1,3.4,29],[-3,3.5,27],[-2,3.6,24.5],[0,3.7,22.5],[2,3.8,20]].map(v=>new THREE.Vector3(...v)),false,'centripetal');
// Independent continuations with matching position and velocity at 60s.
// Interpolating in world space keeps the original first minute unchanged.
function continuation(first,points){
 const positions=[first.getPoint(1),...points.map(p=>new THREE.Vector3(...p))],dt=10;
 const velocities=positions.map((p,i)=>i===0?first.getPoint(1).sub(first.getPoint(1-1e-5)).divideScalar(60e-5):i===positions.length-1?p.clone().sub(positions[i-1]).divideScalar(dt):positions[i+1].clone().sub(positions[i-1]).divideScalar(2*dt));
 return t=>{let k=Math.min(5,Math.max(0,Math.floor((t-60)/dt))),u=THREE.MathUtils.clamp((t-(60+k*dt))/dt,0,1),u2=u*u,u3=u2*u;
  const p=positions[k].clone().multiplyScalar(2*u3-3*u2+1).addScaledVector(velocities[k],dt*(u3-2*u2+u)).addScaledVector(positions[k+1],-2*u3+3*u2).addScaledVector(velocities[k+1],dt*(u3-u2));
  const v=positions[k].clone().multiplyScalar((6*u2-6*u)/dt).addScaledVector(velocities[k],3*u2-4*u+1).addScaledVector(positions[k+1],(-6*u2+6*u)/dt).addScaledVector(velocities[k+1],3*u2-2*u);return {p,v};};
}
const cameraNext=continuation(camPath,[[18,9,26],[23,6,20],[26,3,10],[25,4,-2],[22,8,-13],[16,12,-22]]);
const shipNext=continuation(shipPath,[[4,3.5,19],[7,3.5,16],[9.5,3.5,11],[11,3.5,4],[10,3.5,-4],[7,3.5,-10]]);
// A second Hermite segment keeps both position and velocity continuous at
// 2:00. These remain authored exterior tracks, not computed spacecraft orbits.
function followOn(state,points,start=120){
 const positions=[state.p.clone(),...points.map(p=>new THREE.Vector3(...p))],dt=10;
 const velocities=positions.map((p,i)=>i===0?state.v.clone():i===positions.length-1?p.clone().sub(positions[i-1]).divideScalar(dt):positions[i+1].clone().sub(positions[i-1]).divideScalar(2*dt));
 return t=>{let k=Math.min(5,Math.max(0,Math.floor((t-start)/dt))),u=THREE.MathUtils.clamp((t-(start+k*dt))/dt,0,1),u2=u*u,u3=u2*u;
  const p=positions[k].clone().multiplyScalar(2*u3-3*u2+1).addScaledVector(velocities[k],dt*(u3-2*u2+u)).addScaledVector(positions[k+1],-2*u3+3*u2).addScaledVector(velocities[k+1],dt*(u3-u2));
  const v=positions[k].clone().multiplyScalar((6*u2-6*u)/dt).addScaledVector(velocities[k],3*u2-4*u+1).addScaledVector(positions[k+1],(-6*u2+6*u)/dt).addScaledVector(velocities[k+1],3*u2-2*u);return {p,v};};
}
const cameraThird=followOn(cameraNext(120),[[8,14,-25],[-1,12,-24],[-10,8,-22],[-16,5,-16],[-19,4,-8],[-20,6,2]]);
const shipThird=followOn(shipNext(120),[[3.5,3.5,-12],[-3,3.5,-11],[-8,3.5,-9],[-10,3.5,-5],[-10,3.5,1],[-8,3.5,6]]);
const cameraFourth=followOn(cameraThird(180),[[-25,8,6],[-8,13,30],[58,16,82],[56,14,80],[25,24,40],[-3,7,21]],180);
const shipFourth=followOn(shipThird(180),[[-7,3.5,9],[-5,3.5,10.5],[-4,3.5,11.5],[-3.5,3.5,12],[-3,3.5,12.3],[-2,3.5,12.5]],180);
const cameraFifth=followOn(cameraFourth(240),[[-14,8,19],[-16,10,17],[-16,8,17],[-14,8,19],[-11,9,20],[-9,9,20]],240);
const shipFifth=followOn(shipFourth(240),[[-1,3.5,13],[-3,3.5,12.5],[-4,3.5,11.5],[-4,3.5,10],[-4,3.5,9.5],[-4,3.5,9]],240);
const cameraSixth=followOn(cameraFifth(300),[[-10,9,18],[-12,10,16],[-14,9,14],[-14,8,12],[-12,7,10],[-9,7,12]],300);
const shipSixth=followOn(shipFifth(300),[[-4,3.5,8.5],[-3.5,3.5,8],[-2,3.5,7.5],[0,3.5,8],[2,4,8.5],[3,4,9]],300);
// Ship-mounted conceptual timeline: abstract star, spiral galaxy and city-like
// forms. These are imagined possibilities, not observations or simulations.
const future=new THREE.Group();future.position.set(0,2.8,.1);ship.add(future);
const futureIcons=[];
for(let j=0;j<3;j++){
 const g=new THREE.Group();g.position.x=(j-1)*1.55;future.add(g);futureIcons.push(g);
 if(j===0){mesh(sphere,new THREE.MeshBasicMaterial({color:0xffd18f}),[0,0,0],[.22,.22,.22],g);for(let k=0;k<8;k++){const a=k*Math.PI/4;g.add(new THREE.ArrowHelper(new THREE.Vector3(Math.cos(a),Math.sin(a),0),new THREE.Vector3(.30*Math.cos(a),.30*Math.sin(a),0),.27,0xf4ba78,.07,.04));}}
 if(j===1){mesh(sphere,new THREE.MeshBasicMaterial({color:0xf5d4ae}),[0,0,0],[.12,.12,.12],g);for(let arm=0;arm<2;arm++)for(let k=0;k<36;k++){let r=.07+k*.012,a=k*.18+arm*Math.PI;mesh(sphere,new THREE.MeshBasicMaterial({color:k%3?0x84b7db:0xffd7a5}),[r*Math.cos(a),r*Math.sin(a),0],[.022,.022,.022],g);}}
 if(j===2){const mat=new THREE.MeshBasicMaterial({color:0x96c8dd});for(let k=0;k<7;k++){let h=.18+((k*13)%7)*.065;mesh(new THREE.BoxGeometry(.075,h,.06),mat,[(k-3)*.11,h/2-.20,0],[1,1,1],g);} }
}
future.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-2.15,-.65,0),new THREE.Vector3(2.15,-.65,0)]),new THREE.LineBasicMaterial({color:0x85b6cb,transparent:true,opacity:.7})));future.scale.setScalar(0);
// Conceptual 3D motif, not a physical quantum-gravity model. An animated
// pair of interlocking wire structures accompanies the theory discussion.
const theory=new THREE.Group();world.add(theory);
const theoryGold=new THREE.LineBasicMaterial({color:0xe4a66f,transparent:true,opacity:.75,depthWrite:false}),theoryBlue=new THREE.LineBasicMaterial({color:0x83cde9,transparent:true,opacity:.80,depthWrite:false});
for(let j=0;j<2;j++){
 const sub=new THREE.Group();sub.position.x=j?.62:-.62;theory.add(sub);
 for(let k=0;k<5;k++){const pts=[];for(let n=0;n<=96;n++){const a=n/96*2*Math.PI,r=.66;pts.push(new THREE.Vector3(r*Math.cos(a),r*Math.sin(a)*Math.cos(k*Math.PI/5),r*Math.sin(a)*Math.sin(k*Math.PI/5)));}sub.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),j?theoryBlue:theoryGold));}
 mesh(sphere,new THREE.MeshBasicMaterial({color:j?0x94dcf3:0xf0bc88}),[0,0,0],[.07,.07,.07],sub);
}
theory.scale.setScalar(0);
const cameraSeventh=followOn(cameraSixth(360),[[-6,8,15],[-3,10,19],[2,12,22],[7,13,24],[11,12,22],[14,10,20]],360);
const shipSeventh=followOn(shipSixth(360),[[4,4,10],[5,4,11],[6,4,12],[7,4,13],[8,4,14],[9,4,15]],360);
// Illustrative ship-mounted light-access diagram: lines and moving packets
// represent possible signals, not calculated null geodesics or a field of view.
const lightStudy=new THREE.Group();lightStudy.position.set(0,2.8,.1);ship.add(lightStudy);
const lightCyan=new THREE.LineBasicMaterial({color:0x82d0eb,transparent:true,opacity:.85}),lightMuted=new THREE.LineBasicMaterial({color:0x8196a4,transparent:true,opacity:.35});
const lightPaths=[],lightPackets=[];
for(let j=0;j<5;j++){
 const x=-1.8+j*.9,start=new THREE.Vector3(x,.95,0),end=j<3?new THREE.Vector3(.35,-.85,0):new THREE.Vector3(x+.4,-.20,0),middle=new THREE.Vector3(x*.4,.12,(j%2-.5)*.36);
 const path=new THREE.QuadraticBezierCurve3(start,middle,end);lightPaths.push(path);
 lightStudy.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(path.getPoints(40)),j<3?lightCyan:lightMuted));
 mesh(sphere,new THREE.MeshBasicMaterial({color:j<3?0xf7d2a6:0x748897}),start.toArray(),[.065,.065,.065],lightStudy);
 if(j<3)lightPackets.push(mesh(sphere,new THREE.MeshBasicMaterial({color:0xc9f0ff}),[0,0,0],[.055,.055,.055],lightStudy));
}
mesh(sphere,new THREE.MeshBasicMaterial({color:0x95d6ea}),[.35,-.85,0],[.16,.16,.16],lightStudy);
lightStudy.scale.setScalar(0);
// Quantum-state information is represented as a colored geometric pattern;
// a schematic horizon icon is a question, not a solution to the paradox.
const information=new THREE.Group();information.position.set(0,2.8,.1);ship.add(information);
const horizonIcon=mesh(sphere,new THREE.MeshBasicMaterial({color:0x03080e}),[1.05,0,0],[.57,.57,.57],information);
const horizonRim=mesh(torus,new THREE.MeshBasicMaterial({color:0x9dd7e8}),[1.05,0,.01],[.58,.58,.58],information);
const bits=[];const bitGeometry=new THREE.BoxGeometry(.11,.11,.11);
for(let j=0;j<24;j++){let m=new THREE.MeshBasicMaterial({color:j%3===0?0xf4bb7b:j%3===1?0x8ed8ee:0xe6e3c9});const b=mesh(bitGeometry,m,[0,0,0],[1,1,1],information);bits.push(b);}
const bitsLine=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-1.9,-.72,0),new THREE.Vector3(1.7,-.72,0)]),new THREE.LineBasicMaterial({color:0x8abac9,transparent:true,opacity:.65}));information.add(bitsLine);information.scale.setScalar(0);
// Stylized emission around the horizon icon: packets, speeds and size are
// invented for illustration, not a Hawking spectrum or pair-production model.
const hawkingPackets=[];const hawkingGeo=new THREE.SphereGeometry(1,12,8);
for(let j=0;j<18;j++){const m=new THREE.MeshBasicMaterial({color:j%2?0x9edcf2:0xf8d7a1});hawkingPackets.push(mesh(hawkingGeo,m,[1.05,0,0],[0,0,0],information));}
const cameraEighth=followOn(cameraSeventh(420),[[16,9,19],[18,9,17],[21,10,14],[23,12,10],[23,13,5],[21,12,0]],420);
const shipEighth=followOn(shipSeventh(420),[[10,4,15],[11,4,14],[12,4,13],[12.5,4,11],[12,4,9],[11,4,7]],420);
const cameraNinth=followOn(cameraEighth(480),[[19,11,-5],[15,10,-10],[11,11,-15],[5,12,-19],[-2,11,-21],[-9,10,-21]],480);
const shipNinth=followOn(shipEighth(480),[[10,4,5],[8,4,3],[7,4,1],[6,4,-1],[5,4,-3],[4,4,-5]],480);
// Continuation through the ending. The vessel is always outside the horizon;
// its outward departure is a narrative exterior shot, not an escape from inside.
const cameraFinal=followOn(cameraNinth(540),[[-13,10,-23],[-17,10,-26],[-20,9,-30],[-23,8,-34],[-25,8,-39],[-26,8,-44]],540);
const shipFinal=followOn(shipNinth(540),[[2,4,-7],[0,4,-10],[-3,4,-14],[-7,4,-19],[-11,4,-24],[-15,4,-29]],540);
const uni={cameraWorld:{value:new THREE.Matrix4()},cameraPositionWorld:{value:new THREE.Vector3()},aspect:{value:16/9},tanHalfFov:{value:Math.tan(THREE.MathUtils.degToRad(44)/2)},clock:{value:0}};
const rayShader=new THREE.ShaderMaterial({uniforms:uni,depthWrite:false,depthTest:false,toneMapped:false,vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
fragmentShader:`
precision highp float;
varying vec2 vUv;uniform mat4 cameraWorld;uniform vec3 cameraPositionWorld;uniform float aspect;uniform float tanHalfFov;uniform float clock;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float skyNoise(vec2 p,float period){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float x0=mod(i.x,period),x1=mod(i.x+1.,period);return mix(mix(hash(vec2(x0,i.y)),hash(vec2(x1,i.y)),f.x),mix(hash(vec2(x0,i.y+1.)),hash(vec2(x1,i.y+1.)),f.x),f.y);}
vec3 sky(vec3 d){
 vec2 uv=vec2(atan(d.z,d.x)/6.2831853+.5,asin(clamp(d.y,-1.,1.))/3.14159265+.5);
 float gal=exp(-abs(d.y+.21*sin(atan(d.z,d.x)*2.)) * 9.);
 float dust=skyNoise(uv*vec2(57.,36.),57.)*.55+skyNoise(uv*vec2(130.,85.),130.)*.26+skyNoise(uv*vec2(280.,180.),280.)*.19;
 vec3 c=vec3(.0015,.003,.007)+gal*vec3(.014,.019,.028)*pow(dust,2.);
 vec2 grid=uv*vec2(540.,270.);vec2 id=floor(grid),f=fract(grid)-.5;float h=hash(id);
 vec2 off=vec2(hash(id+19.),hash(id+71.))-.5;float r=length(f-off*.75);float star=step(.985,h)*exp(-r*r*95.)*(.25+4.*pow((h-.985)/.015,3.));
 c+=star*mix(vec3(.58,.73,1.),vec3(1.,.81,.60),hash(id+13.));return c;
}
vec3 diskColor(vec3 p,vec3 direction){
 float r=length(p.xz),a=atan(p.z,p.x);float beta=sqrt(1./(2.*max(r-1.,2.)));
 vec3 orbit=normalize(vec3(-p.z,0.,p.x));float mu=dot(orbit,normalize(-direction));float g=sqrt(max(0.,1.-1./r))*sqrt(1.-beta*beta)/(1.-beta*mu);
 float spiral=a-1.6*log(r)+clock*.12/pow(r*.18,1.5);float grain=noise(vec2(r*4.,spiral*7.))*.55+noise(vec2(r*10.,spiral*15.))*.28+noise(vec2(r*20.,spiral*26.))*.17;
 float bands=.82+.18*sin(r*2.6-spiral*2.+2.*grain);float thermal=pow(3./r,.75);
 vec3 hot=mix(vec3(1.,.18,.035),vec3(1.,.78,.43),clamp((thermal-.35)*1.5,0.,1.));
 float edge=smoothstep(3.,3.65,r)*(1.-smoothstep(10.8,12.,r));float intensity=edge*(.18+1.55*grain)*(0.55+.45*bands)*pow(3./r,1.3)*pow(g,3.);
 // Art-directed substructure, advected with the differentially rotating gas.
 // A gentle onset avoids a visual cut at the one-minute seam.
 float detail=smoothstep(60.,72.,clock);float turbulent=noise(vec2(r*2.4+sin(spiral*3.)*.6,spiral*8.));float knots=pow(max(0.,(turbulent-.52)*2.),3.);
 intensity*=1.+detail*(.50*(turbulent-.5)+2.2*knots);return hot*intensity*2.6;
}
void main(){
 vec2 screen=(vUv*2.-1.)*vec2(aspect,1.)*tanHalfFov;
 vec3 direction=normalize((cameraWorld*vec4(normalize(vec3(screen,-1.)),0.)).xyz);
 if(clock<7.67){gl_FragColor=vec4(sky(direction),1.);return;}
 vec3 pos=cameraPositionWorld;float radius=length(pos);vec3 radial=pos/radius;float f=sqrt(max(.001,1.-1./radius));
 vec3 vel=radial*dot(direction,radial)+(direction-radial*dot(direction,radial))/f;
 float L=length(cross(pos,vel));float L2=L*L;vec3 light=vec3(0.);float transmission=1.;bool captured=false;
 // Spatial null-geodesic equation d²x/dλ² = -3 r_s L² x/(2 r⁵).
 // This omits spin and disk thickness; integration error grows near the critical orbit.
 for(int i=0;i<160;i++){
  float r=length(pos);if(r<1.015){captured=true;break;}if(r>125.&&dot(pos,vel)>0.)break;
  float h=clamp(r*mix(.055,.12,smoothstep(4.,15.,r)),.025,6.);vec3 acceleration=-1.5*L2*pos/pow(r,5.);vec3 halfV=vel+acceleration*(h*.5);vec3 next=pos+halfV*h;float nr=length(next);vec3 a2=-1.5*L2*next/pow(max(nr,.5),5.);vec3 nextV=halfV+a2*(h*.5);
  if(pos.y*next.y<0.){float q=pos.y/(pos.y-next.y);vec3 hit=mix(pos,next,q);float dr=length(hit.xz);if(dr>3.&&dr<12.){vec3 emission=diskColor(hit,halfV);float opacity=smoothstep(3.,3.7,dr)*(1.-smoothstep(11.,12.,dr))*.88;float isolate=max(smoothstep(22.,25.,clock)*(1.-smoothstep(32.,35.,clock)),smoothstep(64.,70.,clock)*(1.-smoothstep(97.,104.,clock)));float quiet=smoothstep(128.,130.5,clock)*(1.-smoothstep(138.,142.,clock));emission*=(1.-.82*isolate)*mix(1.,.025,quiet);opacity*=(1.-.80*isolate)*mix(1.,.20,quiet);light+=transmission*emission;transmission*=1.-opacity;}}
  pos=next;vel=nextV;
 }
 if(!captured)light+=transmission*sky(normalize(vel));
 // Gentle exposure compression; no false opaque sphere at the horizon.
 light=1.-exp(-light*1.1);light=pow(max(light,0.),vec3(.82));
 float vig=1.-.22*dot(vUv-.5,vUv-.5);gl_FragColor=vec4(light*vig,1.);
}`});
const rayScene=new THREE.Scene(),screenScene=new THREE.Scene(),screenCamera=new THREE.OrthographicCamera(-1,1,1,-1,0,1),quad=new THREE.PlaneGeometry(2,2);
rayScene.add(new THREE.Mesh(quad,rayShader));
// Lower-resolution GR integration is upsampled; the vehicle remains full-res.
const target=new THREE.WebGLRenderTarget(960,540,{depthBuffer:false,stencilBuffer:false});target.texture.colorSpace=THREE.SRGBColorSpace;
screenScene.add(new THREE.Mesh(quad,new THREE.MeshBasicMaterial({map:target.texture,depthWrite:false,depthTest:false,toneMapped:false})));
const ctx=overlay.getContext('2d');ctx.scale(renderScale,renderScale);
const inserts=makeStoryInserts(renderer);
window.completeStudyCutPose=t=>inserts.pose(t);window.completeStudyCutList=inserts.shots;
// Text and timings are deliberately marked as a draft until listening review.
const captions=(await fetch('./caption-draft.json').then(r=>{if(!r.ok)throw Error('Caption draft unavailable');return r.json();})).cues;
let captionsEnabled=true;const captionButton=document.querySelector('#captions');
captionButton.onclick=()=>{captionsEnabled=!captionsEnabled;captionButton.textContent=captionsEnabled?'Captions: on':'Captions: off';captionButton.setAttribute('aria-pressed',String(captionsEnabled));draw(Number(seek.value));};
function drawCaptions(t){if(!captionsEnabled)return;const cue=captions.find(c=>t>=c.start&&t<c.end);if(!cue)return;ctx.save();ctx.letterSpacing='0px';ctx.font='600 27px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';let words=cue.text.split(/\s+/),lines=[''];for(const word of words){let j=lines.length-1,test=(lines[j]+' '+word).trim();if(ctx.measureText(test).width>960&&lines[j])lines.push(word);else lines[j]=test;}const h=lines.length*37+18,y=(['tidal','strand'].includes(inserts.find(t)?.[2])?685:594)-h;const w=Math.min(1020,Math.max(...lines.map(l=>ctx.measureText(l).width))+38);ctx.fillStyle='rgba(2,7,14,.87)';ctx.fillRect((1280-w)/2,y,w,h);ctx.fillStyle='#fff';lines.forEach((l,i)=>ctx.fillText(l,640,y+27+i*37));ctx.restore();}
function drawInsertTitle(s){ctx.clearRect(0,0,1280,720);ctx.save();ctx.fillStyle='rgba(3,9,17,.80)';ctx.fillRect(38,38,615,70);ctx.fillStyle='#eef6fa';ctx.font='700 17px system-ui';ctx.letterSpacing='2px';ctx.fillText(s[3],54,65);ctx.font='500 13px system-ui';ctx.letterSpacing='.5px';ctx.fillStyle='#b8d0df';ctx.fillText(s[4],54,89);if(s[2]==='futurepaths'){ctx.font='600 13px system-ui';ctx.letterSpacing='1px';ctx.fillStyle='#ffcb96';ctx.fillText('HORIZON',730,180);ctx.fillStyle='#a8c5d4';ctx.fillText('DEEPER ←',365,465);ctx.fillText('FUTURE ↑',845,220);}if(s[2]==='boundary'){ctx.font='600 13px system-ui';ctx.letterSpacing='1px';ctx.fillStyle='#a8c5d4';ctx.fillText('OUTSIDE',380,467);ctx.fillStyle='#ffcb96';ctx.fillText('INSIDE',785,467);ctx.fillStyle='#d6b58e';ctx.fillText('HORIZON',605,180);}if(s[2]==='causal'){ctx.font='600 13px system-ui';ctx.letterSpacing='1px';ctx.fillStyle='#a8c5d4';ctx.fillText('INSIDE',405,405);ctx.fillStyle='#ffcb96';ctx.fillText('HORIZON',540,405);ctx.fillStyle='#a8c5d4';ctx.fillText('OUTSIDE',710,405);ctx.fillText('FUTURE ↑',950,230);ctx.fillText('RADIUS →',950,250);}if(s[2]==='tidal'){ctx.font='600 13px system-ui';ctx.letterSpacing='1px';ctx.fillStyle='#ffbd83';ctx.fillText('RADIAL STRETCH',970,182);ctx.fillStyle='#8ad9f1';ctx.fillText('SIDEWAYS COMPRESSION',970,203);}ctx.restore();}
window.completeStudyCaptions={cues:captions,get enabled(){return captionsEnabled;}};
function fade(t,a,b,c,d){return Math.max(0,Math.min(1,(t-a)/(b-a),(d-t)/(d-c)));}
function typography(t){ctx.clearRect(0,0,1280,720);ctx.save();let a=fade(t,8.8,10.2,12.5,14);if(a>0){ctx.globalAlpha=a;ctx.fillStyle='#dce8ef';ctx.font='500 16px system-ui';ctx.letterSpacing='4px';ctx.fillText('THE APPROACH',54,96);ctx.font='600 40px system-ui';ctx.letterSpacing='2px';ctx.fillText('A BLACK HOLE',54,146);}
 a=fade(t,23,25,32,35);if(a>0){ctx.globalAlpha=a;ctx.fillStyle='#cbdce6';ctx.font='500 12px system-ui';ctx.letterSpacing='1px';ctx.fillText('SHADOW STUDY · DISK DIMMED FOR CLARITY',54,42);}
 a=fade(t,34,35.5,40,41.5);if(a>0){ctx.globalAlpha=a;ctx.fillStyle='#e5eff6';ctx.font='500 14px system-ui';ctx.letterSpacing='3px';ctx.fillText('01   /   THE ONE-WAY DOOR',54,655);}
 a=fade(t,52,53,55,56);if(a>0){ctx.globalAlpha=a;ctx.fillStyle='#e5eff6';ctx.font='500 14px system-ui';ctx.letterSpacing='3px';ctx.fillText('STRETCHING?',54,655);}
 a=fade(t,56,57,59,60);if(a>0){ctx.globalAlpha=a;ctx.fillStyle='#e5eff6';ctx.font='500 14px system-ui';ctx.letterSpacing='3px';ctx.fillText('SLOWED TIME?',54,655);}
 a=fade(t,65,68,100,103);if(a>0){ctx.globalAlpha=a;ctx.fillStyle='#cbdce6';ctx.font='500 12px system-ui';ctx.letterSpacing='1px';ctx.fillText('LENSING STUDY · DISK DIMMED FOR CLARITY',54,42);}
 a=fade(t,84.5,86,91,92.5);if(a>0){ctx.globalAlpha=a;ctx.fillStyle='#e5eff6';ctx.font='500 14px system-ui';ctx.letterSpacing='3px';ctx.fillText('02   /   GRAVITATIONAL LENSING',54,655);}
 a=fade(t,111,112.5,117,119);if(a>0){ctx.globalAlpha=a;ctx.fillStyle='#e5eff6';ctx.font='500 14px system-ui';ctx.letterSpacing='3px';ctx.fillText('03   /   THE ACCRETION DISK',54,655);}
 a=fade(t,141,142.5,148.5,150);if(a>0){ctx.globalAlpha=a;ctx.fillStyle='#e5eff6';ctx.font='500 14px system-ui';ctx.letterSpacing='3px';ctx.fillText('04   /   THE EVENT HORIZON',54,655);}
 a=fade(t,151,152,157,158.5);if(a>0){ctx.globalAlpha=a;ctx.fillStyle='#d7e6f1';ctx.font='500 14px system-ui';ctx.letterSpacing='2px';ctx.fillText('THE DARK SHADOW IS NOT THE HORIZON',54,655);}
 a=fade(t,177,179,188,192);if(a>0){ctx.globalAlpha=a;ctx.fillStyle='#d7e6f1';ctx.font='500 14px system-ui';ctx.letterSpacing='2px';ctx.fillText('NO FUTURE PATH LEADS BACK OUT',54,655);}
 a=fade(t,207,209,215,217);if(a>0){ctx.globalAlpha=a;ctx.fillStyle='#d7e6f1';ctx.font='500 14px system-ui';ctx.letterSpacing='2px';ctx.fillText('05   /   THE DISTANT OBSERVER',54,655);}
 a=fade(t,214,216,226,229);if(a>0){ctx.globalAlpha=a;ctx.fillStyle='#b6c8d5';ctx.font='500 13px system-ui';ctx.letterSpacing='1px';ctx.fillText('SIGNALS: SCHEMATIC · COLORS AND TIMING NOT TO SCALE',54,655);}
 a=fade(t,230,232,244,248);if(a>0){ctx.globalAlpha=a;ctx.fillStyle='#d7e6f1';ctx.font='500 14px system-ui';ctx.letterSpacing='2px';ctx.fillText('06   /   ONBOARD CLOCK · ILLUSTRATIVE',54,655);}
 a=fade(t,260,261,267,269);if(a>0){ctx.globalAlpha=a;ctx.fillStyle='#d7e6f1';ctx.font='500 14px system-ui';ctx.letterSpacing='2px';ctx.fillText('YOU DO NOT SEE ALL OF THE COSMIC FUTURE',54,655);}
 a=fade(t,273,276,309,316);if(a>0){ctx.globalAlpha=a;ctx.fillStyle='rgba(3,10,18,.72)';ctx.fillRect(42,630,650,61);ctx.fillStyle='#d7e6f1';ctx.font='500 13px system-ui';ctx.letterSpacing='2px';ctx.fillText('07   /   TIDAL FORCES · SCHEMATIC',54,655);ctx.font='500 11px system-ui';ctx.letterSpacing='1px';ctx.fillText('RELATIVE STRETCH AND COMPRESSION · NOT TO SCALE OR AN INTERIOR VIEW',54,678);}
 ctx.restore();drawCausalDiagram(t);drawClockComparison(t);drawComparison(t);drawUnknown(t);drawFuture(t);drawEighth(t);drawNinth(t);drawFinal(t);
 const recapCausal=shot(t,530,531.5,534,535.5);if(recapCausal>0)drawCausalDiagram(t,recapCausal);}

// Qualitative clocks contrast received signals with an onboard clock.
// Neither dial is a calculated redshift curve or a different local clock rate.
function drawClockComparison(t){
 const a=fade(t,247,250,257,260);if(a<=0)return;ctx.save();ctx.globalAlpha=a;
 const x=50,y=50,w=390,h=166;ctx.fillStyle='rgba(3,10,18,.90)';ctx.fillRect(x,y,w,h);ctx.strokeStyle='rgba(167,193,211,.35)';ctx.strokeRect(x+.5,y+.5,w-1,h-1);
 ctx.fillStyle='#dbe9f3';ctx.font='600 13px system-ui';ctx.letterSpacing='1px';ctx.fillText('TWO PERSPECTIVES · SCHEMATIC',x+17,y+24);ctx.letterSpacing='0px';
 for(const [cx,label,angle,color] of [[x+108,'RECEIVED SHIP SIGNALS',1.2*(1-Math.exp(-.18*(t-247))),'#f0bb82'],[x+280,'ONBOARD CLOCK',(t-225)*Math.PI/30,'#83d2ed']]){
  const cy=y+85;ctx.strokeStyle=color;ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,30,0,2*Math.PI);ctx.stroke();for(let j=0;j<12;j++){const q=j*Math.PI/6;ctx.beginPath();ctx.moveTo(cx+25*Math.sin(q),cy-25*Math.cos(q));ctx.lineTo(cx+28*Math.sin(q),cy-28*Math.cos(q));ctx.stroke();}ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+22*Math.sin(angle),cy-22*Math.cos(angle));ctx.stroke();ctx.fillStyle='#a9becd';ctx.font='10px system-ui';ctx.textAlign='center';ctx.fillText(label,cx,y+135);
 }ctx.textAlign='left';ctx.fillStyle='#829bac';ctx.font='10px system-ui';ctx.fillText('RELATIVE TIMING ONLY · NOT QUANTITATIVE',x+75,y+154);ctx.restore();
}
// Labels are projected onto the animated ship-mounted comparison, keeping
// the 3-D demonstration and its narrative camera in the same continuous world.
function drawComparison(t){
 const a=shot(t,314,319,341,346);if(a<=0)return;ctx.save();ctx.globalAlpha=a;ctx.textAlign='center';ctx.font='600 13px system-ui';ctx.letterSpacing='1px';
 comparison.updateWorldMatrix(true,true);for(let i=0;i<2;i++){const p=comparePoints[i].localToWorld(new THREE.Vector3(0,1.58,0)).project(camera),px=(p.x+1)*640,py=(1-p.y)*360;ctx.fillStyle='rgba(3,10,18,.88)';ctx.fillRect(px-91,py-15,182,27);ctx.fillStyle=i?'#9bd9f0':'#ffd09a';ctx.fillText(i?'SUPERMASSIVE':'SMALLER MASS',px,py+3);}
 ctx.textAlign='left';ctx.letterSpacing='1px';ctx.fillStyle='rgba(3,10,18,.78)';ctx.fillRect(42,630,740,65);ctx.fillStyle='#e1edf5';ctx.font='600 13px system-ui';ctx.fillText('TIDAL STRENGTH AT HORIZON  ∝  1 / MASS²',54,654);ctx.fillStyle='#a8c0ce';ctx.font='500 11px system-ui';ctx.fillText('NON-ROTATING MODEL · SAME BODY LENGTH · ICONS AND ARROWS NOT TO SCALE',54,679);ctx.restore();
}
// An abstract coordinate motif signals that no literal interior is modeled.
// The classical singularity is a limit of the theory, not a drawn object.
function drawUnknown(t){
 const a=THREE.MathUtils.smoothstep(t,344,350)*(1-THREE.MathUtils.smoothstep(t,400,405));if(a<=0)return;ctx.save();ctx.globalAlpha=a;ctx.fillStyle='rgba(2,8,17,.54)';ctx.fillRect(0,0,1280,720);ctx.strokeStyle='rgba(119,189,222,.12)';ctx.lineWidth=1;const cx=640,cy=330;
 for(let i=-7;i<=7;i++){ctx.beginPath();ctx.moveTo(cx,cy);ctx.quadraticCurveTo(cx+i*38,550,cx+i*145,790);ctx.stroke();}
 for(let i=1;i<=7;i++){const q=(i+(t*.04)%1)/8;ctx.beginPath();ctx.ellipse(cx,cy,740*q,250*q,0,0,Math.PI*2);ctx.stroke();}
 ctx.fillStyle='#b4dceb';ctx.font='600 13px system-ui';ctx.letterSpacing='2px';ctx.fillText('INTERIOR · SCHEMATIC, NOT AN OBSERVED VIEW',54,55);
 const s=THREE.MathUtils.smoothstep(t,355,358)*(1-THREE.MathUtils.smoothstep(t,367,370));if(s>0){ctx.globalAlpha=a*s;ctx.fillStyle='rgba(3,10,18,.84)';ctx.fillRect(42,630,605,62);ctx.fillStyle='#dfeef5';ctx.font='600 13px system-ui';ctx.fillText('CLASSICAL THEORY: SINGULARITY',54,654);ctx.fillStyle='#a8c0ce';ctx.font='500 11px system-ui';ctx.fillText('QUANTUM-GRAVITY REGIME REMAINS UNCERTAIN',54,679);}
 const titles=[ [367,370,376,379,'CLASSICAL EQUATIONS REACH A LIMIT','NOT A VERIFIED DESCRIPTION OF THE DEEPEST INTERIOR'],[377,380,390,393,'GRAVITY + QUANTUM THEORY','A COMPLETE QUANTUM-GRAVITY ACCOUNT IS STILL NEEDED'],[391,394,400,404,'WHAT HAPPENS THERE?','THE ANSWER IS NOT YET KNOWN'] ];
 for(const [a0,b,c,d,title,sub] of titles){let q=fade(t,a0,b,c,d);if(q<=0)continue;ctx.globalAlpha=a*q;ctx.fillStyle='rgba(3,10,18,.86)';ctx.fillRect(42,630,690,62);ctx.fillStyle='#dfeef5';ctx.font='600 13px system-ui';ctx.fillText(title,54,654);ctx.fillStyle='#a8c0ce';ctx.font='500 11px system-ui';ctx.fillText(sub,54,679);}ctx.restore();
}
// The icons introduce the imagined fast-forward claim; the next minute
// will examine why the actual view is constrained by reachable light.
function drawFuture(t){
 const a=shot(t,405,410,420,425);if(a<=0)return;ctx.save();ctx.globalAlpha=a;ctx.fillStyle='rgba(3,10,18,.83)';ctx.fillRect(42,48,450,66);ctx.fillStyle='#dbeaf3';ctx.font='600 13px system-ui';ctx.letterSpacing='1px';ctx.fillText('CAN YOU SEE THE ENTIRE FUTURE?',54,73);ctx.fillStyle='#b1c6d4';ctx.font='500 11px system-ui';ctx.fillText('AN IMAGINED SCENARIO · NOT A PREDICTION',54,96);
 future.updateWorldMatrix(true,true);ctx.textAlign='center';ctx.letterSpacing='1px';ctx.font='600 10px system-ui';for(let j=0;j<3;j++){const p=future.localToWorld(new THREE.Vector3((j-1)*1.55,-.87,0)).project(camera);const x=(p.x+1)*640,y=(1-p.y)*360;ctx.fillStyle='rgba(3,10,18,.75)';ctx.fillRect(x-65,y-13,130,20);ctx.fillStyle='#d3e4ee';ctx.fillText(['STARS','GALAXIES','CIVILIZATIONS'][j],x,y);}ctx.restore();
}
// Text accompanies explicitly qualitative 3-D symbols, not an interior view.
function drawEighth(t){
 const text=(a,title,sub)=>{if(a<=0)return;ctx.save();ctx.globalAlpha=a;ctx.fillStyle='rgba(3,10,18,.88)';ctx.fillRect(42,48,690,66);ctx.fillStyle='#deebf2';ctx.font='600 13px system-ui';ctx.letterSpacing='1px';ctx.fillText(title,54,73);ctx.fillStyle='#adbfcc';ctx.font='500 11px system-ui';ctx.fillText(sub,54,96);ctx.restore();};
 text(shot(t,425,428,432,434),'NO GUARANTEED COSMIC FAST-FORWARD','TIME DISTORTION DOES NOT AUTOMATICALLY GIVE AN UNLIMITED FUTURE VIEW');
 text(shot(t,434,436,447,449),'WHAT CAN REACH THE OBSERVER?','SCHEMATIC · DEPENDS ON THE BLACK HOLE, TRAJECTORY AND INCOMING LIGHT');
 text(shot(t,449,451,456,458),'THE FUTURE IS NOT AUTOMATICALLY VISIBLE','SCHEMATIC SIGNALS · NOT COMPUTED LIGHT PATHS');
 text(shot(t,458,461,466,468),'THE BLACK HOLE INFORMATION PARADOX','A QUESTION ABOUT QUANTUM EVOLUTION AND BLACK HOLES');
 text(shot(t,468,470,475,477),'QUANTUM STATES AND INFORMATION','SYMBOLIC PATTERN · NOT A LITERAL IMAGE OF INFORMATION');
 text(shot(t,477,479,482,484),'WHAT HAPPENS TO THE INFORMATION?','THE PARADOX IS NOT RESOLVED BY THIS SCHEMATIC');
 const label=(group,point,message,alpha)=>{if(alpha<=0)return;group.updateWorldMatrix(true,true);const p=group.localToWorld(new THREE.Vector3(...point)).project(camera),x=(p.x+1)*640,y=(1-p.y)*360;ctx.save();ctx.globalAlpha=alpha;ctx.font='600 10px system-ui';ctx.textAlign='center';ctx.letterSpacing='1px';ctx.fillStyle='rgba(3,10,18,.84)';ctx.fillRect(x-80,y-13,160,20);ctx.fillStyle='#d3e4ee';ctx.fillText(message,x,y);ctx.restore();};
 const access=shot(t,429,434,449,454);label(lightStudy,[.35,-1.15,0],'OBSERVER · SYMBOL',access);label(lightStudy,[-.8,1.20,0],'POSSIBLE SIGNALS',access);
 const info=shot(t,458,463,474,477);label(information,[-1.3,-.98,0],'STATE · SYMBOL',info);label(information,[1.05,-.98,0],'HORIZON ICON',info);
}
// Ninth-minute titles avoid presenting hypotheses about information as fact.
function drawNinth(t){
 const card=(a,title,sub,y=48)=>{if(a<=0)return;ctx.save();ctx.globalAlpha=a;ctx.fillStyle='rgba(3,10,18,.88)';ctx.fillRect(42,y,730,66);ctx.fillStyle='#deebf2';ctx.font='600 13px system-ui';ctx.letterSpacing='1px';ctx.fillText(title,54,y+25);ctx.fillStyle='#adbfcc';ctx.font='500 11px system-ui';ctx.fillText(sub,54,y+48);ctx.restore();};
 card(shot(t,484,486,490,492),'HAWKING RADIATION','PREDICTED QUANTUM EMISSION · SYMBOLIC PARTICLES, NOT TO SCALE');
 card(shot(t,492,493,498,500),'EVAPORATION OVER VAST TIMESCALES','ISOLATED BLACK HOLE · ICON SIZE AND RATE ARE ILLUSTRATIVE');
 card(shot(t,500,501,505,506),'DOES INFORMATION VANISH OR LEAVE IN RADIATION?','THE ICONS DO NOT REPRESENT A SOLUTION');
 card(shot(t,506,507,512,514),'AN ACTIVE AREA OF RESEARCH','MAJOR PROGRESS · THE COMPLETE PHYSICAL ACCOUNT REMAINS DEBATED');
 card(shot(t,525,526,530,531),'RECAP · DISTORTED LIGHT','RAY-TRACED EXTERIOR MODEL · SIMPLIFIED SCHWARZSCHILD SPACETIME',630);
 card(shot(t,531,532,534,535),'RECAP · A ONE-WAY BOUNDARY','THE CROSSING IS A SCHEMATIC, NOT A SIMULATED INTERIOR VIEW',630);
 card(shot(t,535,536,538,539),'RECAP · TIME AND PERSPECTIVE','CLOCK SYMBOL IS ILLUSTRATIVE · NOT A QUANTITATIVE RATE CURVE',630);
 card(THREE.MathUtils.smoothstep(t,539,540)*(1-THREE.MathUtils.smoothstep(t,544,546)),'RECAP · TIDAL FORCES','STRETCHING DEPENDS ON THE BLACK HOLE AND TRAJECTORY',630);
}
// Ending titles are paired with the existing exterior and symbolic subject;
// no rendered background is offered as a photograph or as an interior view.
function drawFinal(t){
 const card=(a,title,sub,y=630)=>{if(a<=0)return;ctx.save();ctx.globalAlpha=a;ctx.fillStyle='rgba(3,10,18,.86)';ctx.fillRect(42,y,760,66);ctx.fillStyle='#deebf2';ctx.font='600 13px system-ui';ctx.letterSpacing='1px';ctx.fillText(title,54,y+25);ctx.fillStyle='#adbfcc';ctx.font='500 11px system-ui';ctx.fillText(sub,54,y+48);ctx.restore();};
 card(shot(t,540,541,545,547),'TIDAL FIGURE · SCHEMATIC','DEFORMATION AND ARROWS ARE ILLUSTRATIVE · NOT AN INTERIOR VIEW',48);
 card(shot(t,546,548,552,554),'THE LIMIT OF CURRENT PHYSICS','THE DEEPEST INTERIOR IS NOT A SIMULATED OR OBSERVED VIEW');
 card(shot(t,555,557,562,564),'OBSERVATIONS AND THEORY','SIMULATED EXTERIOR · THE DARK SHADOW IS NOT THE EVENT HORIZON');
 card(shot(t,564,565,568,570),'THE HORIZON STILL HIDES QUESTIONS','THE STRUCTURE OF THE DEEPEST INTERIOR REMAINS UNKNOWN');
 card(shot(t,572,574,578,579.5),'YOU DO NOT HAVE TO INVESTIGATE','THE SHIP REMAINS OUTSIDE THE HORIZON · ARTISTIC TRAJECTORY');
 card(THREE.MathUtils.smoothstep(t,579.5,580.5),'A ONE-WAY BOUNDARY','FORWARD PATHS INSIDE THE HORIZON DO NOT LEAD BACK OUT');
}
// Schematic radial null paths in Painlevé–Gullstrand coordinates for the
// non-rotating model: dr/dT = -sqrt(r_s/r) ± 1, r_s=c=1. This chart is
// pedagogical, not a simulated view from the falling spacecraft.
function drawCausalDiagram(t,alphaOverride){
 const a=alphaOverride??fade(t,157,161,190,196);if(a<=0)return;
 ctx.save();ctx.globalAlpha=a;const x=44,y=48,w=390,h=270;ctx.fillStyle='rgba(3,10,18,.90)';ctx.fillRect(x,y,w,h);ctx.strokeStyle='rgba(167,193,211,.35)';ctx.strokeRect(x+.5,y+.5,w-1,h-1);ctx.letterSpacing='1px';ctx.font='600 13px system-ui';ctx.fillStyle='#e3edf4';ctx.fillText('HORIZON CROSSING · SCHEMATIC',x+18,y+25);ctx.letterSpacing='0px';ctx.fillStyle='#9cb3c4';ctx.font='11px system-ui';ctx.fillText('RADIAL LIGHT PATHS · NON-ROTATING MODEL',x+18,y+43);
 const left=x+48,right=x+w-25,top=y+65,bottom=y+212,scale=(right-left)/2.1,hor=left+scale;
 ctx.fillStyle='rgba(73,127,162,.08)';ctx.fillRect(left,top,hor-left,bottom-top);ctx.strokeStyle='rgba(150,180,200,.24)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(left,top);ctx.lineTo(left,bottom);ctx.lineTo(right,bottom);ctx.stroke();
 ctx.setLineDash([4,4]);ctx.strokeStyle='rgba(246,196,143,.65)';ctx.beginPath();ctx.moveTo(hor,top);ctx.lineTo(hor,bottom);ctx.stroke();ctx.setLineDash([]);
 // Initial radii straddle the horizon; numerically integrate both future
 // radial null directions. Curves stop at r≈0 rather than crossing it.
 const markers=[];for(const r0 of [.76,1.,1.32,1.70])for(const outward of [true,false]){
  let r=r0;const color=outward?'rgba(255,190,113,.9)':'rgba(114,198,236,.78)',marker=1+Math.floor(((t-157)*.19+r0*.23)%1*99);ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=1.35;ctx.moveTo(left+r*scale,bottom);
  for(let j=1;j<=100;j++){const dT=.012;r+=(-Math.sqrt(1/Math.max(.001,r))+(outward?1:-1))*dT;if(r<=.02||r>=2.1)break;const px=left+r*scale,py=bottom+(top-bottom)*(j/100);ctx.lineTo(px,py);if(j===marker)markers.push([px,py,color]);}ctx.stroke();
 }
 // Moving markers indicate the future direction along each null path.
 for(const [px,py,color] of markers){ctx.fillStyle=color;ctx.beginPath();ctx.arc(px,py,2.4,0,Math.PI*2);ctx.fill();}
 ctx.fillStyle='#a3bacc';ctx.font='11px system-ui';ctx.fillText('FUTURE ↑',x+18,y+62);ctx.fillText('RADIUS →',right-58,bottom+16);ctx.fillText('INSIDE',left+14,bottom+16);ctx.fillStyle='#edbc88';ctx.fillText('HORIZON',hor-25,bottom+31);ctx.fillText('OUTGOING',x+18,y+254);ctx.fillStyle='#83d2ed';ctx.fillText('INGOING LIGHT',x+118,y+254);ctx.fillStyle='#92a7b7';ctx.fillText('NOT A VIEW INSIDE',x+250,y+254);ctx.restore();
}
const tmp=new THREE.Vector3(),look=new THREE.Vector3();
const activeInsertIds=new Set(['cockpit','oneway','tidal','clocks','elevator','control','onboard','strand','singular','theory','galaxies','state','info','evaporation','question','observatory']);
function sceneKey(t){const cut=inserts.find(t);if(cut&&activeInsertIds.has(cut[2]))return 'insert-'+cut[2];return (story.mode(t)?'story-'+story.mode(t):null)||fullLesson.mode(t)||((t>=524.04&&t<530.06)?'recap-lensing':lesson.mode(t))||'exterior';}
// Brief dip between different scenes, calculated from absolute time so a
// scrub or offline frame render matches normal playback. Captions stay legible.
function cutShade(t){const width=.14,k=sceneKey(t);let a=Math.max(0,t-width),b=Math.min(DURATION,t+width),edge=null;if(sceneKey(a)!==k){let l=a,r=t;for(let i=0;i<7;i++){const m=(l+r)/2;if(sceneKey(m)===k)r=m;else l=m;}edge=r;}else if(sceneKey(b)!==k){let l=t,r=b;for(let i=0;i<7;i++){const m=(l+r)/2;if(sceneKey(m)===k)l=m;else r=m;}edge=r;}return edge===null?0:.42*Math.max(0,1-Math.abs(t-edge)/width);}

const shot=(t,a,b,c,d)=>THREE.MathUtils.smoothstep(t,a,b)*(1-THREE.MathUtils.smoothstep(t,c,d));
function update(t,render=true){t=Math.max(0,Math.min(DURATION,t));const p=Math.min(1,t/60);
 const nextShip=t>540?shipFinal(t):t>480?shipNinth(t):t>420?shipEighth(t):t>360?shipSeventh(t):t>300?shipSixth(t):t>240?shipFifth(t):t>180?shipFourth(t):t>120?shipThird(t):t>60?shipNext(t):null;ship.position.copy(nextShip?nextShip.p:shipPath.getPoint(p));const tangent=nextShip?nextShip.v:shipPath.getTangent(p);ship.rotation.y=Math.atan2(tangent.x,tangent.z)+Math.PI;ship.rotation.z=.025*Math.sin(t*.15);
 // Ship is used only to establish a journey; each short shot has a fixed
 // attitude and a straight, deliberate trajectory rather than idle tumbling.
 const shipStart=t<7.67?0:t>=18.48&&t<24.17?18.48:t>=62.89&&t<66.4?62.89:null;
 const shipShown=shipStart!==null;ship.visible=shipShown;
 if(shipShown){const q=t-shipStart;ship.position.set(2.70+.15*q,3.75,19.40-.06*q);ship.rotation.set(0,5.112,0);}

 // Continuous formation motion: camera cuts do not restart or reposition it.
 const formation=new THREE.Vector3(-6+0.3*Math.sin(t*.05),2.5+.15*Math.sin(t*.08),-2.5).applyAxisAngle(new THREE.Vector3(0,1,0),Math.atan2(ship.position.x,ship.position.z));
 probe.position.copy(ship.position).add(formation);probe.rotation.y=Math.atan2(ship.position.x,ship.position.z)+.15*Math.sin(t*.08);
 // An authored exterior-only approach, continuous in world coordinates;
 // the moving camera never resets the traveller or the ship at a cut.
 const rAngle=Math.atan2(ship.position.x,ship.position.z);
 const travelOffset=new THREE.Vector3(-2.8+.3*Math.sin(t*.045),2+.2*Math.sin(t*.09),8-2*THREE.MathUtils.smoothstep(t,14,55)).applyAxisAngle(new THREE.Vector3(0,1,0),rAngle);
 traveller.position.copy(ship.position).add(travelOffset);
 traveller.rotation.set(.12*Math.sin(t*.13),rAngle,.20+.16*Math.sin(t*.11));
 travellerArms.forEach((arm,i)=>{let side=i?1:-1;arm.rotation.set(.12*Math.sin(t*.31+i),0,side*(.65+.11*Math.sin(t*.24+i)));});
 travellerLegs.forEach((leg,i)=>{let side=i?1:-1;leg.rotation.set(.10*Math.sin(t*.23+i),0,side*(.16+.06*Math.cos(t*.17+i)));});
 // Place the schematic subject beside the craft, feet toward the origin.
 const lateral=new THREE.Vector3(ship.position.z,0,-ship.position.x).normalize();astronaut.position.copy(ship.position).addScaledVector(lateral,2.6+1.8*shot(t,273,278,309,316)+2*shot(t,540,542.5,544.5,547.5)).add(new THREE.Vector3(0,1.2,0));const radial=astronaut.position.clone().normalize();astronaut.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),radial);
 const recapTides=shot(t,540,542.5,544.5,547.5);const tidalReveal=Math.max(THREE.MathUtils.smoothstep(t,273,278)*(1-THREE.MathUtils.smoothstep(t,309,316)),recapTides),stretch=THREE.MathUtils.smoothstep(t,289,300);astronaut.scale.setScalar(tidalReveal);human.scale.set(1-.35*stretch,1+.8*stretch,1-.35*stretch);forceGroup.scale.setScalar(THREE.MathUtils.smoothstep(t,275,280));forceGroup.children[0].position.y=1.28*(1+.8*stretch);forceGroup.children[1].position.y=-1.30*(1+.8*stretch);forceGroup.children[2].position.x=1.28*(1-.35*stretch);forceGroup.children[3].position.x=-1.28*(1-.35*stretch);
 camera.position.copy(t>540?cameraFinal(t).p:t>480?cameraNinth(t).p:t>420?cameraEighth(t).p:t>360?cameraSeventh(t).p:t>300?cameraSixth(t).p:t>240?cameraFifth(t).p:t>180?cameraFourth(t).p:t>120?cameraThird(t).p:t>60?cameraNext(t).p:camPath.getPoint(p));
 let reveal=THREE.MathUtils.smoothstep(t,4.5,10.5);look.copy(ship.position).multiplyScalar(1-.65*reveal);let fov=t<=60?44-2*Math.sin(Math.PI*p):t<=120?44+2*Math.sin(Math.PI*(t-60)/60):t<=180?44-2*Math.sin(Math.PI*(t-120)/60):t<=240?44+2*Math.sin(Math.PI*(t-180)/60):t<=300?44-2*Math.sin(Math.PI*(t-240)/60):t<=360?44+2*Math.sin(Math.PI*(t-300)/60):t<=420?44-2*Math.sin(Math.PI*(t-360)/60):t<=480?44+2*Math.sin(Math.PI*(t-420)/60):t<=540?44-2*Math.sin(Math.PI*(t-480)/60):44+2*Math.sin(Math.PI*(t-540)/60);
 // Narration-motivated continuous compositions: a side pass over the ship,
 // a chase shot, lensed-sky close-up, and an oblique disk fly-by. Blends
 // are smooth, and all positions are still in the same 3-D coordinate world.
 let side=shot(t,11,14,17,21);tmp.set(7,2.2,8).applyQuaternion(ship.quaternion).add(ship.position);camera.position.lerp(tmp,side*.8);look.lerp(ship.position,side*.82);fov=THREE.MathUtils.lerp(fov,40,side);
 let chase=shot(t,22,25,28,32);tmp.set(0,2.5,8.5).applyQuaternion(ship.quaternion).add(ship.position);camera.position.lerp(tmp,chase*.8);look.lerp(ship.position.clone().multiplyScalar(.55),chase*.7);fov=THREE.MathUtils.lerp(fov,42,chase);
 let question=shot(t,40,44,47,51);tmp.set(-6,3,9).applyQuaternion(ship.quaternion).add(ship.position);camera.position.lerp(tmp,question*.65);look.lerp(ship.position.clone().multiplyScalar(.65),question*.7);fov=THREE.MathUtils.lerp(fov,40,question);
 let lens=shot(t,64,70,96,103);camera.position.multiplyScalar(1-.25*lens);look.multiplyScalar(1-.85*lens);fov=THREE.MathUtils.lerp(fov,33,lens);
 let diskShot=shot(t,106,111,131,137);camera.position.multiplyScalar(1-.18*diskShot);camera.position.y+=3*diskShot;look.multiplyScalar(1-.72*diskShot);fov=THREE.MathUtils.lerp(fov,38,diskShot);
 const observer=shot(t,206,210,220,225);look.lerp(relay.position,observer*.94);
 const aboard=THREE.MathUtils.smoothstep(t,229,236)*(1-THREE.MathUtils.smoothstep(t,252,260));look.lerp(ship.position.clone().add(new THREE.Vector3(0,.65,0)),aboard*.75);
 const tidalShot=Math.max(THREE.MathUtils.smoothstep(t,276,283)*(1-THREE.MathUtils.smoothstep(t,309,316)),recapTides*.82);tmp.crossVectors(radial,new THREE.Vector3(0,1,0)).normalize().multiplyScalar(7.5).add(astronaut.position).add(new THREE.Vector3(0,1.3,0));camera.position.lerp(tmp,tidalShot*.88);look.lerp(astronaut.position,tidalShot*.96);fov=THREE.MathUtils.lerp(fov,38,tidalShot);
 const compare=shot(t,314,319,341,346);ship.updateMatrixWorld(true);const compareCenter=comparison.getWorldPosition(new THREE.Vector3());tmp.copy(camera.position).sub(compareCenter).normalize().multiplyScalar(8.8).add(compareCenter);camera.position.lerp(tmp,compare*.70);look.lerp(compareCenter,compare*.95);fov=THREE.MathUtils.lerp(fov,40,compare);
 const futureShot=shot(t,405,410,420,425);const futureCenter=ship.position.clone().add(new THREE.Vector3(0,2.8,0));tmp.copy(camera.position).sub(futureCenter).normalize().multiplyScalar(10).add(futureCenter);camera.position.lerp(tmp,futureShot*.60);look.lerp(futureCenter,futureShot*.9);fov=THREE.MathUtils.lerp(fov,40,futureShot);
 const accessShot=shot(t,429,434,449,454),infoShot=THREE.MathUtils.smoothstep(t,458,463)*(1-THREE.MathUtils.smoothstep(t,510,515));const schematicCenter=ship.position.clone().add(new THREE.Vector3(0,2.8,0));const guide=Math.max(accessShot,infoShot);tmp.copy(camera.position).sub(schematicCenter).normalize().multiplyScalar(10).add(schematicCenter);camera.position.lerp(tmp,guide*.52);look.lerp(schematicCenter,guide*.65);fov=THREE.MathUtils.lerp(fov,40,guide);
 // Keep the existing authored camera track, but omit extra toy-like crew and probe.
 probe.visible=false;traveller.visible=false;
 const worldCut=applyWorldCut(t,camera,look,ship,astronaut,relay,probe,traveller);if(worldCut)fov=worldCut.fov;
 // Hold the camera steady while the vehicle is visible. In other exterior
 // shots look at the hole, not at a hidden ship or probe.
 if(shipShown){camera.position.set(14.1,9.7,35.8);look.set(0,0,0);fov=33;}
 else {let a=-.20+t*.013;camera.position.set(33*Math.sin(a),7,33*Math.cos(a));look.set(0,0,0);fov=36;}

 camera.lookAt(look);camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();uni.cameraWorld.value.copy(camera.matrixWorld);uni.cameraPositionWorld.value.copy(camera.position);uni.tanHalfFov.value=Math.tan(THREE.MathUtils.degToRad(camera.fov)/2);uni.clock.value=t;
 // Rotate the illustrative figure around the radial axis to expose its
 // face and the transverse arrows to the camera, without changing 'up'.
 const localView=camera.position.clone().sub(astronaut.position).applyQuaternion(astronaut.quaternion.clone().invert());const figureYaw=Math.atan2(localView.x,localView.z);human.rotation.y=figureYaw;forceGroup.rotation.y=figureYaw;
 const recapClock=shot(t,534,535.5,539,542);clock3d.scale.setScalar(Math.max(THREE.MathUtils.smoothstep(t,226,232)*(1-THREE.MathUtils.smoothstep(t,254,260)),recapClock));clock3d.quaternion.copy(ship.quaternion).invert().multiply(camera.quaternion);clockHand.rotation.z=-(t-225)*Math.PI/30;
 comparison.scale.setScalar(compare);comparison.quaternion.copy(ship.quaternion).invert().multiply(camera.quaternion);
 future.scale.setScalar(futureShot);future.quaternion.copy(ship.quaternion).invert().multiply(camera.quaternion);futureIcons[1].rotation.z=(t-405)*.10;
 lightStudy.scale.setScalar(accessShot);lightStudy.quaternion.copy(ship.quaternion).invert().multiply(camera.quaternion);lightPackets.forEach((packet,j)=>packet.position.copy(lightPaths[j].getPoint(((t-430)*.12+j*.27)%1<0?0:((t-430)*.12+j*.27)%1)));
 information.scale.setScalar(infoShot);information.quaternion.copy(ship.quaternion).invert().multiply(camera.quaternion);const approach=THREE.MathUtils.smoothstep(t,475,480);bits.forEach((bit,j)=>{const x=-1.8+(j%6)*.20,y=.42-Math.floor(j/6)*.23;bit.position.set(THREE.MathUtils.lerp(x,.48,approach*.65),y*(1-.55*approach),.06*Math.sin(t*.6+j));bit.rotation.set(t*.18+j,t*.11+j*.2,0);bit.scale.setScalar(1-THREE.MathUtils.smoothstep(t,480,484));});
 const evaporation=THREE.MathUtils.smoothstep(t,492,500),radius=1-.72*evaporation;horizonIcon.scale.setScalar(.57*radius);horizonRim.scale.setScalar(.58*radius);
 const radiation=shot(t,485,489,506,511);hawkingPackets.forEach((packet,j)=>{const a=j*2.399963,phase=(((t-485)*.14+j*.127)%1+1)%1,d=.42+.95*phase;packet.position.set(1.05+Math.cos(a)*d,Math.sin(a)*d,.08*Math.sin(j*1.7));packet.scale.setScalar(.045*radiation*Math.sin(Math.PI*phase));});
 const theoryShot=Math.max(shot(t,376,380,390,394),shot(t,546,548,552,555));theory.position.copy(new THREE.Vector3(-2.3,.45,-10).applyQuaternion(camera.quaternion).add(camera.position));theory.quaternion.copy(camera.quaternion);theory.scale.setScalar(theoryShot);theory.children[0].rotation.set((t-376)*.09,(t-376)*.13,.2);theory.children[1].rotation.set((t-376)*-.11,(t-376)*.08,-.2);
 let activeSignals=0;packets.forEach((packet,j)=>{const arrival=211+j*2.4+j*j*.3,emit=arrival-(11+j*.5),u=(t-emit)/(arrival-emit);packet.visible=u>0&&u<1;if(packet.visible){activeSignals++;packet.position.copy(shipFourth(emit).p).lerp(relay.position,u);packet.material.color.setRGB(1.,Math.max(.12,.8-j*.11),Math.max(.06,1-j*.18));packet.material.opacity=Math.min(1,u*4,(1-u)*5);}});
 const pa=signalLineGeometry.attributes.position;pa.setXYZ(0,...ship.position.toArray());pa.setXYZ(1,...relay.position.toArray());pa.needsUpdate=true;signalLineMaterial.opacity=.28*shot(t,205,209,226,231);signalLine.visible=signalLineMaterial.opacity>.001;
 const legacy=inserts.find(t),legacyActive=legacy&&activeInsertIds.has(legacy[2]);
 if(render){
  // The minute and the later models are independent conceptual cutaways.
  // Recap lensing reuses the same animated paths, not a new simulation.
  const recapLens=t>=524.04&&t<530.06,lessonTime=recapLens?90.85+(t-524.04)*.9:t;
  const storyTeaching=!legacyActive&&story.render(t),fullTeaching=!legacyActive&&!storyTeaching&&fullLesson.render(t),teaching=!legacyActive&&!storyTeaching&&!fullTeaching&&lesson.render(lessonTime);
  if(legacyActive){inserts.render(t);ctx.clearRect(0,0,1280,720);ctx.save();ctx.fillStyle='#a9c6d3';ctx.font='500 13px system-ui';ctx.textAlign='left';ctx.fillText(({cockpit:'FLIGHT DECK · IMAGINED',oneway:'ONE-WAY BOUNDARY · SCHEMATIC',tidal:'TIDAL FORCES · SCHEMATIC',clocks:'TWO CLOCKS · ILLUSTRATIVE',elevator:'A METAPHOR · NOT A BLACK-HOLE INTERIOR',info:'HAWKING RADIATION · SYMBOLIC',evaporation:'ISOLATED HOLE · TIME EXAGGERATED',question:'INFORMATION · OPEN QUESTION',control:'DISTANT OBSERVER · IMAGINED',onboard:'LOCAL CLOCK · ILLUSTRATIVE',strand:'TIDAL DEFORMATION · SCHEMATIC',singular:'CLASSICAL MODEL · NOT AN OBSERVED INTERIOR',theory:'THE DEEPEST INTERIOR IS UNKNOWN',galaxies:'IMAGINED COSMIC FUTURE · NOT A PREDICTION',state:'PHYSICAL STATE · SYMBOLIC',observatory:'OBSERVATION · IMAGINED COMPOSITE'})[legacy[2]],45,65);ctx.restore();}
  else if(storyTeaching){ctx.clearRect(0,0,1280,720);story.labels(ctx,t);}
  else if(fullTeaching){ctx.clearRect(0,0,1280,720);fullLesson.labels(ctx,t);}
  else if(teaching){ctx.clearRect(0,0,1280,720);lesson.labels(ctx,lessonTime);}
  else{renderer.setRenderTarget(target);renderer.clear();renderer.render(rayScene,screenCamera);renderer.setRenderTarget(null);renderer.clear();renderer.render(screenScene,screenCamera);renderer.clearDepth();renderer.render(world,camera);ctx.clearRect(0,0,1280,720);
   if(t>=129.3&&t<138){ctx.save();ctx.font='500 13px system-ui';ctx.textAlign='center';ctx.fillStyle='#a8c5d2';ctx.fillText('Illustrative quiet hole · disk dimmed for the story',640,150);ctx.restore();}
   if(t>=111.82&&t<114.21){ctx.save();ctx.font='600 17px system-ui';ctx.textAlign='center';ctx.fillStyle='#f9dfb8';ctx.fillText('ACCRETION DISK · HOT GAS',640,150);ctx.restore();}
  }
  const shade=cutShade(t);if(shade>0){ctx.save();ctx.fillStyle=`rgba(1,5,12,${shade})`;ctx.fillRect(0,0,1280,720);ctx.restore();}
  drawCaptions(t);
 }
 window.completeStudyInspect={time:t,worldShot:worldCut?.id||null,worldLayout:worldCut?.layout||null,insert:inserts.find(t)?.[2]||null,caption:captionsEnabled?captions.find(c=>t>=c.start&&t<c.end)?.text||null:null,camera:camera.position.toArray(),rotation:camera.quaternion.toArray(),ship:ship.position.toArray(),probe:probe.position.toArray(),traveller:traveller.position.toArray(),shipYaw:ship.rotation.y,shipRoll:ship.rotation.z,shipVisible:ship.visible,teaching:sceneKey(t),fov:camera.fov,diagramAlpha:fade(t,157,161,190,196),observer,aboard,activeSignals,side,lens,diskShot,shadowStudy:shot(t,22,25,32,35),relayScreen:relay.position.clone().project(camera).toArray(),shipScreen:ship.position.clone().project(camera).toArray(),astronaut:astronaut.position.toArray(),astronautUp:new THREE.Vector3(0,1,0).applyQuaternion(astronaut.quaternion).toArray(),astronautScreen:astronaut.position.clone().project(camera).toArray(),humanScale:human.scale.toArray(),tidalReveal,stretch,tidalShot,clockCompare:fade(t,247,250,257,260),compare,compareScreen:compareCenter.clone().project(camera).toArray(),unknown:THREE.MathUtils.smoothstep(t,344,350)*(1-THREE.MathUtils.smoothstep(t,400,405)),futureShot,theoryShot,accessShot,infoShot,radiation,evaporation,recapClock,recapTides,recapCausal:shot(t,530,531.5,534,535.5),schematicScreen:schematicCenter.clone().project(camera).toArray(),futureScreen:futureCenter.clone().project(camera).toArray()};}
window.completeStudyPose=t=>{update(t,false);return window.completeStudyInspect;};
const composite=document.createElement('canvas');composite.width=1280*renderScale;composite.height=720*renderScale;const cctx=composite.getContext('2d');
window.completeStudyCapture=(t,quality=.92)=>{update(t);cctx.clearRect(0,0,composite.width,composite.height);cctx.drawImage(canvas,0,0);cctx.drawImage(overlay,0,0);return composite.toDataURL('image/jpeg',quality);};
const audio=new Audio('./exports/black-hole-voice-score-sfx.mp3?v=sfx01'),play=document.querySelector('#play'),seek=document.querySelector('#seek'),time=document.querySelector('#time');audio.preload='metadata';window.fullAudio=audio;
function fmt(t){return `${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;}
function draw(t){t=Math.max(START,Math.min(END,t));update(t);seek.value=t;time.textContent=`${fmt(t)} / 9:41`;window.fullState={time:t,caption:captionsEnabled?captions.find(c=>t>=c.start&&t<c.end)?.text||null:null,mode:window.completeStudyInspect.teaching};return window.fullState;}
let raf;function tick(){if(audio.ended||audio.currentTime>=END-.01){audio.pause();audio.currentTime=END;draw(END);return;}draw(audio.currentTime);if(!audio.paused)raf=requestAnimationFrame(tick);}
play.onclick=async()=>{if(audio.paused){if(audio.currentTime>=END-.05)audio.currentTime=0;try{await audio.play();}catch(e){play.textContent='Play';console.error(e);}}else audio.pause();};
audio.onplay=()=>{play.textContent='Pause';cancelAnimationFrame(raf);tick();};audio.onpause=()=>{play.textContent='Play';cancelAnimationFrame(raf);draw(audio.currentTime);};seek.oninput=()=>{audio.currentTime=Number(seek.value);draw(audio.currentTime);};document.querySelector('#chapter').onchange=e=>{seek.value=e.target.value;seek.oninput();};document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.pause();});captionButton.onclick=()=>{captionsEnabled=!captionsEnabled;captionButton.textContent=captionsEnabled?'Captions: on':'Captions: off';captionButton.setAttribute('aria-pressed',String(captionsEnabled));draw(Number(seek.value));};window.fullDraw=draw;window.fullReady=true;draw(0);
