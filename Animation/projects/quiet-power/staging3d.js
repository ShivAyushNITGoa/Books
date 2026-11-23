/* Characters, props and story-specific blocking across the connected world. */
import * as THREE from '/vendor/three.module.js';
import {LOCATIONS} from './cinematography.js';
import {createFigure,poseFigure} from './rig3d.js';
const PALE=0xeadbc2,INK=0x292629,LINE=0x9c8a75;
function cube(g,x,y,z,w,h,d,col){let m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:col,roughness:.9}));m.position.set(x,y,z);g.add(m);return m}
function bubble(){
 const g=new THREE.Group();
 // Rounded speech panel with a pointed tail; a graphic element in 3D space.
 const shape=new THREE.Shape();shape.moveTo(-.48,-.30);shape.lineTo(-.18,-.30);shape.lineTo(-.28,-.46);shape.lineTo(.02,-.30);shape.lineTo(.48,-.30);shape.quadraticCurveTo(.56,-.30,.56,-.22);shape.lineTo(.56,.22);shape.quadraticCurveTo(.56,.30,.48,.30);shape.lineTo(-.48,.30);shape.quadraticCurveTo(-.56,.30,-.56,.22);shape.lineTo(-.56,-.22);shape.quadraticCurveTo(-.56,-.30,-.48,-.30);
 const geo=new THREE.ShapeGeometry(shape),back=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:INK,side:THREE.DoubleSide,toneMapped:false}));g.add(back);
 const front=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:PALE,side:THREE.DoubleSide,toneMapped:false}));front.scale.set(.91,.86,1);front.position.z=.025;g.add(front);
 for(let i=0;i<3;i++)cube(g,-.04,.13-i*.13,.055,.65-(i%2)*.18,.025,.018,LINE);return g;
}
function graphicPlan(){let g=new THREE.Group();cube(g,0,0,0,1.35,.9,.1,INK);cube(g,0,0,.07,1.26,.81,.05,0xe3d8bd);cube(g,-.38,0,.11,.24,.25,.03,0xb87969);cube(g,.38,0,.11,.24,.25,.03,0x7c997f);cube(g,0,0,.12,.38,.035,.03,0xb3906a);return g}
export function createStaging(scene){
 const stage={};
 for(const [name,[x,z]] of Object.entries(LOCATIONS)){
  const group=new THREE.Group();group.position.set(x,0,z);scene.add(group);
  const A=createFigure('A'),B=createFigure('B'),C=createFigure('C');group.add(A,B,C);
  const bubbles=[bubble(),bubble(),bubble()];for(const item of bubbles)group.add(item);
  const plan=graphicPlan();group.add(plan);
  const spark=new THREE.Group();group.add(spark);
  for(let i=0;i<8;i++){const dot=new THREE.Mesh(new THREE.SphereGeometry(.045,8,6),new THREE.MeshBasicMaterial({color:i%2?0xf2db9f:0xa6c5ae}));spark.add(dot)}
  // Transparent physical ellipses make grounded feet read without expensive shadow maps.
  for(const fig of [A,B,C]){
   let shadow=new THREE.Mesh(new THREE.CircleGeometry(.48,20),new THREE.MeshBasicMaterial({color:0x241d20,transparent:true,opacity:.16,depthWrite:false}));
   shadow.rotation.x=-Math.PI/2;shadow.scale.set(1,1.5,1);shadow.position.y=.014;fig.add(shadow);
  }
  stage[name]={group,A,B,C,bubbles,plan,spark};
 }
 return stage;
}
export function updateStaging(stage,shot,t,viewAngle=0){
 for(const item of Object.values(stage))item.group.visible=false;
 const s=stage[shot.place];s.group.visible=true;
 const duration=shot.beatEnd-shot.beatStart,p=Math.max(0,Math.min(1,(t-shot.beatStart)/duration));
 const a=shot.action,meeting=['meeting','interrupt','meetingListen','solution','agree'].includes(a);
 const pair=['hook','overExplain','listen','noise','meeting','interrupt','meetingListen','solution','agree','homeTalk','reply','balance','clarity'].includes(a);
 const soloA=a==='choice'||a==='boundary'||(a==='think'&&shot.clip===7),soloB=['question','clearAnswer','pause'].includes(a)||(a==='think'&&shot.clip!==7);
 s.A.visible=pair||soloA;s.B.visible=pair||soloB;
 // On close angles C was crossing directly through the focused person's face.
 // Keep the full cast in the master; isolate the intended actor for singles.
 s.C.visible=meeting&&!shot.angle&&Math.abs(shot.focus[0]-270)<50;
 const seated=['hook','overExplain','listen','noise','meeting','interrupt','meetingListen','solution','agree','homeTalk','reply'].includes(a);
 const walk=a==='think'||a==='pause'||a==='boundary';
 const focusA=soloA?0:-1.75,focusB=soloB?0:1.75;
 const seatedZ=shot.place==='home'?-2.1:-1.95;
 s.A.position.set(focusA+(walk&&a==='boundary'?p*1.4:0),0,seated?seatedZ:.15);
 s.B.position.set(focusB+(walk&&a==='think'?p*.9:0),0,seated?seatedZ:.15);
 s.C.position.set(0,0,-2.75);s.C.scale.setScalar(1);
 s.A.rotation.y=.15;s.B.rotation.y=-.15;s.C.rotation.y=.1;
 poseFigure(s.A,{time:t,talk:['hook','overExplain','listen','noise','meeting','interrupt','meetingListen','homeTalk'].includes(a),sit:seated,
  phone:a==='reply'||a==='boundary',walking:a==='boundary'&&p>.3,thinking:(soloA&&a==='think')||a==='reply',look:1,viewAngle:viewAngle-.15});
 poseFigure(s.B,{time:t,talk:['solution','agree','balance','clearAnswer'].includes(a),listen:['listen','meetingListen'].includes(a),sit:seated,
  pointing:['solution','agree','clearAnswer','clarity','boundary'].includes(a),phone:a==='pause'||a==='homeTalk',phoneLower:a==='pause'?Math.max(0,Math.min(1,(p-.35)*3)):0,walking:a==='think',thinking:a==='think',look:-1,viewAngle:viewAngle+.15});
 poseFigure(s.C,{time:t,talk:a==='interrupt'&&p<.25,sit:meeting,listen:true,look:1,viewAngle:viewAngle-.1});
 for(const bubble of s.bubbles)bubble.visible=false;
 const noisy=['hook','overExplain','noise','interrupt','reply'].includes(a);
 if(noisy){
  let count=a==='hook'?1:a==='reply'?2:3;
  for(let i=0;i<count;i++){const b=s.bubbles[i];b.visible=true;b.position.set(-1.35+i*.65,3.45+i*.24,-1.65-i*.2);b.scale.setScalar(.70+.035*Math.sin(t*3+i));b.rotation.y=viewAngle;}
 }
 s.plan.visible=['solution','agree','clarity','clearAnswer'].includes(a);
 s.spark.visible=s.plan.visible;
 if(s.plan.visible){s.plan.position.set(0,3.65,-1.9);s.plan.rotation.y=.2*Math.sin(t*.45);
  s.spark.position.copy(s.plan.position);s.spark.children.forEach((dot,i)=>{const a=i*Math.PI/4+t*.65;dot.position.set(Math.cos(a)*.95,Math.sin(a)*.7,.18);dot.scale.setScalar(.7+.3*Math.sin(t*3+i))});}

}
