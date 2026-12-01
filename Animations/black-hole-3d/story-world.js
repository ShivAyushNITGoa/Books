import * as THREE from 'three';
// Additional connected spatial objects and conceptual data illustrations.
// None are photographs, physical predictions or literal interior observations.
export function createStoryWorld(scene,ship,rand){
 const group=new THREE.Group();scene.add(group);const g=new THREE.BoxGeometry(1,1,1),ball=new THREE.SphereGeometry(1,12,8),cyl=new THREE.CylinderGeometry(1,1,1,12);
 const material=(color,extra={})=>new THREE.MeshStandardMaterial({color,metalness:.6,roughness:.42,...extra});
 const metal=material(0x758aa2),dark=material(0x26394d),blue=material(0x82ccff,{emissive:0x2c8bc1,emissiveIntensity:.8}),amber=material(0xf2a768,{emissive:0x903f1b,emissiveIntensity:.9});
 function obj(geo,mat,x,y,z,sx,sy,sz,parent=group){let o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;}
 // A remote observer relay remains in the same space as the travelling ship.
 const relay=new THREE.Group();relay.position.set(-37,11,-3);group.add(relay);
 obj(g,dark,0,0,0,3,1.2,2,relay);obj(g,metal,0,.8,0,1.8,.5,1.2,relay);
 for(let side of [-1,1]){obj(g,blue,side*3.7,0,0,4,.06,2,relay);for(let j=-3;j<=3;j++)obj(g,metal,side*3.7,.035,j*.25,4,.03,.02,relay);obj(g,metal,side*1.7,0,0,1,.13,.15,relay);}
 obj(cyl,metal,0,1.7,0,.05,1.4,.05,relay);obj(ball,blue,0,2.45,0,.15,.15,.15,relay);
 const pulses=[];for(let i=0;i<9;i++)pulses.push(obj(ball,blue,0,0,0,.15,.15,.15));
 // Surrounding celestial dust, true points in world space, parallax with camera.
 const positions=[],colors=[];
 for(let i=0;i<8500;i++){let angle=rand()*Math.PI*2,r=220+rand()*250,band=(rand()-.5)*90;positions.push(r*Math.cos(angle),band+.13*r*Math.sin(angle),r*Math.sin(angle));let c=new THREE.Color().setHSL(.55+rand()*.18,.35,.18+rand()*.35);colors.push(c.r,c.g,c.b);}
 let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));let dust=new THREE.Points(geo,new THREE.PointsMaterial({size:2.2,transparent:true,opacity:.6,vertexColors:true,depthWrite:false}));group.add(dust);
 // Separate conceptual signal paths: showing reachable light is explanatory,
 // not a physically computed light cone or a view of an inaccessible interior.
 const signals=new THREE.Group();group.add(signals);const signalDots=[];
 for(let i=0;i<120;i++){const dot=obj(ball,i%3===0?amber:blue,0,0,0,.10,.10,.10,signals);signalDots.push(dot);}
 const loops=[];for(let i=0;i<3;i++){const q=new THREE.Mesh(new THREE.TorusGeometry(7.2+i*1.4,.025,6,128),new THREE.MeshBasicMaterial({color:i===0?0xf2b47e:0x6cb4df,transparent:true,opacity:.28}));q.rotation.x=Math.PI/2+i*.32;signals.add(q);loops.push(q);}
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 function envelope(t,start,end){return smooth((t-start)/1.2)*(1-smooth((t-end)/1.2));}
 return function update(t,i,u,clips,cues){
  const view=envelope(t,cues.observer.time,clips[6].start+7);
  for(let j=0;j<pulses.length;j++){let phase=((t*.10-j/9)%1+1)%1;pulses[j].visible=view>.01;pulses[j].position.copy(ship.position).lerp(relay.position,phase);pulses[j].scale.setScalar(.08+.12*(1-phase));pulses[j].material=j%2?blue:amber;}
  const start=cues.future.time,end=clips[13].end,fade=envelope(t,start,end);signals.visible=fade>.01;
  signalDots.forEach((dot,j)=>{let p=((j/120+t*.018)%1+1)%1,r=5.4+p*20,a=j*2.39996+t*.16;dot.position.set(Math.cos(a)*r,Math.sin(a*1.65)*r*.28,Math.sin(a)*r);dot.scale.setScalar((.04+.10*(1-p))*fade);});
  loops.forEach((q,j)=>{q.material.opacity=fade*.23;q.rotation.z=t*.01*(j+1);});
  return {relay:relay.position.toArray(),signals:signals.visible};
 };
}
