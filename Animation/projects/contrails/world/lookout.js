import{T,ball,box,rod,mesh,material}from'./forms.js';
import{landscape,groundHeight}from'./landscape.js';
import{aircraft}from'./aircraft.js';import{contrail}from'./vapour.js';
export function lookout(){
 const scene=new T.Scene();scene.background=new T.Color(0x8dc7e4);scene.fog=new T.Fog(0xb6d9df,110,700);scene.add(new T.HemisphereLight(0xf5f8e9,0x66775f,2));const sun=new T.DirectionalLight(0xffddb0,3);sun.position.set(-20,45,10);scene.add(sun);const valley=landscape(scene);
 const child=new T.Group();const floor=groundHeight(.5,0);ball(scene,0x92988a,[.5,floor+.15,0],[1.5,.55,1.2]);child.position.set(.5,floor+.7,0);child.rotation.y=-.3;scene.add(child);child.name='Sky watcher at the river lookout';
 for(const side of[-1,1]){rod(child,0x374d59,[side*.17,.75,0],[side*.17,.18,0],.075);ball(child,0x263f4c,[side*.17,.10,-.07],[.12,.1,.22]);}
 ball(child,0xdba06b,[0,1.15,0],[.36,.5,.26]);const head=new T.Group();head.position.set(0,1.95,0);head.rotation.x=-.4;child.add(head);ball(head,0xf1dec0,[0,0,0],[.45,.48,.42]);for(let i=0;i<11;i++){const a=i*2.399;ball(head,0x574c3f,[Math.cos(a)*.32,.28+Math.sin(i)*.05,Math.sin(a)*.28],[.17,.15,.15]);}for(const x of[-.15,.15])ball(head,0x283b44,[x,.02,-.386],[.027,.04,.018]);ball(head,0xf1dec0,[0,-.08,-.43],[.065,.07,.07]);
 rod(child,0xc38a5d,[-.28,1.4,0],[-.46,.98,-.08],.065);ball(child,0xf1dec0,[-.46,.96,-.08],.075);const upper=rod(child,0xc38a5d,[.28,1.4,0],[.48,1.72,-.1],.065),forearm=rod(child,0xc38a5d,[.48,1.72,-.1],[.43,2.10,-.35],.055);ball(child,0xf1dec0,[.43,2.10,-.35],.075);rod(child,0xf1dec0,[.43,2.1,-.35],[.43,2.29,-.45],.027);
 const planeRoot=new T.Group();planeRoot.position.set(-3,19,-65);planeRoot.rotation.y=-Math.PI/2;planeRoot.scale.setScalar(.72);scene.add(planeRoot);const jet=aircraft(planeRoot),trail=contrail(planeRoot,{length:150,spread:1.25,strength:2.0});
 trail.material.uniforms.whiteness.value=.85;
 const cloudMat=material(0xeef3e9);for(let i=0;i<9;i++){const x=-80+i*24,z=-115-(i%3)*40;for(let j=0;j<4;j++)ball(scene,cloudMat,[x+j*3,15+Math.sin(j)*2,z],[7,3.4,5]);}
 return{scene,child,head,planeRoot,jet,trail,valley,update(t,camera){const local=t>80?t-81.171:t;planeRoot.position.x=-3+local*.9;planeRoot.position.y=19+Math.sin(local*.1)*.3;jet.update(t);trail.update(camera,t);head.rotation.y=-.14+Math.sin(t*.4)*.055;head.rotation.x=-.4-.07*Math.sin(local*.25);}};
}
