import{contrail}from'./vapour.js';
import{T,mesh,material,ball,rod,icePlate,litScene}from'./forms.js';import{smooth,clamp}from'../direction.js';
export function microphysics(){
 const scene=litScene(0x082a43);scene.fog=new T.Fog(0x082a43,22,65);const warm=new T.PointLight(0xffa36a,22,22);warm.position.set(-7,3,3);scene.add(warm);
 const N=96,atom=new T.SphereGeometry(1,12,8),oxygen=new T.InstancedMesh(atom,material(0xf2ac7d,.4),N),hydrogen=new T.InstancedMesh(atom,material(0xfff3d5,.5),N*2),bonds=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,6),material(0x8fb3c2),N*2);scene.add(oxygen,hydrogen,bonds);const water={oxygen,hydrogen,bonds};
 const coldAir=new T.InstancedMesh(atom,material(0x7abbd6,.5),80);scene.add(coldAir);
 const iceGeometry=new T.CylinderGeometry(.32,.32,.12,6);iceGeometry.rotateX(Math.PI/2);const crystals=new T.InstancedMesh(iceGeometry,material(0xb4ecfb,.24,.15),240);scene.add(crystals);
 const hero=icePlate(scene,2.7);hero.position.set(0,-.1,0);const droplet=ball(scene,new T.MeshPhysicalMaterial({color:0xbde7ee,roughness:.09,metalness:.1,transparent:true,opacity:.48,depthWrite:false,clearcoat:1}),[0,0,0],.001);const nucleus=ball(scene,0x68848e,[0,0,.12],.07);
 const liquidLight=new T.PointLight(0xe2f5ff,0,18);liquidLight.position.set(-3,4,6);scene.add(liquidLight);
 const lattice=new T.Group();scene.add(lattice);const nodes=[];for(let row=-3;row<=3;row++)for(let c=-3;c<=3;c++){if(Math.abs(row+c)>4)continue;const x=c*.25+row*.125,y=row*.216;nodes.push(ball(lattice,0xe3f9ff,[x,y,.17],.026));}lattice.visible=false;
 const lines=new T.Group();scene.add(lines);for(const side of[-1,1])for(let j=0;j<5;j++){const curve=new T.CatmullRomCurve3([new T.Vector3(side*8,-2+j*.9,-2),new T.Vector3(side*4,-1.8+j*.8,-1.5),new T.Vector3(side*.8,-1.3+j*.6,-1)]);mesh(lines,new T.TubeGeometry(curve,30,.008,4,false),new T.MeshBasicMaterial({color:side<0?0xa26e50:0x397a9c}));}
 const iceCloud=contrail(scene,{length:30,spread:.95,strength:0});iceCloud.root.position.set(0,0,-6);iceCloud.root.visible=false;iceCloud.material.uniforms.engineOffset.value=1.25;iceCloud.material.uniforms.whiteness.value=.8;
 const burstLight=new T.PointLight(0xc0f2ff,0,20);burstLight.position.set(0,2,6);scene.add(burstLight);
 const dummy=new T.Object3D(),matrix=new T.Matrix4(),q=new T.Quaternion(),rot=new T.Euler(),base=new T.Matrix4(),s=new T.Vector3(),v=new T.Vector3();
 const hLocal=[new T.Vector3(-.29,.22,0),new T.Vector3(.29,.22,0)];
 const bLocal=hLocal.map(p=>{const d=p.clone(),o=new T.Object3D();o.position.copy(p).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());o.scale.set(.033,d.length(),.033);o.updateMatrix();return o.matrix.clone();});
 function molecule(i,x,y,z,size,t){rot.set(i*.4+t*.12,i*.8+t*.1,i*.7);q.setFromEuler(rot);matrix.compose(new T.Vector3(x,y,z),q,new T.Vector3(size,size,size));dummy.position.set(0,0,0);dummy.quaternion.identity();dummy.scale.setScalar(.23);dummy.updateMatrix();oxygen.setMatrixAt(i,base.multiplyMatrices(matrix,dummy.matrix));for(let side=0;side<2;side++){dummy.position.copy(hLocal[side]);dummy.scale.setScalar(.13);dummy.updateMatrix();hydrogen.setMatrixAt(i*2+side,base.multiplyMatrices(matrix,dummy.matrix));bonds.setMatrixAt(i*2+side,base.multiplyMatrices(matrix,bLocal[side]));}}
 function ice(i,x,y,z,size,t){dummy.position.set(x,y,z);dummy.rotation.set(i*.41+t*.09,i*.77+t*.08,i*.53);dummy.scale.setScalar(size);dummy.updateMatrix();crystals.setMatrixAt(i,dummy.matrix);}
 return{scene,hero,water,crystals,coldAir,droplet,nucleus,lattice,iceCloud,update(t,phase='mix',camera){
 const mix=phase==='mix',nucleate=phase==='nucleate',stream=phase==='stream'||phase==='burst',dry=phase==='sublimate',humid=phase==='deposit'||phase==='grow';
 const freeze=smooth(43.9,45.6,t),dryness=smooth(70.4,72.566,t),growth=smooth(77.256,78.052,t);let size=2.7;
 if(mix||stream)size=.001;if(nucleate)size=.001+2.8*freeze;if(dry)size=2.8*(1-dryness)+.001;if(humid)size=2.05+growth*1.1;
 hero.scale.setScalar(size);hero.rotation.set(.07,Math.sin(t*.21)*.15,t*.03);hero.visible=!(mix||stream);lattice.visible=nucleate||humid;lattice.scale.setScalar(size);lattice.rotation.copy(hero.rotation);const latticeCount=nucleate?Math.floor(nodes.length*freeze):humid?Math.floor(nodes.length*(.58+.42*growth)):0;nodes.forEach((node,i)=>node.visible=i<latticeCount);
 const drop=smooth(42.696,43.55,t)*(1-smooth(44.0,45.1,t));droplet.scale.setScalar(nucleate?drop*1.55+.001:.001);nucleus.visible=nucleate;liquidLight.intensity=nucleate?18:0;warm.intensity=mix?22:1;lines.visible=mix;
 for(let i=0;i<N;i++){const a=i*2.399,u=(i/N+t*.135)%1,fade=Math.sin(u*Math.PI)**2;let x,y,z,sc;
 if(mix){const curl=smooth(.3,.8,u);x=-8+u*13.5;y=Math.sin(a+u*6)*(1.3+(i%5)*.3)*(1-curl*.35);z=-1.3+Math.cos(a+u*4)*1.6;sc=Math.pow(Math.sin(u*Math.PI),.45)*.82;}
 else if(nucleate||humid){const r=(1-u)*(6+(i%5)*.3)+.45;x=Math.cos(a)*r;y=Math.sin(a)*r*.75;z=Math.cos(i*.3)*2.3*(1-u);sc=fade*(nucleate?.65:.8);}
 else if(dry){const flight=clamp((t-70.1-i*.013)/1.8),r=.7+flight*6;x=Math.cos(a)*r;y=Math.sin(a)*r*.8;z=Math.cos(i)*flight*2;sc=Math.sin(flight*Math.PI)*.7;}
 else{x=0;y=0;z=-30;sc=.001;}molecule(i,x,y,z,Math.max(.001,sc),t);}
 for(let i=0;i<80;i++){const u=(i/80+t*.16)%1,a=i*2.4;dummy.position.set(mix?8-u*13.5:Math.cos(a)*7,Math.sin(a+u*6)*(mix?1.8:2.6),-1.3+Math.cos(a+u*4)*1.6);dummy.rotation.set(0,0,0);dummy.scale.setScalar((mix?.095:dry?.022:.045)*Math.pow(Math.sin(u*Math.PI),.45));dummy.updateMatrix();coldAir.setMatrixAt(i,dummy.matrix);}
 for(let i=0;i<240;i++){if(stream){const u=(i/240+t*.055)%1,a=i*2.399,branch=i%2?-1:1,compress=smooth(46.0,49.5,t),burst=phase==='burst'?Math.sin(Math.PI*smooth(48.769,49.35,t))*1.3:0;ice(i,branch*(1.9-compress*.65)+Math.sin(a)*(.7-compress*.45+burst),Math.cos(a)*(.8-compress*.4+burst),-20+u*28,(.45+(i%4)*.1)*Math.sin(u*Math.PI),t);}else ice(i,0,0,-40,.001,t);}
 const cloudDensity=phase==='burst'?smooth(48.769,49.5,t)*1.45:0;iceCloud.root.visible=phase==='burst';iceCloud.material.uniforms.strength.value=cloudDensity;iceCloud.material.uniforms.spread.value=.95+smooth(48.769,49.8,t)*.7;if(camera)iceCloud.update(camera,t);burstLight.intensity=phase==='burst'?7*Math.sin(Math.PI*smooth(48.769,49.4,t)):0;
 for(const m of[oxygen,hydrogen,bonds,coldAir,crystals])m.instanceMatrix.needsUpdate=true;
 return{phase,heroScale:size,waterMoleculeCount:N,iceRepresentatives:stream?240:1,dropletScale:droplet.scale.x,dryness,growth,freeze,latticeCount,cloudDensity,streamsCross:mix};
 }};
}
