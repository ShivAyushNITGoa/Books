// A continuous procedural 3D Art Deco noir world. All motion is absolute-time
// based; no reference photos, image plates, external models or AI frames are used.
import {THREE,run,rng,renderer} from 'engine/core.js';
import {solveTwoBone,gaitAt} from './kinematics.mjs';
import {expandWorld} from './world-extension.mjs';
const P=window.__animationsProject, scene=new THREE.Scene(), rand=rng(642008);
// Approximate speech anchors come from recognition of the original takes and
// are projected by pace-map onto the existing audio clock. They are not
// manually verified word alignments.
const speech=window.__madoffSync.anchors,cue=(id)=>speech[id].source;
const camera=new THREE.PerspectiveCamera(48,P.width/P.height,.08,400);
const stage={scene,camera,mood:{paint:false},moodName:'night',frame(){}};
renderer.shadowMap.enabled=false;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
scene.background=new THREE.Color(0x111d29);scene.fog=new THREE.FogExp2(0x172230,.013);
const hemi=new THREE.HemisphereLight(0xc3cfdf,0x443226,1.6);scene.add(hemi);
const key=new THREE.DirectionalLight(0xffd49c,2.2);key.position.set(-4,9,12);scene.add(key);
const goldLight=new THREE.PointLight(0xffc577,32,19,1.4);goldLight.position.set(-3,5,4);scene.add(goldLight);
const redLight=new THREE.PointLight(0xd82d26,0,28,1.2);redLight.position.set(3,5,1);scene.add(redLight);
const blueLight=new THREE.PointLight(0x4686bc,5,24,1.3);blueLight.position.set(0,6,-4);scene.add(blueLight);
const mat=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.7,...extra});
const wall=mat(0x273b40), floorMat=mat(0x3d3029,{roughness:.35,metalness:.15}), trim=mat(0xc19a54,{metalness:.65,roughness:.32}), darkWood=mat(0x453127), deskTop=mat(0x61402c,{metalness:.15,roughness:.35}), black=mat(0x141d23), ivory=mat(0xd6c8a4), glass=new THREE.MeshPhysicalMaterial({color:0xb9d6d4,transparent:true,opacity:.12,roughness:.05,metalness:.05,side:THREE.DoubleSide,depthWrite:false});
const boxG=new THREE.BoxGeometry(1,1,1),sphereG=new THREE.SphereGeometry(1,16,12),cylG=new THREE.CylinderGeometry(1,1,1,10);
function shape(geometry,material,x,y,z,sx=1,sy=1,sz=1,parent=scene){const o=new THREE.Mesh(geometry,material);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;}
function box(m,x,y,z,sx,sy,sz,parent=scene){return shape(boxG,m,x,y,z,sx,sy,sz,parent);}
function ball(m,x,y,z,sx,sy,sz,parent=scene){return shape(sphereG,m,x,y,z,sx,sy,sz,parent);}
function cylinder(m,x,y,z,sx,sy,sz,parent=scene){return shape(cylG,m,x,y,z,sx,sy,sz,parent);}
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const lerp=(a,b,t)=>a+(b-a)*t;
// Connected office interior, wall opening and skyline beyond the same window.
box(floorMat,0,-.16,0,15,.32,17);
// A real floor continues through the arrest doorway into the corridor.
box(floorMat,-5.65,-.16,-10,2.15,.32,5);
for(let x=-7;x<=7;x+=1.4)box(mat(0x7a6444,{metalness:.4}),x,.004,0,.018,.012,16);
for(let z=-8;z<=8;z+=1.4)box(mat(0x7a6444,{metalness:.4}),0,.005,z,14,.012,.018);
// Back wall has an actual opening, not a composited background.
// Split the back-left wall around a real doorway for the agents.
box(wall,-7.05,3.3,-7.25,.9,6.6,.3);box(wall,-4.25,3.3,-7.25,.9,6.6,.3);box(wall,-5.65,5.5,-7.25,2.0,2.2,.3);
box(wall,5.65,3.3,-7.25,3.7,6.6,.3);
box(wall,0,.85,-7.25,7.7,1.7,.3);box(wall,0,6.05,-7.25,7.7,1.1,.3);
box(wall,-7.35,3.3,0,.3,6.6,14);box(wall,7.35,3.3,0,.3,6.6,14);
// Ceiling and an open front doorway keep the office an architectural space
// instead of a roofless set, while leaving the authored camera corridor clear.
box(mat(0x344345),0,6.72,0,15,.24,16.9);
for(const x of [-7.02,7.02])box(wall,x,3.3,8.25,.65,6.6,.3);
box(wall,0,6.17,8.25,13.5,.86,.3);
for(let x of [-3.9,-1.95,0,1.95,3.9])box(trim,x,3.8,-7.06,.09,4.25,.12);
for(let y of [1.75,3.8,5.9])box(trim,0,y,-7.06,7.95,.09,.12);
box(glass,0,3.83,-7.13,7.72,4.0,.02);
// Exterior facade surrounds the actual opening; retreating through the window
// reveals the office as one lit floor within the same building.
const facade=mat(0x29383c),facadeGlass=mat(0x1d3035,{metalness:.25,roughness:.25});
box(facade,0,13.5,-7.65,15,13.8,.35);box(facade,0,-2.5,-7.65,15,5,.35);
for(let y of [8,10,12,14,16,18])for(let x of [-5.5,-3.7,-1.85,0,1.85,3.7,5.5])box(facadeGlass,x,y,-7.86,1.2,1.25,.035);
for(let x of [-6.7,-5.8,5.8,6.7])box(trim,x,3.3,-7.06,.06,6.6,.1);
box(trim,0,6.45,-7.02,14.5,.12,.14);box(trim,0,.4,-7.02,14.5,.10,.14);
// Repeating Deco columns, wall ornaments, and brass ceiling strips.
for(let x of [-7.12,7.12])for(let z of [-5,-1,3,7]){
 box(trim,x,3.2,z,.12,6.4,.14);box(trim,x,5.8,z,.32,.08,.5);
}
for(let z of [-4,1,6]){
 box(trim,0,6.55,z,14,.08,.08);
 // Suspended, supported practical fixtures provide warm highlights.
 cylinder(trim,0,6.38,z,.035,.3,.035);box(mat(0xffe2b4,{emissive:0x8b633a,emissiveIntensity:.4}),0,6.18,z,1.15,.09,.33);
}
// Built-in shelving and books add parallax without entering the central aisle.
for(const z of [-3.7,.3,4.3]){
 box(darkWood,-7.08,2.1,z,.45,4.1,1.6);
 for(let y=.45;y<4;y+=.55){box(trim,-6.82,y,z,.06,.035,1.48);for(let k=0;k<6;k++){const book=box(mat([0x695242,0x55645c,0x6a6048][k%3]),-6.79,y+.19,z-.63+k*.22,.09,.36,.18);book.rotation.x=(k%3-1)*.04;}}
}
// A door opening on the back-left (stylised glass panels and brass outlines).
const door=new THREE.Group();door.position.set(-5.65,0,-7.0);scene.add(door);
const doorPanels=[];
for(const side of [-1,1]){
 const panel=new THREE.Group();panel.position.x=side*.55;door.add(panel);doorPanels.push({side,panel});
 box(glass,0,2.2,0,1.08,4.4,.05,panel);for(const x of [-.55,.55])box(trim,x,2.2,.05,.07,4.4,.08,panel);
 for(const y of [.05,4.4])box(trim,0,y,.05,1.1,.07,.08,panel);box(trim,-side*.12,2.2,.1,.05,.55,.05,panel);
}
// City is physical geometry outside the window and shares the same 3D scene.
const city=new THREE.Group();scene.add(city);const cityM=[mat(0x253643),mat(0x314450),mat(0x1c303a)],winM=new THREE.MeshBasicMaterial({color:0xf3cb88});
const windowPositions=[];
for(let i=0;i<48;i++){
 let x=(rand()-.5)*40,z=-15-rand()*40,h=4+rand()*17,w=1.5+rand()*3;
 // Clear a corridor for the retreating camera while retaining a city either side.
 if(z>-27&&Math.abs(x)<5)x=x<0?-5-w:5+w;
 box(cityM[i%3],x,h/2,z,w,h,w*.7,city);
 for(let y=1;y<h-1;y+=1.5)for(let dx=-w*.28;dx<=w*.29;dx+=w*.28){
  if(rand()<.52)windowPositions.push([x+dx,y,z+w*.36]);
 }
}
// A central tower provides an identifiable destination for the window-to-city
// move; it is outside the camera corridor and belongs to the same city mesh.
box(cityM[1],-4.2,5,-22,2.2,10,2,city);
for(let y=1.4;y<9.5;y+=1.35)for(const x of [-.75,-.38,0,.38,.75])windowPositions.push([x-4.2,y,-20.985]);
const windows=new THREE.InstancedMesh(boxG,winM,windowPositions.length),windowDummy=new THREE.Object3D();
windowPositions.forEach(([x,y,z],i)=>{windowDummy.position.set(x,y,z);windowDummy.scale.set(.16,.35,.025);windowDummy.updateMatrix();windows.setMatrixAt(i,windowDummy.matrix);});city.add(windows);
// Sun-disc and atmospheric skyline depth (all geometry, not a plate).
const disc=shape(new THREE.CircleGeometry(4,48),new THREE.MeshBasicMaterial({color:0x9e7a4d,transparent:true,opacity:.24}),0,9,-75,1,1,1,city);
// The city boulevard and corridor are persistent, connected geometry. Traffic
// is seekable and uses the same story clock as the rest of the world.
const updateDistrict=expandWorld(THREE,scene);
// Desk, drawer faces, hand lamp, ink stamp, papers, chair.
const desk=new THREE.Group();desk.position.set(0,0,.7);scene.add(desk);
box(darkWood,0,.85,0,4.6,1.7,2.3,desk);box(deskTop,0,1.76,0,5,.2,2.7,desk);
box(trim,0,1.26,1.17,4.3,.05,.05,desk);box(trim,0,.3,1.17,4.3,.05,.05,desk);
for(let x of [-1.35,0,1.35]){box(deskTop,x,.8,1.19,1.1,.7,.04,desk);cylinder(trim,x,1.02,1.22,.07,.06,.07,desk);}
const chair=new THREE.Group();chair.position.set(0,0,-1.5);scene.add(chair);
box(mat(0x5a4131),0,1.1,0,1.6,.22,1.3,chair);box(mat(0x49392e),0,1.8,-.52,1.55,1.55,.18,chair);
for(const x of [-.6,.6])for(const z of [-.45,.45])box(darkWood,x,.55,z,.12,1.1,.12,chair);
// Lamp, briefcase and manipulable cash/office objects.
const deskLamp=new THREE.Group();desk.add(deskLamp);
// Supported blotter, pen holder and filing tray for a lived-in office.
box(mat(0x344a3f),-.1,1.857,-.38,1.5,.018,1.45,deskLamp);
cylinder(darkWood,-1.08,1.98,-.55,.12,.22,.12,deskLamp);
for(let k=0;k<3;k++){const pen=cylinder(trim,-1.08+(k-1)*.045,2.18,-.55,.012,.35,.012,deskLamp);pen.rotation.z=(k-1)*.15;}
box(darkWood,1.65,1.91,.60,.86,.09,.6,deskLamp);
for(let k=0;k<3;k++)box(ivory,1.65,1.97+k*.018,.60,.7,.012,.48,deskLamp);
cylinder(trim,-1.65,1.95,-.12,.33,.1,.33,deskLamp);cylinder(trim,-1.65,2.22,-.12,.05,.48,.05,deskLamp);
const lamp=shape(new THREE.ConeGeometry(.4,.44,16),mat(0x297254,{emissive:0x113822,emissiveIntensity:.25}),-1.65,2.55,-.12,1,1,1,deskLamp);lamp.rotation.x=Math.PI;
const briefcase=new THREE.Group();desk.add(briefcase);briefcase.position.set(1.2,1.92,.05);
box(mat(0x523923),0,0,0,1.15,.3,.7,briefcase);box(trim,0,.12,.36,1,.035,.025,briefcase);
box(trim,0,.21,0,.42,.08,.08,briefcase);
// Papers and stamp share measured support heights. The old stack protruded
// through the stamp and the stamp moved with no hand touching it.
const PAPER_TOP=1.9275, STAMP_BASE=PAPER_TOP+.002;
const paperGroup=new THREE.Group();desk.add(paperGroup);
for(let i=0;i<6;i++){
 const page=new THREE.Group();page.position.set(-.15+i*.06,1.875+i*.009,-.45-i*.05);page.rotation.y=(i-2)*.035;paperGroup.add(page);
 box(ivory,0,0,0,.85,.015,1.1,page);
 for(let j=0;j<5;j++)box(mat(0x777b72),-.12,.01,-.32+j*.13,.48,.004,.012,page);
}
const ink=box(mat(0x983f32),.10,PAPER_TOP+.0008,-.65,.31,.001,.21,desk);
const stamp=new THREE.Group();desk.add(stamp);stamp.position.set(.10,STAMP_BASE,-.65);
box(darkWood,0,.06,0,.42,.12,.32,stamp);cylinder(darkWood,0,.22,0,.1,.28,.1,stamp);ball(deskTop,0,.39,0,.13,.13,.13,stamp);
const cashMat=mat(0x8d9c6b),bandMat=mat(0xc9b37d);const stacks=[];
for(let i=0;i<18;i++){
 const g=new THREE.Group();desk.add(g);box(cashMat,0,0,0,.47,.12,.22,g);box(bandMat,0,.065,0,.09,.01,.22,g);
 g.position.set(1.3+(i%3)*.45,1.95+Math.floor(i/3)*.13,-.4);stacks.push(g);
}
// Dimensional human figures: older businessman, investors, and agents.
const skin=mat(0xc8a78d),hair=mat(0xaab0a5),eye=mat(0x172126),suit=mat(0x202d35),shirt=mat(0xded8c5),tie=mat(0x8e473a),lens=mat(0x1c272b),blackShoe=mat(0x171b1e);
function person(parent,{clothes=suit,older=false,seated=false}={}){
 const g=new THREE.Group();parent.add(g);
 const body=ball(clothes,0,1.05,0,.45,.55,.29,g);
 box(shirt,0,1.38,.274,.27,.31,.018,g);
 const necktie=box(tie,0,1.19,.294,.09,.40,.024,g);necktie.rotation.z=.04;
 for(const side of [-1,1]){const lapel=box(clothes,side*.18,1.40,.29,.12,.28,.025,g);lapel.rotation.z=side*.37;}
 for(let y of [.9,1.06])ball(trim,0,y,.295,.018,.018,.012,g);
 cylinder(skin,0,1.72,0,.18,.25,.18,g);
 const head=ball(skin,0,2.02,0,.39,.49,.35,g);
 if(!older){
  const cap=shape(new THREE.SphereGeometry(1,24,12,0,Math.PI*2,0,1.1),mat(0x342b26),0,2.02,0,.40,.505,.36,g);
 }else{
  // Connected grey hair wraps the back and temples instead of detached spheres.
  const crown=shape(new THREE.SphereGeometry(1,24,12,Math.PI,Math.PI,.55,1.38),hair,0,2.02,0,.425,.50,.357,g);
 }
 ball(skin,0,1.99,.33,.075,.105,.065,g);
 for(const side of [-1,1]){
  ball(skin,side*.37,2.02,0,.09,.15,.09,g);
  ball(eye,side*.15,2.1,.322,.046,.04,.035,g);
  if(older){const frame=shape(new THREE.TorusGeometry(.09,.009,6,24),lens,side*.15,2.1,.357,1,.72,1,g);}
  const arm=new THREE.Group();arm.position.set(side*.42,1.48,0);g.add(arm);
  const sleeve=shape(new THREE.CapsuleGeometry(.12,.48,4,10),clothes,0,-.35,.04,1,1,1,arm);sleeve.rotation.z=-side*.07;
  const hand=ball(skin,0,-.73,.04,.11,.12,.10,arm);
  if(side<0)g.userData.left=arm;else {g.userData.right=arm;g.userData.rightHand=hand;}
  const leg=new THREE.Group();leg.position.set(side*.2,.7,0);g.add(leg);
  const trouser=box(clothes,0,-.35,0,.25,.7,.28,leg);const shoe=box(blackShoe,0,-.62,.12,.28,.16,.48,leg);
  const record={leg,trouser,shoe};
  if(!seated){
   leg.visible=false;record.upper=cylinder(clothes,0,0,0,.105,1,.105,g);record.lower=cylinder(clothes,0,0,0,.09,1,.09,g);
   record.knee=ball(clothes,0,0,0,.11,.11,.11,g);record.foot=box(blackShoe,0,.08,.10,.25,.16,.43,g);
  }
  if(side<0)g.userData.legLeft=record;else g.userData.legRight=record;
 }
 const mouth=shape(new THREE.TorusGeometry(.085,.009,6,16,Math.PI),lens,0,1.83,.326,1,.45,1,g);mouth.rotation.z=Math.PI;g.userData.mouth=mouth;
 if(older){box(lens,0,2.1,.355,.12,.018,.025,g);head.scale.x=.42;}
 if(!seated){const shadow=shape(new THREE.CircleGeometry(.48,24),new THREE.MeshBasicMaterial({color:0x080d0b,transparent:true,opacity:.21,depthWrite:false}),0,.008,0,1,1,1,g);shadow.rotation.x=-Math.PI/2;}
 return g;
}
// Gait is driven by distance travelled, not elapsed time. During stance the
// shoe offsets root travel; during swing it lifts and moves forward.
function walk(g,distance,moving){
 for(const [side,key] of [[-1,'legLeft'],[1,'legRight']]){
  const l=g.userData[key];if(!l.upper){l.leg.rotation.x=moving?side*.10*Math.sin(distance*9):0;continue;}
  const {z,y}=gaitAt(distance,moving,side);
  const hip=[side*.2,.7,0],ankle=[side*.2,y,z],ik=solveTwoBone(hip,ankle,.42,.42,[0,0,1]);
  setLimb(l.upper,hip,ik.joint,.105);setLimb(l.lower,ik.joint,ik.end,.09);l.knee.position.fromArray(ik.joint);l.foot.position.set(ankle[0],ankle[1],ankle[2]+.10);
 }
}
// The seated figure's feet stay at floor height as the character stands.
function bossLegs(height){for(const side of ['legLeft','legRight']){const {leg,trouser,shoe}=boss.userData[side];const length=.7+height;leg.rotation.x=0;trouser.position.y=-length/2;trouser.scale.y=length;shoe.position.y=-length+.08;}}
const boss=person(scene,{older:true,seated:true});boss.position.set(0,.53,-.9);
// A two-bone task arm reaches the stamp. Both links keep fixed lengths, while
// its hand target is the stamp grip; the stamp never animates by itself.
const stampArm=new THREE.Group();boss.add(stampArm);
const upperArm=cylinder(suit,0,0,0,.13,1,.13,stampArm),lowerArm=cylinder(suit,0,0,0,.11,1,.11,stampArm);
const armElbow=ball(suit,0,0,0,.13,.13,.13,stampArm),gripHand=ball(skin,0,0,0,.115,.11,.11,stampArm);
function setLimb(mesh,a,b,radius){const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.sub(start),length=delta.length();mesh.position.copy(start).addScaledVector(delta,.5);mesh.scale.set(radius,length,radius);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());}
let taskReachError=0,taskGripDistance=0;
const investorMats=[mat(0x55545a),mat(0x6a594a),mat(0x3f5457),mat(0x605349),mat(0x343d4d)];
const customer=person(scene,{clothes:investorMats[0]});customer.position.set(2,0,4.8);customer.rotation.y=Math.PI;
const offerArm=new THREE.Group();customer.add(offerArm);
const offerUpper=cylinder(investorMats[0],0,0,0,.12,1,.12,offerArm),offerLower=cylinder(investorMats[0],0,0,0,.10,1,.10,offerArm);
const offerElbow=ball(investorMats[0],0,0,0,.12,.12,.12,offerArm),offerHand=ball(skin,0,0,0,.11,.11,.11,offerArm);
let offerReachError=0,offerGripDistance=0;
const queue=[];for(let i=0;i<7;i++){
 const q=person(scene,{clothes:investorMats[i%investorMats.length]});q.scale.setScalar(.9);queue.push(q);
 // The requests are attached to a sleeve/hand rig and appear only in the run.
 const request=new THREE.Group();request.position.set(0,-.71,.13);q.userData.right.add(request);
 box(ivory,0,-.13,.03,.40,.47,.018,request);
 for(let j=0;j<3;j++)box(black,0,-.05-j*.09,.043,.24,.012,.005,request);
 q.userData.request=request;
}
const agents=[];for(let i=0;i<2;i++){const a=person(scene,{clothes:mat(0x202b35)});a.scale.setScalar(1.16);box(trim,.24,1.35,.28,.09,.13,.02,a);agents.push(a);}
// Attach the restraint to the hand rig, so it follows both the arm and body.
const cuffs=new THREE.Group();boss.userData.right.add(cuffs);cuffs.position.set(0,-.68,.04);
for(const x of [-.11,.11]){const c=shape(new THREE.TorusGeometry(.13,.025,8,20),mat(0xb0b7b8,{metalness:.75,roughness:.25}),x,0,0,1,1,1,cuffs);c.rotation.x=.45;}
// Two actual 3D monitor objects; charts are geometry and go dark at the reveal.
const monitors=new THREE.Group();scene.add(monitors);monitors.position.set(0,1.9,.15);
const monitorScreens=[];
for(let side of [-1,1]){
 const g=new THREE.Group();g.position.set(side*.66,0,0);g.rotation.y=side*.18;monitors.add(g);
 box(black,0,.37,0,1.05,.78,.08,g);box(mat(0x183139,{emissive:0x102c29,emissiveIntensity:.25}),0,.37,-.05,.96,.68,.02,g);
 const chart=new THREE.Group();g.add(chart);
 for(let i=0;i<8;i++){let h=.04+i*.04;box(mat(0x5bb88e,{emissive:0x1b4836}),-.38+i*.105,.1+h/2,-.067,.055,h,.02,chart);}
 monitorScreens.push(chart);cylinder(black,0,-.08,0,.035,.25,.035,g);
}
const crisisScreens=[];for(let x of [-6.4,6.4]){
 const g=new THREE.Group();g.position.set(x,4,-4.8);g.rotation.y=x<0?.45:-.45;scene.add(g);
 box(black,0,0,0,1.7,1.25,.1,g);box(mat(0x621d22,{emissive:0x9f181c,emissiveIntensity:.7}),0,0,.065,1.55,1.1,.03,g);
 for(let i=0;i<6;i++){const line=box(mat(0xe34b37,{emissive:0xad231c}),-.58+i*.2,.27-i*.11,.09,.2,.035,.02,g);line.rotation.z=-.4;}
 crisisScreens.push(g);
}
// A 3D circular cash-flow machine occupies the same office, visible only in diagram shots.
const mechanism=new THREE.Group();mechanism.position.set(0,3.65,1.1);scene.add(mechanism);
const ring=shape(new THREE.TorusGeometry(1.75,.13,10,72),mat(0xb5a16e,{metalness:.6}),0,0,0,1,1,1,mechanism);
const inner=shape(new THREE.TorusGeometry(1.45,.035,8,72),mat(0x648b83,{metalness:.5}),0,0,.05,1,1,1,mechanism);
const mechanismCoins=[];for(let i=0;i<22;i++){
 const coin=cylinder(mat(0xd9b460,{metalness:.65,roughness:.3}),0,0,0,.14,.055,.14,mechanism);coin.rotation.x=Math.PI/2;mechanismCoins.push(coin);
}
const ringArrows=[];
for(let a of [.3,2.4,4.5]){const ar=shape(new THREE.ConeGeometry(.2,.5,5),mat(0xd4b66a),Math.cos(a)*1.75,Math.sin(a)*1.75,.1,1,1,1,mechanism);ar.rotation.z=a;ringArrows.push({ar,angle:a});}
// Incoming and outgoing transfers are separate visible 3D routes, not implied profit.
for(const x of [-2.6,2.6]){const pipe=cylinder(trim,x,0,0,.07,1.55,.07,mechanism);pipe.rotation.z=Math.PI/2;}
const outgoing=shape(new THREE.ConeGeometry(.15,.42,8),mat(0xd4b66a),3.35,0,.04,1,1,1,mechanism);outgoing.rotation.z=-Math.PI/2;
// A tabletop exhibit and two supported trays make the source and
// destination of transfers legible.
// The center stays open: this is a physical metaphor, not a trading model.
const exhibitSupport=new THREE.Group();mechanism.add(exhibitSupport);
// The loop is mounted on the desktop, not through the desk; side trays have
// their own floor-to-tray pedestals. Positions account for the .92 scale.
box(darkWood,0,-1.867,-.25,2.75,.14,.75,exhibitSupport);
box(trim,0,-1.785,-.25,2.6,.035,.70,exhibitSupport);
for(const side of [-1,1]){
 box(trim,side*1.1,-1.57,-.14,.12,.42,.16,exhibitSupport);
 const tray=new THREE.Group();tray.position.set(side*3.45,-.60,.08);exhibitSupport.add(tray);
 box(darkWood,0,0,0,1.15,.12,.65,tray);box(trim,0,.08,.28,1.15,.10,.05,tray);
 for(const x of [-.52,.52])box(trim,x,.08,0,.05,.10,.58,tray);
 box(darkWood,side*3.45,-2.31,.08,.18,3.30,.18,exhibitSupport);
 box(darkWood,side*3.45,-3.917,.08,.8,.10,.7,exhibitSupport);
}
// Pointers identify flow direction at the entry as well as the exit.
const incoming=shape(new THREE.ConeGeometry(.15,.42,8),mat(0xd4b66a),-2.12,0,.04,1,1,1,mechanism);incoming.rotation.z=-Math.PI/2;
const transfers=[];for(let i=0;i<9;i++){const c=cylinder(mat(0x9bd0a3,{emissive:0x204f32,emissiveIntensity:.3}),0,0,.15,.1,.05,.1,mechanism);c.rotation.x=Math.PI/2;transfers.push(c);}
// Two investor silhouettes physically anchor the incoming and outgoing flows.
const flowPeople=[];
for(const side of [-1,1]){
 const g=new THREE.Group();mechanism.add(g);g.position.set(side*3.55,-.55,.05);g.scale.setScalar(.35);
 const actor=person(g,{clothes:investorMats[side<0?2:3]});walk(actor,0,false);flowPeople.push(g);
}
// Two pipe segments peel apart when withdrawals overwhelm the system.
const fracture=new THREE.Group();mechanism.add(fracture);
const brokenPieces=[];
for(const side of [-1,1]){const arc=shape(new THREE.TorusGeometry(1.75,.13,10,36,Math.PI),mat(0xb5a16e,{metalness:.6}),0,0,0,1,1,1,fracture);arc.rotation.z=side<0?Math.PI/2:-Math.PI/2;brokenPieces.push({arc,side,base:arc.rotation.z});}
// A separate falling-market chart sits on the office side wall, still in this world.
const marketBoard=new THREE.Group();marketBoard.position.set(4,3.9,-6.85);scene.add(marketBoard);
box(black,0,0,0,3.7,2.5,.12,marketBoard);box(mat(0x36151b,{emissive:0x36090a,emissiveIntensity:.4}),0,0,.08,3.5,2.3,.03,marketBoard);
const fallPoints=[[-1.45,.7],[-1,.45],[-.65,.55],[-.2,.02],[.15,.14],[.6,-.44],[1.12,-.38],[1.45,-.88]];
const fallingBars=[];
for(let i=0;i<fallPoints.length-1;i++){const [x,y]=fallPoints[i],[xx,yy]=fallPoints[i+1],dx=xx-x,dy=yy-y;const bar=box(mat(0xe64b3a,{emissive:0x9b1915,emissiveIntensity:.7}),(x+xx)/2,(y+yy)/2,.12,Math.hypot(dx,dy),.07,.04,marketBoard);bar.rotation.z=Math.atan2(dy,dx);fallingBars.push(bar);}
// Loose account pages that visibly advance toward the lens, with no invented numbers.
const flyingPages=[];
for(let i=0;i<11;i++){
 const p=new THREE.Group();scene.add(p);box(ivory,0,0,0,.83,1.1,.022,p);
 for(let k=0;k<5;k++)box(mat(0x777f79),-.08,.3-k*.12,.018,.46,.018,.005,p);
 for(let k=0;k<5;k++)box(mat(0x819876),-.26+k*.11,-.35+k*.05,.018,.06,.07+k*.035,.006,p);
 flyingPages.push(p);
}
// A desk-level statement insert makes the invented account growth visible.
// It is schematic, without fabricated balances or an implied real trade.
const ledger=new THREE.Group();scene.add(ledger);ledger.position.set(0,1.875,.38);
box(ivory,0,0,0,1.7,.018,1.45,ledger);
for(let j=0;j<4;j++)box(mat(0x788078),-.35,.012,-.50+j*.14,.7,.004,.012,ledger);
const ledgerBars=[];for(let j=0;j<6;j++){
 const bar=box(mat(0x519970),.04+j*.14,.015,.47,.085,.007,.05,ledger);ledgerBars.push(bar);
}
const bounds=P.shots.map(s=>[s.startFrame/P.fps,s.endFrame/P.fps]);
// The audio editor preserves a mapping from fast playback time back to the
// original authored action clock. This keeps events and overlays in sync even
// where long silent gaps were removed. Camera progress uses the new shot time.
const pace=window.__madoffPace;
function sourceTime(t){
 const segments=pace.map;for(const s of segments){if(t<s.newEnd)return lerp(s.sourceStart,s.sourceEnd,Math.max(0,(t-s.newStart)/(s.newEnd-s.newStart)));}
 return pace.sourceEnd;
}
const views={
 office:[[6,4.8,10],[3.5,4,7.5],[0,1.9,0]],handoff:[[3.7,4.6,7],[2.8,4.2,5.7],[1,1.8,1]],stamp:[[-1.15,3.25,4.25],[1.8,3.35,4.5],[.4,2,.9]],wealth:[[2.2,3.8,6],[.9,3.4,5],[.7,2,-.4]],
 investors:[[.9,3.4,5],[5.4,4.1,8.4],[0,1.8,1]],queue:[[6,4.8,10],[6.2,4.1,7.3],[2.7,1.8,3]],window:[[3,4.5,7],[.4,3.9,-5.4],[0,3,-20]],
 reputation:[[3,4.8,-.3],[1.4,3.2,5.8],[0,2,-1]],secret:[[5.45,3.7,6.6],[2.8,4,-1.6],[-.65,2.27,.1]],emptytrade:[[2.8,4,-1.6],[3,4.8,-.3],[-.65,2.27,.1]],
 scheme:[[2.8,4.8,3.6],[2,4.9,7],[0,3.3,.8]],inflow:[[-1.3,4.9,12],[-.6,4.5,11],[0,3.5,1]],papers:[[2,4.5,8],[.3,4.4,6],[0,3,1]],outflow:[[-.6,4.5,8],[2.4,4.5,9],[2,3.5,1]],growth:[[-1,5,11],[1,4.8,10],[0,3.3,1]],
 market:[[.9,4.45,8],[3.7,4.2,-3.6],[4,3.9,-6.8]],crisis:[[3.9,4,-4.7],[5.3,4,1.2],[3.8,1.8,3]],run:[[5.1,3.4,3],[-.5,4.8,9],[0,3.3,1]],
 confession:[[3.4,3.8,7],[1.6,3.3,5.8],[0,2,-1]],arrest:[[1.1,3,4.4],[-3.8,4.0,5],[-5.65,2.1,-7.4]],exit:[[-5.5,3.6,4],[-1.5,3.7,2.5],[-3.7,1.9,-4.1]],
 accounts:[[1,4,7],[0,4,4],[0,3,0]],amount:[[0,4.5,6],[0,4,5],[0,3,0]],sentence:[[1,4,7],[0,4,6],[0,2,0]],
 empty:[[3.8,4,7],[2.5,3.8,6],[0,1.9,-1.3]],pullback:[[3.6,4,-5.4],[2.8,6.5,-16],[0,2,-1.4]]
};
// Story inserts cut closer to the action without creating a second world. The
// role table keeps visibility and motion tied to source time across the cuts.
const shotRole={case_close:'handoff',stamp_close:'stamp',cash_close:'investors',queue_close:'queue',city_glide:'window',reputation_side:'reputation',hollow:'scheme',deposit:'inflow',ledger:'papers',payout:'outflow',orbit:'growth',supply:'inflow',market_detail:'market',withdrawal:'crisis',fracture_detail:'run',confession_close:'confession',papers_close:'accounts',empty_wide:'empty'};
Object.assign(views,{
 case_close:[[-1.8,3.8,5.3],[-1.15,3.25,4.25],[1.2,2.12,1.5]],
 stamp_close:[[2.5,3.3,4.8],[1.65,2.95,3.9],[.1,2.15,.05]],
 cash_close:[[4.8,3.5,5.1],[3.55,3.15,4.15],[1.75,2.35,.3]],
 queue_close:[[6.15,4,8.0],[5.45,3.7,6.6],[3.9,1.85,3.3]],
 city_glide:[[.4,3.9,-5.4],[2.8,4.8,3.6],[0,3.4,-24]],
 reputation_side:[[-3.1,3.7,6.2],[-2.1,3.25,5],[0,2.3,-.9]],
 hollow:[[0,4.5,10],[.35,4.25,8],[0,3.65,1.1]],
 deposit:[[2,4.9,7],[-.6,4.5,8],[-2.5,3.65,1.1]],
 ledger:[[2.6,4.2,4.9],[1.8,3.5,3.6],[0,1.88,.38]],
 payout:[[3.6,4.4,9],[3.1,4.25,7.7],[2.5,3.65,1.1]],
 orbit:[[-1,4.8,9],[.9,4.45,8],[0,3.65,1.1]],
 supply:[[.9,4.45,8],[-1.4,4.65,8.5],[-1,3.65,1.1]],
 market_detail:[[3.7,4.2,-3.6],[3.9,4,-4.7],[4,3.9,-6.85]],
 withdrawal:[[5.5,3.4,.5],[5.1,3.1,.9],[3.6,1.7,2.4]],
 fracture_detail:[[-1.1,4.9,9.5],[.4,4.4,8.2],[0,3.4,1.1]],
 confession_close:[[2.2,3.5,5.6],[1.1,3.0,4.4],[0,2.35,-.9]],
 papers_close:[[.3,4,5.6],[-.5,3.8,4.4],[0,3,1]],
 empty_wide:[[3.3,4,3.8],[3.6,4,-5.4],[0,2,-1.4]]
});
// Camera poses are authored at narrative beats, but the lens no longer cuts
// between them. Overlapping, ease-weighted physical camera trajectories and
// quaternion turns keep position, orientation and field of view continuous,
// even when the user seeks directly to any point on the audio clock.
const cameraArcs={office:[-.22,.12,0],handoff:[-.14,-.06,.12],stamp:[.10,.10,.08],investors:[.22,.10,0],queue:[-.16,.08,-.08],secret:[1.8,1,0],window:[.18,.12,0],reputation:[3,0,0],market:[.10,-.08,0],crisis:[.18,-.14,0],arrest:[-.12,.10,0],exit:[-.12,.06,0],pullback:[.12,.20,0]};
const poseCamera=new THREE.PerspectiveCamera();
function authoredCamera(i,time){
 const id=P.shots[i].id,role=shotRole[id]||id,[a,b]=bounds[i];
 const u=Math.max(0,Math.min(1,(time-a)/(b-a))),move=smooth(u),[from,to,target]=views[id];
 const arc=cameraArcs[id]||[0,0,0],weight=4*move*(1-move);
 poseCamera.position.set(lerp(from[0],to[0],move)+arc[0]*weight,lerp(from[1],to[1],move)+arc[1]*weight,lerp(from[2],to[2],move)+arc[2]*weight);
 if(id==='city_glide'){
  // Look out to the skyline during the NASDAQ line, then reverse through the
  // opening and travel around the right of the desk into the mechanism beat.
  const outside=[.4,4,-8.1],q=u<.38?smooth(u/.38):smooth((u-.38)/.62);
  const a=u<.38?from:outside,b=u<.38?outside:to;
  poseCamera.position.set(lerp(a[0],b[0],q),lerp(a[1],b[1],q),lerp(a[2],b[2],q));
  poseCamera.lookAt(...target);const outward=poseCamera.quaternion.clone();poseCamera.lookAt(0,3.3,1.1);
  poseCamera.quaternion.copy(outward.slerp(poseCamera.quaternion,smooth((u-.36)/.64)));
 }else if(id==='crisis'){
  // Hold on the collapsing market at the start, then turn deliberately toward
  // the people asking for withdrawals instead of whipping at the beat edge.
  const pos=poseCamera.position,from=new THREE.Vector3(4,3.9,-6.8).sub(pos).normalize(),to=new THREE.Vector3(...target).sub(pos).normalize();
  const yaw0=Math.atan2(from.x,from.z),yaw1=Math.atan2(to.x,to.z),delta=Math.atan2(Math.sin(yaw1-yaw0),Math.cos(yaw1-yaw0));
  const pitch0=Math.asin(from.y),pitch1=Math.asin(to.y),w=smooth((u-.04)/.96),yaw=yaw0+delta*w,pitch=lerp(pitch0,pitch1,w);
  poseCamera.lookAt(pos.x+Math.sin(yaw)*Math.cos(pitch),pos.y+Math.sin(pitch),pos.z+Math.cos(yaw)*Math.cos(pitch));
 }else if(id==='arrest'){
  // Anticipate the spoken "FBI agents" by turning to the real doorway, then
  // follow the agents across the room toward the businessman.
  const follow=smooth((u-.32)/.68);poseCamera.lookAt(lerp(-5.65,-1.8,follow),2.1,lerp(-7.4,-1.8,follow));
 }else if(id==='exit')poseCamera.lookAt(lerp(-1,-5.2,move),2,lerp(-1.5,-7,move));else poseCamera.lookAt(...target);
 return {position:poseCamera.position.clone(),rotation:poseCamera.quaternion.clone(),fov:['scheme','inflow','outflow','growth','run'].includes(role)?65:id==='arrest'?55:48};
}
function bridgeHalf(boundaryIndex){
 return Math.min(.7,(bounds[boundaryIndex-1][1]-bounds[boundaryIndex-1][0])*.42,(bounds[boundaryIndex][1]-bounds[boundaryIndex][0])*.42);
}
function cameraAt(time){
 const last=bounds.length-1;let i=bounds.findIndex(([a,b])=>time>=a&&time<b);if(i<0)i=time<0?0:last;
 let boundary=-1;
 if(i>0&&time<bounds[i][0]+bridgeHalf(i))boundary=i;
 else if(i<last&&time>bounds[i][1]-bridgeHalf(i+1))boundary=i+1;
 if(boundary<0)return authoredCamera(i,time);
 const center=bounds[boundary][0],half=bridgeHalf(boundary),w=smooth((time-(center-half))/(2*half));
 const left=authoredCamera(boundary-1,time),right=authoredCamera(boundary,time);
 // Choose the turn's quaternion hemisphere once at the boundary. Rechoosing
 // the shortest arc on every frame can flip a near-180-degree turn mid-move.
 const lref=authoredCamera(boundary-1,center).rotation,rref=authoredCamera(boundary,center).rotation;
 const negate=q=>q.set(-q.x,-q.y,-q.z,-q.w);
 if(left.rotation.dot(lref)<0)negate(left.rotation);
 if(right.rotation.dot(rref)<0)negate(right.rotation);
 if(lref.dot(rref)<0)negate(right.rotation);
 const dot=Math.max(-1,Math.min(1,left.rotation.dot(right.rotation))),angle=Math.acos(dot),den=Math.sin(angle);
 const blend=angle<1e-6?left.rotation.clone():new THREE.Quaternion(
  (left.rotation.x*Math.sin((1-w)*angle)+right.rotation.x*Math.sin(w*angle))/den,
  (left.rotation.y*Math.sin((1-w)*angle)+right.rotation.y*Math.sin(w*angle))/den,
  (left.rotation.z*Math.sin((1-w)*angle)+right.rotation.z*Math.sin(w*angle))/den,
  (left.rotation.w*Math.sin((1-w)*angle)+right.rotation.w*Math.sin(w*angle))/den).normalize();
 return {position:left.position.lerp(right.position,w),rotation:blend,fov:lerp(left.fov,right.fov,w)};
}
window.madoffCameraAt=(time)=>{const p=cameraAt(time);return {position:p.position.toArray(),rotation:p.rotation.toArray(),fov:p.fov};};
function update(playTime,i){
 const t=sourceTime(playTime),id=P.shots[i].id,role=shotRole[id]||id,[a,b]=bounds[i],u=Math.max(0,Math.min(1,(playTime-a)/(b-a)));
 updateDistrict(t);
 const crisis=t>=cue('year_2008')-.6&&t<85,night=t>=cue('secret')-.5;
 const p=cameraAt(playTime);camera.position.copy(p.position);camera.quaternion.copy(p.rotation);camera.fov=p.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();
 marketBoard.visible=crisis;fallingBars.forEach((bar,k)=>bar.visible=t>=cue('market_crisis')+k*.32);
 hemi.intensity=night?.85:1.6;key.intensity=night?1.1:2.2;goldLight.intensity=night?7:32;blueLight.intensity=night?11:4;redLight.intensity=crisis?26*(.7+.3*Math.sin(t*5)):0;
 crisisScreens.forEach(o=>o.visible=crisis);
 ledger.visible=id==='ledger';ledgerBars.forEach((bar,j)=>{const length=(.12+j*.085)*smooth((t-cue('statements')-.5-j*.11)/.5);bar.scale.z=length;bar.position.z=.47-length/2;});
 boss.visible=t<102&&!['emptytrade','scheme','inflow','outflow','growth','run'].includes(role);chair.visible=true;paperGroup.visible=t<120&&id!=='ledger';deskLamp.visible=t<120;
 if(id==='exit'){
  const q=smooth(u);boss.position.set(-5.45*q,.65,lerp(-.9,-8.1,q));boss.rotation.y=Math.atan2(-5.45,-7.2);bossLegs(.65);walk(boss,q*9,u>.01&&u<.99);
 }else{
  const standing=t>=cue('fbi_agents')?smooth((t-cue('arrested'))/1.2):0;boss.position.set(0,.53+standing*.12,-.9);boss.rotation.y=t<85?.05*Math.sin(t*.5):-.15*standing;bossLegs(boss.position.y);
 }
 boss.userData.mouth.scale.y=crisis||t>=85?.08:.45;
 boss.userData.left.rotation.x=.12*Math.sin(t*.8);boss.userData.right.rotation.x=.08*Math.sin(t*.7);
 const arrival=smooth((t-1)/4);customer.visible=t<15;customer.position.z=lerp(4.8,2.4,arrival);customer.userData.right.rotation.x=0;walk(customer,arrival*2.4,t>1&&t<5);
 briefcase.visible=t<28;briefcase.position.z=lerp(1.05,.65,smooth((t-5.45)/1.1));
 const offering=smooth((t-4.75)/.50)*(1-smooth((t-6.8)/.45));offerArm.visible=offering>.001;customer.userData.right.visible=!offerArm.visible;
 if(offerArm.visible){
  scene.updateMatrixWorld(true);
  const rest=customer.worldToLocal(customer.userData.rightHand.getWorldPosition(new THREE.Vector3()));
  const grip=customer.worldToLocal(briefcase.localToWorld(new THREE.Vector3(0,.22,0)));
  const target=rest.lerp(grip,offering),shoulder=[.42,1.48,0],ik=solveTwoBone(shoulder,target.toArray(),.75,.75,[0,1,0]);
  setLimb(offerUpper,shoulder,ik.joint,.12);setLimb(offerLower,ik.joint,ik.end,.10);offerElbow.position.fromArray(ik.joint);offerHand.position.fromArray(ik.end);
  offerReachError=ik.reachError;offerGripDistance=offerHand.position.distanceTo(grip);
 }else{offerReachError=0;offerGripDistance=0;}
 stamp.visible=t<15;ink.visible=t>=7.2&&t<120&&id!=='ledger';
 const held=smooth((t-6.2)/.45)*(1-smooth((t-9.15)/.5));
 const lift=smooth((t-6.75)/.3)*(1-smooth((t-8.55)/.35));
 const press=Math.min(1,(1-smooth(Math.abs(t-7.2)/.22))+(1-smooth(Math.abs(t-8.0)/.22)));
 stamp.position.y=STAMP_BASE+.14*lift*(1-press);
 stampArm.visible=held>.001;boss.userData.right.visible=!stampArm.visible;
 if(stampArm.visible){
  // Convert the physical prop grip and the resting wrist into actor-local
  // coordinates before solving; this survives boss rotation and camera seeks.
  scene.updateMatrixWorld(true);
  const rest=boss.worldToLocal(boss.userData.rightHand.getWorldPosition(new THREE.Vector3()));
  const grip=boss.worldToLocal(stamp.localToWorld(new THREE.Vector3(.20,.39,0)));
  const target=rest.lerp(grip,held),shoulder=[.42,1.48,0],ik=solveTwoBone(shoulder,target.toArray(),.59,.59,[.5,-1,0]);
  setLimb(upperArm,shoulder,ik.joint,.13);setLimb(lowerArm,ik.joint,ik.end,.11);
  armElbow.position.fromArray(ik.joint);gripHand.position.fromArray(ik.end);
  taskReachError=ik.reachError;taskGripDistance=gripHand.position.distanceTo(grip);
 }else{taskReachError=0;taskGripDistance=0;}
 stacks.forEach((g,k)=>{const drain=1-smooth((t-cue('withdrawals')-k*.04)/2.6);g.visible=t>5+k*.22&&drain>.001;g.scale.setScalar(smooth((t-5-k*.22)/.8)*drain);});
 queue.forEach((q,k)=>{
  q.visible=(t>=15+k*.7&&t<25)||(t>=cue('panic')&&t<85);const x=3.6+(k%2)*1.0,z=3+Math.floor(k/2)*1.45;
  // Customers enter the same office aisle one after another. On the return
  // they surge forward, rather than appearing as a static backdrop.
  const entry=smooth((t-(15+k*.7))/2.2),rush=crisis?smooth((t-cue('panic')-k*.15)/3):0;
  const distance=crisis?.6*rush:1.1*entry;
  q.position.set(x,0,crisis?z-.6*rush:z+1.1*(1-entry));q.rotation.y=Math.PI;
  const moving=crisis?(rush>0&&rush<1):(entry>0&&entry<1);
  q.userData.left.rotation.x=moving?.18*Math.sin(distance*8+k):.025*Math.sin(t+k);
  q.userData.right.rotation.x=moving?-.18*Math.sin(distance*8+k):-.025*Math.sin(t+k);
  q.userData.request.visible=crisis;
  walk(q,distance,moving);
 });
 agents.forEach((a,k)=>{
  a.visible=t>=cue('fbi_agents')&&t<102;const entrance=smooth((t-cue('fbi_agents')-k*.2)/2.2);
  const startX=-5.65,startZ=-7.8-k*1.6,endX=-2.75+k*1.4,endZ=-1.7+k*.2;
  if(id==='exit'){
   const q=smooth(u),destX=-5.65+(k-.5)*.3,destZ=-9.7+k*3.2,dx=destX-endX,dz=destZ-endZ,bow=k===1?-.65:0;
   a.position.set(lerp(endX,destX,q)+bow*Math.sin(Math.PI*q),0,lerp(endZ,destZ,q));a.rotation.y=Math.atan2(dx+bow*Math.PI*Math.cos(Math.PI*q),dz);
   // Integrate the curved path length so planted feet track actual root travel.
   let distance=0;const steps=12;for(let j=0;j<steps;j++){const v=q*(j+.5)/steps;distance+=Math.hypot(dx+bow*Math.PI*Math.cos(Math.PI*v),dz)*q/steps;}
   walk(a,distance,u>.01&&u<.99);
  }else{
   const dx=endX-startX,dz=endZ-startZ;a.position.set(lerp(startX,endX,entrance),0,lerp(startZ,endZ,entrance));a.rotation.y=Math.atan2(dx,dz);walk(a,Math.hypot(dx,dz)*entrance,entrance>0&&entrance<1);
  }
  a.userData.left.rotation.x=t>=cue('arrested')&&id!=='exit'?-.9:.3*Math.sin(t*3+k);a.userData.right.rotation.x=-a.userData.left.rotation.x;
 });
 const opening=id==='exit'?1:(t>=cue('fbi_agents')-.35&&t<102?smooth((t-cue('fbi_agents')+.35)*1.2):0);
 for(const {side,panel} of doorPanels)panel.position.x=side*(.55+.75*opening);
 cuffs.visible=t>=cue('arrested')&&t<102;
 // Keep the opening portrait unobscured; the inactive screens are revealed from behind.
 monitors.visible=id==='secret'||id==='emptytrade';monitorScreens.forEach(c=>c.visible=false);
 // The schematic grows and recedes on the source clock, rather than popping
 // on at a camera beat. It returns for the run and then peels apart.
 const mechFade=smooth((t-44.2)/.8)*(1-smooth((t-cue('statements')+1.4)/.8))
  +smooth((t-55.4)/.7)*(1-smooth((t-cue('year_2008')+1.3)/.7))
  +smooth((t-cue('nothing_left')+2.6)/.7)*(1-smooth((t-84.35)/.65));
 mechanism.visible=mechFade>.001;
 if(mechanism.visible){const broken=smooth((t-cue('nothing_left')+.5)/1.2);mechanism.scale.setScalar(.92*mechFade);ring.visible=broken<.01;inner.visible=broken<.3;fracture.visible=broken>.01;
  brokenPieces.forEach(({arc,side,base})=>{arc.position.set(side*broken*.55,-broken*.55,0);arc.rotation.z=base+side*broken*.38;});
  ringArrows.forEach(({ar,angle})=>{ar.visible=broken<.08;ar.position.set(Math.cos(angle)*1.75,Math.sin(angle)*1.75,.1);});
  mechanismCoins.forEach((c,k)=>{
   const drop=role==='run'?Math.max(0,t-cue('nothing_left')+.25-k*.025):0;
   const ang=(k/22)*Math.PI*2-Math.min(t,drop>0?cue('nothing_left')-.25+k*.025:t)*1.4;
   // Ballistic descent ends on the office floor; it never falls through it.
   c.position.set(Math.cos(ang)*1.75,Math.max(-3.75,Math.sin(ang)*1.75-1.4*drop*drop),.22);c.visible=true;
  });
  transfers.forEach((c,k)=>{
   const q=((t*.18+k/9)%1+1)%1;
   if(q<.25)c.position.set(lerp(-3.35,-1.75,q/.25),0,.3);
   else if(q<.75){const angle=Math.PI*(1-(q-.25)/.5);c.position.set(1.75*Math.cos(angle),1.75*Math.sin(angle),.3);}
   else c.position.set(lerp(1.75,3.35,(q-.75)/.25),0,.3);
   c.visible=!(role==='run'&&t>cue('nothing_left')-.1+k*.08);
  });}
 flyingPages.forEach((p,k)=>{p.visible=(role==='papers'&&id!=='ledger'&&k<4)||(role==='accounts'||role==='amount');if(p.visible){let q=role==='papers'?((t-51.3)*.17+k*.2)%1:((t-102)*.2+k*.13)%1;p.position.set((k%4-1.5)*.9,1.85+(k%3)*.8,lerp(.5,2.4,q));p.rotation.set(.12*Math.sin(t+k),.12*Math.cos(t+k),.1*Math.sin(t*.6+k));p.scale.setScalar(.65+q*.45);}});
}
function subjectFor(id){
 if(id==='case_close')return new THREE.Vector3(1.2,2.14,1.4);
 if(id==='city_glide')return new THREE.Vector3(0,5.8,-31.55);
 if(id==='stamp_close')return new THREE.Vector3(.1,2.23,.05);
 if(id==='cash_close')return new THREE.Vector3(1.75,2.35,.3);
 if(id==='queue_close'||id==='withdrawal'||id==='crisis')return queue[0].position.clone().add(new THREE.Vector3(0,1.75,0));
 if(id==='pullback')return new THREE.Vector3(0,2,-1.4);
 if(id==='ledger')return new THREE.Vector3(0,1.9,.38);
 if(id==='deposit')return new THREE.Vector3(-2.55,3.65,1.1);
 if(id==='payout')return new THREE.Vector3(2.55,3.65,1.1);
 if(id==='hollow'||id==='orbit')return new THREE.Vector3(0,3.65,1.1);
 if(id==='confession_close'||id==='reputation'||id==='reputation_side')return boss.position.clone().add(new THREE.Vector3(0,2,0));
 id=shotRole[id]||id;
 if(id==='window')return new THREE.Vector3(.8,4.5,-9);
 if(id==='arrest')return agents[0].position.clone().add(new THREE.Vector3(0,2.2,0));
 if(id==='exit')return boss.position.clone().add(new THREE.Vector3(0,2.0,0));
 if(id==='secret'||id==='emptytrade')return new THREE.Vector3(-.65,2.27,.03);
 if(id==='market')return new THREE.Vector3(4,3.9,-6.7);
 if(['scheme','inflow','outflow','growth'].includes(id))return new THREE.Vector3(0,5.26,1.1);
 if(id==='run')return brokenPieces[1].arc.localToWorld(new THREE.Vector3(1.75,0,.15));
 if(id==='papers'||id==='accounts'||id==='amount'){ 
  const candidates=flyingPages.filter(p=>p.visible).map(p=>({p,proj:p.position.clone().project(camera),dist:p.position.distanceTo(camera.position)})).filter(x=>Math.abs(x.proj.x)<.9&&Math.abs(x.proj.y)<.9&&x.proj.z<1).sort((a,b)=>a.dist-b.dist);
  if(candidates.length){const p=candidates[0].p.position;return p.clone().add(camera.position.clone().sub(p).normalize().multiplyScalar(.15));}
 }
 return new THREE.Vector3(0,2,-.8);
}
// The amount beat is a typographic reveal over a darkened image, not a marked
// 3D subject; the physical camera continues moving underneath it.
const shots=P.shots.map((s,i)=>({start:s.startFrame/30,end:s.endFrame/30,stage,type:'tracking',marks:s.id==='amount'?{}:{subject:{get:()=>subjectFor(s.id),size:1,caption:false}},update(t){update(t,i);}}));
function titleAt(t){
 if(t>=128)return {text:'REAL STORIES.\nEXTRAORDINARY WORLDS.',sub:''};
 if(t>=cue('years_150')&&t<120)return {text:'150 YEARS',sub:''};
 if(t>=cue('statement_total')&&t<cue('paper')+.45)return {text:'$64.8 BILLION',sub:'CLIENT STATEMENTS · INCLUDES FICTITIOUS GAINS'};
 if(t>=cue('year_2008')&&t<cue('panic'))return {text:'2008',sub:''};
 if(t>=45.15&&t<46.5)return {text:'PONZI SCHEME',sub:''};
 return {text:'',sub:''};
}
function overlay(ctx,playTime){
 const t=sourceTime(playTime),amountStart=cue('statement_total'),amountEnd=cue('paper')+.45;const w=P.width,h=P.height;ctx.save();
 const vignette=ctx.createLinearGradient(0,0,0,h);vignette.addColorStop(0,'rgba(5,10,17,.16)');vignette.addColorStop(.5,'rgba(5,10,17,0)');vignette.addColorStop(1,'rgba(5,10,17,.36)');ctx.fillStyle=vignette;ctx.fillRect(0,0,w,h);
 if(t>=amountStart&&t<amountEnd+.5){ctx.globalAlpha=.96*smooth((t-amountStart)/.22)*(1-smooth((t-amountEnd)/.5));ctx.fillStyle='#040509';ctx.fillRect(0,0,w,h);ctx.globalAlpha=1;}
 const {text,sub}=titleAt(t);
 if(text){let a=1;if(text==='$64.8 BILLION'){a=smooth((t-amountStart)/.22)*(1-smooth((t-(amountEnd-.4))/.4));}ctx.globalAlpha=a;ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor='rgba(255,180,70,.45)';ctx.shadowBlur=w*.045;ctx.fillStyle='#fff0cb';ctx.font=`800 ${Math.round(w*(text.includes('REAL STORIES')?.041:.075))}px sans-serif`;
 const lines=text.split('\n');for(let k=0;k<lines.length;k++)ctx.fillText(lines[k],w/2,h*.48+k*w*.065,w*.9);
 ctx.shadowBlur=0;if(sub){ctx.font=`600 ${Math.round(w*.019)}px sans-serif`;ctx.fillStyle='#efc790';ctx.fillText(sub,w/2,h*.55,w*.92);}
 if(text==='$64.8 BILLION'&&t>=cue('paper')-.3){ctx.strokeStyle='#131b22';ctx.lineWidth=w*.008;ctx.beginPath();ctx.moveTo(w*.43,h*.435);ctx.lineTo(w*.45,h*.47);ctx.lineTo(w*.43,h*.49);ctx.lineTo(w*.46,h*.52);ctx.stroke();}
 }
 // Caption captions are on the playback clock, not the original action clock.
 // Leave the middle free for titles and use a dark translucent backing so they
 // remain legible over both bright paper and dark exterior views.
 if(window.madoffCaptionsEnabled!==false){
  const cap=window.__madoffCaptions.cues.find(c=>playTime>=c.start&&playTime<c.end);
  if(cap){
   ctx.font=`700 ${Math.round(w*.043)}px sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';
   const max=w*.84,lines=[];let line='';
   for(const word of cap.text.split(' ')){const next=line?line+' '+word:word;if(line&&ctx.measureText(next).width>max){lines.push(line);line=word;}else line=next;}
   if(line)lines.push(line);
   const step=w*.055,boxH=lines.length*step+w*.035,top=h*.855-boxH/2;
   ctx.fillStyle='rgba(4,9,13,.83)';ctx.fillRect(w*.045,top,w*.91,boxH);
   ctx.shadowColor='rgba(0,0,0,.75)';ctx.shadowBlur=w*.006;ctx.fillStyle='#ffffff';
   lines.forEach((value,i)=>ctx.fillText(value,w*.5,top+w*.0175+step*(i+.5),max));
  }
 }
 ctx.restore();
}
window.madoffCaptionAt=t=>window.__madoffCaptions.cues.find(c=>t>=c.start&&t<c.end)?.text||'';
// Narrow interaction telemetry for regression tests; it does not claim that
// every mesh in this stylised scene has physically simulated collisions.
window.madoffSyncInspect=(playTime)=>{
 const t=sourceTime(playTime);return {sourceTime:t,title:titleAt(t),market:marketBoard.visible,monitors:monitors.visible,requests:queue.filter(q=>q.visible&&q.userData.request.visible).length,
  agents:agents.filter(a=>a.visible).length,mechanism:mechanism.visible,fracture:mechanism.visible&&fracture.visible,ledger:ledger.visible};
};
window.madoffTaskInspect=()=>{
 scene.updateMatrixWorld(true);
 const pos=(obj)=>obj.getWorldPosition(new THREE.Vector3()).toArray();
 return {stampVisible:stamp.visible,handActive:stampArm.visible,gripDistance:taskGripDistance,reachError:taskReachError,stampBase:stamp.position.y,paperTop:PAPER_TOP,handAttached:stampArm.parent===boss,
  stampArmPoints:[boss.localToWorld(new THREE.Vector3(.42,1.48,0)).toArray(),pos(armElbow),pos(gripHand)],
  offerActive:offerArm.visible,offerReachError,offerGripDistance,offerArmPoints:[customer.localToWorld(new THREE.Vector3(.42,1.48,0)).toArray(),pos(offerElbow),pos(offerHand)],
  camera:camera.position.toArray(),boss:boss.position.toArray(),agents:agents.map(a=>a.position.toArray())};
};
run({shots,overlay,captions:[],music:{on:false}});
