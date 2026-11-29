import * as T from '../../../engine/vendor/three.module.js';
import {heightAt, SETS} from './geography.js';
import {hash} from '../direction/math.js';
import {batchStatic} from '../assets/drawing.js';

/** Authored set dressing. Local coordinates keep the art direction legible:
 * olive machinery, warm timber, cream documents, brass instruments, teal glass.
 * All dressing is genuinely 3D, batched by material for the offline export. */
export function buildSetDressing(scene, k) {
  const root = new T.Group(); root.name = 'authored production design'; scene.add(root);
  const m = c => k.material(c);
  const steel = m('#647367'), dark = m('#303c3c'), wood = m('#97754e');
  const cream = m('#e5d9b9'), brass = m('#c6a45e'), rubber = m('#25292c');
  const anchor = (name, x, z) => {
    const g = new T.Group(); g.name = name; g.position.set(x, heightAt(x, z), z); root.add(g); return g;
  };
  const box = (g, x,y,z,w,h,d,mat=steel) => k.box(g,x,y,z,w,h,d,mat);
  const rod = (g,a,b,r=.1,mat=steel) => k.rod(g,a,b,r,mat);
  const wheel = (g,x,y,z,r=.65) => {
    const w=k.mesh(g,new T.CylinderGeometry(r,r,.35,14),rubber,x,y,z); w.rotation.x=Math.PI/2;
    const hub=k.mesh(g,new T.CylinderGeometry(r*.4,r*.4,.39,14),steel,x,y,z);hub.rotation.x=Math.PI/2;
  };
  const crate = (g,x,y,z,s=2.4) => {
    box(g,x,y+s/2,z,s,s,s*.8,wood);
    for(const a of [-1,1]) {
      box(g,x+a*s*.35,y+s/2,z+s*.41,.18,s,.12,cream);
      box(g,x,y+s*.5+a*s*.36,z+s*.42,s,.17,.12,dark);
    }
    rod(g,[x-s*.42,y+.15,z-s*.41],[x+s*.42,y+s-.15,z-s*.41],.09,brass);
  };
  const chair = (g,x,z,y=0) => {
    box(g,x,y+1.1,z,1.6,.25,1.5,wood);box(g,x,y+2,z+.65,1.6,1.8,.2,wood);
    for(const a of [-.62,.62])for(const b of [-.55,.55])box(g,x+a,y+.55,z+b,.15,1.1,.15,dark);
  };
  const cabinet = (g,x,z) => {
    box(g,x,1.8,z,2.3,3.6,1.7,dark);
    for(let i=0;i<4;i++){box(g,x,.5+i*.84,z-.88,2.08,.74,.1,steel);box(g,x,.5+i*.84,z-.96,.65,.09,.12,brass);}
  };
  const papers = (g,x,y,z) => {
    for(let i=0;i<3;i++){const p=box(g,x+i*.18,y+i*.025,z-i*.12,1.9,.025,1.2,cream);p.rotation.y=i*.14;}
    for(let i=0;i<4;i++)box(g,x-.15,y+.09,z-.4+i*.18,1.15,.012,.025,dark);
  };
  const typewriter = (g,x,y,z) => {
    box(g,x,y+.25,z,1.4,.5,1,dark);box(g,x,y+.6,z+.3,1.4,.3,.35,steel);
    box(g,x,y+1,z+.32,1.1,.65,.05,cream);
    for(let i=0;i<4;i++)for(let j=0;j<7;j++)k.ball(g,x-.52+j*.17,y+.53,z-.38+i*.14,.045,.035,.045,cream);
  };
  const phone = (g,x,y,z) => {
    box(g,x,y+.12,z,1.25,.25,.9,dark);
    const dial=k.mesh(g,new T.CylinderGeometry(.3,.3,.06,20),brass,x,y+.27,z);
    rod(g,[x-.55,y+.5,z+.2],[x+.55,y+.5,z+.2],.14,dark);
    for(const a of [-1,1])k.ball(g,x+a*.55,y+.4,z+.2,.21,.22,.22,dark);
  };
  const sandbags=(g,x,z,n=10)=>{
    for(let row=0;row<3;row++)for(let i=0;i<n;i++){
      const b=k.ball(g,x+i*1.55+(row%2)*.7,.35+row*.55,z,.92,.37,.65,m(i%3?'#9b936d':'#b5aa7e'));
      b.rotation.y=(hash(i,row)-.5)*.2;
    }
  };
  const trolley=(g,x,z)=>{
    box(g,x,1.1,z,5,.3,2.6,steel);
    for(const a of [-1,1])for(const b of [-1,1])wheel(g,x+a*1.8,.7,z+b*1.3,.6);
    rod(g,[x+2,1,z],[x+4,1.8,z],.1,dark);
    for(let i=0;i<3;i++){
      const b=k.mesh(g,new T.CapsuleGeometry(.38,2.8,6,12),dark,x,.0+1.8,z+(i-1)*.75);b.rotation.z=Math.PI/2;
      box(g,x+1.4,1.8,z+(i-1)*.75,.4,.9,.1,steel);
    }
  };
  const car=(g,x,z,color,rot=0)=>{
    const c=new T.Group();c.position.set(x,0,z);c.rotation.y=rot;g.add(c);
    box(c,0,1,0,5.7,1.35,2.6,m(color));box(c,-.3,1.9,0,2.9,1.1,2.25,m(color));
    box(c,-.3,2.02,0,2.93,.63,2.28,m('#668a98'));
    box(c,-.3,2.53,0,3.1,.14,2.4,m(color));
    for(const a of [-1,1]){box(c,a*2.4,1,0,.15,.35,2.7,cream);for(const b of [-1,1]){wheel(c,a*1.8,.6,b*1.25,.6);box(c,a*2.88,1.35,b*.9,.06,.35,.55,a===1?cream:m('#a54034'));}}
  };
  // Airfield: taxiway shoulders, runway edge lines and threshold piano keys.
  const runway=anchor('runway fixtures',SETS.runway.x,SETS.runway.z);
  for(const side of [-1,1])for(let i=-8;i<=8;i++){
    const x=SETS.runway.x+i*32,z=SETS.runway.z+side*20;
    const a=anchor('edge marker',x,z);box(a,0,.35,0,14,.08,.42,cream);
    k.ball(a,0,.65,side*3,.24,.2,.24,brass);
  }
  for(const end of [-1,1])for(let i=-3;i<=3;i++){
    const x=SETS.runway.x+end*254,z=SETS.runway.z+i*4.5;
    const a=anchor('threshold bar',x,z);box(a,0,.38,0,19,.08,1.8,cream);
  }
  const w=anchor('windsock',SETS.windsock.x,SETS.windsock.z);
  rod(w,[0,0,0],[0,17,0],.18,cream);rod(w,[0,17,0],[3,17,0],.1,dark);
  for(let i=0;i<7;i++){
    const s=k.mesh(w,new T.CylinderGeometry(1.05-i*.09,.96-i*.09,1.2,16,1,true),m(i%2?'#efe6d2':'#d97742'),3+i,16.6-i*.16,0);
    s.rotation.z=Math.PI/2-.12;
  }
  const wt=anchor('water tower',SETS.waterTower.x,SETS.waterTower.z);
  for(const x of [-5,5])for(const z of [-5,5])rod(wt,[x,0,z],[x*.7,22,z*.7],.28,dark);
  for(const z of [-5,5]){rod(wt,[-5,1,z],[4,20,z*.7],.13,steel);rod(wt,[5,1,z],[-4,20,z*.7],.13,steel);}
  k.mesh(wt,new T.CylinderGeometry(7,7,10,28),steel,0,26,0);
  k.mesh(wt,new T.ConeGeometry(7.5,3,28),dark,0,32.5,0);
  for(let i=0;i<20;i++)rod(wt,[7,1+i*1.5,-.7],[7,1+i*1.5,.7],.07,cream);
  rod(wt,[7,0,-.7],[7,31,-.7],.08,cream);rod(wt,[7,0,.7],[7,31,.7],.08,cream);
  const fuel=anchor('fuel farm',SETS.fuelFarm.x,SETS.fuelFarm.z);
  for(let i=0;i<3;i++){
    k.mesh(fuel,new T.CylinderGeometry(4.5,4.5,9,24),m('#a2a793'),(i-1)*12,4.5,0);
    for(const yy of [1,8])k.mesh(fuel,new T.TorusGeometry(4.55,.1,6,24),dark,(i-1)*12,yy,0).rotation.x=Math.PI/2;
    rod(fuel,[(i-1)*12,1,4],[(i-1)*12,1,9],.22,brass);
  }
  rod(fuel,[-12,1,9],[12,1,9],.22,brass);
  for(const b of SETS.barracks){
    const a=anchor('barracks',b.x,b.z);box(a,0,3,0,b.w,6,b.d,m('#aaa084'));
    const roof=k.mesh(a,new T.ConeGeometry(22,4,4),m('#59644f'),0,7.7,0);roof.rotation.y=Math.PI/4;roof.scale.z=.5;
    for(let i=-2;i<=2;i++)box(a,i*5,3.4,-6.1,2.5,2,.15,m('#789aa2'));
    box(a,0,1.7,-6.25,2,3.4,.2,wood);
  }
  for(const [x,z,rot] of [[-235,205,.5],[-470,250,-.3]]){
    const a=anchor('parked fighter',x,z);a.rotation.y=rot;
    const fus=k.mesh(a,new T.CapsuleGeometry(1,10,8,16),steel,0,2.7,0);fus.rotation.z=Math.PI/2;
    box(a,0,2.4,0,3,.2,14,steel);box(a,-5,3.5,0,2,2,.2,dark);box(a,-4.4,2.7,0,2,.18,5,steel);
    k.ball(a,0,3.6,0,1.4,.8,.8,m('#739daa'));
    rod(a,[6,1,0],[6,5,0],.14,dark);
    for(const zz of [-2.4,2.4]){rod(a,[0,2.5,zz],[0,.8,zz],.1,steel);wheel(a,0,.7,zz);}
  }
  const transport=anchor('transport aircraft',-600,90);transport.rotation.y=.25;
  const fus=k.mesh(transport,new T.CapsuleGeometry(2.2,22,8,20),m('#758174'),0,5,0);fus.rotation.z=Math.PI/2;
  box(transport,0,4.5,0,5,.5,30,steel);box(transport,-11,7,0,4,5,.4,steel);box(transport,-10,5,0,4,.3,11,steel);
  for(const z of [-7,7]){k.mesh(transport,new T.CapsuleGeometry(1.2,4,6,16),dark,1,4.2,z).rotation.z=Math.PI/2;rod(transport,[4,1.5,z],[4,7,z],.15,dark);wheel(transport,0,1,z,1);}
  for(let i=0;i<12;i++)k.ball(transport,-9+i*1.5,5.5,-2.15,.35,.35,.08,m('#789eaa'));
  // Perimeter: wire, posts, tree belts, not a blank horizon.
  for(let i=0;i<=26;i++){
    const x=-650+i*44,z=365;const a=anchor('fence',x,z);rod(a,[0,0,0],[0,3.8,0],.12,steel);
    if(i<26)for(const yy of [1.1,2.3,3.4])rod(root,[x,heightAt(x,z)+yy,z],[x+44,heightAt(x+44,z)+yy,z],.035,dark);
  }
  for(let i=0;i<64;i++){
    const row=i<32, x=row?-690+i*39:-680+hash(i,71)*1320,z=row?-460-hash(i,72)*90:650+hash(i,73)*100;
    const a=anchor('shelter belt',x,z),h=10+hash(i,74)*12;
    rod(a,[0,0,0],[0,h*.7,0],.6,m('#75654b'));
    for(let j=0;j<3;j++)k.mesh(a,new T.ConeGeometry(h*(.33-j*.065),h*.65,9),m(j%2?'#53694c':'#62754d'),0,h*(.4+j*.2),0);
  }
  // Range: earth revetments, ammunition staging and spent metal fragments.
  const range=anchor('range staging',450,-50);
  sandbags(range,-42,-26,10);sandbags(range,30,25,9);trolley(range,-39,18);trolley(range,42,-20);
  for(let i=0;i<8;i++)crate(range,-48+(i%4)*3,Math.floor(i/4)*2.5,8,2.4);
  for(let i=0;i<24;i++){
    const a=hash(i,81)*Math.PI*2,r=38+hash(i,82)*47;
    const f=box(range,Math.cos(a)*r,.25,Math.sin(a)*r,1+hash(i,83)*2,.25,.6,dark);f.rotation.y=a;
  }
  // Lab porch: chalkboard, drainpipe, timber framing and research ephemera.
  const lab=anchor('laboratory fixtures',SETS.lab.x,SETS.lab.z);
  box(lab,-19,15,-5,3,11,3,m('#897b69'));box(lab,-19,20.7,-5,3.6,.5,3.6,dark);
  for(let i=-2;i<=2;i++){
    const x=i*9;for(const xx of [-1.85,0,1.85])box(lab,x+xx,6,11.4,.16,3.8,.25,cream);
    for(const yy of [4.1,6,7.9])box(lab,x,yy,11.4,3.9,.16,.25,cream);
  }
  rod(lab,[25,0,10],[25,11,10],.18,dark);
  k.mesh(lab,new T.CylinderGeometry(1.6,1.4,3.4,18),wood,25,1.7,14);
  const board=box(lab,-23,3.8,13,5.5,4,.3,wood);
  box(lab,-23,3.8,13.2,5.1,3.6,.1,m('#344b45'));
  // Chalk diagram: target → peck → feed.
  for(let i=0;i<3;i++){
    k.mesh(lab,new T.TorusGeometry(.42,.035,6,24),cream,-24.5+i*1.5,4.2,13.3);
    if(i<2)rod(lab,[-24+i*1.5,4.2,13.3],[-23.6+i*1.5,4.2,13.3],.025,cream);
  }
  for(let i=0;i<4;i++)box(lab,-23,2.7+i*.2,13.31,3.8-i*.35,.035,.02,cream);
  crate(lab,27,0,7,3);crate(lab,27,3,7,2.4);
  // Hangar: visible arch trusses and raised roof-light mullions.
  const hangar=anchor('hangar construction and instruments',SETS.hangar.x,SETS.hangar.z);
  for(let x=-21;x<=21;x+=7){
    for(const z of [-13,13])rod(hangar,[x,0,z],[x,11,z],.15,dark);
    for(let j=0;j<10;j++){
      const a=j*Math.PI/10,b=(j+1)*Math.PI/10;
      rod(hangar,[x,10+Math.sin(a)*14,Math.cos(a)*14],[x,10+Math.sin(b)*14,Math.cos(b)*14],.13,cream);
    }
    rod(hangar,[x,10,-13],[x,10,13],.08,dark);
  }
  // Cutaway ribs only on its rear hemisphere; the camera-facing half stays open.
  const C=SETS.cone,cy=heightAt(SETS.hangar.x,SETS.hangar.z)+C.y;
  for(let i=0;i<5;i++){
    const x=C.x-9+i*4.3,r=1.3+i*.85;
    const rib=k.mesh(root,new T.TorusGeometry(r,.09,6,32,Math.PI),brass,x,cy,C.z+.5);
    rib.rotation.y=Math.PI/2;rib.rotation.z=Math.PI/2;
  }
  for(let i=0;i<3;i++){
    const x=C.x-6+i*5.6;
    // Open wire compartment dividers, instrument plugs and seat rails.
    for(const z of [-2.8,2.8])rod(root,[x,cy-3.7,C.z+z],[x,cy+.8,C.z+z],.07,steel);
    rod(root,[x,cy+.8,C.z-2.8],[x,cy+.8,C.z+2.8],.07,steel);
    for(let j=0;j<3;j++)k.ball(root,x+.5+j*.35,cy-3.5,C.z-2.8,.1,.1,.1,brass);
  }
  for(const [x,z] of [[-19,9],[18,10],[-19,-7]])crate(hangar,x,0,z,3);
  cabinet(hangar,19,5);
  const desk=anchor('engineer desk tools',SETS.engineerDesk.x,SETS.engineerDesk.z);
  chair(desk,0,3.3);papers(desk,.2,1.79,.2);typewriter(desk,-.4,1.8,1.6);
  phone(desk,-3.4,3.75,0);cabinet(desk,7,3);
  // Launch service gantry behind the pad, blast plate, hoses and sandbags.
  const pad=anchor('launch service gantry',SETS.pad.x,SETS.pad.z);
  for(const x of [-5,5])for(const z of [-8,2])rod(pad,[x,0,z],[x,20,z],.22,steel);
  for(let y=4;y<=20;y+=4){
    for(const z of [-8,2]){rod(pad,[-5,y,z],[5,y,z],.15,steel);rod(pad,[-5,y-4,z],[5,y,z],.1,steel);}
    for(const x of [-5,5])rod(pad,[x,y,-8],[x,y,2],.14,steel);
  }
  for(let i=0;i<24;i++)rod(pad,[-5.2,.5+i*.8,-7],[-5.2,.5+i*.8,-5],.07,cream);
  const blast=box(pad,0,2,17,13,.5,8,dark);blast.rotation.x=-.45;
  sandbags(pad,-19,24,8);trolley(pad,15,9);
  k.mesh(pad,new T.TorusGeometry(3,.12,8,32,Math.PI*1.7),rubber,10,.3,2).rotation.x=Math.PI/2;
  // Cancellation vignette: administrative rather than an empty tabletop.
  const cancel=anchor('cancellation office',SETS.cancelDesk.x,SETS.cancelDesk.z);
  chair(cancel,0,-3.5);cabinet(cancel,-6,-3);phone(cancel,.3,1.65,-.2);papers(cancel,1.5,1.65,0);
  for(const x of [-8,8])rod(cancel,[x,0,-6],[x,8,-6],.15,steel);
  box(cancel,0,8,-4,18,.3,6,m('#9c9578'));
  car(cancel,15,-11,'#48574b',.2);
  // Lot: four additional cars, curb, sidewalk, hedges, lamps and litter.
  const lot=anchor('parking lot street furniture',SETS.lot.x,SETS.lot.z);
  for(const [x,z,col] of [[-27,14,'#bda76d'],[-5,-18,'#58735c'],[25,15,'#8e929a'],[3,22,'#864b3c']])car(lot,x,z,col,Math.PI/2);
  box(lot,0,.3,32,85,.6,5,m('#b9b6a4'));box(lot,0,.65,29.5,85,.7,.5,cream);
  for(let i=0;i<17;i++)box(lot,-40+i*5,.63,32,.08,.02,5,dark);
  for(let i=0;i<12;i++)k.ball(lot,-39+i*7,1.5,37,4,1.8,2,m('#57694b'));
  for(const [x,z] of [[35,-26],[31,29]]){
    rod(lot,[x,0,z],[x,14,z],.22,steel);rod(lot,[x,14,z],[x-3,14,z],.18,steel);
    box(lot,x-3,14,z,2.6,.5,1.4,cream);
  }
  for(let i=0;i<12;i++){
    const x=(hash(i,91)-.5)*66,z=(hash(i,92)-.5)*48;
    const p=box(lot,x,.3,z,.4,.02,.55,cream);p.rotation.y=hash(i,93)*6;
  }
  // Bake only this static dressing; all acting birds and missiles stay live.
  batchStatic(root);
  return {group:root,stats:{dressingTrees:64,extraAircraft:3,extraCars:5,perimeterFenceMeters:1144,staticDressingBatches:root.children.filter(o=>o.isMesh).length}};
}
