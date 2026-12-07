// ONE persistent, connected world for the bleed-hole film. A cabin section
// with the hero window (south wall), an exploded window cutaway east (outer /
// middle + bleed hole / inner panes, pressure arrows, airflow, moisture), a
// cruising fuselage high above a cloud deck north, and macro framings of the
// bleed hole itself. Every shot frames a place in this single graph; all
// motion is a pure function of absolute time.
import{T,mat,mesh,box,ball,rod,fin,batch}from'./geometry.js';
import{C,M,label,cloud,particleFlow,arrowRow}from'./props.js';
export const ZONES={closeup:[3,2.2,-6],cutaway:[30,3,-41],hole:[30,1.6,-40.8],sky:[0,24,-80],mist:[30,3.1,-42.3]};
const lbb=m=>{m=m.clone();m.side=T.FrontSide;return m;};
export function buildScenes(runs){
 const scene=new T.Scene();scene.background=new T.Color(0x87a3b8);scene.fog=new T.Fog(0x87a3b8,110,340);
 scene.add(new T.HemisphereLight(0xeef4f8,0x42505c,2.5));
 const sunL=new T.DirectionalLight(0xffe9c8,2.6);sunL.position.set(-26,38,30);scene.add(sunL);
 const fill=new T.DirectionalLight(0xcfe2ee,1.1);fill.position.set(20,10,-50);scene.add(fill);
 const G=new T.Group();scene.add(G);
 // ---------- CABIN SECTION (hero window on the wall at z=-6) ----------
 const cabin=new T.Group();G.add(cabin);
 const wallM=M.cabinWall.clone();wallM.side=T.DoubleSide;
 // wall with REAL window openings (y 1.85..3.35) so the glass shows the sky
 const WX=[-9,-3.3,3.6,10.5],WH=.93,WY0=1.85,WY1=3.35;
 box(cabin,wallM,[0,(WY1+5.7)/2,-6.6],[30,5.7-WY1,.4]);box(cabin,wallM,[0,(.3+WY0)/2,-6.6],[30,WY0-.3,.4]);
 {const edges=[-15,...WX.flatMap(x=>[x-WH,x+WH]),15];for(let i=0;i<edges.length;i+=2){const a=edges[i],b=edges[i+1];box(cabin,wallM,[(a+b)/2,(WY0+WY1)/2,-6.6],[b-a,WY1-WY0,.4]);}}
 for(const x of[-12,-6.2,.2,7.1,13.5])box(cabin,M.trimDark,[x,3.0,-6.38],[.34,5.4,.12]);
 box(cabin,M.cabinLower,[0,0.9,-7.2],[30,1.8,.6]);
 box(cabin,M.floor,[0,-0.15,0],[30,.3,12]);
 box(cabin,M.ceiling,[0,5.4,-6.5],[30,.35,9]);
 for(const x of[-11,-3.7,3.6,10.9])box(cabin,M.trim,[x,4.9,-7.1],[3.4,.1,.5]); // ceiling strips
 // window cutouts: dark recess + trim frame; the HERO window (x=3.6) is full
 for(const x of[-9,-3.3,10.5]){ // plain windows: open frame + glass
  for(const[dx,dy,w,h]of[[0,.64,1.86,.22],[0,-.64,1.86,.22],[.82,0,.22,1.06],[-.82,0,.22,1.06]])box(cabin,M.alum,[x+dx,2.6+dy,-6.5],[w,h,.3]);
  box(cabin,M.midPane,[x,2.6,-6.62],[1.5,1.14,.06]);
 }
 // hero window assembly at x=3.6: outer pane recessed, middle pane with the
 // BLEED HOLE at its bottom, inner scratch pane, rubber seal + trim ring.
 const hw=new T.Group();hw.position.set(3.6,2.6,-6.55);cabin.add(hw);
 for(const[dx,dy,w,h]of[[0,.66,1.86,.18],[0,-.66,1.86,.18],[.84,0,.18,1.14],[-.84,0,.18,1.14]])box(hw,M.rubber,[dx,dy,-.1],[w,h,.42]); // seal ring (open)
 box(hw,M.alum,[0,.86,0],[1.74,.1,.5]);box(hw,M.alum,[0,-.86,0],[1.74,.1,.5]);
 box(hw,M.alum,[-.82,0,0],[.1,1.62,.5]);box(hw,M.alum,[.82,0,0],[.1,1.62,.5]);
 box(hw,M.outerPane,[0,0,-.62],[1.5,1.14,.16]);
 box(hw,M.scratchPane,[0,0,.34],[1.44,1.08,.05]);
 const midG=new T.Group();midG.position.set(0,0,-.14);hw.add(midG);
 // middle pane as a frame around the bleed hole opening (bottom center)
 const PW=1.5,PH=1.14,HOLE=.17;
 const holeY=-PH/2+.34; // opening center near (but not at) the bottom edge
 const seg=(w,h,x,y)=>box(midG,M.midPane,[x,y,0],[w,h,.12]);
 seg(PW,PH/2-(holeY+HOLE),0,(PH/2+(holeY+HOLE))/2);          // slab above hole
 seg(PW/2-HOLE,2*HOLE,-(PW/4+HOLE/2),holeY);                 // left of hole
 seg(PW/2-HOLE,2*HOLE,(PW/4+HOLE/2),holeY);                  // right of hole
 seg(PW,(holeY-HOLE)-(-PH/2),0,((holeY-HOLE)+(-PH/2))/2);    // sill under hole
 const tube=mesh(midG,new T.CylinderGeometry(HOLE,HOLE,.3,20,1,true),M.holeDark,[0,holeY,0]);
 tube.rotation.x=Math.PI/2;
 const rim=mesh(midG,new T.TorusGeometry(HOLE+.05,.03,10,24),M.holeRim,[0,holeY,-.14]);
 batch(midG);
 label(hw,'BLEED HOLE',[.0,holeY-.3,.42],.17,'#ffd9a8');
 label(hw,'OUTER PANE',[0,.44,-.78],.16);
 label(hw,'SCRATCH PANE',[0,.44,.44],.15,'#cfe2ea');
 // ---------- EXPLODED CUTAWAY east: (30,3,-38.6..-44.6) ----------
 const cut=new T.Group();cut.position.set(30,3,-41);G.add(cut);
 const pane=(w,h,t,m,z)=>box(cut,m,[0,0,z],[w,h,t]);
 pane(3.6,4.8,.2,M.outerPane,-3.4);
 // middle pane with hole (same construction as hero)
 const mid2=new T.Group();mid2.position.set(0,0,.6);cut.add(mid2);
 const seg2=(w,h,x,y)=>box(mid2,M.midPane,[x,y,0],[w,h,.14]);
 const H2=.3,HY=-1.9;
 seg2(3.6,4.8/2-(HY+H2),0,(4.8/2+(HY+H2))/2);
 seg2(3.6/2-H2,2*H2,-(3.6/4+H2/2),HY);
 seg2(3.6/2-H2,2*H2,(3.6/4+H2/2),HY);
 seg2(3.6,(HY-H2)-(-4.8/2),0,((HY-H2)+(-4.8/2))/2);
 const tube2=mesh(mid2,new T.CylinderGeometry(.3,.3,.4,20,1,true),M.holeDark,[0,-1.9,0]);tube2.rotation.x=Math.PI/2;
 const rim2=mesh(mid2,new T.TorusGeometry(.36,.05,10,26),M.holeRim,[0,-1.9,-.18]);
 batch(mid2);
 pane(3.3,4.4,.08,M.scratchPane,3.6);
 for(const[z,w2,h2]of[[-3.4,4.0,5.2],[.6,3.8,5.0],[3.6,3.6,4.8]]){const g=.3; // rubber gasket = perimeter frame, glass stays open
  box(cut,M.rubber,[0,h2/2-g/2,z],[w2,g,.24]);box(cut,M.rubber,[0,-h2/2+g/2,z],[w2,g,.24]);
  box(cut,M.rubber,[w2/2-g/2,0,z],[g,h2-2*g,.24]);box(cut,M.rubber,[-w2/2+g/2,0,z],[g,h2-2*g,.24]);}
 for(const[x,y,w,h]of[[0,2.625,4.3,.35],[0,-2.625,4.3,.35],[1.975,0,.35,4.9],[-1.975,0,.35,4.9]])box(cut,M.alum,[x,y,-.1],[w,h,.14]); // fuselage frame ring (open)box(cut,M.alum,[0,2.86,-.1],[4.5,.14,4.9]);
 // pressure arrows: cabin side dense red pointing out (+z beyond inner pane),
 // outside sparse cyan pointing in
 const cabArrows=arrowRow(cut,'#e0573f',[[-1.3,-1.3,5.7,-1.3,-1.3,3.9],[1.3,-1.0,5.7,1.3,-1.0,3.9],[-1.2,1.6,5.7,-1.2,1.6,3.9],[1.2,1.8,5.7,1.2,1.8,3.9]],.11); // cabin side, off the hole sight-line
 const outArrows=arrowRow(cut,'#6fd6e8',[[-1.1,-1.4,-5.6,-1.1,-1.4,-3.6],[.9,1.4,-5.6,.9,1.4,-3.6],[.2,-2.0,-5.4,.2,-2.0,-3.4]],.11);
 // airflow: gap -> bleed hole -> cabin side (looping stream)
 const flow=particleFlow(cut,26,[[0,-1.9,.9],[0,-1.9,.2],[0,-1.9,-.1],[.3,-1.35,.3],[.5,-.6,1.2],[.6,.4,2.2],[.6,1.2,3.2]],.10,.07,.10);
 // moisture: fog cluster in the gap + droplets on panes
 const fog=new T.Group();cut.add(fog);
 const fogM=M.mist;for(let i=0;i<14;i++)ball(fog,fogM,[Math.sin(i*2.4)*1.1,(i%5-2)*.6,-1.4+((i*13)%10)*.06],[.42,.3,.3]);
 const dropM=new T.MeshPhysicalMaterial({color:0xcfe6ef,roughness:.15,transparent:true,opacity:.75});
 for(let i=0;i<8;i++){const d=ball(cut,dropM,[Math.sin(i*3.7)*1.3,-1.1+(i%4)*.5,-3.28],[.05,.07,.05]);d.userData.drop=i;}
 label(cut,'OUTER PANE',[0,2.72,-3.4],.62);
 label(cut,'MIDDLE PANE',[0,2.72,.6],.62);
 label(cut,'BLEED HOLE',[1.65,-2.5,.6],.5,'#ffd9a8');
 label(cut,'INNER PANE',[0,2.52,3.6],.56);
 label(cut,'CABIN AIR — HIGH PRESSURE',[0,-2.9,4.2],.6,'#ffb49d');
 label(cut,'THIN OUTSIDE AIR',[0,-2.9,-5.0],.6,'#9fdcec');
 // ---------- SKY: cruising fuselage + cloud deck north ----------
 const sky=new T.Group();sky.position.set(0,24,-80);G.add(sky);
 const hull=new T.Mesh(new T.CylinderGeometry(2.3,2.3,20,28,1,false),M.fuselage);
 hull.rotation.z=Math.PI/2;hull.rotation.y=.06;hull.position.set(0,0,0);sky.add(hull);
 const nose=mesh(sky,new T.SphereGeometry(2.3,24,16),M.fuselage,[10.6*Math.cos(.06),0,-10.6*Math.sin(.06)],[1,1,1.6]);
 const tail=mesh(sky,new T.ConeGeometry(2.3,5,24),M.fuselage,[-12.2,0,.7]);tail.rotation.z=Math.PI/2;tail.rotation.y=.06;
 const finW=fin(sky,[[0,0],[2.6,3.4],[4.6,0]],.18,M.wing,[-13.4,1.6,.4]);finW.rotation.y=Math.PI/2;
 const wing=box(sky,M.wing,[-1,1.9,-3.2],[5.5,.16,3.4]);wing.rotation.x=-.28;
 const eng=mesh(sky,new T.CylinderGeometry(.85,.95,3.4,20),M.engine,[-1.2,1.1,-5.6]);eng.rotation.z=Math.PI/2;
 for(let i=0;i<7;i++)box(sky,M.midPane,[-8.4+i*2.8,1.05,-2.28],[1.15,.85,.1]);
 const cabinGlow=new T.PointLight(0xffd9a0,26,16);cabinGlow.position.set(0,1.2,-2);sky.add(cabinGlow);
 const skyArrows=arrowRow(sky,'#e0573f',[[-4,1.9,1.9,-4,1.9,-1.1],[0,2.0,2.1,0,2.0,-.9],[4,1.8,1.9,4,1.8,-1.1],[-2,-.6,1.9,-2,-.6,-1.1],[2,-.7,1.9,2,-.7,-1.1]],.13);
 const thin=arrowRow(sky,'#6fd6e8',[[-5.4,3.4,-4.2,-5.4,2.8,-3.0],[5.6,2.6,-4.4,5.6,2.0,-3.2]],.09);
 // cloud deck below + a few drifting puff clusters
 const deck=new T.Group();G.add(deck);
 for(let i=0;i<9;i++)box(deck,M.cloud,[-70+((i*97)%160),8+((i*31)%3),-118+((i*53)%50)],[46,1.6,20]); // deck stays under the sky set only
 const puffs=[];for(let i=0;i<7;i++){const c2=cloud(deck,[-52+i*17,14+((i*13)%5),-104-((i*29)%30)],2.6+((i*7)%3)*.5);puffs.push(c2);} // puffs: behind/below the plane, never in the lens
 // ground haze far below
 box(deck,mat(0xa9c2d4,.95,0),[0,-30,-80],[420,.6,320]); // far below every set
 batch(deck);
 // ---------- fx + update ----------
 const fx={flow,fog,cabArrows,outArrows,skyArrows,thin,deck,puffs,hero:hw,cut,sky};
 function update(t,ru,{shot}={}){const sc=shot&&shot.scene||'';
  flow.update(t);
  const pulse=.62+.38*Math.sin(t*2.3);cabArrows.children.forEach(a=>{a.scale.setScalar(.9+.25*pulse);});
  const slow=.6+.4*Math.sin(t*1.5+1.2);outArrows.children.forEach(a=>{a.scale.setScalar(.85+.2*slow);});
  skyArrows.children.forEach(a=>{a.scale.setScalar(.95+.2*Math.sin(t*2.0));});
  // moisture: fog swells in 'mist' scenes, thins elsewhere; drifts as pure time
  const target=(sc==='mist')?.5:(sc==='hole'||sc==='cutaway')?.18:.05;
  fog.children.forEach((b,i)=>{const u=(t*.14+i*.11)%1;const grow=target*(0.65+.55*Math.sin(u*Math.PI));
   b.scale.set(.42+grow,.3+grow*.7,.3+grow*.6);b.position.y=-1.4+Math.sin(u*Math.PI)*1.3+(i%3)*.2;
   b.material=fogM;});
  fogM.opacity=.12+target*.5;
  // drop streaks crawl on the outer pane in mist scenes
  fx.cut.traverse(o=>{if(o.userData.drop!==undefined){const u=(t*.05+o.userData.drop*.13)%1;o.position.y=-1.1-u*2.6;o.visible=sc==='mist'||sc==='cutaway';}});
  // sky life: clouds drift, hull flies level with a gentle bob, arrows breathe
  deck.position.x=((t*.55)%80)-40;deck.position.z=Math.sin(t*.11)*4;
  sky.position.y=24+Math.sin(t*.5)*.25;sky.rotation.z=Math.sin(t*.33)*.012;
  thin.children.forEach(a=>{a.scale.setScalar(.9+.15*Math.sin(t*1.3+2));});
  // cabin glow breathes slightly
  cabinGlow.intensity=26+Math.sin(t*1.7)*2;
 }
 return{scene,update,fx};
}
