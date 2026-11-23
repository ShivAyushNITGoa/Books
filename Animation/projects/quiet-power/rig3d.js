/* Physical 3D stick figures. They remain graphic and non-realistic: line-like
 * limbs, round heads, small marks and three distinctive color-coded identities.
 * Each limb is a positioned cylinder between animated joints; faces and phones
 * have real depth and remain attached when the camera moves to the side.
 */
import * as THREE from '/vendor/three.module.js';
const ink=0x202125,ivory=0xf0dec3;
const styles={A:{accent:0x586d75,trim:0x91aab0},B:{accent:0x7b8660,trim:0xc0bd85},C:{accent:0xb6785d,trim:0xe0ae83}};
const mats=new Map();
function mat(color){if(!mats.has(color))mats.set(color,new THREE.MeshStandardMaterial({color,roughness:.8}));return mats.get(color)}
function ball(group,x,y,z,r,color,segments=14){const m=new THREE.Mesh(new THREE.SphereGeometry(r,segments,10),mat(color));m.position.set(x,y,z);m.castShadow=true;group.add(m);return m}
function box(group,x,y,z,w,h,d,color){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);m.castShadow=true;group.add(m);return m}
function segment(group,r,color){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,1,10),mat(color));m.castShadow=true;group.add(m);return m}
const Y=new THREE.Vector3(0,1,0);
function placeSegment(mesh,a,b){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),v=B.clone().sub(A);mesh.position.copy(A.add(B).multiplyScalar(.5));mesh.scale.set(1,v.length(),1);mesh.quaternion.setFromUnitVectors(Y,v.normalize())}
export function createFigure(who){
 const style=styles[who],root=new THREE.Group();
 const torso=segment(root,.09,ink),torsoAccent=segment(root,.042,style.accent),neck=segment(root,.07,ink);
 const leftUpper=segment(root,.065,ink),leftLower=segment(root,.06,ink),rightUpper=segment(root,.065,ink),rightLower=segment(root,.06,ink);
 const leftThigh=segment(root,.073,ink),leftShin=segment(root,.067,ink),rightThigh=segment(root,.073,ink),rightShin=segment(root,.067,ink);
 const lh=ball(root,0,0,0,.105,ink),rh=ball(root,0,0,0,.105,ink);
 const lf=ball(root,0,0,0,.115,ink),rf=ball(root,0,0,0,.115,ink);lf.scale.set(1.1,.5,1.8);rf.scale.set(1.1,.5,1.8);
 const head=new THREE.Group();root.add(head);ball(head,0,0,0,.48,ivory,24);
 const cap=new THREE.Mesh(new THREE.SphereGeometry(.486,24,14,0,Math.PI*2,0,Math.PI*.48),mat(ink));head.add(cap);
 // Hair is modeled all around the head; A's sweep and C's tufts make silhouettes distinct.
 if(who==='A') {let fringe=ball(head,-.13,.22,.40,.16,ink);fringe.scale.set(1.65,.60,.34);}
 if(who==='B') {let fringe=ball(head,.12,.20,.40,.13,ink);fringe.scale.set(1.9,.6,.3);}
 if(who==='C')for(let x of [-.24,0,.24]){let tuft=ball(head,x,.39,.05,.14,ink);tuft.scale.set(1,1.12,1)}
 for(let x of [-.16,.16]){
  ball(head,x,.04,.447,.043,ink,10);
  let brow=box(head,x,.17,.431,.14,.035,.035,0x514743);brow.rotation.z=x<0?-.08:.08;
 }
 if(who==='B')for(let i=-4;i<=4;i++){const x=i*.055,z=Math.sqrt(Math.max(.01,.48*.48-x*x-.23*.23));ball(head,x,-.23,z,.015,0x857268,8)}
 if(who==='C'){
  for(const x of [-.16,.16]){let ring=new THREE.Mesh(new THREE.TorusGeometry(.105,.013,6,16),mat(0x574a43));ring.position.set(x,.04,.45);head.add(ring)}
  box(head,0,.04,.457,.11,.018,.02,0x574a43);
 }
 const mouth=ball(head,0,-.15,.46,.052,0x554742,10);mouth.scale.set(1,.28,.2);
 // Narrow coloured body and collar marker preserve stick-figure proportions.
 const collar=ball(root,0,0,0,.12,style.trim);collar.scale.set(1,.6,.5);
 const device=new THREE.Group();root.add(device);box(device,0,0,0,.28,.50,.055,ink);box(device,0,0,.034,.235,.41,.015,0xbcd1c4);box(device,0,.14,.044,.15,.015,.01,0x81978a);device.visible=false;
 const nodes={torso,torsoAccent,neck,leftUpper,leftLower,rightUpper,rightLower,leftThigh,leftShin,rightThigh,rightShin,lh,rh,lf,rf,head,mouth,collar,device};
 root.userData={who,nodes};return root;
}
function point(mesh,p){mesh.position.set(...p)}
export function poseFigure(root,{time=0,talk=false,listen=false,sit=false,phone=false,pointing=false,thinking=false,walking=false,boundary=false,look=0}={}){
 const n=root.userData.nodes,who=root.userData.who,drop=sit?.38:0;
 const hip=[0,1.12-drop,0],neckBase=[0,2.2-drop,0],headPos=[0,2.73-drop,0];
 const bounce=walking?Math.abs(Math.sin(time*7))*.045:Math.sin(time*1.3+(who==='A'?0:1))*.016;
 hip[1]+=bounce;neckBase[1]+=bounce;headPos[1]+=bounce;
 placeSegment(n.torso,hip,neckBase);placeSegment(n.torsoAccent,[0,1.28-drop+bounce,.075],[0,2.05-drop+bounce,.075]);
 placeSegment(n.neck,[0,2.16-drop+bounce,0],[0,2.32-drop+bounce,0]);point(n.collar,[0,2.13-drop+bounce,.02]);
 n.head.position.set(...headPos);n.head.rotation.z=(thinking?-.1:0)+.026*Math.sin(time*1.8+(who==='A'?0:1));n.head.rotation.y=look*.06;
 const h=talk?.3+.9*Math.abs(Math.sin(time*7.3)): .23;n.mouth.scale.y=h;
 const stride=walking?Math.sin(time*7)*.45:0;
 const lk=sit?[-.16,.49,.37]:[-.18,.55,stride*.35],rk=sit?[.19,.49,.37]:[.18,.55,-stride*.35];
 const lfoot=sit?[-.18,.09,.65]:[-.19,.09,stride],rfoot=sit?[.2,.09,.65]:[.19,.09,-stride];
 placeSegment(n.leftThigh,[-.08,hip[1],0],lk);placeSegment(n.leftShin,lk,lfoot);point(n.lf,lfoot);
 placeSegment(n.rightThigh,[.08,hip[1],0],rk);placeSegment(n.rightShin,rk,rfoot);point(n.rf,rfoot);
 const ls=[-.2,2.10-drop+bounce,0],rs=[.2,2.10-drop+bounce,0];
 let l=[-.53,1.28-drop+bounce,-stride*.45],r=[.53,1.28-drop+bounce,stride*.45];
 if(talk)r=[.75,1.65-drop+bounce+.09*Math.sin(time*3.4),.35];
 if(pointing)r=[.92,1.93-drop+bounce,.35];
 if(thinking)r=[.25,2.25-drop+bounce,.47];
 if(boundary)r=[.80,1.88-drop+bounce,.30];
 if(phone){r=[.22,1.72-drop+bounce,.4];l=[-.12+.04*Math.sin(time*6),1.7-drop+bounce,.37]}
 const elbow=(s,h,side)=>[(s[0]+h[0])*.5+side*.13,(s[1]+h[1])*.5-.12,(s[2]+h[2])*.5];
 const le=elbow(ls,l,-1),re=elbow(rs,r,1);
 placeSegment(n.leftUpper,ls,le);placeSegment(n.leftLower,le,l);point(n.lh,l);
 placeSegment(n.rightUpper,rs,re);placeSegment(n.rightLower,re,r);point(n.rh,r);
 n.device.visible=phone;if(phone)n.device.position.set(r[0],r[1]+.14,r[2]+.04);
}
