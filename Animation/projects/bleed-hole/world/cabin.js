// Cabin interior of the hero airliner: twelve rows of seats with
// passengers, overhead bins, ceiling air outlets, floor grilles, window
// rows on BOTH sides (real openings through the skin), and the hero window
// assembly at x=3.6 on the -z side (outer pane, middle pane with the bleed
// hole, scratch pane). Airflow (fresh air from the ceiling, out at the
// floor) only shows in the 'cabin' chapter; red crosses mark that the
// window holes are NOT air vents.
import{T,mat,mesh,box,ball,rod,batch,rr,plate,ring,circlePath}from'./geometry.js';
import{M,label,particleFlow}from'./props.js';
import{passengerHead,SKINS,HAIRS,IRIS}from'./characters.js';
import{HERO}from'./plane.js';

export const ROWS=[-13.2,-10.8,-8.4,-6,-3.6,-1.2,1.2,3.6,6,8.4,10.8,13.2];
const SEATZ=[-5.5,-4.4,-1.2,0,1.2,4.4,5.5];
const hash=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s);};

export function buildCabin(G){
 const{WX,WIN_W:W,WIN_H:H,WIN_R:WR,BAND,R,cy}=HERO;
 const cabin=new T.Group();G.add(cabin);
 const S=new T.Group();cabin.add(S);
 const wallM=M.cabinWall.clone();wallM.side=T.DoubleSide;
 const skinZ=R*Math.cos(Math.asin(BAND/R))+.06-.13; // inner face of the skin band
 const DOT=2.6-H/2+.36; // bleed-hole height on every middle pane
 const SHADES={'1,-8.4':.42,'-1,-10.8':.3,'1,10.8':.55,'-1,13.2':.25}; // a few shades half drawn
 // ---- shell of the room: floor, ceiling, bulkheads, two window walls
 box(S,M.carpet,[0,-.15,0],[30,.3,13.6]);
 for(const z of[-2.8,2.8])box(S,M.floor,[0,.006,z],[29.6,.012,1.9]); // aisle runners
 box(S,M.ceiling,[0,5.55,0],[30,.3,13.6]);
 for(const s of[-1,1]){box(S,M.cabinLower,[s*15,2.7,0],[.3,5.7,13.6]);box(S,M.trimDark,[s*14.84,2.2,-2.6],[.04,3.9,1.8]);}
 for(const side of[-1,1]){
  const z=side*6.6;
  // sidewall panel with REAL rounded window openings
  plate(S,wallM,rr(30,5.7,.001,0,2.85),WX.map(x=>rr(W,H,WR,x,2.6,true)),.4,[0,0,z]);
  box(S,M.cabinLower,[0,.6,z-side*.205],[30,1.2,.02]);
  // window reveal tunnels (inner wall face -> skin) + rounded cabin bezel
  const tl=skinZ-6.8,tz=side*(6.8+tl/2);
  for(const x of WX){
   ring(S,M.binM,W+.4,H+.4,WR+.2,W,H,WR,tl,[x,2.6,tz]);
   ring(S,M.binM,W+.56,H+.56,WR+.28,W-.08,H-.08,WR-.04,.05,[x,2.6,side*6.375]);
   const sh=SHADES[side+','+x];
   if(sh)box(S,M.seatCover,[x,2.6+H/2-H*sh/2,side*6.5],[W+.1,H*sh,.03]);
   if(!(side<0&&x===3.6)){ // plain windows: rounded glass + a visible bleed-hole dot
    plate(cabin,M.midPane,rr(W-.04,H-.04,WR-.02),[],.06,[x,2.6,side*7.0]);
    ball(S,M.holeDark,[x,DOT,side*6.97],[.022,.022,.01]); // R02d: tiny true-scale dot
   }
  }
  // overhead bins, PSU strip, reading lights, gaspers, floor grille
  box(S,M.binM,[0,4.65,side*5.45],[29.6,1.1,2.0]);
  for(const x of ROWS)box(S,M.trimDark,[x-1.2,4.65,side*4.44],[.04,1.0,.02]);
  box(S,M.psu,[0,4.05,side*5.3],[29.6,.1,1.7]);
  for(const x of ROWS){for(const dz of[-.55,.55])ball(S,M.lampOn,[x+.25,3.99,side*5.0+dz*.0+dz],[.07,.02,.07]);
   const gz=side*4.75;const gs=mesh(S,new T.CylinderGeometry(.06,.09,.12,10),M.steelDark,[x+.55,3.94,gz]);gs.rotation.x=0;}
  box(S,M.grille,[0,.12,side*6.33],[29.6,.16,.06]);
  // ceiling air outlets: long dark slots both sides of the centre bins
  box(S,M.grille,[0,5.37,side*2.25],[29.6,.04,.22]);
  box(S,M.ledCool,[0,5.39,side*3.9],[29.6,.03,.12]);
 }
 box(S,M.binM,[0,4.75,0],[29.6,.9,3.2]);
 // ---- seats (rows face +x, the nose)
 for(const x of ROWS)for(const z of SEATZ){
  box(S,M.seatDark,[x,.45,z],[.8,.6,.85]);box(S,M.seat,[x,.92,z],[1.05,.3,.98]);
  box(S,M.seat,[x-.5,1.56,z],[.22,1.3,.98]);box(S,M.seatCover,[x-.47,2.0,z],[.25,.34,.9]);
  box(S,M.seatDark,[x,1.22,z-.52],[.9,.08,.08]);
 }
 batch(S);
 // ---- passengers (head + shoulders, seated, facing forward)
 const people=[];let k=0;const S2=new T.Group();cabin.add(S2);
 const COATS=[0x31424e,0x7a3b3b,0x2f5d55,0x5a4a6e,0x8a6a3c,0x3b4f78],coatCache=new Map(),coatMat=k=>{const c=COATS[k%6];if(!coatCache.has(c))coatCache.set(c,mat(c,.9,0));return coatCache.get(c);};
 for(const x of ROWS)for(const z of SEATZ){k++;
  if(x===3.6||(x===8.4&&z<-4))continue; // camera lanes stay clear (our row, the over-shoulder spot)
  const atWin=x===6&&z===-5.5;
  if(!atWin&&hash(k)>.6)continue;
  const p=passengerHead(cabin,{skin:SKINS[k%SKINS.length],hair:{style:['crop','bun','crop','bald','crop'][k%5],color:HAIRS[(k*3)%HAIRS.length]},iris:IRIS[k%IRIS.length],phase:k*.37,coat:COATS[k%6]});
  p.root.position.set(x-.12,1.8,z);p.root.scale.setScalar(1.15);
  p.root.rotation.y=atWin?Math.PI*.9:Math.PI/2+(hash(k+50)-.5)*.5;
  box(S2,coatMat(k),[x-.14,1.42,z],[.36,.7,.5]); // seated torso
  people.push(p);}
 batch(S2);
 // ---- hero window assembly (x=3.6, -z wall)
 const hw=new T.Group();hw.position.set(3.6,2.6,-6.55);cabin.add(hw);
 // rubber seal: rounded ring hugging the pane edges inside the reveal
 ring(hw,M.rubber,W-.01,H-.01,WR,W-.2,H-.2,WR-.1,.46,[0,0,-.36]);
 const PW=W-.06,PH=H-.06,HOLE=.03,holeY=-H/2+.36;
 plate(hw,M.outerPane,rr(PW,PH,WR-.03),[],.16,[0,0,-.62]);
 plate(hw,M.scratchPane,rr(W-.14,H-.14,WR-.07),[],.05,[0,0,.34]);
 const midG=new T.Group();midG.position.set(0,0,-.14);hw.add(midG);
 // middle pane: one rounded sheet with the bleed hole drilled near the bottom
 plate(midG,M.midPane,rr(PW-.04,PH-.04,WR-.05),[circlePath(HOLE,0,holeY)],.12);
 const tube=mesh(midG,new T.CylinderGeometry(HOLE,HOLE,.12,32,1,true),M.holeBore,[0,holeY,0]);tube.rotation.x=Math.PI/2;
 for(const zf of[-.061,.061])mesh(midG,new T.RingGeometry(HOLE,HOLE+.008,32),M.holeLip,[0,holeY,zf]);
 batch(midG);
 label(hw,'BLEED HOLE',[0,holeY-.3,.42],.17,'#ffd9a8');
 label(hw,'OUTER PANE',[0,.62,-.78],.16);
 label(hw,'SCRATCH PANE',[0,.62,.44],.15,'#cfe2ea');
 // a little gold halo that breathes on the hero hole in the closing beats
 const halo=mesh(hw,new T.TorusGeometry(HOLE+.035,.006,8,40),M.goldGlow.clone(),[0,holeY,-.06]);halo.visible=false;
 // ---- airflow chapter: fresh air from the ceiling outlets, out at the floor
 const air=new T.Group();cabin.add(air);
 const flows=[],airFlowM=M.flow.clone(),airXM=M.xRed.clone();airXM.transparent=true;
 for(const x of[-4.8,2.4,9.6])flows.push(particleFlow(air,18,[[x,5.3,-2.25],[x,4.0,-2.7],[x,3.0,-3.3],[x,2.2,-3.7],[x,1.2,-4.9],[x,.32,-6.22]],.16,.075,.12,airFlowM));
 const crosses=new T.Group();air.add(crosses);
 for(const x of[-3.6,-1.2,1.2,3.6,6,8.4]){const c=new T.Group();c.position.set(x,DOT,-6.33);crosses.add(c);
  for(const r of[Math.PI/4,-Math.PI/4]){const b=box(c,airXM,[0,0,0],[.62,.075,.02]);b.rotation.z=r;}}
 const airLabels=[label(cabin,'FRESH AIR: CEILING VENTS',[2.4,3.85,-2.6],.26,'#9fe7f4'),label(cabin,'NOT AN AIR VENT',[3.6,3.99,-6.3],.2,'#ff9d8f')];
 function update(t,sc,phrase,w){
  for(const p of people)p.update(t);
  // R10: chapter overlays fade (weights from scenes.js) instead of popping on/off
  const wa=w?w.air:(sc==='cabin'&&phrase>=3?1:0),wh=w?w.halo:(sc==='closeup'&&phrase>=18?1:0);
  air.visible=wa>.001;airFlowM.opacity=.85*wa;airXM.opacity=wa;
  for(const l of airLabels){l.visible=wa>.001;l.material.opacity=wa;}
  if(air.visible)for(const f of flows)f.update(t);
  halo.visible=wh>.001;halo.material.opacity=.92*wh;halo.scale.setScalar(1+.12*Math.sin(t*4));
 }
 return{cabin,hw,update,people};
}
