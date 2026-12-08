// Cabin interior of the hero airliner: twelve rows of seats with
// passengers, overhead bins, ceiling air outlets, floor grilles, window
// rows on BOTH sides (real openings through the skin), and the hero window
// assembly at x=3.6 on the -z side (outer pane, middle pane with the bleed
// hole, scratch pane). Airflow (fresh air from the ceiling, out at the
// floor) only shows in the 'cabin' chapter; red crosses mark that the
// window holes are NOT air vents.
import{T,mat,mesh,box,ball,rod,batch}from'./geometry.js';
import{M,label,particleFlow}from'./props.js';
import{passengerHead,SKINS,HAIRS,IRIS}from'./characters.js';
import{HERO}from'./plane.js';

export const ROWS=[-13.2,-10.8,-8.4,-6,-3.6,-1.2,1.2,3.6,6,8.4,10.8,13.2];
const SEATZ=[-5.5,-4.4,-1.2,0,1.2,4.4,5.5];
const hash=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s);};

export function buildCabin(G){
 const{WX,WIN_Y0,WIN_Y1,WIN_HW,R,cy}=HERO;
 const cabin=new T.Group();G.add(cabin);
 const S=new T.Group();cabin.add(S);
 const wallM=M.cabinWall.clone();wallM.side=T.DoubleSide;
 const skinZ=R*Math.cos(Math.asin(1.2/R))+.06-.13; // inner face of the skin band
 // ---- shell of the room: floor, ceiling, bulkheads, two window walls
 box(S,M.carpet,[0,-.15,0],[30,.3,13.6]);
 for(const z of[-2.8,2.8])box(S,M.floor,[0,.006,z],[29.6,.012,1.9]); // aisle runners
 box(S,M.ceiling,[0,5.55,0],[30,.3,13.6]);
 for(const s of[-1,1]){box(S,M.cabinLower,[s*15,2.7,0],[.3,5.7,13.6]);box(S,M.trimDark,[s*14.84,2.2,-2.6],[.04,3.9,1.8]);}
 for(const side of[-1,1]){
  const z=side*6.6;
  box(S,wallM,[0,(WIN_Y1+5.7)/2,z],[30,5.7-WIN_Y1,.4]);
  box(S,wallM,[0,WIN_Y0/2,z],[30,WIN_Y0,.4]);
  const edges=[-15,...WX.flatMap(x=>[x-WIN_HW,x+WIN_HW]),15];
  for(let i=0;i<edges.length;i+=2)box(S,wallM,[(edges[i]+edges[i+1])/2,(WIN_Y0+WIN_Y1)/2,z],[edges[i+1]-edges[i],WIN_Y1-WIN_Y0,.4]);
  box(S,M.cabinLower,[0,.6,z-side*.205],[30,1.2,.02]);
  // window reveal tunnels (inner wall face -> skin) + soft bezel
  const tl=skinZ-6.8,tz=side*(6.8+tl/2);
  for(const x of WX){
   box(S,M.binM,[x,WIN_Y1+.03,tz],[2*WIN_HW,.06,tl]);box(S,M.binM,[x,WIN_Y0-.03,tz],[2*WIN_HW,.06,tl]);
   box(S,M.binM,[x-WIN_HW-.03,2.6,tz],[.06,WIN_Y1-WIN_Y0,tl]);box(S,M.binM,[x+WIN_HW+.03,2.6,tz],[.06,WIN_Y1-WIN_Y0,tl]);
   for(const[dx,dy,w,h]of[[0,.86,2.2,.22],[0,-.86,2.2,.22],[1.04,0,.22,1.94],[-1.04,0,.22,1.94]])box(S,M.binM,[x+dx,2.6+dy,side*6.39],[w,h,.03]);
   if(!(side<0&&x===3.6)){ // plain windows: glass + a visible bleed-hole dot
    box(cabin,M.midPane,[x,2.6,side*7.0],[2*WIN_HW-.04,WIN_Y1-WIN_Y0-.04,.06]);
    mesh(S,new T.TorusGeometry(.085,.022,8,18),M.holeRim,[x,2.31,side*6.96]);
    ball(S,M.holeDark,[x,2.31,side*6.97],[.06,.06,.02]);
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
 for(const[dx,dy,w,h]of[[0,.66,1.86,.18],[0,-.66,1.86,.18],[.84,0,.18,1.14],[-.84,0,.18,1.14]])box(hw,M.rubber,[dx,dy,-.1],[w,h,.42]);
 box(hw,M.alum,[0,.86,0],[1.74,.1,.5]);box(hw,M.alum,[0,-.86,0],[1.74,.1,.5]);
 box(hw,M.alum,[-.82,0,0],[.1,1.62,.5]);box(hw,M.alum,[.82,0,0],[.1,1.62,.5]);
 box(hw,M.outerPane,[0,0,-.62],[1.5,1.14,.16]);
 box(hw,M.scratchPane,[0,0,.34],[1.44,1.08,.05]);
 const midG=new T.Group();midG.position.set(0,0,-.14);hw.add(midG);
 const PW=1.5,PH=1.14,HOLE=.17,holeY=-PH/2+.34;
 const seg=(w,h,x,y)=>box(midG,M.midPane,[x,y,0],[w,h,.12]);
 seg(PW,PH/2-(holeY+HOLE),0,(PH/2+(holeY+HOLE))/2);
 seg(PW/2-HOLE,2*HOLE,-(PW/4+HOLE/2),holeY);seg(PW/2-HOLE,2*HOLE,(PW/4+HOLE/2),holeY);
 seg(PW,(holeY-HOLE)-(-PH/2),0,((holeY-HOLE)+(-PH/2))/2);
 const tube=mesh(midG,new T.CylinderGeometry(HOLE,HOLE,.3,20,1,true),M.holeDark,[0,holeY,0]);tube.rotation.x=Math.PI/2;
 mesh(midG,new T.TorusGeometry(HOLE+.05,.03,10,24),M.holeRim,[0,holeY,-.14]);
 batch(midG);
 label(hw,'BLEED HOLE',[0,holeY-.3,.42],.17,'#ffd9a8');
 label(hw,'OUTER PANE',[0,.44,-.78],.16);
 label(hw,'SCRATCH PANE',[0,.44,.44],.15,'#cfe2ea');
 // a little gold halo that breathes on the hero hole in the closing beats
 const halo=mesh(hw,new T.TorusGeometry(HOLE+.1,.018,8,32),M.goldGlow,[0,holeY,.37]);
 // ---- airflow chapter: fresh air from the ceiling outlets, out at the floor
 const air=new T.Group();cabin.add(air);
 const flows=[];
 for(const x of[-4.8,2.4,9.6])flows.push(particleFlow(air,18,[[x,5.3,-2.25],[x,4.0,-2.7],[x,3.0,-3.3],[x,2.2,-3.7],[x,1.2,-4.9],[x,.32,-6.22]],.16,.075,.12));
 const crosses=new T.Group();air.add(crosses);
 for(const x of WX){const c=new T.Group();c.position.set(x,2.31,6.36);crosses.add(c);c.position.z=-6.36;
  for(const r of[Math.PI/4,-Math.PI/4]){const b=box(c,M.xRed,[0,0,0],[.62,.075,.02]);b.rotation.z=r;}}
 const airLabels=[label(cabin,'FRESH AIR: CEILING VENTS',[2.4,3.85,-2.6],.26,'#9fe7f4'),label(cabin,'NOT AN AIR VENT',[3.6,3.72,-6.3],.22,'#ff9d8f')];
 function update(t,sc,phrase){
  for(const p of people)p.update(t);
  const showAir=sc==='cabin'&&phrase>=3;
  air.visible=showAir;for(const l of airLabels)l.visible=showAir;
  if(showAir)for(const f of flows)f.update(t);
  const h=sc==='closeup'&&phrase>=18;halo.visible=h;if(h)halo.scale.setScalar(1+.12*Math.sin(t*4));
 }
 return{cabin,hw,update,people};
}
