import * as T from '../../../engine/vendor/three.module.js';
export function cockpit(){
 const scene=new T.Scene();scene.background=new T.Color(0x9ad0e6);scene.add(new T.HemisphereLight(0xf4f8ec,0x3b5969,3));const key=new T.DirectionalLight(0xffdfad,3);key.position.set(-3,6,-4);scene.add(key);
 const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.8}),navy=mat(0x13364b),teal=mat(0x337a89),skin=mat(0xf4e4c9),hair=mat(0x9b9a90),dark=mat(0x23323c),gold=mat(0xeeb668);
 const root=new T.Group();scene.add(root);const sphere=new T.SphereGeometry(1,22,16),cube=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(1,1,1,10);
 function box(m,p,s){const o=new T.Mesh(cube,m);o.position.fromArray(p);o.scale.fromArray(s);root.add(o);return o;}
 function ball(m,p,s){const o=new T.Mesh(sphere,m);o.position.fromArray(p);o.scale.fromArray(s);root.add(o);return o;}
 function rod(m,a,b,r){const v=new T.Vector3(...b).sub(new T.Vector3(...a)),o=new T.Mesh(cylinder,m);o.position.fromArray(a).addScaledVector(v,.5);o.scale.set(r,v.length(),r);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());root.add(o);return o;}
 box(navy,[0,-.3,0],[6,.3,6]);box(dark,[0,.35,1],[1.5,1.3,.5]);ball(teal,[0,.8,.4],[.47,.67,.31]);ball(skin,[0,1.83,.28],[.6,.65,.55]);
 for(let i=0;i<9;i++){const a=i/8*Math.PI;ball(hair,[Math.cos(a)*.5,2.13+Math.sin(a)*.15,.32],[.18,.2,.38]);}
 const cap=ball(navy,[0,2.36,.23],[.65,.19,.58]);ball(navy,[0,2.30,-.18],[.61,.065,.47]);ball(gold,[0,2.38,-.31],[.13,.055,.025]);
 for(const x of[-.21,.21]){ball(dark,[x,1.91,-.232],[.045,.074,.025]);rod(hair,[x-.08,2.07,-.23],[x+.08,2.08,-.23],.025);}
 ball(skin,[0,1.77,-.28],[.09,.11,.1]);const smile=new T.Mesh(new T.TorusGeometry(.14,.018,6,20,Math.PI),dark);smile.rotation.z=Math.PI;smile.position.set(0,1.63,-.24);root.add(smile);
 for(const side of[-1,1]){rod(navy,[side*.39,1.15,.32],[side*.63,.84,-.03],.075);rod(navy,[side*.63,.84,-.03],[side*.35,.80,-.65],.055);ball(skin,[side*.35,.8,-.65],[.10,.10,.10]);box(gold,[side*.45,1.31,.13],[.15,.045,.20]);}
 box(navy,[0,.35,-1.8],[4.8,.75,1.2]);box(dark,[0,.76,-1.8],[4.85,.09,1.4]);
 for(let i=0;i<4;i++){box(mat(0x36576a),[-1.65+i*1.1,.84,-1.8],[.82,.10,.65]);for(let j=0;j<3;j++)box(mat(j===1?0xe8b66b:0x99d7cd),[-1.88+i*1.1+j*.18,.9,-1.77],[.08,.025,.25+(j%2)*.12]);}
 rod(dark,[0,.5,-.8],[0,.85,-.8],.05);rod(dark,[-.34,.84,-.8],[.34,.84,-.8],.04);
 for(const x of[-2.5,2.5]){box(navy,[x,1.7,-2.65],[.18,3.4,.18]);rod(navy,[x,3.3,-2.65],[x*.6,3.8,-.5],.08);}box(navy,[0,3.5,-2.65],[5.15,.19,.16]);box(navy,[0,1.8,-2.65],[.15,3.5,.15]);
 return{scene,root,update(t){cap.rotation.z=Math.sin(t*1.3)*.018;root.rotation.y=Math.sin(t*.4)*.015;}};
}
