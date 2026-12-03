import{T,mat,mesh,box,ball,rod,slab,fin,batch}from'./geometry.js';
// Generic unarmed naval twin-engine fighter. +X is nose/forward; wheel bottoms Y=0.
// No real service insignia, weapons or aircraft-performance claim.
export function fighter(parent,{parked=false}={}){
 const root=new T.Group();root.name='Generic naval fighter';parent.add(root);const body=new T.Group();root.add(body);
 const paint=mat(0xc8d4d6,.52,.3),edge=mat(0x879fa9,.55,.35),dark=mat(0x152c3b,.45,.2),metal=mat(0x72848d,.38,.7),orange=mat(0xef9b50),rubber=mat(0x13212b),cream=mat(0xffecd0),blue=mat(0x65b1cf,.25,.48);
 const profile=[[-8.2,.35],[-6.8,.85],[-4.5,1.12],[1.8,1.05],[4.3,.78],[6.9,.40],[9.3,.015]].map(([x,r])=>new T.Vector2(r,x));
 const fuselage=mesh(body,new T.LatheGeometry(profile,32),paint,[0,2.08,0],[1,1,.83]);fuselage.rotation.z=-Math.PI/2;
 // Wide blended shoulders and swept wings, not a reskinned civilian airliner.
 for(const side of[-1,1]){
  slab(body,[[4.1,side*.50],[.5,side*2.0],[-2.7,side*7.0],[-4.0,side*6.8],[-3.15,side*2.0],[-6.9,side*.75]],.17,paint,2.06);
  slab(body,[[-4.6,side*.7],[-6.8,side*3.7],[-8.2,side*3.4],[-7.35,side*.6]],.15,edge,2.2);
  // Fold hinge, flap seam and leading edge: lifted above parent to avoid z-fighting.
  rod(body,edge,[-2.14,2.088,side*5.0],[-3.8,2.088,side*5.0],.025);
  rod(body,edge,[-2.3,2.09,side*2.5],[-3.5,2.09,side*6.4],.022);
  const finGroup=new T.Group();finGroup.position.set(-5.7,2.5,side*.9);finGroup.rotation.x=side*.22;body.add(finGroup);
  fin(finGroup,[[0,0],[-.55,3.25],[-2.3,3.55],[-1.85,.0]],.13,edge,[0,0,-.065]);
  fin(finGroup,[[-.47,2.75],[-.55,3.25],[-2.3,3.55],[-2.22,3.04]],.15,orange,[0,0,-.075]);
  const nacelle=mesh(body,new T.CylinderGeometry(.60,.77,4.6,24,1,true),edge,[-5.62,1.95,side*.71]);nacelle.rotation.z=Math.PI/2;
  const exit=mesh(body,new T.TorusGeometry(.51,.095,8,24),metal,[-8.0,1.95,side*.71]);exit.rotation.y=Math.PI/2;
  mesh(body,new T.CircleGeometry(.47,24),dark,[-8.035,1.95,side*.71]).rotation.y=-Math.PI/2;
  // Intake lips and dark open aperture face toward the nose.
  const intake=mesh(body,new T.CylinderGeometry(.46,.58,1.9,16,1,true),edge,[.2,1.65,side*.93]);intake.rotation.z=-Math.PI/2;
  mesh(body,new T.CircleGeometry(.42,20),dark,[1.16,1.65,side*.93]).rotation.y=Math.PI/2;
  for(let i=0;i<5;i++)box(body,dark,[-3.8-i*.29,2.92,side*.5],[.12,.018,.27]);
  ball(body,side<0?mat(0xf36d5f):mat(0x94e1bf),[-3.8,2.15,side*6.83],[.09,.065,.12]);
 }
 // Cockpit is opaque stylized glass plus visible pale rounded helmet/surface face.
 ball(body,dark,[3.3,2.86,0],[2.0,.78,.63]);ball(body,blue,[3.45,3.05,0],[1.64,.63,.57]);
 rod(body,edge,[1.7,2.95,-.47],[1.7,2.95,.47],.065);
 ball(body,dark,[3.10,3.52,0],[.40,.49,.37]);ball(body,cream,[3.15,3.61,.29],[.32,.34,.15]);ball(body,dark,[3.37,3.69,.405],[.12,.055,.018]);ball(body,orange,[3.06,3.93,0],[.37,.12,.36]);
 rod(body,metal,[8.6,2.08,0],[10.05,2.08,0],.028);
 // Belly panels and arrestor hook are modelled so underside launch views are finished.
 box(body,edge,[-.8,1.24,0],[3.2,.09,.9]);rod(body,metal,[-6.1,1.4,0],[-7.9,1.12,0],.055);
 const gear=new T.Group();root.add(gear);const wheels=[];
 for(const[x,z,r]of[[4.2,0,.38],[-1.8,-1.55,.49],[-1.8,1.55,.49]]){
  rod(gear,metal,[x,1.65,z],[x-.23,r,z],.10);rod(gear,cream,[x,1.48,z],[x-.10,.88,z],.13);
  // Scissor brace and hydraulic line stay attached to their own gear assembly.
  rod(gear,metal,[x-.06,1.25,z+.13],[x+.18,.94,z+.13],.035);
  rod(gear,metal,[x+.18,.94,z+.13],[x-.18,.68,z+.13],.035);
  rod(gear,dark,[x+.10,1.55,z-.12],[x-.15,.62,z-.12],.022);
  const w=mesh(gear,new T.CylinderGeometry(r,r,.31,18),rubber,[x-.23,r,z]);w.rotation.x=Math.PI/2;wheels.push(w);
  for(const side of[-1,1]){const hub=mesh(gear,new T.CircleGeometry(r*.54,16),metal,[x-.23,r,z+side*.16]);hub.rotation.y=side===1?0:Math.PI;}
 }
 const bar=new T.Group();bar.position.set(4,.9,0);root.add(bar);rod(bar,orange,[0,0,0],[1.15,-.76,0],.085);rod(bar,metal,[1.15,-.76,-.22],[1.15,-.76,.22],.09);
 const flames=new T.Group();root.add(flames);const flameMat=new T.MeshBasicMaterial({color:0xffba65,transparent:true,opacity:.75,depthWrite:false});
 for(const side of[-1,1]){const o=mesh(flames,new T.ConeGeometry(.40,4.6,12,1,true),flameMat,[-10.2,1.95,side*.71]);o.rotation.z=Math.PI/2;}
 // Inspection detail: access panels, rivets, canopy hoop, exhaust petals and wing walk.
 for(const s of[-1,1]){
  for(let i=0;i<13;i++)ball(body,metal,[-5.5+i*.76,2.12,s*.86],[.028,.028,.028]);
  for(let i=0;i<4;i++)rod(body,edge,[-3.4+i*1.7,2.84,s*.38],[-3.4+i*1.7,2.30,s*.8],.015);
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;rod(body,metal,[-7.55,1.95+Math.cos(a)*.54,s*.71+Math.sin(a)*.54],[-8.08,1.95+Math.cos(a)*.49,s*.71+Math.sin(a)*.49],.027);}
  rod(body,edge,[1.8,3.04,s*.48],[3.3,3.58,s*.38],.036);
  box(body,dark,[-.3,2.10,s*1.75],[2.8,.022,.25]);
 }
 // Underside service seams finish the low-angle flyaway without new labels.
 for(const s of[-1,1]){
  rod(body,metal,[-4.8,1.25,s*.58],[-1.2,1.25,s*.58],.018);
  rod(body,edge,[-2.4,1.89,s*2.3],[-3.4,1.89,s*5.9],.022);
 }
 batch(body);batch(gear);batch(bar);if(parked)bar.visible=false;
 return{root,gear,bar,flames,update(t,{power=0,airborne=0,barAttached=false}={}){flames.visible=power>.1;flames.scale.x=.55+power*.65+.08*Math.sin(t*37);bar.visible=barAttached;gear.visible=airborne<.94;gear.scale.y=1-airborne*.78;gear.position.y=airborne*1.45;},dimensions:{length:18,span:14,noseGearX:3.97,barX:5.15,wheelBottom:0}};
}
