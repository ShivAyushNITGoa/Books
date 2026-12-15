// Deep, detailed human design. Layered clothing, real faces (eyes with
// iris/pupil and deterministic blinking, brows, nose, mouth variants, ears,
// jaw, chin), hair styles, proper headgear, hands, shoes and held
// accessories. Every motion is a pure function of absolute time, so any seek
// renders the identical frame. Batching is applied only to genuinely static
// subgroups (torso shell, face shell, arm shells) — never to animated eyes or
// posed arms' held props.
import{T,mat,mesh,box,ball,rod,batch}from'./kit.js';
import{dummyDisc}from'./textures.js';
export const SKINS=[0xf6d8b0,0xf0c9a2,0xe0ac7e,0xc98d5e,0xa9714b,0x8a5a38,0xf4dfbe];
export const HAIRS=[0x2e2320,0x4a3323,0x6e4a2c,0x1c1a1a,0xb08c55,0x74402a];
export const IRIS=[0x4a2e1c,0x2e4a5e,0x3c5a34,0x6e4a2c];
// Deterministic blink: closed for about two frames inside a 3.4s cycle.
const blinkOpen=(t,phase)=>{const c=(t+phase)%3.4;if(c>=.1)return 1;return c<.04?.12:.12+.88*(c-.04)/.06;};
export function character(parent,spec={}){
 const{height=1,kid=false,skin=SKINS[0],hair={style:'crop',color:HAIRS[0]},headgear='none',brows='arch',iris=IRIS[0],mouth='smile',outfit={jacket:0x2b777b,sleeve:null,pants:0x33424a,shoes:0x22303a,vest:false,tie:false,epaulettes:false},accessory='none',walk=false,phase=0,pose=null,cheeks=false,glasses=false,mustache=false,labcoat=false,medals=false,backpack=null,cape=false,keysOnHead=false,dummy=false}=spec;
 const coatM=mat(outfit.jacket),sleeveM=mat(outfit.sleeve??outfit.jacket),pantsM=mat(outfit.pants),shoeM=mat(outfit.shoes),skinM=mat(skin),hairM=mat(hair.color),darkM=mat(0x263036);
 const root=new T.Group();parent.add(root);const body=new T.Group();root.add(body);body.scale.setScalar(kid?.72*height:height);
 // Legs: hip pivot + knee pivot so walking bends naturally.
 const legs=[],knees=[],shoes=[];
 for(const s of[-1,1]){
  const hip=new T.Group();body.add(hip);hip.position.set(s*.095,.8,0);
  rod(hip,pantsM,[0,0,0],[0,-.36,.01],.078);ball(hip,pantsM,[0,-.36,.01],[.078,.078,.078]);
  const knee=new T.Group();hip.add(knee);knee.position.set(0,-.36,.01);
  rod(knee,pantsM,[0,0,0],[0,-.31,-.01],.062);
  const shoe=new T.Group();knee.add(shoe);shoe.position.set(0,-.34,-.01);
  box(shoe,shoeM,[0,.02,.05],[.13,.10,.25]);ball(shoe,shoeM,[0,.05,.16],[.065,.065,.09]);box(shoe,darkM,[0,-.05,.05],[.14,.04,.27]);
  legs.push(hip);knees.push(knee);shoes.push(shoe);}
 // Pelvis and layered torso (static shell, batched at the end).
 const torso=new T.Group();body.add(torso);
 box(torso,pantsM,[0,.84,0],[.27,.16,.19]);
 const chest=ball(torso,coatM,[0,1.13,0],[.28,.31,.20]);
 box(torso,darkM,[0,.95,0],[.29,.05,.21]);
 box(torso,coatM,[0,1.30,0],[.30,.10,.22]);
 box(torso,mat(0x1d2b32),[0,1.16,.195],[.025,.34,.02]);
 for(const s of[-1,1]){const collar=box(torso,coatM,[s*.12,1.36,.16],[.10,.06,.10]);collar.rotation.x=.5;}
 if(outfit.vest){
  const vestM=mat(0xd8a23c),stripeM=mat(0xf2ead4);
  for(const s of[-1,1]){box(torso,vestM,[s*.17,1.14,.19],[.13,.42,.045]);box(torso,vestM,[s*.17,1.14,-.19],[.13,.42,.045]);
   for(const y of[1.28,1.02])box(torso,stripeM,[s*.17,y,.215],[.13,.055,.02]);}
  box(torso,vestM,[0,1.14,0],[.09,.42,.42]);}
 if(outfit.tie){box(torso,mat(0x8a3a2e),[0,1.30,.21],[.055,.06,.02]);box(torso,mat(0x8a3a2e),[0,1.17,.205],[.05,.20,.018]);box(torso,mat(0xf1ede2),[0,1.38,.20],[.12,.08,.015]);}
 if(outfit.epaulettes)for(const s of[-1,1])box(torso,mat(0xe9b65c),[s*.24,1.345,0],[.14,.028,.09]);
 if(labcoat){const coat=mat(0xf1efe6);ball(torso,coat,[0,.86,0],[.30,.22,.22]);box(torso,coat,[0,.70,0],[.40,.30,.24]);
  for(const s of[-1,1])box(torso,coat,[s*.11,1.16,.205],[.10,.40,.02]);box(torso,mat(0xc9c5b6),[.17,.98,.215],[.09,.07,.012]);rod(torso,mat(0x2e5d8a),[.15,1.0,.22],[.15,1.08,.22],.01);}
 if(medals){const rib=[0xb8453a,0x2e5d8a,0xe9b65c,0x3c7a4a];rib.forEach((c,i)=>box(torso,mat(c),[-.13+(i%2)*.06,1.24-Math.floor(i/2)*.035,.20],[.05,.025,.012]));
  ball(torso,mat(0xe9b65c),[.14,1.22,.205],[.028,.028,.012]);}
 // Arms: shoulder pivot, elbow ball, forearm, hand + thumb.
 const arms=[];
 for(const s of[-1,1]){
  const arm=new T.Group();body.add(arm);arm.position.set(s*.27,1.28,0);
  ball(arm,coatM,[0,0,0],[.095,.095,.095]);
  rod(arm,sleeveM,[0,0,0],[s*.04,-.20,.07],.07);ball(arm,sleeveM,[s*.04,-.20,.07],[.066,.066,.066]);
  rod(arm,sleeveM,[s*.04,-.20,.07],[s*.06,-.35,.17],.058);
  ball(arm,skinM,[s*.06,-.35,.17],[.075,.075,.075]);ball(arm,skinM,[s*.06,-.33,.24],[.03,.04,.03]);
  batch(arm);arms.push(arm);}
 rod(torso,skinM,[0,1.40,0],[0,1.52,0],.078);
 // Head with a real face; the static face shell batches separately from eyes.
 const head=new T.Group();body.add(head);head.position.y=1.62;
 const face=new T.Group();head.add(face);
 ball(face,skinM,[0,0,0],[.32,.34,.30]);
 ball(face,skinM,[0,-.10,.03],[.24,.17,.22]);
 ball(face,skinM,[0,-.16,.20],[.055,.05,.055]);
 for(const s of[-1,1])ball(face,skinM,[s*.315,.02,-.01],[.06,.08,.05]);
 ball(face,skinM,[0,-.03,.30],[.048,.062,.05]);
 const eyes=[],lids=[];
 for(const s of[-1,1]){
  const eye=new T.Group();head.add(eye);eye.position.set(s*.115,.05,.262);
  ball(eye,mat(0xf8f4ea),[0,0,0],[.055,.062,.022]);
  ball(eye,mat(iris),[0,-.002,.012],[.03,.036,.016]);
  ball(eye,darkM,[0,-.002,.02],[.015,.017,.012]);
  eyes.push(eye);
  const lid=ball(head,skinM,[s*.115,.115,.262],[.062,.028,.022]);lids.push(lid);
  const lift=brows==='arch'?.035:brows==='angled'?.055:0;
  rod(face,hairM,[s*.07,.145,.255],[s*.16,.145+lift,.255],.013);}
 if(mouth==='open'){ball(face,darkM,[0,-.12,.268],[.052,.038,.02]);box(face,mat(0xf8f4ea),[0,-.095,.272],[.06,.014,.012]);}
 else if(mouth==='grit')box(face,darkM,[0,-.115,.27],[.095,.02,.02]);
 else if(mouth==='neutral')rod(face,darkM,[-.05,-.115,.268],[.05,-.115,.268],.012);
 else{rod(face,darkM,[-.055,-.104,.265],[0,-.124,.27],.012);rod(face,darkM,[0,-.124,.27],[.055,-.104,.265],.012);}
 if(cheeks)for(const s of[-1,1])ball(face,mat(0xe8a47c),[s*.175,-.045,.225],[.048,.04,.04]);
 const H=hair.style;
 if(H!=='bald'){
  ball(face,hairM,[0,.175,-.03],[.325,.19,.30]);
  if(H==='bun')ball(face,hairM,[0,.14,-.28],[.13,.13,.13]);
  if(H==='curly')for(const[x,y,z,r]of[[.13,.19,.10,.12],[-.13,.19,.10,.12],[.11,.20,-.13,.12],[-.11,.20,-.13,.12],[.22,.12,-.02,.11],[-.22,.12,-.02,.11]])ball(face,hairM,[x,y,z],[r,r,r]);
  if(H==='ponytail'){ball(face,hairM,[0,.1,-.27],[.06,.06,.05]);rod(face,hairM,[0,.08,-.3],[0,-.1,-.36],.05);ball(face,hairM,[0,-.13,-.36],[.065,.09,.06]);}}
 if(headgear==='pilotcap'){const capM=mat(0x1d2b33);
  mesh(face,new T.CylinderGeometry(.365,.365,.035,18),capM,[0,.175,0],[1,1,1]);
  mesh(face,new T.CylinderGeometry(.21,.255,.17,16),capM,[0,.265,0],[1,1,1]);
  mesh(face,new T.CylinderGeometry(.258,.262,.045,18),mat(0xe9b65c),[0,.19,0],[1,1,1]);
  for(const s of[-1,1])box(face,mat(0xe9b65c),[s*.035,.30,.235],[.06,.02,.03]);}
 else if(headgear==='hardhat'){const hatM=mat(0xf2b53c);
  ball(face,hatM,[0,.26,0],[.30,.20,.30]);
  mesh(face,new T.TorusGeometry(.30,.028,6,18),hatM,[0,.16,0],[1,1,1]).rotation.x=Math.PI/2;
  box(face,hatM,[0,.40,.16],[.07,.10,.18]);}
 else if(headgear==='eardefenders'){
  mesh(face,new T.TorusGeometry(.345,.026,6,20,Math.PI),mat(0x263036),[0,.05,0],[1,1,1]);
  for(const s of[-1,1])mesh(face,new T.CylinderGeometry(.115,.115,.09,14),mat(0x8a3a2e),[s*.335,.02,0],[1,1,1]).rotation.z=Math.PI/2;}
 else if(headgear==='headphones'){
  mesh(face,new T.TorusGeometry(.335,.024,6,20,Math.PI),mat(0x25323a),[0,.06,0],[1,1,1]);
  for(const s of[-1,1])mesh(face,new T.CylinderGeometry(.098,.098,.07,12),mat(0x2b777b),[s*.33,.02,0],[1,1,1]).rotation.z=Math.PI/2;}
 else if(headgear==='cap'){const capM=mat(0x31424e);
  mesh(face,new T.CylinderGeometry(.335,.335,.10,18),capM,[0,.24,0],[1,1,1]);
  box(face,capM,[0,.20,.30],[.30,.028,.17]);}
 if(glasses){const gm=mat(0x1f2428,.4,.3);for(const s of[-1,1]){mesh(face,new T.TorusGeometry(.066,.012,6,16),gm,[s*.115,.05,.29],[1,1,1]);}
  rod(face,gm,[-.05,.06,.295],[.05,.06,.295],.01);for(const s of[-1,1])rod(face,gm,[s*.18,.06,.27],[s*.31,.06,.05],.01);}
 if(mustache)box(face,hairM,[0,-.07,.29],[.13,.03,.03]);
 if(headgear==='officercap'){const capM=mat(0x5d6340),visor=mat(0x2a2620,.4);
  mesh(face,new T.CylinderGeometry(.36,.31,.13,20),capM,[0,.27,-.01],[1,1,1]);mesh(face,new T.CylinderGeometry(.312,.315,.05,20),mat(0x3d3a2a),[0,.205,0],[1,1,1]);
  box(face,visor,[0,.19,.27],[.36,.025,.17]);ball(face,mat(0xe9b65c),[0,.27,.30],[.045,.045,.02]);}
 else if(headgear==='helmet'){const hm=mat(0x55603f,.7,.15);mesh(face,new T.SphereGeometry(.37,18,10,0,Math.PI*2,0,Math.PI/2),hm,[0,.12,-.01],[1,.95,1.04]);
  mesh(face,new T.TorusGeometry(.37,.035,6,22),hm,[0,.125,-.01],[1,1.04,1]).rotation.x=Math.PI/2;}
 else if(headgear==='garrison'){const capM=mat(0x6b6f45);box(face,capM,[0,.30,0],[.18,.10,.52]);mesh(face,new T.CylinderGeometry(.09,.09,.52,10),capM,[0,.35,0],[1,1,1]).rotation.x=Math.PI/2;}
 // Open mouth for laughs / reactions (kept outside the batch so it can toggle).
 const mouthOpen=ball(head,darkM,[0,-.125,.27],[.07,.05,.02]);mouthOpen.visible=false;
 batch(face);batch(torso);
 // Accessories attach after batching so they keep their own transforms.
 if(accessory==='tablet'){const tab=new T.Group();torso.add(tab);tab.position.set(-.36,.93,.32);tab.rotation.x=-.6;
  box(tab,mat(0x202e36),[0,0,0],[.34,.24,.03]);box(tab,mat(0x7fb3d6),[0,0,.02],[.30,.20,.008]);}
 if(accessory==='wands')for(const[i,s]of[[0,-1],[1,1]]){const wand=rod(arms[i],mat(0xe07b3a),[s*.06,-.35,.17],[s*.06,-.35,.62],.024);ball(wand,mat(0xf2b53c),[s*.06,-.35,.62],[.045,.045,.045]);}
 if(accessory==='extinguisher'){const ext=new T.Group();torso.add(ext);
  const redM=mat(0xb84f42);mesh(ext,new T.CylinderGeometry(.115,.115,.44,14),redM,[0,1.12,-.30],[1,1,1]);
  ball(ext,redM,[0,1.36,-.30],[.075,.06,.075]);rod(ext,darkM,[0,1.36,-.30],[.10,1.30,-.12],.02);
  box(ext,mat(0xd8d3c6),[0,1.02,-.30],[.10,.05,.23]);}
 if(accessory==='clipboard'){const clip=new T.Group();arms[0].add(clip);clip.position.set(-.06,-.35,.20);clip.rotation.x=-1.1;
  box(clip,mat(0xd8c9a3),[0,0,0],[.26,.34,.02]);box(clip,mat(0x8a6a3f),[0,.17,.012],[.10,.035,.02]);box(clip,mat(0x9fb8be),[0,-.02,.012],[.20,.24,.01]);}
 if(accessory==='wrench'){const wr=new T.Group();arms[1].add(wr);wr.position.set(.06,-.38,.20);
  rod(wr,mat(0x9aa4a8),[0,0,0],[0,-.16,.02],.024);box(wr,mat(0x9aa4a8),[0,-.20,.02],[.03,.07,.055]);}
 // Film props (elevator-doors): backpack, megaphone, phone, umbrella, cape, keys on the head, dummy discs.
 const extras={};
 if(backpack){const bp=new T.Group();torso.add(bp);const bm=mat(backpack);
  ball(bp,bm,[0,1.12,-.25],[.22,.25,.12]);box(bp,bm,[0,.98,-.31],[.26,.16,.06]);box(bp,mat(0x2a2f36),[0,1.0,-.355],[.16,.06,.02]);
  for(const s of[-1,1])rod(bp,mat(0x2a2f36),[s*.13,1.33,-.14],[s*.15,.98,.17],.02);}
 if(accessory==='megaphone'){const mg=new T.Group();arms[1].add(mg);mg.position.set(.06,-.35,.2);
  mesh(mg,new T.CylinderGeometry(.06,.14,.28,14,1,true),mat(0xf2f2ee),[0,0,.16],[1,1,1]).rotation.x=Math.PI/2;
  mesh(mg,new T.CylinderGeometry(.065,.065,.05,12),mat(0xd8452f),[0,0,.02],[1,1,1]).rotation.x=Math.PI/2;
  box(mg,mat(0x2a2f36),[0,-.07,.04],[.03,.1,.04]);extras.megaphone=mg;}
 if(accessory==='phone'){const ph=new T.Group();arms[1].add(ph);ph.position.set(.05,-.31,.25);ph.rotation.x=-.9;
  box(ph,mat(0x1f2428),[0,0,0],[.075,.14,.012]);box(ph,new T.MeshBasicMaterial({color:0x8fd3ff}),[0,0,.007],[.064,.12,.002]);extras.phone=ph;}
 if(accessory==='umbrella'){const um=new T.Group();arms[1].add(um);um.position.set(.06,-.35,.17);
  rod(um,mat(0x2a2f36),[0,0,0],[0,0,1.25],.014);rod(um,mat(0x6e4a2c),[0,0,0],[0,-.06,-.06],.02);
  mesh(um,new T.CylinderGeometry(.03,.07,.62,8),mat(0x2e5d8a),[0,0,.7],[1,1,1]).rotation.x=Math.PI/2;
  ball(um,mat(0xc9ccd0),[0,0,1.26],[.02,.02,.02]);extras.umbrella=um;}
 if(cape){const cp=new T.Group();torso.add(cp);cp.position.set(0,1.36,-.2);
  const cm=new T.MeshStandardMaterial({color:0xd8322a,roughness:.6,side:T.DoubleSide});
  const g=new T.PlaneGeometry(.62,.95,4,6);g.translate(0,-.47,0);const cl=mesh(cp,g,cm,[0,0,0]);cl.rotation.x=.25;
  ball(cp,mat(0xf2c230),[0,.0,.36],[.06,.06,.02]);extras.cape=cp;cp.visible=false;}
 if(keysOnHead){const ky=new T.Group();head.add(ky);ky.position.set(.06,.36,.04);ky.rotation.z=.3;
  const km=mat(0xd9b664,.35,.7);mesh(ky,new T.TorusGeometry(.045,.01,6,16),km,[0,0,0]).rotation.x=Math.PI/2;
  for(const[a,c]of[[.5,0xb8bcc2],[-.6,0xd9b664]]){const k=new T.Group();ky.add(k);k.rotation.y=a;box(k,mat(c,.35,.7),[.08,-.005,0],[.1,.012,.03]);ball(k,mat(c,.35,.7),[.035,-.005,0],[.03,.012,.03]);}
  extras.keys=ky;ky.visible=false;}
 if(dummy){const dm=mat(0x1a1a1a);for(const s of[-1,1]){const d=mesh(head,new T.CircleGeometry(.09,20),new T.MeshStandardMaterial({map:dummyDisc(),roughness:.6}),[s*.388,.03,0]);d.rotation.y=s*Math.PI/2;d.userData.dummyDisc=true;}
  rod(head,dm,[0,.34,-.2],[0,.34,.2],.006);}
 return{root,body,arms,legs,knees,chest,eyes,lids,head,mouthOpen,extras,
  update(t,opt={}){
   const open=blinkOpen(t,phase);
   for(const eye of eyes)eye.scale.y=.12+.88*open;
   chest.scale.y=.31*(1+.012*Math.sin(t*1.8+phase));
   const angles=(p,o,t,walk)=>{const w=walk?t*7.2:0;
   const swing=walk?Math.sin(w)*.5:0,idle=Math.sin(t*1.9+phase)*.06;
   let aL=walk?swing:idle,aR=walk?-swing:-idle;
   if(p==='up'){aL=-2.55+Math.sin(t*2+phase)*.05;aR=-2.55-Math.sin(t*2+phase)*.05;}
   else if(p==='point'){aR=-1.35+Math.sin(t*2.2+phase)*.05;aL=idle;}
   else if(p==='hold'){aL=-.55;aR=-.55;}
   else if(p==='fold'){aL=-1.15;aR=-1.15;}
   else if(p==='shake'){aR=-1.05+Math.sin(t*9)*.12;aL=idle;}
   else if(p==='present'){aL=-1.2;aR=-1.2;}
   else if(p==='holdup'){aR=-2.3;aL=idle;}
   else if(p==='wave'){aR=-2.75;aL=idle;}
   else if(p==='reach'){aR=-1.5;aL=idle;}
   else if(p==='reach2'){aL=-1.45;aR=-1.45;}
   else if(p==='flex'){aL=-2.2;aR=-2.2;}
   else if(p==='pat'){aL=.25;aR=.25;}
   else if(p==='thumb'){aR=-1.9;aL=idle;}
   else if(p==='hero'){aR=-2.9;aL=.35;}
   let zL=.12,zR=-.12;if(p==='fold'){zL=-.75;zR=.75;}if(p==='present'){zL=.55;zR=-.55;}
   if(p==='wave')zR=-.35+Math.sin(t*11)*.32;if(p==='flex'){zL=1.1;zR=-1.1;}if(p==='pat'){zL=.32+Math.sin(t*9)*.08;zR=-.32-Math.sin(t*9+1)*.08;}
   if(p==='reach2'){zL=.22;zR=-.22;}if(p==='hero')zR=-.15;
   if(o.arms){[aL,aR,zL,zR]=[o.arms[0]??aL,o.arms[1]??aR,o.arms[2]??zL,o.arms[3]??zR];}
   return[aL,aR,zL,zR];};
   const p=opt.pose??pose,w=walk?t*7.2:0,w0=t*7.2;
   let[aL,aR,zL,zR]=angles(p,opt,t,walk);
   // pose blending (stateless low-pass): weighted mix of the poses of the last ~0.3 s, each evaluated at the
   // current time — a held pose is exact, waves keep their speed, and any pose change eases instead of snapping
   const bs=opt.blendSamples;let fw=walk?1:0,fc=opt.cape?1:0;
   if(bs&&bs.length>1){let W=0;aL=aR=zL=zR=0;fw=0;fc=0;for(const{o,w:k}of bs){const q=angles(o.pose??pose,o,t,!!o.walk);aL+=q[0]*k;aR+=q[1]*k;zL+=q[2]*k;zR+=q[3]*k;fw+=(o.walk?1:0)*k;fc+=(o.cape?1:0)*k;W+=k;}aL/=W;aR/=W;zL/=W;zR/=W;fw/=W;fc/=W;}
   arms[0].rotation.x=aL;arms[1].rotation.x=aR;arms[0].rotation.z=zL;arms[1].rotation.z=zR;
   mouthOpen.visible=!!opt.mouth||(opt.laugh>0&&Math.sin(t*14)>-.3);
   if(walk){legs[0].rotation.x=Math.sin(w)*.52;legs[1].rotation.x=Math.sin(w+Math.PI)*.52;
    knees[0].rotation.x=Math.max(0,-Math.sin(w))*.85;knees[1].rotation.x=Math.max(0,Math.sin(w))*.85;
    body.position.y=Math.abs(Math.cos(w))*.045;}
   else{for(const knee of knees)knee.rotation.x=0;for(const leg of legs)leg.rotation.x=0;body.position.y=0;body.rotation.z=Math.sin(t*.9+phase)*.016;}
   if(!walk&&fw>0){const k=fw*fw*(3-2*fw);legs[0].rotation.x=Math.sin(w0)*.52*k;legs[1].rotation.x=Math.sin(w0+Math.PI)*.52*k;knees[0].rotation.x=Math.max(0,-Math.sin(w0))*.85*k;knees[1].rotation.x=Math.max(0,Math.sin(w0))*.85*k;}
   else if(walk&&fw<1){const k=fw*fw*(3-2*fw);for(const l of legs)l.rotation.x*=k;for(const n of knees)n.rotation.x*=k;body.position.y*=k;}
   const laugh=opt.laugh??0;if(laugh>0){body.position.y+=Math.abs(Math.sin(t*13))*.035*laugh;body.rotation.x=-.12*laugh;}else body.rotation.x=opt.lean??0;
   head.rotation.y=(opt.look??0)+Math.sin(t*.6+phase)*.05;head.rotation.x=(opt.nod??0)-(laugh>0?.25*laugh:0);
   if(opt.kick){legs[1].rotation.x=-opt.kick*1.1;knees[1].rotation.x=opt.kick*.2;}
   // crouch: thighs forward, knees bend twice as far (shins tilt back, feet stay under the hips and flat), hips drop
   {const a=opt.crouch||0;for(const sh of shoes)sh.rotation.x=-a;if(a){for(const l of legs)l.rotation.x-=a;for(const n of knees)n.rotation.x+=2*a;body.position.y-=(.36+.34)*(1-Math.cos(a))*body.scale.y;}}
   if(opt.squeeze)body.scale.x=(kid?.72*height:height)*(1-opt.squeeze*.12),body.scale.z=(kid?.72*height:height)*(1+opt.squeeze*.08);
   if(extras.cape){extras.cape.children[0].rotation.x=.35+Math.sin(t*7)*.12+fc*.5;extras.cape.visible=fc>.01;extras.cape.scale.setScalar(Math.max(.001,fc*fc*(3-2*fc)));}
   if(extras.keys)extras.keys.visible=!!opt.keys;
   if(extras.megaphone)extras.megaphone.visible=opt.megaphone!==false;
   if(extras.umbrella)extras.umbrella.visible=opt.umbrella!==false;
  }};
}
// Simplified window passenger: head + shoulders only, facing outward (+Z).
export function passengerHead(parent,{skin=SKINS[0],hair={style:'crop',color:HAIRS[0]},iris=IRIS[0],phase=0,coat=0x31424e}={}){
 const root=new T.Group();parent.add(root);const skinM=mat(skin),hairM=mat(hair.color),darkM=mat(0x263036),coatM=mat(coat);
 ball(root,coatM,[0,.06,.02],[.27,.20,.24]);ball(root,coatM,[0,.02,.16],[.20,.16,.16]);
 const face=new T.Group();root.add(face);
 ball(face,skinM,[0,.3,0],[.24,.27,.24]);ball(face,skinM,[0,.22,.05],[.19,.13,.18]);
 ball(face,skinM,[0,.28,.22],[.036,.046,.04]);
 const eyes=[];
 for(const s of[-1,1]){const eye=new T.Group();root.add(eye);eye.position.set(s*.09,.32,.19);
  ball(eye,mat(0xf8f4ea),[0,0,0],[.042,.048,.018]);ball(eye,mat(iris),[0,0,.01],[.023,.028,.013]);ball(eye,darkM,[0,0,.017],[.012,.014,.01]);eyes.push(eye);}
 const H=hair.style;
 if(H!=='bald')ball(face,hairM,[0,.40,-.02],[.245,.16,.235]);
 if(H==='bun')ball(face,hairM,[0,.34,-.22],[.10,.10,.10]);
 batch(face);
 return{root,eyes,update(t){const open=blinkOpen(t,phase);for(const e of eyes)e.scale.y=.12+.88*open;}};}
