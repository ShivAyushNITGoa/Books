// Animated, authored teaching graphics. These are visual explanations rather
// than ray tracing, fluid dynamics, spacetime calculations or telescope data.
// Authored teaching timings, not inferred travel times. Emissions are evenly
// spaced; reception gaps and individual travel delays increase monotonically.
export const signalTiming={emit:[212,212.5,213,213.5,214],arrival:[214.4,214.94,215.56,216.35,217.32]};
export const singularityProgress=t=>Math.max(0,Math.min(1,(t-349.93)/(369.1-349.93)));
export function makeExplainScenes({ctx,palette:P,PI,TAU,mix,clamp,hash,path,ellipse,round,label,glow,arrow,ship,traveller,hole,star,galaxy,observer,panel}){
 const cycle=(t)=>((t%1)+1)%1;
 const bead=(x,y,color,r=5)=>{glow(x,y,28,color,.13);ellipse(x,y,r,r,color);};
 function curvePoint(p,q){let z=1-q;return [z*z*z*p[0][0]+3*z*z*q*p[1][0]+3*z*q*q*p[2][0]+q*q*q*p[3][0],z*z*z*p[0][1]+3*z*z*q*p[1][1]+3*z*q*q*p[2][1]+q*q*q*p[3][1]];}
 function rayDiagram(t){
  panel(95,145,1090,405);star(205,325,19,P.gold);hole(640,325,.70,t,{disk:false});ship(1070,325,.60,t,PI);
  label('DISTANT STAR',205,250,14,P.gold,'center');label('BLACK HOLE',640,475,14,P.cream,'center');label('YOUR SHIP',1070,250,14,P.blue,'center');
  for(const side of [-1,1]){
   let a=[[226,325],[340,325],[455,325+side*130],[640,325+side*110]],b=[[640,325+side*110],[825,325+side*130],[930,325],[1003,325]];
   ctx.beginPath();ctx.moveTo(...a[0]);ctx.bezierCurveTo(...a[1],...a[2],...a[3]);ctx.bezierCurveTo(...b[1],...b[2],...b[3]);ctx.strokeStyle=side<0?P.blue:P.gold;ctx.lineWidth=2.5;ctx.stroke();
   let q=cycle(t*.13+(side+1)*.17),xy=q<.5?curvePoint(a,q*2):curvePoint(b,(q-.5)*2);bead(xy[0],xy[1],side<0?P.blue:P.gold,5);
  }
  label('LIGHT CAN TAKE DIFFERENT CURVED PATHS',640,210,15,P.cream,'center');
  label('SCHEMATIC ALIGNMENT · PATHS ARE NOT CALCULATED',640,523,11,P.muted,'center');
 }
 function apparent(t,scene){
  panel(95,145,1090,405);
  // Left is the imagined physical arrangement; right is a stylized screen,
  // not a prediction of a black hole's measured lensed image.
  star(235,315,18,P.gold);hole(410,315,.68,t,{disk:false});ship(555,315,.43,t,PI);
  for(const side of [-1,1]){let a=[[254,315],[310,315],[330,315+side*95],[410,315+side*90]],b=[[410,315+side*90],[490,315+side*95],[510,315],[515,315]];ctx.beginPath();ctx.moveTo(...a[0]);ctx.bezierCurveTo(...a[1],...a[2],...a[3]);ctx.bezierCurveTo(...b[1],...b[2],...b[3]);ctx.strokeStyle=side<0?P.blue:P.gold;ctx.lineWidth=2;ctx.stroke();let q=cycle(t*.15+(side+1)*.2),xy=q<.5?curvePoint(a,q*2):curvePoint(b,(q-.5)*2);bead(xy[0],xy[1],side<0?P.blue:P.gold,3);}
  label('ONE SOURCE BEHIND THE HOLE',335,455,13,P.cream,'center');arrow(610,315,685,315,P.muted,2);
  round(720,200,380,260,10,'#101e2c','#7fa6ad');ellipse(910,330,78,78,'#050a12');
  for(let j=0;j<4;j++){ctx.beginPath();ctx.arc(910,330,102,(-.3+j*PI/2),(.32+j*PI/2));ctx.strokeStyle=j%2?P.gold:P.blue;ctx.lineWidth=3;ctx.stroke();}
  for(let i=0;i<7;i++){let a=i*TAU/7+.3+Math.sin(t*.11)*.03,r=i%2?115:132;star(910+Math.cos(a)*r,330+Math.sin(a)*r*.65,4,i%2?P.gold:P.blue);}
  label('MULTIPLE IMAGES / ARCS',910,490,13,P.blue,'center');label('ARTISTIC LENSING · NOT RAY-TRACED',640,525,11,P.muted,'center');
 }
 function diskFlow(t,mode){
  glow(610,320,315,'rgba(240,126,65,.18)');
  hole(595,325,.82,t);
  // Animated packet tracks follow authored elliptical streamlines.
  for(let j=0;j<7;j++){
   let r=130+j*27,ry=r*.31;ellipse(595,325,r,ry,null,j<3?'rgba(251,191,130,.36)':'rgba(236,126,73,.36)',2+j%2);
   for(let i=0;i<8;i++){let q=cycle(t*(.07+j*.004)+i/8+j*.031),a=q*TAU;bead(595+Math.cos(a)*r,325+Math.sin(a)*ry,j<3?P.cream:P.orange,2.5+j%2);}
  }
  ellipse(595,325,85,85,'#040912',P.gold,2);
  // Repaint foreground tracks over the shadow for a layered disk.
  ctx.save();ctx.beginPath();ctx.rect(220,326,750,160);ctx.clip();for(let j=0;j<7;j++)ellipse(595,325,130+j*27,(130+j*27)*.31,null,'rgba(249,163,99,.5)',2);ctx.restore();
  if(mode==='gas'){
   path([[770,238],[925,195]],P.gold,2);label('FAST-ORBITING GAS',935,194,14,P.gold);
   path([[787,387],[935,425]],P.blue,2);label('GAS HEATS AND GLOWS',935,430,13,P.cream);
  }else if(mode==='disk'){
   path([[790,245],[905,190]],P.gold,2);label('ACCRETION DISK',915,190,15,P.gold);label('HOT GAS AROUND THE HOLE',915,213,12,P.muted);
  }else{
   for(let j=0;j<4;j++){let q=1-cycle(t*.075+j*.24),r=100+q*260,a=j*PI/2+q*PI*2;bead(595+Math.cos(a)*r,325+Math.sin(a)*r*.31,P.cream,5);}
   arrow(898,300,777,300,P.gold,3);label('GAS MOVES INWARD',905,270,14,P.gold,'center');
  }
  label('STYLIZED FLOW · NOT A FLUID SIMULATION',640,520,11,P.muted,'center');
 }
 function signalStoryboard(t){
  panel(90,145,1100,405);ship(225,285,.68,t);observer(1040,285,.65,t);
  label('SHIP SENDS',225,210,14,P.gold,'center');label('FRIEND RECEIVES',1040,210,14,P.blue,'center');
  path([[310,285],[960,285]],'#719ba6',2,.65);
  const {emit,arrival}=signalTiming;
  arrival.forEach((a,i)=>{let q=(t-emit[i])/(a-emit[i]);if(q>=0&&q<=1)bead(mix(310,960,q),285,i<2?P.gold:P.orange,5);});
  label('SENT AT EVEN INTERVALS',190,379,12,P.gold);label('ARRIVE WITH LARGER GAPS',735,379,12,P.blue);
  path([[190,411],[525,411]],'#688892',2);path([[735,411],[1070,411]],'#688892',2);
  for(let i=0;i<5;i++){let x=215+i*60;path([[x,399],[x,423]],P.gold,3);}
  for(let i=0;i<5;i++){let x=750+[0,35,85,155,250][i];path([[x,399],[x,423]],i<arrival.filter(a=>t>=a).length?P.blue:'#3c6474',3);}
  label('ILLUSTRATIVE SIGNAL SPACING · NOT CALCULATED',640,500,11,P.muted,'center');
 }
 function redshift(t){
  panel(90,145,1100,405);ship(185,240,.55,t);observer(1095,240,.5,t);
  label('EMITTED NEAR HOLE',230,200,13,P.gold,'center');label('RECEIVED FAR AWAY',1040,200,13,P.blue,'center');
  // Phase derivative decreases along x: wavelength grows continuously.
  let g=ctx.createLinearGradient(180,0,1100,0);g.addColorStop(0,P.blue);g.addColorStop(.55,P.gold);g.addColorStop(1,P.red);
  ctx.beginPath();for(let i=0;i<=550;i++){let q=i/550,phase=15*TAU*Math.log(1+4*q)/Math.log(5)-t*2.4,x=165+950*q,y=340+42*Math.sin(phase);i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.strokeStyle=g;ctx.lineWidth=4;ctx.stroke();
  arrow(300,425,970,425,P.muted,2);label('SHORTER WAVELENGTH',225,480,13,P.blue,'center');label('LONGER · REDDER',1005,480,13,P.orange,'center');
  label('WAVE IS A SCHEMATIC · COLOR AND BRIGHTNESS ARE ILLUSTRATIVE',640,520,11,P.muted,'center');
 }
 function massComparison(t,which){
  panel(90,150,1100,400);let specs=[{cx:355,r:75,active:which==='massSmall',name:'SMALLER MASS',detail:'STRONGER TIDES NEAR HORIZON',color:P.gold},{cx:900,r:125,active:which==='massLarge',name:'SUPERMASSIVE',detail:'WEAKER TIDES AT HORIZON',color:P.blue}];
  for(const {cx,r,active,name,detail,color} of specs){ctx.save();ctx.globalAlpha=active?1:.48;
   ellipse(cx,325,r,r,'rgba(198,128,88,.07)');ctx.save();ctx.setLineDash([7,7]);ellipse(cx,325,r,r,null,color,2);ctx.restore();ellipse(cx,325,5,5,P.cream);
   traveller(cx-r-46,325,.42,t,-PI/2);arrow(cx-r-75,260,cx-r-48,260,color,2);arrow(cx-r-25,260,cx-r+(active&&which==='massSmall'?40:7),260,color,3);
   label(name,cx,198,15,color,'center');label(detail,cx,480,13,P.cream,'center');label('DASHED: HORIZON',cx,501,11,P.muted,'center');ctx.restore();}
  label('NON-ROTATING COMPARISON · NOT TO SCALE',640,528,11,P.muted,'center');
 }
 function lightAccess(t){
  panel(90,145,1100,405);star(220,260,17,P.gold);galaxy(245,415,.45,t);traveller(1030,330,.75,t);
  label('DISTANT EVENTS',250,205,14,P.gold,'center');label('YOU',1030,225,14,P.blue,'center');
  path([[290,260],[930,260]],P.blue,3,.85);let q=cycle(t*.15);bead(290+640*q,260,P.blue,6);arrow(875,260,930,260,P.blue,3);
  ctx.save();ctx.setLineDash([10,10]);path([[300,415],[800,415]],'#78909a',2,.7);ctx.restore();bead(300+500*cycle(t*.09+.2),415,'#7e969d',4);
  label('LIGHT THAT ARRIVES CAN BE SEEN',610,238,13,P.blue,'center');label('LATER LIGHT MAY NOT ARRIVE IN TIME',610,452,13,P.muted,'center');
  label('WHAT ARRIVES DEPENDS ON THE PATH AND BLACK HOLE',640,515,11,P.muted,'center');
 }
 function singularity(t,u){
  // One absolute-time contraction across both editorial intervals.
  const progress=singularityProgress(t);
  panel(120,155,1040,380);let x=435,y=325,r=24+34*(1-progress);glow(x,y,220,'rgba(216,147,113,.14)');
  for(let j=0;j<10;j++){let a=j*TAU/10,pts=[];for(let i=0;i<=40;i++){let q=i/40,d=200*(1-q)+r,turn=q*.2;pts.push([x+Math.cos(a+turn)*d,y+Math.sin(a+turn)*d*.70]);}path(pts,j%2?P.blue:P.gold,1.4,.42);let q=cycle(t*.10+j*.11),d=200*(1-q)+r;bead(x+Math.cos(a+q*.2)*d,y+Math.sin(a+q*.2)*d*.70,j%2?P.blue:P.gold,3);}
  ellipse(x,y,r,r,'#050a12',P.gold,2);round(725,210,325,220,8,'#152c3a','#628690');
  label('CLASSICAL MODEL',888,250,15,P.gold,'center');label('EQUATIONS BREAK DOWN',888,290,14,P.cream,'center');label('WHAT REALLY HAPPENS?',888,335,13,P.blue,'center');label('WE DO NOT YET KNOW',888,360,13,P.blue,'center');
  label('NON-ROTATING IDEALIZATION · NOT AN INTERIOR IMAGE',640,514,11,P.muted,'center');
 }
 function theory(t){
  panel(110,155,1060,380);round(150,205,410,250,10,'#142c3b','#628f9a');round(720,205,410,250,10,'#302c36','#a57e6c');
  for(let i=0;i<6;i++){let pts=[];for(let j=0;j<=60;j++){let q=j/60,x=185+q*340,y=235+i*35+14*Math.sin(q*PI)*Math.sin(t*.08+i);pts.push([x,y]);}path(pts,P.blue,1.5,.55);}
  for(let i=0;i<24;i++){let a=i*2.4+t*.04,r=10+(i%7)*15;ellipse(925+Math.cos(a)*r,325+Math.sin(a)*r,3,3,i%2?P.gold:P.blue);}
  ellipse(640,325,49,49,'#111d2b',P.cream,2);label('?',640,343,55,P.cream,'center');
  label('GRAVITY',355,488,15,P.blue,'center');label('QUANTUM PHYSICS',925,488,15,P.gold,'center');label('COMBINING THEM REMAINS A CHALLENGE',640,520,11,P.muted,'center');
 }
 function observed(t,shadow){
  panel(100,150,1080,390);
  if(!shadow){
   ellipse(470,320,180,100,null,'rgba(137,212,225,.45)',2);ellipse(470,320,42,42,'#050a12');let a=t*.35;star(470+180*Math.cos(a),320+100*Math.sin(a),10,P.gold);
   label('STAR MOVES AROUND AN UNSEEN OBJECT',470,485,13,P.cream,'center');
   arrow(690,320,760,320,P.blue,2);observer(930,320,.8,t);label('MEASURING THE EFFECTS',930,485,13,P.blue,'center');
   label('ORBIT IS ILLUSTRATIVE · NOT A MEASUREMENT',640,520,11,P.muted,'center');
  }else{
   // An abstract ground-based radio array, not the distant relay satellite.
   path([[165,400],[475,400]],'#809da0',4);for(let i=0;i<3;i++){let x=225+i*105,y=335-(i%2)*18;path([[x,y+30],[x,y+65]],'#92b1b1',5);path([[x-20,y+65],[x+20,y+65]],'#92b1b1',4);ctx.beginPath();ctx.ellipse(x,y,35,18,-.25,0,PI);ctx.strokeStyle='#bad2cb';ctx.lineWidth=4;ctx.stroke();path([[x,y+15],[x+17,y-16]],'#8cb0b7',2);ellipse(x+18,y-18,3,3,P.gold);}
   arrow(475,320,570,320,P.blue,2);round(630,205,370,240,8,'#172b39','#779ba4');
   glow(815,325,135,'rgba(237,139,77,.2)');ellipse(815,325,91,91,'#050912',P.gold,10);ellipse(815,325,64,64,'#050912');
   label('GROUND RADIO ARRAY',330,490,13,P.blue,'center');label('SHADOW IMAGE',815,490,13,P.gold,'center');
   label('SYMBOLIC RECONSTRUCTION · NOT ACTUAL TELESCOPE DATA',640,520,11,P.muted,'center');
  }
 }
 return {draw(scene,t,u){switch(scene){
  case 'light':rayDiagram(t);return true;
  case 'lens':if(t>=80.89&&t<88.17)rayDiagram(t);else apparent(t,scene);return true;
  case 'disk':case 'gas':case 'spiral':diskFlow(t,scene);return true;
  case 'signals':signalStoryboard(t);return true;
  case 'redshift':redshift(t);return true;
  case 'massSmall':case 'massLarge':massComparison(t,scene);return true;
  case 'lightaccess':case 'futurelimit':lightAccess(t);return true;
  case 'singularity':singularity(t,u);return true;
  case 'theory':theory(t);return true;
  case 'observatory':observed(t,false);return true;
  case 'shadowObservation':observed(t,true);return true;
  default:return false;
 }}};
}
