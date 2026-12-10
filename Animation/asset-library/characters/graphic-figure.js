/* Graphic cartoon stick figures built from actual 3D geometry. Flat unlit color,
 * dark silhouette shells, large inked faces and small clothed bodies are a
 * deliberate 2D illustration treatment, not photorealistic materials. */
import * as THREE from '../../engine/vendor/three.module.js';
const INK=0x211d1d,WHITE=0xfffdf2;
const styles={
 A:{shirt:0xf49c73,trim:0xffd2a2,hair:0x3a2929,shoe:0x6b493e},
 B:{shirt:0x80bed4,trim:0xe8f2d2,hair:0x292831,shoe:0x4f4847},
 C:{shirt:0xf0c75c,trim:0xffedbd,hair:0x563d37,shoe:0x6b493e}
};
const materials=new Map();
function mat(color,side=THREE.FrontSide){const key=`${color}:${side}`;if(!materials.has(key))materials.set(key,new THREE.MeshBasicMaterial({color,side,toneMapped:false}));return materials.get(key)}
function mesh(parent,geo,color,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat(color));m.position.set(x,y,z);parent.add(m);return m}
function sphere(parent,x,y,z,r,color){return mesh(parent,new THREE.SphereGeometry(r,24,16),color,x,y,z)}
function outlinedSphere(parent,x,y,z,r,color,stretch=[1,1,1]){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);g.scale.set(...stretch);const shape=new THREE.SphereGeometry(r,32,20);const rim=new THREE.Mesh(shape,mat(INK,THREE.BackSide));rim.scale.setScalar(1.055);g.add(rim);g.add(new THREE.Mesh(shape,mat(color)));return g}
function block(parent,x,y,z,w,h,d,color){return mesh(parent,new THREE.BoxGeometry(w,h,d),color,x,y,z)}
function disc(parent,x,y,z,rx,ry,color){const m=mesh(parent,new THREE.CircleGeometry(1,32),color,x,y,z);m.scale.set(rx,ry,1);return m}
function segment(parent,r,color){return mesh(parent,new THREE.CylinderGeometry(r,r,1,12),color)}
const Y=new THREE.Vector3(0,1,0);
function placeSegment(m,a,b){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),v=B.clone().sub(A);m.position.copy(A.add(B).multiplyScalar(.5));m.scale.set(1,v.length(),1);m.quaternion.setFromUnitVectors(Y,v.normalize())}
function stroke(parent,points,color=INK,r=.017){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));return mesh(parent,new THREE.TubeGeometry(curve,16,r,6,false),color)}
function eye(head,x,kind){
 const g=new THREE.Group();head.add(g);g.position.set(x,.075,.512);g.rotation.y=x*.35;
 const rx=kind==='B'?.115:.13, ry=kind==='B'?.085:.135;
 disc(g,0,0,0,rx,ry,INK);disc(g,0,0,.004,rx-.018,ry-.018,WHITE);
 const pupil=new THREE.Group();g.add(pupil);disc(pupil,.015,-.006,.009,.039,.052,INK);disc(pupil,.026,.012,.013,.012,.016,WHITE);g.userData.pupil=pupil;
 // Separate lids can squash for natural blinks without changing pupil geometry.
 return g;
}
export function createFigure(who){
 if(!styles[who])throw new Error('Graphic figure style must be A, B or C');
 const style=styles[who],root=new THREE.Group();
 const neck=segment(root,.065,INK),leftUpper=segment(root,.054,INK),leftLower=segment(root,.052,INK),rightUpper=segment(root,.054,INK),rightLower=segment(root,.052,INK);
 const leftThigh=segment(root,.064,INK),leftShin=segment(root,.058,INK),rightThigh=segment(root,.064,INK),rightShin=segment(root,.058,INK);
 const lh=sphere(root,0,0,0,.075,INK),rh=sphere(root,0,0,0,.075,INK);
 const cuffL=outlinedSphere(root,0,0,0,.077,style.trim,[1.15,.9,1.15]),cuffR=outlinedSphere(root,0,0,0,.077,style.trim,[1.15,.9,1.15]);
 const sleeveL=outlinedSphere(root,0,0,0,.12,style.shirt,[1,1.15,.8]),sleeveR=outlinedSphere(root,0,0,0,.12,style.shirt,[1,1.15,.8]);
 const lf=outlinedSphere(root,0,0,0,.12,style.shoe,[1.15,.58,1.55]),rf=outlinedSphere(root,0,0,0,.12,style.shoe,[1.15,.58,1.55]);
 // A simple shaped garment gives each person a readable silhouette and identity.
 const pelvis=outlinedSphere(root,0,0,0,.16,INK,[1.4,1,.8]);
 const body=new THREE.Group();root.add(body);
 const garment=new THREE.CylinderGeometry(.27,.38,.78,24,1);
 const rim=new THREE.Mesh(garment,mat(INK,THREE.BackSide));rim.scale.set(1.08,1.07,1.13);body.add(rim);
 const jacket=new THREE.Mesh(garment,mat(style.shirt));body.add(jacket);body.scale.z=.72;
 // Curved front patches conform to the tunic surface rather than floating
 // in front of it at oblique camera angles.
 function surface(x,y){const r=.38-(y+.39)/.78*.11;return Math.sqrt(Math.max(.001,r*r-x*x))+.008}
 function patch(x1,x2,y1,y2,color){
  const vertices=[],indices=[],nx=8,ny=3;
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=x1+(x2-x1)*i/nx,y=y1+(y2-y1)*j/ny;vertices.push(x,y,surface(x,y))}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;indices.push(a,b,d,a,d,c)}
  const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geom.setIndex(indices);geom.computeVertexNormals();mesh(body,geom,color);
 }
 patch(-.22,.22,-.34,-.30,style.trim);
 for(let y of [.05,-.10,-.25])sphere(body,0,y,surface(0,y)+.012,.023,INK);
 if(who==='A'){
  patch(-.20,-.035,.19,.29,style.trim);patch(.035,.20,.19,.29,style.trim);
  patch(.13,.22,-.02,.07,0xd77d67);patch(.14,.21,.04,.055,style.trim);
  patch(-.23,-.20,-.21,.12,0xe0866d);patch(.20,.23,-.21,.12,0xe0866d);
 }else if(who==='B'){
  patch(-.035,.035,-.15,.23,0x496e89);
  patch(-.20,-.045,.20,.29,WHITE);patch(.045,.20,.20,.29,WHITE);
  patch(.14,.23,-.04,.07,0x5a9eb8);patch(.17,.185,.02,.10,0xf4d57d);
  patch(-.22,-.205,-.22,.15,0x649eb5);patch(.205,.22,-.22,.15,0x649eb5);
 }else{
  patch(-.07,.07,.17,.26,WHITE);patch(-.05,.05,-.08,.12,0xd89359);
  patch(-.14,-.11,.03,.20,0xb97a48);patch(.11,.14,.03,.20,0xb97a48);
  patch(-.08,.08,-.16,-.11,0xf9e7a8);
 }
 const head=new THREE.Group();root.add(head);
 // Ear silhouettes, dimensional even in side coverage.
 for(const x of [-.52,.52]){outlinedSphere(head,x,-.04,.02,.12,WHITE,[.8,1,.75]);outlinedSphere(head,x*.99,-.04,.087,.04,0xe6c5ae,[.7,1,.35])}
 outlinedSphere(head,0,0,0,.56,WHITE,[1,.96,.88]);
 // Short wraparound hair cap, real volume rather than a flat camera billboard.
 const cap=new THREE.Mesh(new THREE.SphereGeometry(.566,32,18,0,Math.PI*2,0,1.13),mat(style.hair));cap.scale.set(1,.96,.88);head.add(cap);
 if(who==='A'){
  const fringe=outlinedSphere(head,-.23,.36,.36,.17,style.hair,[1.5,.48,.45]);fringe.rotation.z=-.2;
 }else if(who==='B'){
  const fringe=outlinedSphere(head,.17,.34,.38,.13,style.hair,[1.6,.45,.4]);fringe.rotation.z=.14;
 }else{
  outlinedSphere(head,.37,.43,-.03,.17,style.hair,[1,1,1]);
  const tie=new THREE.Mesh(new THREE.TorusGeometry(.12,.02,8,24),mat(0xe8b761));tie.position.set(.37,.43,.12);head.add(tie);
  outlinedSphere(head,-.29,.36,.32,.12,style.hair,[1.6,.45,.45]);
 }
 const eyes=[eye(head,-.17,who),eye(head,.17,who)];
 const brows=[];for(const x of [-.17,.17]){let brow=block(head,x,.21,.49,.17,.022,.02,style.hair);brow.rotation.z=(x<0?-.09:.09)*(who==='A'?1:-1);brows.push(brow)}
 // Subtle cheek marks and hand-inked hair accents remain graphic, not shaded.
 for(const x of [-.32,.32])disc(head,x,-.12,.392,.045,.018,0xf2d8cd);
 stroke(head,[[-.22,.38,.355],[-.13,.42,.33],[-.03,.43,.32]],0x765b53,.008);
 if(who==='C')for(const x of [-.54,.54]){const e=new THREE.Mesh(new THREE.TorusGeometry(.034,.009,6,16),mat(0xe7aa48));e.position.set(x,-.12,.12);head.add(e)}
 if(who==='C'){
  for(const x of [-.17,.17]){const glasses=new THREE.Mesh(new THREE.TorusGeometry(.15,.015,8,32),mat(INK));glasses.scale.y=.78;glasses.position.set(x,.075,.53);head.add(glasses)}
  block(head,0,.08,.535,.08,.022,.02,INK);
 }
 if(who==='B'){
  for(let i=-2;i<=2;i++)disc(head,i*.065,-.23,.48,.012,.012,0x8c8380);
 }
 const mouth=new THREE.Group();head.add(mouth);mouth.position.set(0,-.20,.50);
 const mouthShape=disc(mouth,0,0,0,.082,.11,INK);const tongue=disc(mouth,0,-.035,.005,.045,.026,0xe98b8b);
 const smile=stroke(head,[[-.11,-.20,.486],[-.05,-.235,.50],[.05,-.235,.50],[.11,-.20,.486]],INK,.012);
 const neutral=stroke(head,[[-.075,-.22,.492],[0,-.225,.503],[.075,-.22,.492]],INK,.011);
 const device=createPhone();root.add(device);device.visible=false;
 root.userData={who,nodes:{body,neck,leftUpper,leftLower,rightUpper,rightLower,leftThigh,leftShin,rightThigh,rightShin,lh,rh,lf,rf,pelvis,cuffL,cuffR,sleeveL,sleeveR,head,eyes,brows,mouth,mouthShape,tongue,smile,neutral,device}};return root;
}
// The same 3D prop is reused on the sofa and in the character's hand.
export function createPhone(){
 const device=new THREE.Group();block(device,0,0,0,.29,.49,.07,INK);block(device,0,0,.04,.245,.42,.015,0xd8f3e8);
 block(device,0,.168,.055,.18,.018,.01,0x6a99a2);block(device,0,-.185,.055,.085,.008,.01,0x6a99a2);
 const messages=[];for(let i=0;i<4;i++){const m=block(device,i%2?.026:-.02,.105-i*.065,.055,i%2?.13:.16,.038,.01,i%2?0x86bdad:0xf2ddbd);messages.push(m)}
 device.userData.messages=messages;return device;
}
function point(mesh,p){mesh.position.set(...p)}
export function poseFigure(root,{time=0,sit=false,viewAngle=0,performance}={}){
 const n=root.userData.nodes,who=root.userData.who,act=performance||{tilt:0,nod:0,profile:'neutral',mouth:0,walk:0,gait:null,turn:0,phone:false,phoneLower:0,left:[-.45,1.05,.08],right:[.45,1.05,.08],tap:{pulse:0,visibleMessages:0}},drop=sit?.38:0;
 // A seated thigh stays above the seat until the knee clears its front edge.
 const bounce=sit?0:act.gait?Math.sin(Math.PI*act.gait.phase)*.025:Math.abs(Math.sin(time*7))*.035*act.walk;
 const hip=[0,1.12-drop+(sit?.075:0)+bounce,0],headPos=[0,2.73-drop+bounce,0];
 point(n.pelvis,[0,hip[1]+(sit?.10:.16),0]);n.body.position.set(0,1.67-drop+bounce,0);
 placeSegment(n.neck,[0,2.05-drop+bounce,0],[0,2.33-drop+bounce,0]);
 n.head.position.set(...headPos);n.head.rotation.z=act.tilt+.012*Math.sin(time*1.4+(who==='A'?0:1));
 // Look toward the work or phone rather than addressing the camera.
 const gazeDown=act.profile==='reply'?.23:act.profile==='pausePhone'?.22*(1-act.phoneLower):act.profile==='review'?.15:0;
 n.head.rotation.x=act.nod+gazeDown;n.head.rotation.y=Math.max(-.72,Math.min(.72,viewAngle*.35))+act.turn-(act.gait?.facing??0)*.65;
 // Short eased blink instead of a 300 ms hard switch to flat horizontal eyes.
 const phase=(time+(who==='A'?.35:who==='B'?1.9:3.25))%4.7;
 const blink=phase<.14?1-.88*Math.sin(Math.PI*phase/.14):1;
 const listening=['listen','distracted','surprised'].includes(act.profile);
 for(const eye of n.eyes){eye.scale.y=blink*(listening?.8:1);eye.userData.pupil.position.x=act.profile==='listen'?-.025:.015*Math.sin(time*.8+act.turn);eye.userData.pupil.position.y=['review','reply'].includes(act.profile)?-.025:0}
 n.brows.forEach((b,i)=>{b.position.y=.21+act.mouth*.015;b.rotation.z=(i?1:-1)*(act.profile==='interrupt'?-.18:act.mouth*.10+.04)});
 n.mouth.visible=act.mouth>.06;n.smile.visible=act.mouth<=.06&&['agree','reassuring'].includes(act.profile);
 n.neutral.visible=act.mouth<=.06&&!n.smile.visible;n.mouth.scale.y=.35+act.mouth*.65;
 const cycle=Math.sin(time*4),stride=cycle*.16*act.walk;
 const leftLift=act.gait?act.gait.leftLift:Math.max(0,cycle)*.10*act.walk,rightLift=act.gait?act.gait.rightLift:Math.max(0,-cycle)*.10*act.walk;
 const lk=sit?[-.16,.84,.55]:[-.18,.55+leftLift*.5,act.gait?act.gait.leftZ*.55:stride*.35],rk=sit?[.19,.84,.55]:[.18,.55+rightLift*.5,act.gait?act.gait.rightZ*.55:-stride*.35];
 const lfoot=sit?[-.18,.075,.58]:[-.19,.075+leftLift,act.gait?act.gait.leftZ:stride],rfoot=sit?[.2,.075,.58]:[.19,.075+rightLift,act.gait?act.gait.rightZ:-stride];
 const lhip=[-.10,hip[1],0],rhip=[.10,hip[1],0];
 placeSegment(n.leftThigh,lhip,lk);placeSegment(n.leftShin,lk,lfoot);point(n.lf,lfoot);
 placeSegment(n.rightThigh,rhip,rk);placeSegment(n.rightShin,rk,rfoot);point(n.rf,rfoot);
 const ls=[-.29,2.01-drop+bounce,0],rs=[.29,2.01-drop+bounce,0];
 let l=[act.left[0],act.left[1]-drop+bounce,act.left[2]],r=[act.right[0],act.right[1]-drop+bounce,act.right[2]];
 if(act.walk>.01&&!act.phone){l[2]-=stride*.35;r[2]+=stride*.35}
 if(act.phone){
  const down=Math.max(0,Math.min(1,act.phoneLower));
  // Give the lowered phone extra clearance as the character turns to walk.
  const side=act.profile==='boundary'?.25*down:0;
  r=[.56+.12*down+side,1.58-drop+bounce-.46*down,.43];
  if(act.profile==='boundary'&&down>.85)l=[act.left[0],act.left[1]-drop+bounce,act.left[2]];
  else if(act.profile==='reply'){
   // The other hand approaches, briefly meets the glass, then releases.
   const tap=act.tap.pulse;l=[.24+.12*tap-.71*down,1.61-drop+bounce+.11*tap-.43*down,.55-.06*tap-.48*down];
  }else l=[.27-.71*down,1.61-drop+bounce-.43*down,.48*(1-down)];
 }
 const elbow=(s,h,side)=>[(s[0]+h[0])*.5+side*.10,(s[1]+h[1])*.5-.12,(s[2]+h[2])*.5];
 const le=elbow(ls,l,-1),re=elbow(rs,r,1);point(n.sleeveL,ls);point(n.sleeveR,rs);
 const near=(a,b)=>a.map((v,i)=>v*.18+b[i]*.82);point(n.cuffL,near(le,l));point(n.cuffR,near(re,r));
 placeSegment(n.leftUpper,ls,le);placeSegment(n.leftLower,le,l);point(n.lh,l);
 placeSegment(n.rightUpper,rs,re);placeSegment(n.rightLower,re,r);point(n.rh,r);
 n.device.visible=act.phone;if(act.phone){n.device.position.set(r[0]-.16,r[1]+.14,.36);n.device.userData.messages.forEach((item,i)=>{item.visible=act.profile==='reply'?i<act.tap.visibleMessages:i<2})}
 // Expose actual animated segments for the collision regression audit.
 root.userData.pose={sit,profile:act.profile,points:{lhip,rhip,lk,rk,lfoot,rfoot,ls,rs,le,re,l,r,head:headPos}};
}

/** Attach a flat-shaded outlined figure to a caller-owned scene/group. */
export function createGraphicFigure(parent,who='A'){const root=createFigure(who);parent.add(root);return root;}
/** Pose helper with a neutral default; optional performance object retains source expressive controls. */
export function poseGraphicFigure(root,options={}){return poseFigure(root,options);}
/** Dispose per-figure geometry; shared palette materials remain cached for other figures. */
export function disposeGraphicFigure(root){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());}
