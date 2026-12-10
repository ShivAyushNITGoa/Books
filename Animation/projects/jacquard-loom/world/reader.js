// Magnified cutaway of one reading step, floating outside the workshop's west
// bay (like a museum model on a navy board). Left: the card has a HOLE, the pin
// passes through, its hook stays over the rising griffe, gets lifted, and the
// harness cord lifts the warp thread. Right: NO HOLE, the pin is stopped by
// the card, the hook is pushed off the griffe and the thread stays down.
import{T,mat,mesh,box,ball,rod,plate,rr,circlePath,batch}from'./geometry.js';
import{M,C,label,rowBits}from'./palette.js';
import{smooth,clamp,plateau}from'./timing.js';
import{ribbons}from'./ribbons.js';
export const READER=[-24,0,0];
// one demo cycle every 3 s from 39.3 s: press [.05,.35], lift [.45,.7], hold, reset [.85,1]
const T0=39.3,PER=3.0;
export function readerPhase(t){const c=(t-T0)/PER,k=Math.floor(c),u=c-k;
 return{k,u,press:u<.05?0:u<.35?smooth((u-.05)/.3):u<.85?1:1-smooth((u-.85)/.15),lift:u<.45?0:u<.7?smooth((u-.45)/.25):u<.85?1:1-smooth((u-.85)/.12)};}
export function buildReader(G){
 const R=new T.Group();R.position.fromArray(READER);G.add(R);const st=new T.Group();R.add(st);
 // navy board with a soft gold rim, on a slim stand
 plate(st,new T.MeshStandardMaterial({color:0x10243a,roughness:.85,metalness:0}),rr(3.9,6.6,.3),[],.12,[0,4.15,-1.1]);
 const rim=new T.MeshStandardMaterial({color:0xc99a45,roughness:.4,metalness:.7});
 for(const[x,y,w,h]of[[0,7.46,3.9,.06],[0,.84,3.9,.06],[-1.95,4.15,.06,6.6],[1.95,4.15,.06,6.6]])box(st,rim,[x,y,-1.03],[w,h,.04]);
 box(st,M.timberDark,[0,.42,-1.1],[.3,.84,.3]);box(st,M.timberDark,[0,.04,-1.1],[1.6,.08,1.0]);
 // the card: a thick slab, hole on the left only, lacing holes at the ends
 const cardY=3.35,HX=.78,HR=.15;
 const cardM=new T.MeshStandardMaterial({color:0xdcc38d,roughness:.8,metalness:0});
 const card=plate(st,cardM,rr(3.2,1.1,.06),[circlePath(HR,-HX,0),circlePath(.06,-1.45,0),circlePath(.06,1.45,0)],.06,[0,cardY,0]);card.rotation.x=-Math.PI/2;
 // the square cylinder beneath the card (with the matching hole)
 const cyl=new T.MeshStandardMaterial({color:0x3e444b,roughness:.5,metalness:.6});
 const cy=plate(st,cyl,rr(3.0,.9,.04),[circlePath(HR*1.05,-HX,0)],.34,[0,cardY-.21,0]);cy.rotation.x=-Math.PI/2;
 // pin guide block (glass) and the griffe frame
 const glass=new T.MeshStandardMaterial({color:0xcfe3ea,roughness:.1,transparent:true,opacity:.18,depthWrite:false});
 box(R,glass,[0,4.35,0],[2.6,.5,.5]);
 for(const s of[-1,1])box(st,M.brass,[s*1.4,5.1,0],[.06,2.2,.06]);
 box(st,M.brass,[0,6.22,0],[2.9,.05,.05]);
 batch(st);
 // pins + hooks (one rig per side), springs, griffe bar, cords, warp threads
 const pinM=M.steel,hl={go:new T.MeshStandardMaterial({color:0x5fd38a,emissive:0x2fbf6a,emissiveIntensity:.8,roughness:.4,metalness:.2}),no:new T.MeshStandardMaterial({color:0xe0573f,emissive:0xc0392b,emissiveIntensity:.8,roughness:.4,metalness:.2})};
 const rigs=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*HX,0,0);R.add(g);
  const pin=new T.Group();g.add(pin);
  const shaft=rod(pin,pinM,[0,cardY+.18,0],[0,5.0,0],.04);const tip=mesh(pin,new T.ConeGeometry(.04,.12,12),pinM,[0,cardY+.12,0]);tip.rotation.x=Math.PI;
  const hook=new T.Group();hook.position.set(0,5.0,0);pin.add(hook);
  rod(hook,pinM,[0,0,0],[0,1.1,0],.03);rod(hook,pinM,[0,1.1,0],[0,1.1,.17],.03);rod(hook,pinM,[0,1.1,.17],[0,1.0,.17],.03);
  const spring=new T.Group();spring.position.set(0,4.62,0);g.add(spring);
  const coil=mesh(spring,new T.TorusGeometry(.09,.012,6,24),M.brass);coil.rotation.x=Math.PI/2;for(let i=1;i<6;i++){const c=coil.clone();c.position.y=i*.06;spring.add(c);}
  // harness cord from the hook eye down (behind the card) to the heddle eye
  const cord=ribbons(g,4,{name:'harness cord'}),cg={attributes:{position:{array:new Float32Array(15)}}}; // R02: ribbon, not an aliased GL line
  // warp thread: a thick tube from the side of the board to the centre; the heddle lifts its middle
  const thread=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(-.7,0,0),new T.Vector3(0,0,0),new T.Vector3(.7,0,0)]),24,.035,8),new T.MeshStandardMaterial({color:0xf2e4c4,roughness:.7}));g.add(thread);
  const eye=mesh(g,new T.TorusGeometry(.07,.018,6,16),M.brass,[0,2.2,.0]);
  return{s,g,pin,shaft,tip,hook,spring,cord,cg,thread,eye,lastLift:-1};});
 const cordC=[.91,.84,.66],TG=new T.Color(0x8ff5b4);
 // griffe knife (rises with the lift, catches the left hook)
 const griffe=box(R,M.iron,[0,5.55,.17],[2.7,.08,.1]);
 // labels
 const L={};
 L.title=label(R,'HOW THE PINS READ A CARD',[0,7.12,-1],.38,'#ffd27a');
 L.hole=label(R,'HOLE',[-HX,6.72,0],.32,'#7ff0a8');L.noHole=label(R,'NO HOLE',[HX,6.72,0],.32,'#ff9a85');
 L.pass=label(R,'PIN PASSES',[-HX,2.72,.6],.22,'#7ff0a8');L.stop=label(R,'PIN STOPPED',[HX,2.72,.6],.22,'#ff9a85');
 L.lift=label(R,'THREAD LIFTS',[-HX,1.25,.3],.27,'#7ff0a8');L.down=label(R,'STAYS DOWN',[HX,1.25,.3],.27,'#ff9a85');
 L.card=label(R,'PUNCH CARD',[0,3.62,.62],.2,'#f5e5c6');
 for(const k in L)L[k].material.toneMapped=false;
 const threadY=1.85;
 function setThread(r,h){const pts=[new T.Vector3(-.72,threadY,0),new T.Vector3(-.3,threadY+h*.55,0),new T.Vector3(0,threadY+h,0),new T.Vector3(.3,threadY+h*.55,0),new T.Vector3(.72,threadY,0)];
  r.thread.geometry.dispose();r.thread.geometry=new T.TubeGeometry(new T.CatmullRomCurve3(pts),28,.035,8);r.eye.position.y=threadY+h;}
 function update(t){
  const P=readerPhase(t),em12=plateau(t,39.2,39.5,43.5,43.8),em13=plateau(t,43.6,43.9,46.3,46.6);
  for(const r of rigs){const hole=r.s<0;
   // press: both pins move down; the left goes through, the right stops on the card top
   const down=hole?P.press*.4:Math.min(P.press*.4,.03);
   r.pin.position.y=-down;
   // the blocked pin pushes its hook off the griffe; compress its spring
   r.hook.rotation.x=hole?0:-.34*smooth((P.press-.1)/.4);r.hook.rotation.z=hole?0:-r.s*.08*smooth((P.press-.1)/.4);
   r.spring.scale.y=hole?1-.25*P.press:1-.55*clamp(P.press*1.4);
   // lift: griffe rises 0.55; only the caught hook rises with it (and its pin)
   const lift=P.lift*.55;if(hole)r.pin.position.y=-down+lift;
   // R02: the green/red read-out fades in with the press (was a one-frame material swap)
   if(!r.pm){r.pm=new T.MeshStandardMaterial({color:C.steel,roughness:.35,metalness:.8});r.tip.material=r.shaft.material=r.pm;}
   const gl=smooth((P.press-.15)/.25),src=hole?hl.go:hl.no;r.pm.color.set(C.steel).lerp(src.color,gl);r.pm.emissive.copy(src.emissive).multiplyScalar(gl*.8);r.pm.metalness=.8-.6*gl;
   const h=hole?lift*1.05:0;if(Math.abs(h-r.lastLift)>1e-4){setThread(r,h);r.lastLift=h;}
   const tg=hole?smooth((h-.02)/.12):0;r.thread.material.color.set(0xf2e4c4).lerp(TG,tg);r.thread.material.emissive.set(0x1f8a4a).multiplyScalar(tg);
   const top=r.pin.position.y+5.0+1.0,a=r.cg.attributes.position.array;
   a.set([0,top-.02,-.04, .12,top-.5,-.75, .12,3.7,-.75, .12,2.7,-.75, 0,threadY+h+.07,-.02]);for(let q=0;q<4;q++)r.cord.set(q,a.slice(q*3,q*3+3),a.slice(q*3+3,q*3+6),cordC,cordC,.022);}
  griffe.position.y=5.55+P.lift*.55;
  const dimL=1-.55*em13,dimR=1-.55*em12;
  for(const k of['hole','pass','lift'])L[k].material.opacity=dimL;for(const k of['noHole','stop','down'])L[k].material.opacity=dimR;}
 return{group:R,update,rigs,view:(cam,H)=>{for(const r of rigs)r.cord.view(cam,H);}};}
