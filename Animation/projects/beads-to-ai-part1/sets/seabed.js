/** World E: the seabed. A bronze lump lies half buried, glinting. Teaser for what comes next. */
import * as THREE from '../../../engine/vendor/three.module.js';
import {createParticleField} from '../../../asset-library/effects/particles.js';
import {TAU,clamp,rng,canvasTexture,std,box,bronze,glowSprite,createGearTrain} from '../kit.js';

export async function build(ctx){
  const group=new THREE.Group();
  const gg=new THREE.PlaneGeometry(60,60,120,120);gg.rotateX(-Math.PI/2);const pa=gg.attributes.position;
  for(let i=0;i<pa.count;i++){const x=pa.getX(i),z=pa.getZ(i);pa.setY(i,Math.sin(x*.9+z*.3)*.04+Math.sin(x*.25-z*.4)*.18+Math.cos(z*.6)*.03);}gg.computeVertexNormals();
  const sand=canvasTexture(512,512,(g,w,h)=>{g.fillStyle='#5f5c48';g.fillRect(0,0,w,h);const r=rng(9);for(let i=0;i<2200;i++){g.fillStyle=`rgba(${r()<.5?'60,60,50':'200,190,150'},${(.04+r()*.1).toFixed(3)})`;g.fillRect(r()*w,r()*h,2+r()*5,1+r()*2);}},{repeat:[8,8]});
  const floor=new THREE.Mesh(gg,std('#fff',.95,0,{map:sand}));floor.receiveShadow=true;group.add(floor);
  const r=rng(12),rock=std('#4c5a58',.95);
  for(let i=0;i<30;i++){const m=new THREE.Mesh(new THREE.DodecahedronGeometry(.2+r()*.7,0),rock);m.position.set((r()-.5)*24,.1,(r()-.5)*24-2);m.scale.y=.6;m.castShadow=m.receiveShadow=true;group.add(m);}
  // the find: crusted bronze disc with gear teeth poking out of the sand
  const find=new THREE.Group();find.position.set(0,.06,-2);find.rotation.set(-.35,.4,.1);group.add(find);
  const tr=createGearTrain([{id:'m',teeth:40,x:0,y:0,layer:0,omega:1},{id:'a',teeth:24,parent:'m',angle:35,layer:0}],{module:.012,thickness:.03,material:new THREE.MeshStandardMaterial({color:'#6a5a34',metalness:.85,roughness:.6})});
  tr.group.rotation.x=-Math.PI/2*.0;find.add(tr.group);tr.update(0);
  const crust=new THREE.Mesh(new THREE.SphereGeometry(.34,24,12,0,TAU,0,Math.PI/2),std('#2f5a50',.95));crust.scale.set(1.6,.5,1.2);crust.position.set(.1,-.04,0);find.add(crust);
  const glint=glowSprite('#ffe2a0',.9,.0);glint.position.set(0,.2,0);find.add(glint);
  const shaftM=new THREE.MeshBasicMaterial({color:'#9fe0e8',transparent:true,opacity:.07,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
  const shafts=[];for(let i=0;i<9;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.2+r()*1.4,18),shaftM.clone());m.position.set(-8+i*2+r(),8,-4-r()*8);m.rotation.set(0,r()*3,.25);group.add(m);shafts.push(m);}
  const sunL=new THREE.DirectionalLight('#9fe6ee',3.6);sunL.position.set(-4,12,3);sunL.target.position.set(0,0,-2);sunL.castShadow=true;sunL.shadow.mapSize.set(2048,2048);const sc=sunL.shadow.camera;sc.left=-12;sc.right=12;sc.top=12;sc.bottom=-12;group.add(sunL,sunL.target);
  group.add(new THREE.HemisphereLight('#6fb8c8','#1b3a44',.8));
  const bub=createParticleField(group,{kind:'bubbles',count:260,seed:5,spread:[16,9,14],speed:.8,size:.07,opacity:.5});bub.points.position.set(0,0,-3);
  const motes=createParticleField(group,{kind:'dust',count:300,seed:6,spread:[16,6,14],speed:.4,wind:[.05,0,0],size:.025,opacity:.55,color:0xcdeff0});motes.points.position.set(0,3,-3);
  function update(t,lt){bub.update(t,1);motes.update(t,1);shafts.forEach((m,i)=>{m.material.opacity=.06+Math.sin(t*.6+i*1.7)*.025;});
    const k=Math.pow(clamp((lt-.5)/.6),2);glint.material.opacity=Math.max(0,Math.sin(Math.min(1,k)*Math.PI))*.95;}
  return{group,update,bg:new THREE.Color(0x0c4252),fog:new THREE.FogExp2?new THREE.Fog(0x0c4252,3,22):null,env:.4,exposure:1.05,near:.02,far:80};
}
