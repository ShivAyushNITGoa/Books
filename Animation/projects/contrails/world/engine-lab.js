import{T,mesh,material,ball,box,rod,waterMolecule,litScene}from'./forms.js';
import{smooth}from'../direction.js';
export function engineLab(){
 const scene=litScene(0x092a41),root=new T.Group();root.rotation.z=-.58;scene.add(root);root.name='Sectioned turbofan: compression, combustion, turbine and exhaust';
 const steel=material(0x9cbbc5,.35,.6),dark=material(0x253f50,.48,.4),gold=material(0xd7ae6e,.38,.4),blue=material(0x85cfdf,.4,.15);
 function ring(x,r,t,m){const o=mesh(root,new T.TorusGeometry(r,t,8,44),m,[x,0,0]);o.rotation.y=Math.PI/2;return o;}
 // Open upper quadrant makes the internal action visible; it is an explicit
 // schematic engine insert, not fire exiting a passenger aircraft.
 function halfShell(length,radius,m){const pos=[],idx=[];for(let j=0;j<=40;j++){const a=j/40*Math.PI;for(const x of[-length/2,length/2])pos.push(x,Math.cos(a)*radius,-Math.sin(a)*radius);}for(let j=0;j<40;j++){const k=j*2;idx.push(k,k+1,k+2,k+1,k+3,k+2);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const mat=m.clone();mat.side=T.DoubleSide;return mesh(root,g,mat);}
 const shell=halfShell(7.9,1.24,steel);
 for(const x of[-3.9,3.9])ring(x,1.24,.10,steel);rod(root,dark,[-4.1,0,0],[4.8,0,0],.13);
 const rotors=[];for(let k=0;k<7;k++){const x=-3.4+k*.82,r=k===0?1.12:k<4?.88:.64;ring(x,r,.045,k<4?steel:gold);const rotor=new T.Group();rotor.position.x=x;root.add(rotor);for(let i=0;i<16;i++){const a=i/16*Math.PI*2,o=box(rotor,k<4?steel:gold,[0,Math.cos(a)*r*.6,Math.sin(a)*r*.6],[.10,r*.65,.11]);o.rotation.x=a+.21;}rotors.push(rotor);}
 const chamber=halfShell(1.45,.83,gold);chamber.position.x=.1;
 const fireLight=new T.PointLight(0xff9c45,10,6);fireLight.position.set(.2,.4,1);root.add(fireLight);
 const burnMat=new T.MeshBasicMaterial({color:0xf2a465});const burn=[];for(let i=0;i<18;i++){const a=i/18*Math.PI*2;burn.push(ball(root,burnMat,[.2,Math.cos(a)*.49,Math.sin(a)*.49],[.34,.07,.07]));}
 for(let i=0;i<5;i++){const x=-.52+i*.25;rod(root,dark,[x,1.6,0],[x,.65,0],.045);ball(root,gold,[x,1.55,0],.08);}
 mesh(root,new T.ConeGeometry(.42,1.4,28),steel,[4.1,0,0]).rotation.z=-Math.PI/2;
 const flux=[];for(let i=0;i<100;i++){const o=ball(root,new T.MeshBasicMaterial({color:0x7ad7ed}),[0,0,0],.045);flux.push(o);}
 const fuel=[];for(let i=0;i<20;i++)fuel.push(ball(root,new T.MeshBasicMaterial({color:0xffc479}),[0,0,0],[.045,.085,.045]));
 const water=[];for(let i=0;i<24;i++)water.push(waterMolecule(root,.32));
 const rails=[];for(let i=0;i<4;i++){const z=(i-1.5)*.55,curve=new T.CatmullRomCurve3([new T.Vector3(-5,-1.5,z),new T.Vector3(-2,-1.55,z),new T.Vector3(2,-1.4,z),new T.Vector3(6,-1.3,z)]);rails.push(mesh(root,new T.TubeGeometry(curve,36,.012,5,false),new T.MeshBasicMaterial({color:0x376b82})));}
 return{scene,root,rotors,burn,fuel,flux,water,update(t){const fuelInjection=smooth(32.986,33.25,t),combustion=smooth(33.1,33.65,t),exhaustWater=smooth(35.042,35.7,t);fireLight.intensity=10*combustion;for(let k=0;k<rotors.length;k++)rotors[k].rotation.x=t*(2.6+k*.14);for(let i=0;i<flux.length;i++){const u=(i/100+t*.24)%1,a=i*2.399,r=.36+(i%5)*.11,o=flux[i];o.position.set(-5+u*11,Math.cos(a)*r,Math.sin(a)*r);o.scale.setScalar(.045*(Math.sin(u*Math.PI)*.9+.1));o.material.color.set(u>.42&&combustion>.3?0xffb478:0x7ad7ed);}for(let i=0;i<fuel.length;i++){const u=(i/20+t*.7)%1;fuel[i].position.set(-.52+(i%5)*.25,1.5-u*1.0,0);fuel[i].scale.set(.045*Math.sin(u*Math.PI)*fuelInjection,.085*Math.sin(u*Math.PI)*fuelInjection,.045*Math.sin(u*Math.PI)*fuelInjection);}for(let i=0;i<burn.length;i++)burn[i].scale.set(.34*(1+.12*Math.sin(t*8+i))*combustion,.07*combustion,.07*combustion);for(let i=0;i<water.length;i++){const u=(i/24+t*.23)%1,a=i*2.4;water[i].position.set(3.4+u*4,Math.sin(a)*(.35+u*.7),Math.cos(a)*(.35+u*.7));water[i].scale.setScalar(.46*Math.sin(u*Math.PI)*exhaustWater);water[i].rotation.set(t*.1,i,t*.15);}return{fuelInjection,combustion,exhaustWater,waterMarkers:water.length,rotorStages:rotors.length};}};
}
