import * as T from '../../../engine/vendor/three.module.js';
export function cockpit(){
 const scene=new T.Scene();scene.background=new T.Color(0x9ad0e6);scene.add(new T.HemisphereLight(0xf4f8ec,0x3b5969,3));const key=new T.DirectionalLight(0xffdfad,3);key.position.set(-3,6,-4);scene.add(key);
 const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.8}),navy=mat(0x13364b),teal=mat(0x337a89),skin=mat(0xf4e4c9),hair=mat(0x9b9a90),dark=mat(0x23323c),gold=mat(0xeeb668);
 const root=new T.Group();scene.add(root);const sphere=new T.SphereGeometry(1,22,16),cube=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(1,1,1,10);
 function box(m,p,s){const o=new T.Mesh(cube,m);o.position.fromArray(p);o.scale.fromArray(s);root.add(o);return o;}
 function ball(m,p,s){const o=new T.Mesh(sphere,m);o.position.fromArray(p);o.scale.fromArray(s);root.add(o);return o;}
 function rod(m,a,b,r){const v=new T.Vector3(...b).sub(new T.Vector3(...a)),o=new T.Mesh(cylinder,m);o.position.fromArray(a).addScaledVector(v,.5);o.scale.set(r,v.length(),r);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());root.add(o);return o;}
 box(navy,[0,-.3,0],[6,.3,6]);box(dark,[0,.35,1],[1.5,1.3,.5]);ball(teal,[0,.8,.4],[.47,.67,.31]);const headStart=root.children.length;ball(skin,[0,1.83,.28],[.6,.65,.55]);
 for(let i=0;i<9;i++){const a=i/8*Math.PI;ball(hair,[Math.cos(a)*.5,2.13+Math.sin(a)*.15,.32],[.18,.2,.38]);}
 const cap=ball(navy,[0,2.36,.23],[.65,.19,.58]);ball(navy,[0,2.30,-.18],[.61,.065,.47]);ball(gold,[0,2.38,-.31],[.13,.055,.025]);
 const eyes=[];for(const x of[-.21,.21]){eyes.push(ball(dark,[x,1.91,-.232],[.045,.074,.025]));rod(hair,[x-.08,2.07,-.23],[x+.08,2.08,-.23],.025);}
 ball(skin,[0,1.77,-.28],[.09,.11,.1]);const smile=new T.Mesh(new T.TorusGeometry(.14,.018,6,20,Math.PI),dark);smile.rotation.z=Math.PI;smile.position.set(0,1.63,-.24);root.add(smile);const headParts=root.children.slice(headStart),headRig=new T.Group();headRig.position.set(0,1.83,.28);root.add(headRig);for(const part of headParts)headRig.attach(part);
 let rightArm,rightForearm,rightHand;for(const side of[-1,1]){const a=rod(navy,[side*.39,1.15,.32],[side*.63,.84,-.03],.075),b=rod(navy,[side*.63,.84,-.03],[side*.35,.80,-.65],.055),h=ball(skin,[side*.35,.8,-.65],[.10,.10,.10]);if(side===1){rightArm=a;rightForearm=b;rightHand=h;}box(gold,[side*.45,1.31,.13],[.15,.045,.20]);}
 box(navy,[0,.35,-1.8],[4.8,.75,1.2]);box(dark,[0,.76,-1.8],[4.85,.09,1.4]);
 for(let i=0;i<4;i++){box(mat(0x36576a),[-1.65+i*1.1,.84,-1.8],[.82,.10,.65]);for(let j=0;j<3;j++)box(mat(j===1?0xe8b66b:0x99d7cd),[-1.88+i*1.1+j*.18,.9,-1.77],[.08,.025,.25+(j%2)*.12]);}
 rod(dark,[0,.5,-.8],[0,.85,-.8],.05);rod(dark,[-.34,.84,-.8],[.34,.84,-.8],.04);
 for(const x of[-2.5,2.5]){box(navy,[x,1.7,-2.65],[.18,3.4,.18]);rod(navy,[x,3.3,-2.65],[x*.6,3.8,-.5],.08);}box(navy,[0,3.5,-2.65],[5.15,.19,.16]);box(navy,[0,1.8,-2.65],[.15,3.5,.15]);
 // A mounted notebook and moving pencil give the pilot joke an actual action.
 box(dark,[.95,.65,-.40],[.20,.55,.7]);box(mat(0xab8a5c),[1.02,.92,-.65],[.88,.06,.77]);box(mat(0xf9f0d6),[1.02,.961,-.65],[.78,.018,.68]);
 const curve=new T.CatmullRomCurve3([[.69,-.53],[.73,-.69],[.85,-.72],[.89,-.86],[1.08,-.87],[1.18,-.76],[1.36,-.72],[1.36,-.56],[1.18,-.49],[.69,-.53]].map(([x,z])=>new T.Vector3(x,.975,z)));
 const points=curve.getPoints(200),inkGeo=new T.BufferGeometry().setFromPoints(points),drawing=new T.Line(inkGeo,new T.LineBasicMaterial({color:0x3e778a}));root.add(drawing);const pencil=rod(mat(0xe9b95f),[1,.98,-.65],[1.08,1.30,-.60],.018);
 function poseSegment(o,a,b,r){const v=new T.Vector3(...b).sub(new T.Vector3(...a));o.position.fromArray(a).addScaledVector(v,.5);o.scale.set(r,v.length(),r);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());}
 const needles=[];for(let i=0;i<5;i++){const x=-1.75+i*.85,dial=new T.Mesh(new T.TorusGeometry(.16,.018,6,24),gold);dial.rotation.x=Math.PI/2;dial.position.set(x,.92,-2.03);root.add(dial);needles.push(rod(skin,[x,.923,-2.03],[x+.08,.923,-2.1],.008));}
 for(let i=0;i<8;i++)ball(mat(0xe8f0e9),[-18+i*6,4+(i%3),-38],[5,1.5,3]);
 return{scene,root,headRig,eyes,drawing,pencil,rightHand,update(t){cap.rotation.z=Math.sin(t*1.3)*.018;root.rotation.y=Math.sin(t*.4)*.015;const u=Math.max(0,Math.min(1,(t-8.8)/2.3)),point=curve.getPoint(u);headRig.rotation.x=-.12-.03*Math.sin(t*1.3);headRig.rotation.z=.06*Math.sin(u*Math.PI);const blink=1-.94*Math.exp(-Math.pow((t-9.65)/.085,2));for(const eye of eyes)eye.scale.y=.074*blink;drawing.geometry.setDrawRange(0,Math.max(2,Math.floor(u*201)));poseSegment(pencil,point.toArray(),[point.x+.08,point.y+.33,point.z+.04],.018);const hand=[point.x+.03,point.y+.13,point.z+.02];rightHand.position.fromArray(hand);poseSegment(rightArm,[.39,1.15,.32],[.68,.94,-.08],.075);poseSegment(rightForearm,[.68,.94,-.08],hand,.055);for(let i=0;i<needles.length;i++)needles[i].rotation.y=Math.sin(t*.6+i)*.3;}};
}
