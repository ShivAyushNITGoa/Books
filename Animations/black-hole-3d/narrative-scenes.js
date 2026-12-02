// Narrative 3D cutaways, timed to the existing narration. They are imagined
// visual metaphors, not a simulated interior or actual scientific observations.
import * as THREE from 'three';
const PI=Math.PI, TAU=2*PI, clamp=x=>Math.max(0,Math.min(1,x));
export function makeNarrativeScenes(renderer){
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x020813);
 const camera=new THREE.PerspectiveCamera(42,16/9,.1,200);
 scene.add(new THREE.HemisphereLight(0xbde7ff,0x253040,1.6));
 const key=new THREE.DirectionalLight(0xffc291,2.1);key.position.set(4,7,8);scene.add(key);
 const fill=new THREE.PointLight(0x59a8f2,50,50);fill.position.set(-4,1,6);scene.add(fill);
 const materials={suit:new THREE.MeshStandardMaterial({color:0xb9d0d8,roughness:.53,metalness:.45}), trim:new THREE.MeshStandardMaterial({color:0x536c79,roughness:.55,metalness:.7}),visor:new THREE.MeshStandardMaterial({color:0x123344,metalness:.7,roughness:.2}),amber:new THREE.MeshBasicMaterial({color:0xffbb7d}),cyan:new THREE.MeshBasicMaterial({color:0x8cddf4}),dark:new THREE.MeshStandardMaterial({color:0x122233,metalness:.5,roughness:.5}),shadow:new THREE.MeshBasicMaterial({color:0x010309})};
 const box=new THREE.BoxGeometry(1,1,1), sphere=new THREE.SphereGeometry(1,32,20), cylinder=new THREE.CylinderGeometry(1,1,1,20), ring=new THREE.TorusGeometry(1,.025,8,96);
 function part(g,geo,mat,p,s=[1,1,1]){const m=new THREE.Mesh(geo,mat);m.position.set(...p);m.scale.set(...s);g.add(m);return m;}
 function group(){const g=new THREE.Group();scene.add(g);return g;}
 function line(g,points,color,opacity=.7){const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p))),new THREE.LineBasicMaterial({color,transparent:true,opacity}));g.add(l);return l;}
 function astronaut(g,x,y,z,scale=1){const a=new THREE.Group();g.add(a);a.position.set(x,y,z);a.scale.setScalar(scale);const s=materials.suit,d=materials.trim;
  part(a,box,d,[0,.12,-.29],[.65,.9,.32]);part(a,sphere,s,[0,.1,0],[.46,.58,.3]);part(a,box,d,[0,.06,.30],[.40,.43,.10]);
  part(a,box,materials.cyan,[0,.17,.36],[.24,.08,.035]);for(let i=0;i<3;i++)part(a,sphere,i===1?materials.amber:materials.cyan,[-.13+i*.13,-.03,.36],[.025,.025,.02]);
  part(a,box,d,[0,-.35,.05],[.68,.10,.52]);for(const side of [-1,1]){part(a,box,materials.amber,[side*.42,.30,.15],[.08,.16,.03]);part(a,ring,d,[side*.2,-.84,0],[.14,.14,.14]).rotation.x=PI/2;}
  part(a,sphere,s,[0,.92,0],[.39,.42,.34]);part(a,sphere,materials.visor,[0,.94,.30],[.31,.24,.10]);part(a,ring,materials.amber,[0,.60,0],[.30,.30,.30]).rotation.x=PI/2;
  for(const side of [-1,1]){part(a,sphere,s,[side*.45,.37,0],[.15,.15,.15]);let arm=part(a,cylinder,s,[side*.62,.05,0],[.12,.68,.12]);arm.rotation.z=side*.42;part(a,sphere,d,[side*.76,-.25,0],[.14,.13,.14]);part(a,cylinder,s,[side*.20,-.69,0],[.15,.82,.15]);part(a,box,d,[side*.20,-1.1,.08],[.29,.20,.38]);}
  return a;
 }
 const stars=[];function hash(i){const x=Math.sin(i*127.91+12.7)*43758.5453;return x-Math.floor(x)}
 for(let i=0;i<1800;i++){let a=TAU*hash(i),z=2*hash(i+2000)-1,r=55,q=Math.sqrt(1-z*z);stars.push(r*q*Math.cos(a),r*z,r*q*Math.sin(a));}const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(stars,3));scene.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0xb1d8ef,size:.13,transparent:true,opacity:.8})));
 // A grounded cockpit scene for the moments when the narration describes a
 // decision aboard the craft. Its structure stays fixed; the ship never tumbles.
 const cockpit=group();part(cockpit,box,materials.dark,[0,-2,-1],[12,1,4]);part(cockpit,box,materials.trim,[0,-1.2,-.4],[8,.16,2]);
 for(const side of [-1,1]){let beam=part(cockpit,box,materials.trim,[side*4.2,1,-1],[.25,6,.3]);beam.rotation.z=side*.30;for(let i=0;i<5;i++)part(cockpit,box,i%2?materials.cyan:materials.amber,[side*2.4+(i-2)*.28,-1.04,.1],[.14,.05,.24]);}
 part(cockpit,box,materials.trim,[0,2.9,-1],[8,.28,.3]);const pilot=astronaut(cockpit,-.8,-.45,-1.3,.72);pilot.rotation.y=.4;part(cockpit,box,materials.dark,[-.8,-.95,-1.9],[1.25,1.4,.5]);
 // Light and the boundary: the line is a diagram, not a material wall.
 const light=group();const traveler=astronaut(light,-2.65,-.25,.1,1);line(light,[[.4,-2.1,0],[.4,2.25,0]],0xffc18a,.85);
 const lightPaths=[];for(let i=0;i<3;i++){let y=-.8+i*.8;line(light,[[-1.35,y,0],[-.4,y+.1,.1],[.35,y+.2,.1],[2.8,y+.45,.2]],i===1?0xffbc80:0x80d5ed,.65);const dot=part(light,sphere,i===1?materials.amber:materials.cyan,[0,0,.2],[.10,.10,.10]);lightPaths.push({dot,y});}
 // The amber marker starts inside and also moves inward, rather than escaping.
 const inward=part(light,sphere,materials.amber,[1.1,-1.7,.3],[.12,.12,.12]);line(light,[[.8,-1.7,.2],[3.1,-1.7,.2]],0xffc18a,.7);light.add(new THREE.ArrowHelper(new THREE.Vector3(1,0,0),new THREE.Vector3(2.6,-1.7,.2),.55,0xffc18a,.17,.10));
 // Inside, the marks indicate future directions, not actual rocket paths.
 const noExit=group();const trapped=astronaut(noExit,-2.7,-.15,.4,.95),pathDots=[];for(let i=0;i<4;i++){let y=-1.5+i*.9,pts=[];for(let j=0;j<=30;j++){let q=j/30;pts.push([-1.4+5.5*q,y+.28*Math.sin(q*PI+i*.4),-.1-.25*i]);}line(noExit,pts,i%2?0x75cce3:0xf9ba83,.75);pathDots.push({dot:part(noExit,sphere,i%2?materials.cyan:materials.amber,[0,0,0],[.085,.085,.085]),y,i});noExit.add(new THREE.ArrowHelper(new THREE.Vector3(1,0,0),new THREE.Vector3(3.1,y,-.1-.25*i),.65,i%2?0x75cce3:0xf9ba83,.18,.12));}
 // A galaxy is an imagined possibility, not a prediction of what an infaller sees.
 const cosmos=group();const galaxy=new THREE.Group();cosmos.add(galaxy);galaxy.position.set(1.1,.35,-1);galaxy.rotation.set(.5,.18,-.25);const gs=[],gc=[];
 for(let i=0;i<2500;i++){let r=3.35*Math.sqrt(hash(i+100)),a=(i%3)*TAU/3+1.7*r+(hash(i+300)-.5)*.65,spread=(hash(i+700)-.5)*.42;gs.push(r*Math.cos(a),r*Math.sin(a),spread);const warm=hash(i+800);gc.push(1,.60+warm*.35,.36+warm*.5);}const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(gs,3));gg.setAttribute('color',new THREE.Float32BufferAttribute(gc,3));galaxy.add(new THREE.Points(gg,new THREE.PointsMaterial({vertexColors:true,size:.055,transparent:true,opacity:.85})));part(galaxy,sphere,materials.amber,[0,0,0],[.16,.16,.16]);const gazer=astronaut(cosmos,-4,-.45,1,.8);gazer.rotation.y=.45;
 // Information/research is represented by a three-dimensional molecular
 // model and an imagined tabletop, not a claim of experimental measurement.
 const lab=group();part(lab,box,materials.dark,[0,-1.95,-.5],[13,.35,7]);part(lab,box,materials.trim,[0,-1.73,-.5],[9,.08,4]);
 const molecule=new THREE.Group();molecule.position.set(-1.2,.45,0);lab.add(molecule);const nodes=[];for(let i=0;i<9;i++){let a=i*TAU/9,x=1.35*Math.cos(a),y=1.35*Math.sin(a),z=.4*Math.sin(2*a);nodes.push([x,y,z]);part(molecule,sphere,i%3?materials.cyan:materials.amber,[x,y,z],[.18,.18,.18]);}for(let i=0;i<9;i++)line(molecule,[nodes[i],nodes[(i+1)%9]],0xa7cbd5,.8);part(molecule,sphere,materials.suit,[0,0,0],[.26,.26,.26]);
 const board=new THREE.Group();board.position.set(2.6,.3,-1);lab.add(board);part(board,box,materials.dark,[0,0,0],[2.8,2.5,.18]);for(let i=0;i<4;i++)line(board,[[-1.1,.75-i*.48,.11],[1.1,.75-i*.48,.11]],0x538da4,.65);for(let i=0;i<11;i++)part(board,sphere,i%3?materials.cyan:materials.amber,[-.9+(i%4)*.53,.8-Math.floor(i/4)*.55,.15],[.045,.045,.045]);
 // The classical mathematical limit: an abstract, contracting collection of
 // points, not an observed collapse or the physical surface of a black hole.
 const model=group(), cloud=new THREE.Group();model.add(cloud);const points=[],colors=[];
 for(let i=0;i<600;i++){let z=2*hash(i+4300)-1,a=TAU*hash(i+5700),r=1.1+1.9*hash(i+6100),q=Math.sqrt(1-z*z);points.push(r*q*Math.cos(a),r*q*Math.sin(a),r*z);colors.push(1,.55+hash(i+6700)*.35,.32+hash(i+6900)*.3);}const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(points,3));pg.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));cloud.add(new THREE.Points(pg,new THREE.PointsMaterial({vertexColors:true,size:.06,transparent:true,opacity:.9})));part(model,sphere,materials.amber,[0,0,0],[.12,.12,.12]);for(let j=-5;j<=5;j++){line(model,[[-4,-2.1,-2+j*.4],[4,-2.1,-2+j*.4]],0x3d7990,.35);line(model,[[j*.8,-2.1,-2],[j*.8,-2.1,2]],0x3d7990,.35);}
 // Two conceptual frameworks shown as separate 3D structures, not a
 // claim that any proposed theory solves the unknown deep interior.
 const frameworks=group();const shapes=[];for(const [x,mat] of [[-2.4,materials.amber],[2.4,materials.cyan]]){const obj=new THREE.Group();obj.position.x=x;frameworks.add(obj);for(let i=0;i<3;i++){let r=part(obj,ring,mat,[0,0,0],[1.2,1.2,1.2]);r.rotation.set(i*PI/3,i*PI/4,0);}part(obj,sphere,mat,[0,0,0],[.23,.23,.23]);shapes.push(obj);}
 // Closing: a quiet starfield and astronaut, rather than another exterior disk.
 const ending=group();const endPerson=astronaut(ending,-.2,-.2,0,1.4);endPerson.rotation.y=-.25;const endArc=new THREE.Mesh(new THREE.TorusGeometry(3,.014,6,96,PI*.72),new THREE.MeshBasicMaterial({color:0x3c718a,transparent:true,opacity:.38}));endArc.rotation.z=.3;ending.add(endArc);
 const groups=[cockpit,light,noExit,cosmos,lab,model,frameworks,ending];
 function mode(t){if((t>=13.3&&t<18.48)||(t>=58.1&&t<62.89)||(t>=122.89&&t<129.29))return 'decision';if(t>=33.4&&t<43.1)return 'light';if((t>=49&&t<52.7)||(t>=171.96&&t<191.9)||(t>=271.22&&t<274.64)||(t>=337.85&&t<341.2)||(t>=399&&t<404.9))return 'future-paths';if((t>=404.9&&t<415)||(t>=449&&t<457.79))return 'cosmos';if(t>=345.4&&t<359)return 'classical-model';if((t>=369.1&&t<377)||(t>=385&&t<399))return 'frameworks';if(t>=505.4&&t<524.04)return 'research';if(t>=565.5&&t<=581.427854)return 'ending';return null;}
 function render(t){const m=mode(t);if(!m)return false;groups.forEach(g=>g.visible=false);camera.position.set(.7*Math.sin(t*.08),.6,13);camera.lookAt(0,0,0);camera.fov=42;
  if(m==='decision'){cockpit.visible=true;camera.position.set(1.1,.55,7.2);camera.lookAt(0,-.1,-1);camera.fov=52;}
  if(m==='light'){light.visible=true;inward.position.x=.8+2.3*((t*.15)%1);lightPaths.forEach(({dot,y},i)=>{const q=((t*.15+i*.31)%1+1)%1;dot.position.set(-1.35+4.15*q,y+.45*q,.2);});}
  if(m==='future-paths'){noExit.visible=true;trapped.rotation.y=.25;pathDots.forEach(({dot,y,i})=>{let q=((t*.13+i*.21)%1+1)%1;dot.position.set(-1.4+5.5*q,y+.28*Math.sin(q*PI+i*.4),-.1-.25*i);});camera.position.set(.75,.55,13-.3*Math.sin(t*.15));camera.lookAt(0,0,0);}
  if(m==='cosmos'){cosmos.visible=true;galaxy.rotation.z=-.25+t*.012;camera.position.set(.7,.7,14);camera.lookAt(0,0,-.5);}
  if(m==='research'){lab.visible=true;molecule.rotation.set(.32,t*.12,.15+t*.025);camera.position.set(1.2,2.1,12.5);camera.lookAt(0,0,-.5);}
  if(m==='classical-model'){model.visible=true;let q=clamp((t-349.9)/9);cloud.scale.setScalar(1-.65*q);cloud.rotation.set(.2,t*.08,.3);camera.position.set(2,1.6,13);camera.lookAt(0,0,0);}
  if(m==='frameworks'){frameworks.visible=true;shapes[0].rotation.set(t*.08,t*.1,0);shapes[1].rotation.set(-t*.12,t*.07,0);camera.position.set(.8,.5,13);camera.lookAt(0,0,0);}
  if(m==='ending'){ending.visible=true;camera.position.set(.7*Math.sin(t*.05),.5,13);camera.lookAt(0,0,0);endArc.rotation.z=.3+t*.015;}
  camera.updateProjectionMatrix();camera.updateMatrixWorld();renderer.setRenderTarget(null);renderer.clear();renderer.render(scene,camera);return true;
 }
 function labels(ctx,t){let m=mode(t);ctx.save();ctx.textAlign='center';ctx.font='500 13px system-ui';ctx.fillStyle='#a8c7d5';if(m==='decision')ctx.fillText('Imagined cockpit · illustrative',640,75);if(m==='light'){ctx.fillText('Illustrative boundary and light paths · not to scale',640,75);ctx.font='600 16px system-ui';ctx.fillText('OUTSIDE',435,160);ctx.fillText('EVENT HORIZON',675,160);ctx.fillText('INSIDE',890,160);ctx.fillText('FROM INSIDE: INWARD →',800,475);}if(m==='future-paths'){ctx.fillText('Possible future directions · conceptual, not a view inside',640,75);ctx.font='600 16px system-ui';ctx.fillStyle='#d0e5ee';ctx.fillText('DEEPER INWARD →',850,475);}if(m==='cosmos')ctx.fillText('Imagined future · not a prediction',640,75);if(m==='research')ctx.fillText('Physical state · symbolic model',640,75);if(m==='classical-model'){ctx.fillText('Mathematical illustration · not an observed interior',640,75);ctx.font='600 16px system-ui';ctx.fillText('CLASSICAL MODEL · EQUATIONS REACH A LIMIT',640,155);}if(m==='frameworks'){ctx.fillText('Conceptual illustration · deep interior unknown',640,75);ctx.font='600 16px system-ui';ctx.fillText('GRAVITY',450,160);ctx.fillText('QUANTUM PHYSICS',830,160);}ctx.restore();}
 return {mode,render,labels,inspect(){return {visible:groups.filter(g=>g.visible).length,modeVisible:groups.findIndex(g=>g.visible)};}};
}
