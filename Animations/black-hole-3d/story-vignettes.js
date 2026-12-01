import * as THREE from 'three';

// Animated visual explanations. These are deliberately labeled schematics,
// not alternative physical objects in the exterior simulation.
export function createStoryVignettes({active,part,line,seeded,box,orb,ring,metal,dark,glow,gold,black}){
 const cylinder=new THREE.CylinderGeometry(1,1,1,16);
 const oneWay=active('oneway');
 part(oneWay,orb,black,[0,0,-.6],[1.48,1.48,.3]);
 part(oneWay,ring,gold,[0,0,-.24],[1.55,1.55,1.55]);
 for(let i=0;i<3;i++)part(oneWay,ring,i===1?gold:glow,[0,0,-.45-i*.25],[1.9+i*.5,1.9+i*.5,1.9+i*.5]);
 const ingoing=[];
 for(let i=0;i<12;i++){
  const a=2*Math.PI*i/12,r=4;
  const direction=new THREE.Vector3(-Math.cos(a),-Math.sin(a),0);
  oneWay.add(new THREE.ArrowHelper(direction,new THREE.Vector3(r*Math.cos(a),r*Math.sin(a),.2),1.15,0x7bd9f2,.23,.14));
  ingoing.push({a,p:part(oneWay,orb,glow,[0,0,.25],[.09,.09,.09])});
 }
 // An abstract close view of gas flow: particles and filaments are artistic,
 // not a calculation of gas thermodynamics or fluid motion.
 const gas=active('gasflow');const streams=[];
 for(let j=0;j<8;j++){
  const pts=[];for(let i=0;i<=100;i++){const x=-6+i*.12,y=(j-3.5)*.42+.35*Math.sin(x*.7+j*.55);pts.push([x,y,-.2*j]);}
  line(gas,pts,j%3?0xffa15e:0xffdfa6,.42);
 }
 for(let i=0;i<180;i++){const item=part(gas,orb,i%3?gold:glow,[0,0,0],[.035+seeded(i)*.035,.035+seeded(i)*.035,.035+seeded(i)*.035]);streams.push(item);}
 const boundary=active('boundary');
 // This vertical line is a coordinate marker, not a solid wall. A small
 // suited figure passes through while the local dial keeps a uniform rate.
 line(boundary,[[0,-2.5,0],[0,2.5,0]],0xffbe7c,.8);
 for(let i=0;i<10;i++)line(boundary,[[-4,-2.1+i*.47,-.5],[4,-2.1+i*.47,-.5]],0x3e768b,.28);
 const person=new THREE.Group();boundary.add(person);
 part(person,orb,metal,[0,.4,0],[.25,.28,.16]);part(person,box,metal,[0,-.06,0],[.35,.55,.18]);
 for(const side of [-1,1]){let a=part(person,cylinder,metal,[side*.27,-.05,0],[.07,.4,.07]);a.rotation.z=side*.75;part(person,cylinder,metal,[side*.10,-.52,0],[.08,.42,.08]);}
 const dial=new THREE.Group();dial.position.set(2.6,1.15,0);boundary.add(dial);part(dial,ring,glow,[0,0,0],[.55,.55,.55]);const hand=new THREE.Group();dial.add(hand);part(hand,box,gold,[0,.18,.02],[.035,.36,.02]);
 const progress=part(boundary,orb,gold,[0,-1.85,.1],[.1,.1,.1]);line(boundary,[[-3.5,-1.85,0],[3.5,-1.85,0]],0x88bfd1,.65);
 // Future-directed paths inside a nonrotating-hole causal schematic. These
 // are arrows in a coordinate diagram, not actual rocket trajectories.
 const paths=active('futurepaths');
 line(paths,[[1.6,-2.3,0],[1.6,2.4,0]],0xf4b77d,.8);
 const pathCurves=[],pathMarkers=[];
 for(let i=0;i<4;i++){
  const x0=.8-i*.55,pts=[];for(let k=0;k<=60;k++){const q=k/60;pts.push([x0-(.8+i*.12)*q-.45*q*q,-1.8+3.5*q,.05]);}
  line(paths,pts,i%2?0x7ed9ee:0xffc087,.85);pathCurves.push(pts);
  pathMarkers.push(part(paths,orb,i%2?glow:gold,[0,0,.05],[.085,.085,.085]));
 }
 // A deliberately literal metaphor for the narrated burning-building joke.
 // It is not a physical view of the black-hole interior.
 const elevator=active('elevator');
 part(elevator,box,dark,[0,0,-.8],[6.3,6,.35]);
 for(const side of [-1,1])for(let y=0;y<5;y++)for(let x=0;x<2;x++){
  const xx=side*(1.55+x*.95),yy=-1.9+y*.92;
  part(elevator,box,metal,[xx,yy,-.55],[.67,.54,.08]);
  part(elevator,box,(x+y)%3?glow:gold,[xx,yy,-.49],[.50,.37,.03]);
 }
 part(elevator,box,metal,[0,0,-.48],[1.55,5.6,.12]);
 part(elevator,box,black,[0,0,-.39],[1.26,5.35,.05]);
 const lift=new THREE.Group();elevator.add(lift);
 part(lift,box,metal,[0,0,0],[1.15,1.25,.12]);part(lift,box,dark,[0,0,.08],[.95,1.03,.05]);
 part(lift,orb,metal,[0,.20,.15],[.17,.18,.08]);part(lift,box,metal,[0,-.1,.15],[.28,.40,.06]);
 const flames=[];const flameGeo=new THREE.ConeGeometry(.22,.85,8),fireRed=new THREE.MeshBasicMaterial({color:0xe7522d});
 for(let i=0;i<14;i++){
  let flame=part(elevator,flameGeo,i%2?gold:fireRed,[(seeded(i+23)-.5)*5.5,2.9,-.2],[.55,.8,1]);
  flames.push(flame);
 }
 return {
  configure(id,t,u,cam){
   if(id==='futurepaths'){
    cam.position.set(.5-u*.25,.4,12-u*.4);cam.lookAt(0,0,0);
    pathMarkers.forEach((p,i)=>{const q=(((t*.18+i*.21)%1)+1)%1,idx=Math.min(59,Math.floor(q*60)),a=pathCurves[i][idx],b=pathCurves[i][idx+1];p.position.fromArray(a).lerp(new THREE.Vector3(...b),q*60-idx);});
   }
   if(id==='elevator'){
    cam.position.set(1-u*.5,.5,12-u*.6);cam.lookAt(0,0,-.4);
    lift.position.y=-1.4+2.6*u;
    flames.forEach((f,i)=>{f.scale.y=.55+.35*(.5+.5*Math.sin(t*4+i*1.8));f.position.y=2.65+f.scale.y*.45;});
   }
   if(id==='oneway'){
    cam.position.set(1.4-u*.8,.8,12-u*.8);cam.lookAt(0,0,0);
    ingoing.forEach(({a,p},i)=>{const q=(((t*.32+i*.13)%1)+1)%1,r=3.8-q*2.25;p.position.set(r*Math.cos(a),r*Math.sin(a),.25);});
   }
   if(id==='gasflow'){
    cam.position.set(1.2-u*.6,.6,12-u*.6);cam.lookAt(0,0,-.7);cam.fov=45;
    streams.forEach((p,i)=>{const q=(((t*.11+seeded(i+11))%1)+1)%1,x=-6+12*q,j=i%8;p.position.set(x,(j-3.5)*.42+.35*Math.sin(x*.7+j*.55),-.2*j+.15*Math.sin(i));});
   }
   if(id==='boundary'){
    cam.position.set(.5-u*.3,.4,12-u*.5);cam.lookAt(0,0,0);person.position.set(-3+6*u,.15,0);person.rotation.z=-Math.PI/2;hand.rotation.z=-t*Math.PI/30;progress.position.x=-3+6*u;
   }
  },
  inspect(id){if(id==='futurepaths')return {marker:pathMarkers[0].position.toArray()};if(id==='elevator')return {liftY:lift.position.y};if(id==='boundary')return {crossing:person.position.x,clock:hand.rotation.z};if(id==='gasflow')return {particle:streams[0].position.toArray()};if(id==='oneway')return {photon:ingoing[0].p.position.toArray()};return null;}
 };
}
