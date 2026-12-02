import{T,ball,rod,material}from'./forms.js';
import{aircraft}from'./aircraft.js';
import{contrail}from'./vapour.js';
import{atmosphere}from'./atmosphere.js';import{smooth}from'../direction.js';
// A person stands at y=1.65 and looks UP at a passing aircraft. The aircraft
// is not banked toward the viewer: the camera sees its underside naturally.
export function groundSky(){
 const scene=new T.Scene(),air=atmosphere(scene,{terrain:false});air.clouds.visible=false;air.cirrus.visible=false;scene.fog=null;
 air.sky.material.uniforms.zenith.value.set(0x12528b);air.sky.material.uniforms.horizon.value.set(0x9fcce6);
 scene.add(new T.HemisphereLight(0xdbf2ff,0x8aa8b9,1.4));
 const root=new T.Group();root.position.set(37,200,-220);root.rotation.set(0,-Math.PI/2,0);root.scale.setScalar(1.65);scene.add(root);
 const wakeRoot=new T.Group();scene.add(wakeRoot);const jet=aircraft(root),trail=contrail(wakeRoot,{length:310,spread:1.05,strength:4.5});trail.material.uniforms.whiteness.value=1;
 // Peripheral treetops establish an everyday ground observer without hiding
 // either the airplane or its long white line. The middle sky stays clear.
 const leaves=material(0x315b54),bark=material(0x675d4b);
 for(const side of[-1,1]){const x=side*14,z=-17;rod(scene,bark,[x,-1,z],[x,17,z],.38);for(let i=0;i<7;i++){const bx=x+Math.sin(i*2.4)*4,by=12+i*1.4,bz=z+Math.cos(i*2.4)*3;rod(scene,bark,[x,8+i,z],[bx,by,bz],.13);ball(scene,leaves,[bx,by,bz],[2.1,1.8,2.2]);}}
 const cumulus=material(0xeef5f3);for(let i=0;i<5;i++)for(let j=0;j<3;j++)ball(scene,cumulus,[-240+i*140+j*12,42+Math.sin(j)*6,-550-(i%2)*80],[25,10,17]);
 return{scene,air,root,wakeRoot,jet,trail,update(t,camera,shot){
  const progress=shot?smooth(shot.start,shot.end,t):.5,anchor=37+Math.sin(t*.13)*4;
  root.position.x=anchor-4+progress*8;root.position.y=200;root.rotation.z=.008*Math.sin(t*.2);
  const persistent=shot?.id==='hours-in-the-sky';
  wakeRoot.position.copy(root.position);wakeRoot.rotation.copy(root.rotation);wakeRoot.scale.copy(root.scale);
  if(persistent){wakeRoot.position.x=37+Math.sin(62.254*.13)*4-4;wakeRoot.rotation.z=.008*Math.sin(62.254*.2);root.position.x=wakeRoot.position.x+progress*150;}
  jet.update(t);trail.update(camera,t);return{aircraftX:root.position.x,wakeX:wakeRoot.position.x,persistentTrailAnchored:persistent};
 }};
}
