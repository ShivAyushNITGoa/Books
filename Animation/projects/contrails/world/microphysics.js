import * as T from '../../../engine/vendor/three.module.js';
const standard=c=>new T.MeshStandardMaterial({color:c,roughness:.38,metalness:.08});
export function microphysics(){
 const scene=new T.Scene();scene.background=new T.Color(0x092b46);scene.fog=new T.Fog(0x092b46,23,65);scene.add(new T.HemisphereLight(0xe5f8ff,0x225278,2.8));const sun=new T.DirectionalLight(0xd3f5ff,4);sun.position.set(-5,10,6);scene.add(sun);const warm=new T.PointLight(0xff9758,30,20);warm.position.set(-6,2,4);scene.add(warm);
 const root=new T.Group();scene.add(root);const molecule=new T.Group(),atom=new T.SphereGeometry(1,14,10),bond=new T.CylinderGeometry(.055,.055,1,8);
 const oxygen=standard(0xef8354),hydrogen=standard(0xfaf1db),connection=standard(0x9ab8c9);
 function ball(p,m,pos,r){const b=new T.Mesh(atom,m);b.position.fromArray(pos);b.scale.setScalar(r);p.add(b);return b;}
 ball(molecule,oxygen,[0,0,0],.29);for(const side of[-1,1]){ball(molecule,hydrogen,[side*.36,.24,0],.16);const b=new T.Mesh(bond,connection);b.position.set(side*.18,.12,0);b.scale.y=.43;b.rotation.z=-side*.98;molecule.add(b);}
 const water=[];for(let i=0;i<40;i++){const m=molecule.clone();root.add(m);water.push(m);}
 const crystals=[],iceMat=new T.MeshPhysicalMaterial({color:0xb9edff,roughness:.22,metalness:.22,clearcoat:.65,clearcoatRoughness:.12,flatShading:true});
 const geometry=new T.CylinderGeometry(.40,.40,.13,6);geometry.rotateX(Math.PI/2);
 for(let i=0;i<72;i++){const m=new T.Mesh(geometry,iceMat);root.add(m);crystals.push(m);}
 // A hero hexagonal plate with attached branching edges, no flat snowflake card.
 const hero=new T.Group();root.add(hero);hero.add(new T.Mesh(geometry,iceMat));
 const edgeMat=new T.LineBasicMaterial({color:0xf5ffff});const outline=new T.LineSegments(new T.EdgesGeometry(geometry),edgeMat);hero.add(outline);
 const rods=[];for(let k=0;k<6;k++){const a=k*Math.PI/3;for(let j=0;j<3;j++){const twig=new T.Mesh(new T.CylinderGeometry(.013,.013,.21,6),iceMat);twig.position.set(Math.cos(a)*(.13+j*.085),Math.sin(a)*(.13+j*.085),.083);twig.rotation.z=a-Math.PI/2;hero.add(twig);rods.push(twig);}}
 const dustGeo=new T.BufferGeometry(),pos=[];for(let i=0;i<180;i++)pos.push(Math.sin(i*12.17)*20,Math.cos(i*6.31)*22,-4-Math.abs(Math.sin(i*3.7))*24);dustGeo.setAttribute('position',new T.Float32BufferAttribute(pos,3));scene.add(new T.Points(dustGeo,new T.PointsMaterial({color:0x74b0cf,size:.035,sizeAttenuation:true})));
 const smooth=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u);};
 return{scene,hero,water,crystals,update(t){const freeze=smooth(41.5,46,t),burst=smooth(48.6,49.6,t);warm.intensity=30*(1-freeze);for(let i=0;i<water.length;i++){const m=water[i],a=i*2.399+t*.18,r=2.4+(i%5)*.74;m.position.set(Math.cos(a)*r,Math.sin(a)*r*.8,-3+(i%7)*.9);m.rotation.set(t*.16+i,t*.13+i*.31,0);m.scale.setScalar(Math.max(.001,1-freeze));m.visible=freeze<.999;}for(let i=0;i<crystals.length;i++){const m=crystals[i],a=i*2.399+t*.05,r=2.9+(i%11)*.58+burst*(i%4)*.45;m.position.set(Math.cos(a)*r,Math.sin(a)*r*.85,-6+(i%9)*1.1);m.rotation.set(i*.8+t*.06,i*.7+t*.08,i*.91);m.scale.setScalar(.001+freeze*(.42+(i%5)*.13));m.visible=freeze>.001;}hero.scale.setScalar(.001+freeze*3.2);hero.rotation.set(Math.sin(t*.2)*.16,t*.16,t*.05);hero.position.set(.2,.45,.3);}};
}
