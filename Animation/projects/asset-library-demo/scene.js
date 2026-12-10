/**
 * Asset Library demo: a 40-second dimensional tour built only from modules in
 * Animation/asset-library. Everything is a pure function of time (window.setT),
 * so frames can be rendered or sought in any order and come out identical.
 *
 *   0 –  7.4 s  orbit      planet/globe, planet/starfield, space/satellite
 * 7.4 – 15.5 s  landscape  terrain, vegetation, water (river + ocean), atmosphere
 * 15.5 – 23  s  coast      architecture/coastal-kit, vehicles, nature/wildlife
 *  23 – 31  s   village    architecture, infrastructure, characters, effects
 *  31 – 40  s   overview and title card
 */
import * as THREE from '../../engine/vendor/three.module.js';
import {createTerrainField,fbm,smoothstep} from '../../asset-library/terrain/field.js';
import {buildTerrain} from '../../asset-library/terrain/mesh.js';
import {planVegetation} from '../../asset-library/vegetation/population.js';
import {buildVegetationInstances} from '../../asset-library/vegetation/instances.js';
import {createOcean,createRiver} from '../../asset-library/water/surfaces.js';
import {createAtmosphere} from '../../asset-library/environment/atmosphere.js';
import {createGlobe} from '../../asset-library/planet/globe.js';
import {createStarfield} from '../../asset-library/planet/starfield.js';
import {createSatellite} from '../../asset-library/space/satellite.js';
import {createBuilding} from '../../asset-library/architecture/buildings.js';
import {createLandmark} from '../../asset-library/architecture/landmarks.js';
import {createCoastalHouse,createTimberPier} from '../../asset-library/architecture/coastal-kit.js';
import {createPowerPylon,createTransformer} from '../../asset-library/infrastructure/electrical-grid.js';
import {createWoodenBoat} from '../../asset-library/vehicles/boat.js';
import {createCarrier} from '../../asset-library/vehicles/carrier.js';
import {createAirliner,createNavalFighter} from '../../asset-library/vehicles/aircraft.js';
import {createUtilityVehicle} from '../../asset-library/vehicles/utility.js';
import {createBird,createDolphin} from '../../asset-library/nature/wildlife.js';
import {createCartoonCharacter} from '../../asset-library/characters/cartoon-humanoid.js';
import {createCampfire,createParticleField} from '../../asset-library/effects/particles.js';
import {sampleKeys,orbitPosition} from '../../asset-library/camera/keyframes.js';

const W=1280,H=720,FPS=30,DUR=40;
const params=new URLSearchParams(location.search);
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,k)=>a+(b-a)*k;
const ease=k=>{k=clamp(k);return k*k*(3-2*k);};
const seg=(t,a,b)=>clamp((t-a)/(b-a));

/* ------------------------------------------------------------ renderer */
const canvas=document.getElementById('film');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(1);renderer.setSize(W,H,false);
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(48,W/H,.5,12000);scene.add(camera);
const atmo=createAtmosphere(scene,{radius:7000,fogNear:420,fogFar:2300});
const dayBackground=scene.background,worldFog=scene.fog,spaceBackground=new THREE.Color(0x02040a);
const space=new THREE.Group(),world=new THREE.Group();scene.add(space,world);

/* ------------------------------------------------------------ fonts + catalog */
try{const f=new FontFace('Inter','url(../../engine/fonts/Inter.ttf)',{weight:'100 900'});await f.load();document.fonts.add(f);}catch{}
let assetCount=46;
try{assetCount=(await (await fetch('../../asset-library/catalog.json')).json()).assets.length;}catch{}

/* ------------------------------------------------------------ space act */
/** Seam-free 3D-ish noise: average three planar fbm projections of a unit-sphere point. */
const tri=(x,y,z,k,seed,octaves)=>(fbm(x*k,y*k,{seed,octaves})+fbm(y*k+7.3,z*k,{seed:seed+1,octaves})+fbm(z*k+13.1,x*k,{seed:seed+2,octaves}))/3;
function earthMaps(){
  const w=1024,h=512,make=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
  const land=make(),cloud=make(),lg=land.getContext('2d'),cg=cloud.getContext('2d');
  const li=lg.createImageData(w,h),ci=cg.createImageData(w,h);
  for(let y=0;y<h;y++){
    const lat=(.5-y/h)*Math.PI,cy=Math.cos(lat),py=Math.sin(lat);
    for(let x=0;x<w;x++){
      const lon=x/w*Math.PI*2,px=cy*Math.cos(lon),pz=cy*Math.sin(lon);
      const n=tri(px,py,pz,3.2,77,6);
      const i=(y*w+x)*4,polar=smoothstep(.72,.93,Math.abs(py));
      let r,g,b;
      if(n>.52){const dry=smoothstep(.52,.64,n)*(1-Math.abs(py)*.4);r=lerp(70,168,dry);g=lerp(120,142,dry);b=lerp(62,92,dry);}
      else{const d=smoothstep(.3,.52,n);r=lerp(10,34,d);g=lerp(42,104,d);b=lerp(88,150,d);}
      r=lerp(r,236,polar);g=lerp(g,242,polar);b=lerp(b,246,polar);
      li.data.set([r,g,b,255],i);
      const c=tri(px,py,pz,4.6,131,5);
      ci.data.set([255,255,255,Math.round(255*smoothstep(.54,.68,c))],i);
    }
  }
  lg.putImageData(li,0,0);cg.putImageData(ci,0,0);
  const tex=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;};
  return {surface:tex(land),clouds:tex(cloud)};
}
const maps=earthMaps();
const globe=createGlobe(space,{radius:6,surfaceMap:maps.surface,cloudMap:maps.clouds,cloudOpacity:.55});
createStarfield(space,{count:2600,innerRadius:70,outerRadius:150,seed:231,size:.16,opacity:.85});
const satellite=createSatellite(space,{scale:.16});

/* ------------------------------------------------------------ terrain with a levelled village pad */
const baseField=createTerrainField({});
const VC={x:722,z:58,radius:62,blend:70};
const padHeight=Math.max(9,baseField.height(VC.x,VC.z));
const heightAt=(x,z)=>{
  const h=baseField.height(x,z),d=Math.hypot(x-VC.x,(z-VC.z)*1.15);
  return lerp(padHeight,h,smoothstep(VC.radius,VC.radius+VC.blend,d));
};
const field={
  height:heightAt,
  normal(x,z,e=.7){const dx=heightAt(x+e,z)-heightAt(x-e,z),dz=heightAt(x,z+e)-heightAt(x,z-e),l=Math.hypot(dx,2*e,dz);return [-dx/l,2*e/l,-dz/l];},
  biome(x,z){const b=baseField.biome(x,z);return {...b,height:heightAt(x,z)};},
};
const terrain=buildTerrain(world,field,{minX:-1300,maxX:1500,minZ:-760,maxZ:1000,segmentsX:260,segmentsZ:176});
const ground=(x,z,dy=0)=>Math.max(0,heightAt(x,z))+dy;
const coastX=z=>baseField.coastX(z);

const ocean=createOcean(world,{width:6400,depth:6400,segments:96,waveHeight:.55});
ocean.mesh.position.x=1500;
const riverPts=[];for(let x=-1250;x<=905;x+=24)riverPts.push([x,baseField.riverZ(x)]);
const river=createRiver(world,riverPts,{width:15,y:.95});

/* ------------------------------------------------------------ forest */
const nearPier=(x,z)=>Math.hypot(x-855,z+62)<55;
const exclusions=(x,z,b)=>
  Math.hypot(x-VC.x,(z-VC.z)*1.1)<VC.radius+22||b.beach>.5||b.coast>-6||nearPier(x,z)||baseField.riverDistance(x,z)<24||b.height<3.2;
const plan=planVegetation({
  bounds:[-900,-640,940,900],cellSize:15,seed:5150,density:.9,
  sampleBiome:(x,z)=>{const b=baseField.biome(x,z),n=field.normal(x,z);return {...b,height:heightAt(x,z),forest:Math.max(b.forest,.55),slope:1-n[1]};},
  species:[{id:'pine',weight:3},{id:'broad',weight:2},{id:'birch',weight:1}],
  slopeLimit:.32,exclude:exclusions,
});
const leaf=c=>new THREE.MeshPhongMaterial({color:c,flatShading:true,shininess:2});
const crowns={
  pine:{geometry:new THREE.ConeGeometry(.5,1,7),material:leaf('#2e5a3c'),height:9.5,width:5.2,originOffset:3+4.75},
  broad:{geometry:new THREE.IcosahedronGeometry(.5,1),material:leaf('#58803f'),height:8,width:8,originOffset:3+4},
  birch:{geometry:new THREE.IcosahedronGeometry(.5,1),material:leaf('#8aa352'),height:9,width:5,originOffset:3+4.5},
};
const forest=buildVegetationInstances(world,plan.placements,crowns,{yAt:(x,z)=>heightAt(x,z)});
const trunkGeo=new THREE.CylinderGeometry(.5,.7,1,6),trunkMat=new THREE.MeshPhongMaterial({color:'#6f5b42'});
const trunks=buildVegetationInstances(world,plan.placements.map(p=>({...p,species:'trunk'})),
  {trunk:{geometry:trunkGeo,material:trunkMat,height:4.4,width:.9,originOffset:2.2}},{yAt:(x,z)=>heightAt(x,z)});

/* ------------------------------------------------------------ village */
const put=(obj,x,z,yaw=0,dy=0)=>{obj.position.set(x,heightAt(x,z)+dy,z);obj.rotation.y=yaw;return obj;};
const solid=[];                       // objects that expose update(time)
const buildings=[
  {style:'cottage',x:-22,z:-16,yaw:.3,wall:0xd8c9a5,roof:0x8a4f3d,w:11,d:9,h:5},
  {style:'cottage',x:6,z:-26,yaw:-.2,wall:0xb9c6b0,roof:0x5f4a3b,w:10,d:8,h:4.6},
  {style:'civic',x:30,z:-6,yaw:-.5,wall:0xe3dcc7,roof:0x5d6b74,w:15,d:11,h:7},
  {style:'warehouse',x:-4,z:30,yaw:.1,wall:0x9aa4a0,roof:0x40505a,w:18,d:11,h:7},
];
for(const b of buildings){
  const bd=createBuilding(world,{style:b.style,width:b.w,depth:b.d,height:b.h,wallColor:b.wall,roofColor:b.roof,porch:b.style==='cottage'});
  put(bd.root,VC.x+b.x,VC.z+b.z,b.yaw);
}
const windmill=createLandmark(world,{type:'windmill',scale:2.2});put(windmill.root,VC.x-44,VC.z+20,.5);solid.push(windmill);
put(createLandmark(world,{type:'water-tower',scale:1.4}).root,VC.x-38,VC.z-34,0);
put(createLandmark(world,{type:'watchtower',scale:1.2}).root,VC.x+50,VC.z+30,.4);
put(createLandmark(world,{type:'solar-array',scale:1.3}).root,VC.x+34,VC.z+36,-.2);
put(createLandmark(world,{type:'shipping-container',scale:1.2}).root,VC.x+4,VC.z+48,.15);
put(createTransformer(world,{cutaway:true}).root??new THREE.Object3D(),VC.x-14,VC.z+12,0);

/* power line: pylons across the pad edge, conductors drawn as simple catenaries */
const pylonSpots=[[-120,-90],[-60,-70],[0,-76],[60,-66],[118,-52]].map(([dx,dz])=>[VC.x+dx,VC.z+dz-24]);
const pylons=pylonSpots.map(([x,z])=>{const p=createPowerPylon(world,{height:15});p.position.set(x,heightAt(x,z),z);p.rotation.y=-.2;return p;});
{
  const wire=new THREE.LineBasicMaterial({color:0x26323a});
  for(let i=0;i<pylons.length-1;i++){
    const a=pylons[i],b=pylons[i+1];a.updateMatrixWorld(true);b.updateMatrixWorld(true);
    a.userData.terminals.forEach((ta,k)=>{
      const tb=b.userData.terminals[k],pts=[];
      for(let s=0;s<=16;s++){const u=s/16,sag=Math.sin(u*Math.PI)*2.6;
        pts.push(new THREE.Vector3(lerp(ta[0],tb[0],u),lerp(ta[1],tb[1],u)-sag,lerp(ta[2],tb[2],u)));}
      world.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),wire));
    });
  }
}
const jeep=createUtilityVehicle(world,{type:'jeep',scale:1.6});
const buggy=createUtilityVehicle(world,{type:'buggy',bodyColor:0xc2733f,scale:1.5});
const hero=createCartoonCharacter(world,{shirt:'#d9743f'});
hero.root.scale.setScalar(1.8);
const fire=createCampfire(world);put(fire.root,VC.x+16,VC.z+22,0);fire.root.scale.setScalar(1.6);
const dust=createParticleField(world,{kind:'dust',count:220,seed:12,spread:[160,22,110],speed:.7,wind:[1.2,0,.3]});
dust.points.position.set(VC.x-80,heightAt(VC.x,VC.z)+2,VC.z-55);

/* ------------------------------------------------------------ coast */
const PIER_Z=-62,SHORE=coastX(PIER_Z),PIER_X=SHORE+2,PIER_END=SHORE+34;
const pier=createTimberPier(world,{length:64,width:5.5,deckHeight:2.2});pier.root.position.set(PIER_X,0,PIER_Z);
const house=createCoastalHouse(world,{width:11,depth:8,height:4.4});put(house.root,SHORE-58,PIER_Z+30,-Math.PI/2);
const boat=createWoodenBoat(world,{length:4.2});boat.root.scale.setScalar(3);
const carrier=createCarrier(world,{length:150,beam:34,deckHeight:12});carrier.root.position.set(coastX(-170)+330,-7,-250);carrier.root.rotation.y=.35;
const fighter=createNavalFighter(world,{scale:2.2});fighter.root.position.set(coastX(-170)+330,5.1,-250);fighter.root.rotation.y=.35+Math.PI;
const airliner=createAirliner(world,{scale:3.2});
const dolphins=[0,1,2].map(i=>createDolphin(world,{scale:2.4}));
const birds=Array.from({length:8},(_,i)=>createBird(world,{scale:1.8,bodyColor:i%3?0xe9e5da:0x8d8069}));

/* ------------------------------------------------------------ frame state */
const smoothStep=ease;
function updateSpace(t){
  globe.update(t);satellite.update(t);
  globe.root.rotation.y=t*.035;
  const a=t*.42+.6,R=8.6,tilt=.55;
  satellite.root.position.set(Math.cos(a)*R,Math.sin(a)*R*Math.sin(tilt),Math.sin(a)*R*Math.cos(tilt)*.9);
  satellite.root.lookAt(0,0,0);
}
function updateWorld(t){
  ocean.update(t,camera,0);
  for(const s of solid)s.update(t);
  airliner.update(t);
  // boat rocking at anchor off the pier
  const bx=PIER_END+48,bz=PIER_Z+20;
  boat.root.position.set(bx,Math.sin(t*1.3)*.22+.35,bz);boat.root.rotation.set(Math.sin(t*1.1)*.035,.6+Math.sin(t*.4)*.12,Math.sin(t*1.6)*.045);
  carrier.root.position.y=-7+Math.sin(t*.5)*.18;fighter.root.position.y=5.1+Math.sin(t*.5)*.18;
  // airliner crosses the coast at constant speed and keeps going, so it simply leaves the shot
  const heading=[-.92,.39],pace=70,dt=t-21;
  airliner.root.position.set(SHORE+250+heading[0]*pace*dt,96-dt*.5,-200+heading[1]*pace*dt);
  airliner.root.rotation.set(0,Math.atan2(-heading[0],-heading[1]),Math.sin(t*.8)*.04);
  // dolphins arc out of the water in turn
  dolphins.forEach((d,i)=>{
    const cyc=((t*.38+i*.37)%1),arc=Math.sin(cyc*Math.PI),x=bx+26+i*14-cyc*18,z=bz+30-i*9+cyc*8;
    d.root.position.set(x,-1.8+arc*4.6,z);d.root.rotation.set(Math.cos(cyc*Math.PI)*.8,-.9,0);d.update(t,i);
  });
  birds.forEach((b,i)=>{
    const a=t*.32+i*.8,r=40+i*7;
    b.root.position.set(PIER_X+10+Math.cos(a)*r,24+Math.sin(t*.7+i)*3+i*1.4,PIER_Z+Math.sin(a)*r*.7);
    b.root.rotation.y=-a+Math.PI/2;b.update(t,i);
  });
  // vehicles on the village pad (wheel spin is derived from distance, not accumulated)
  const lap=(t*.07)%1,tri=1-Math.abs(lap*2-1),jx=VC.x-34+tri*70,dir=lap<.5?1:-1;
  jeep.root.position.set(jx,heightAt(jx,VC.z+44),VC.z+44);jeep.root.rotation.y=dir>0?Math.PI/2:-Math.PI/2;
  jeep.wheels.forEach(w=>{w.rotation.x=jx*dir/.48;});
  const bxp=VC.x+30-tri*56;buggy.root.position.set(bxp,heightAt(bxp,VC.z-48),VC.z-48);buggy.root.rotation.y=dir>0?-Math.PI/2:Math.PI/2;
  buggy.wheels.forEach(w=>{w.rotation.x=-bxp*dir/.48;});
  // hero waves beside the fire
  const wv=Math.sin(t*5.2),hx=VC.x+11,hz=VC.z+24;
  hero.updatePose({position:[hx,heightAt(hx,hz),hz],yaw:-1.9,expression:'smile',blink:(t*.9)%1>.94,torsoBob:Math.sin(t*2.2)*.01,
    headRotation:[0,Math.sin(t*.7)*.2,0],hands:[[-.46,.83,.08],[.5,1.72+wv*.05,.12+wv*.09]]});
  fire.update(t);dust.update(t,1);
}

/* ------------------------------------------------------------ camera */
const gh=(x,z,dy)=>ground(x,z)+dy;
const village=new THREE.Vector3(VC.x,heightAt(VC.x,VC.z)+6,VC.z);
const orbitKey=(time,yaw,pitch,dist)=>{const p=orbitPosition(village,yaw,pitch,dist);return [time,p.x,Math.max(p.y,heightAt(p.x,p.z)+7),p.z];};
const posKeys=[
  [7.4,-260,170,470],[10.5,40,92,420],[13.5,420,62,330],[15.6,690,72,140],
  [17.2,790,22,-175],[19.4,845,13,-122],[21.0,872,9,-73],[22.6,902,10,-68],[23.9,858,24,-18],
  orbitKey(25.4,.55,.17,74),orbitKey(28.2,1.6,.21,62),orbitKey(31,2.7,.28,88),
  [34,500,235,-250],[37,330,400,-440],[40,170,520,-600],
];
const tgtKeys=[
  [7.4,100,20,300],[10.5,330,12,340],[13.5,640,10,270],[15.6,880,8,40],
  [17.2,SHORE+2,4,PIER_Z],[19.4,SHORE+70,8,-30],[21.0,SHORE+250,40,-200],[22.6,SHORE+320,55,-250],[23.9,800,10,30],
  [25.4,village.x,village.y,village.z],[28.2,village.x,village.y,village.z],[31,village.x,village.y,village.z],
  [34,790,0,40],[37,820,0,60],[40,840,0,70],
];
const camLook=new THREE.Vector3();
function placeCamera(t){
  if(params.has('cam')){const v=params.get('cam').split(',').map(Number);camera.position.set(v[0],v[1],v[2]);camera.lookAt(v[3],v[4],v[5]);camera.fov=v[6]||48;camera.updateProjectionMatrix();return;}
  if(t<7.4){
    const k=ease(seg(t,0,7.4)),yaw=lerp(2.2,2.6,k),pitch=lerp(.3,.1,k);
    const dist=t<4.4?lerp(30,16,ease(t/4.4)):lerp(16,8.2,ease(seg(t,4.4,7.4)));
    camera.position.copy(orbitPosition(new THREE.Vector3(0,0,0),yaw,pitch,dist));camera.lookAt(0,0,0);
    camera.fov=lerp(38,48,ease(seg(t,4.4,7.4)));camera.updateProjectionMatrix();return;
  }
  const p=sampleKeys(posKeys,t),q=sampleKeys(tgtKeys,t);
  camera.position.set(p[0],Math.max(p[1],heightAt(p[0],p[2])+4,2.5),p[2]);
  camLook.set(q[0],q[1],q[2]);camera.lookAt(camLook);
  camera.fov=48;camera.updateProjectionMatrix();
}

/* ------------------------------------------------------------ on-screen text */
const hud=document.createElement('canvas');hud.width=W;hud.height=H;
const hx=hud.getContext('2d');
const hudTex=new THREE.CanvasTexture(hud);hudTex.colorSpace=THREE.SRGBColorSpace;
const hudMesh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:hudTex,transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false}));
hudMesh.renderOrder=1000;hudMesh.frustumCulled=false;camera.add(hudMesh);
function fitHud(){const d=1,h=2*Math.tan(THREE.MathUtils.degToRad(camera.fov)/2)*d;hudMesh.position.set(0,0,-d);hudMesh.scale.set(h*camera.aspect,h,1);}

const CAPS=[
  {a:.6,b:6.4,tag:'planet/globe · planet/starfield · space/satellite',head:'Start in orbit.',line:'A textured globe, a seeded starfield and a satellite. One call each.'},
  {a:8.6,b:15.2,tag:'terrain · vegetation · water · environment',head:'One seed, one landscape.',line:'Terrain, a forest of instanced trees, a river and a sky dome. Same seed, same world, every run.'},
  {a:16.2,b:22.6,tag:'architecture/coastal-kit · vehicles · nature',head:'Then the coast.',line:'A timber pier, a boat, a carrier, an airliner and wildlife, all driven by time alone.'},
  {a:24.6,b:31,tag:'architecture · infrastructure · characters · effects',head:'A village in minutes.',line:'Buildings, landmarks, pylons, vehicles, a character rig and a campfire.'},
];
const wrap=(ctx,text,x,y,maxW,lh)=>{const words=text.split(' ');let line='';for(const w of words){const test=line?line+' '+w:w;if(ctx.measureText(test).width>maxW&&line){ctx.fillText(line,x,y);line=w;y+=lh;}else line=test;}ctx.fillText(line,x,y);return y+lh;};
function drawHud(t){
  hx.clearRect(0,0,W,H);
  // transition wash: white while diving through cloud, then back out
  const wash=t<7.4?ease(seg(t,5.5,6.9)):1-ease(seg(t,7.5,9));
  if(wash>0){hx.fillStyle=`rgba(236,242,246,${wash.toFixed(3)})`;hx.fillRect(0,0,W,H);}
  // lower-third caption
  let cap=null,al=0;
  for(const c of CAPS)if(t>=c.a&&t<=c.b){cap=c;al=Math.min(seg(t,c.a,c.a+.6),seg(t,c.b,c.b-.6));}
  if(cap&&al>0){
    const g=hx.createLinearGradient(0,H*.6,0,H);g.addColorStop(0,'rgba(4,8,12,0)');g.addColorStop(1,`rgba(4,8,12,${(.78*al).toFixed(3)})`);
    hx.fillStyle=g;hx.fillRect(0,H*.6,W,H*.4);
    hx.globalAlpha=al;const lift=(1-al)*10,x=64;
    hx.fillStyle='#69d7ff';hx.font='500 15px "DejaVu Sans Mono",ui-monospace,monospace';hx.fillText(cap.tag.toUpperCase(),x,H-134+lift);
    hx.fillStyle='#f4f8fa';hx.font='700 44px Inter,system-ui,sans-serif';hx.fillText(cap.head,x,H-88+lift);
    hx.fillStyle='#c9d6de';hx.font='400 20px Inter,system-ui,sans-serif';wrap(hx,cap.line,x,H-52+lift,W-2*x-120,26);
    hx.globalAlpha=1;
  }
  // end card
  const ea=ease(seg(t,34.2,35.4));
  if(ea>0){
    hx.fillStyle=`rgba(4,8,12,${(.7*ea).toFixed(3)})`;hx.fillRect(0,0,W,H);
    hx.globalAlpha=ea;hx.textAlign='center';
    hx.fillStyle='#69d7ff';hx.font='500 16px "DejaVu Sans Mono",ui-monospace,monospace';hx.fillText('ANIMATION / ASSET-LIBRARY',W/2,H/2-86);
    hx.fillStyle='#f4f8fa';hx.font='700 74px Inter,system-ui,sans-serif';hx.fillText('Reusable 3D Asset Library',W/2,H/2-8);
    hx.fillStyle='#c9d6de';hx.font='400 25px Inter,system-ui,sans-serif';hx.fillText(`${assetCount} catalogued assets  ·  seeded and deterministic  ·  Three.js r170`,W/2,H/2+52);
    hx.fillStyle='#ffb347';hx.font='500 18px "DejaVu Sans Mono",ui-monospace,monospace';hx.fillText('import { createTerrainField } from \'../../asset-library/terrain/field.js\';',W/2,H/2+112);
    hx.textAlign='left';hx.globalAlpha=1;
  }
  // progress hairline
  hx.fillStyle='rgba(255,255,255,.22)';hx.fillRect(0,H-4,W,4);hx.fillStyle='#69d7ff';hx.fillRect(0,H-4,W*t/DUR,4);
  const fade=ease(seg(t,39.3,40));if(fade>0){hx.fillStyle=`rgba(0,0,0,${fade.toFixed(3)})`;hx.fillRect(0,0,W,H);}
  hudTex.needsUpdate=true;
}

/* ------------------------------------------------------------ main entry */
let current=0;
function render(t){
  current=clamp(t,0,DUR);t=current;
  const inSpace=t<7.4;
  space.visible=inSpace;world.visible=!inSpace;
  scene.background=inSpace?spaceBackground:dayBackground;scene.fog=inSpace?null:worldFog;
  placeCamera(t);fitHud();
  if(inSpace)updateSpace(t);else{updateWorld(t);atmo.update(camera,t);}
  atmo.sky.visible=!inSpace;
  drawHud(t);
  renderer.render(scene,camera);
  window.frameInfo={t,mode:inSpace?'space':'world',calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,
    camera:camera.position.toArray().map(v=>+v.toFixed(2)),trees:plan.placements.length};
}
window.setT=t=>{render(t);};
window.DURATION=DUR;window.FPS=FPS;
window.renderSafe=true;

/* ------------------------------------------------------------ interactive player (not used by the exporter) */
if(!params.has('export')&&!params.has('cam')){
  const play=document.getElementById('play'),scrub=document.getElementById('scrub'),out=document.getElementById('time');
  let playing=true,t=0,last=performance.now();
  const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  play.onclick=()=>{if(t>=DUR-.01){t=0;playing=true;}else playing=!playing;last=performance.now();};
  scrub.oninput=()=>{t=parseFloat(scrub.value)||0;};
  const tick=now=>{const dt=Math.min(.1,(now-last)/1000);last=now;if(playing){t+=dt;if(t>=DUR){t=DUR;playing=false;}}
    render(t);scrub.value=t;out.textContent=fmt(t)+' / '+fmt(DUR);play.textContent=t>=DUR-.01?'Replay':playing?'Pause':'Play';requestAnimationFrame(tick);};
  requestAnimationFrame(tick);
}else render(parseFloat(params.get('t')||'0'));
