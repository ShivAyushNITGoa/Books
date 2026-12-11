/** World D: Aegean island at dusk, seen from the water (teaser tail). */
import * as THREE from '../../../engine/vendor/three.module.js';
import {TAU,clamp,rng,canvasTexture,std,box,glowSprite} from '../kit.js';

export async function build(ctx){
  const group=new THREE.Group();
  const sky=new THREE.Mesh(new THREE.SphereGeometry(300,32,16),new THREE.MeshBasicMaterial({side:THREE.BackSide,fog:false,toneMapped:false,map:canvasTexture(16,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#0e1a3f');gr.addColorStop(.45,'#5c4a7a');gr.addColorStop(.7,'#f08a5a');gr.addColorStop(.74,'#ffc77a');gr.addColorStop(.76,'#1b2a4a');gr.addColorStop(1,'#0a1224');g.fillStyle=gr;g.fillRect(0,0,w,h);})}));group.add(sky);
  const N=90,geo=new THREE.PlaneGeometry(400,400,N,N);geo.rotateX(-Math.PI/2);
  const sea=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:'#173f66',roughness:.45,metalness:0,flatShading:false}));sea.receiveShadow=true;group.add(sea);
  const p0=geo.attributes.position.array.slice();
  // island
  const isl=new THREE.Group();isl.position.set(-30,0,-120);group.add(isl);
  const ig=new THREE.SphereGeometry(40,48,24,0,TAU,0,Math.PI/2);ig.scale(1.7,.55,1);const r=rng(3),pa=ig.attributes.position;
  for(let i=0;i<pa.count;i++){const x=pa.getX(i),z=pa.getZ(i),y=pa.getY(i);const n=Math.sin(x*.21)*Math.cos(z*.17)*1.8+Math.sin(x*.07+z*.11)*3;pa.setY(i,Math.max(0,y+n*(y>.5?1:0)));}
  ig.computeVertexNormals();const im=new THREE.Mesh(ig,std('#6f6a50',.95));isl.add(im);
  const hm=std('#f4ead6',.8,0,{emissive:'#ffb060',emissiveIntensity:.25});
  for(let i=0;i<26;i++){const a=r()*TAU,d=8+r()*26,x=Math.cos(a)*d*1.5,z=Math.sin(a)*d*.6-4;const y=Math.max(.4,(1-d/38)*18*.5);const h=box(2.2,1.6,1.8,hm,x,y+.8,z);h.rotation.y=r()*TAU;isl.add(h);}
  const sun=glowSprite('#ffb470',90,.9);sun.position.set(40,6,-200);group.add(sun);
  const sl=new THREE.DirectionalLight('#ffb27a',2.2);sl.position.set(40,10,-60);group.add(sl);group.add(new THREE.HemisphereLight('#6a7ab0','#1a2640',.7));
  function update(t){
    const a=geo.attributes.position;
    for(let i=0;i<a.count;i++){const x=p0[i*3],z=p0[i*3+2];a.setY(i,Math.sin(x*.12+t*.9)*.28+Math.cos(z*.1+t*.7)*.22+Math.sin((x+z)*.2+t*1.4)*.08);}
    a.needsUpdate=true;geo.computeVertexNormals();
  }
  return{group,update,bg:new THREE.Color(0x14203a),fog:new THREE.Fog(0x4a4468,80,360),env:.25,exposure:.95,near:.1,far:700};
}
