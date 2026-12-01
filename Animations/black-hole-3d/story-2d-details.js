// Additional narration-specific 2.5D illustrations. Positions, colors and
// timings are editorial; these graphics are not physical simulations.
export function makeDetailScenes({ctx,palette:P,PI,TAU,mix,clamp,hash,path,ellipse,round,label,glow,arrow,traveller,ship,hole,clock,panel,star,galaxy,observer,infoBits}){
 const sat=(x)=>clamp(x,0,1);
 function policy(t){
  panel(310,155,660,390);round(345,183,590,65,5,'#1c3745');label('SPACECRAFT COVERAGE',370,224,19,P.cream,'left',700);
  for(let i=0;i<5;i++){let y=286+i*33;path([[375,y],[650+(i%2)*65,y]],'#65808c',2,.6);}
  round(695,273,215,124,6,'#102333','#7aa4ab');ship(800,326,.65,t);label('COVERED?',800,458,25,P.gold,'center');label('AN IMAGINED POLICY',800,485,12,P.muted,'center');
  round(365,466,240,38,4,'#243d49');label('TERMS UNKNOWN',485,491,13,P.blue,'center');round(370,285+((t*30)%165),240,2,1,'rgba(137,212,225,.38)');
 }
 function glass(t,noGlass){
  star(210,315,23,P.gold);hole(640,318,.85,t,{disk:false});ellipse(1050,315,36,36,'#203f51',P.blue,3);
  for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(230,315);ctx.bezierCurveTo(380,315,450,315+side*125,640,315+side*115);ctx.bezierCurveTo(830,315+side*125,900,315,1015,315);ctx.lineWidth=3;ctx.strokeStyle=side<0?P.gold:P.blue;ctx.stroke();let q=((t*.18+(side+1)*.21)%1+1)%1,seg=q<.5?0:1,z=seg?q*2-1:q*2,v=1-z,pts=seg?[[640,315+side*115],[830,315+side*125],[900,315],[1015,315]]:[[230,315],[380,315],[450,315+side*125],[640,315+side*115]],x=v**3*pts[0][0]+3*v*v*z*pts[1][0]+3*v*z*z*pts[2][0]+z**3*pts[3][0],y=v**3*pts[0][1]+3*v*v*z*pts[1][1]+3*v*z*z*pts[2][1]+z**3*pts[3][1];ellipse(x,y,5,5,side<0?P.gold:P.blue);}
  ctx.save();ctx.globalAlpha=noGlass?.10:.65;ctx.beginPath();ctx.moveTo(594,165);ctx.quadraticCurveTo(530,315,594,465);ctx.quadraticCurveTo(686,315,594,165);ctx.fillStyle='rgba(142,209,222,.18)';ctx.fill();ctx.strokeStyle=P.blue;ctx.lineWidth=2;ctx.stroke();ctx.restore();
  label(noGlass?'NO GLASS IS PRESENT':'AN ANALOGY, NOT ACTUAL GLASS',640,520,14,P.muted,'center');
 }
 function spiral(t){
  glow(640,330,300,'rgba(241,122,65,.17)');
  for(let arm=0;arm<4;arm++){
   let pts=[];for(let i=0;i<=160;i++){let q=i/160,r=44+q*300,a=arm*TAU/4+q*PI*3;pts.push([640+Math.cos(a)*r,330+Math.sin(a)*r*.52]);}path(pts,arm%2?P.gold:P.orange,3,.65);
   for(let j=0;j<12;j++){let q=1-(((t*.065+j/12+arm*.037)%1+1)%1),r=44+q*300,a=arm*TAU/4+q*PI*3;ellipse(640+Math.cos(a)*r,330+Math.sin(a)*r*.52,3+3*(1-q),3+3*(1-q),q<.35?P.cream:P.orange);}
  }
  ellipse(640,330,35,35,'#080d16',P.gold,2);label('INWARD FLOW',1020,255,13,P.gold,'center');label('ILLUSTRATIVE PARTICLES',1020,278,11,P.muted,'center');
 }
 function hazards(t){
  panel(115,166,1050,345);ship(400,335,2,t);round(710,205,385,260,6,'#0e2330','#52727d');label('ENVIRONMENT',740,242,14,P.blue);
  for(let i=0;i<3;i++){let y=285+i*63;label(['HEAT','RADIATION','GAS FLOW'][i],740,y,13,P.muted);round(855,y-14,190,12,6,'#263d46');round(855,y-14,110+i*26+8*Math.sin(t*1.5+i),12,6,i===0?P.orange:P.gold);}
  label('ILLUSTRATIVE · NO TELEMETRY',740,449,11,P.muted);
 }
 function complaint(t,u){
  panel(240,155,800,385);round(335,205,610,260,5,'#e1ddca');round(355,225,570,36,2,'#c7c6b8');label('TO: THE UNIVERSE',380,251,16,'#283c45');for(let i=0;i<5;i++)path([[380,294+i*24],[850-i*24,294+i*24]],'#72858a',3,.65);
  ctx.save();ctx.translate(842,415);ctx.scale(.88+.12*sat(u*4),.88+.12*sat(u*4));ctx.rotate(-.13);round(-64,-24,128,48,4,'#a55242');label('NO EXIT',0,6,15,'#f5e3d1','center');ctx.restore();
  label('A NARRATED ANALOGY',640,515,12,P.muted,'center');
 }
 function slowing(t,u){
  panel(110,165,1060,340);hole(750,330,.9,t,{disk:false});observer(1060,330,.85,t);ship(440+65*(1-Math.exp(-3*u)),330,.95,t);
  for(let i=0;i<4;i++){let x=285+i*65;ctx.save();ctx.globalAlpha=.18+i*.1;ship(x,330,.48,t);ctx.restore();}
  arrow(335,435,535,435,P.gold,2);label('APPARENT MOTION SLOWS',540,475,14,P.gold,'center');label('DISTANT VIEW · NOT A FREEZE EXPERIENCED LOCALLY',640,503,11,P.muted,'center');
 }
 function questions(t){
  panel(175,165,930,350);ellipse(640,325,76,76,'#050910',P.gold,2);label('?',640,342,55,P.cream,'center');
  const labels=['INFINITE DENSITY?','SOMETHING ELSE?','SPACE & TIME?'];
  for(let i=0;i<3;i++){let a=PI*2*i/3+t*.035,x=640+Math.cos(a)*250,y=325+Math.sin(a)*110;ellipse(x,y,8,8,i%2?P.blue:P.gold);label(labels[i],x,y-20,12,P.muted,'center');}
  label('UNRESOLVED',640,495,13,P.muted,'center');
 }
 function receivedSignals(t){
  panel(92,160,1096,350);ship(260,320,1,t);observer(1015,320,1,t);path([[370,320],[895,320]],'#8db7c0',2,.7);
  const arrivals=[214.45,214.85,215.35,215.95,216.7],flight=1.2;
  arrivals.forEach((arrival,i)=>{let q=(t-(arrival-flight))/flight;if(q>=0&&q<=1){let x=mix(370,895,q);glow(x,320,26,'rgba(238,190,138,.3)');ellipse(x,320,7,7,i>2?P.orange:P.gold);}});
  const reached=arrivals.filter(x=>t>=x).length;for(let i=0;i<5;i++){round(800+i*42,430,26,10,3,i<reached?P.gold:'#25414b');}
  label('EMITTED',245,225,13,P.gold,'center');label('RECEIVED · GAPS WIDEN',1000,225,13,P.blue,'center');label('SPACING IS CONCEPTUAL, NOT CALCULATED',640,485,12,P.muted,'center');
 }
 function redshift(t){
  const x0=145,w=990,y=325;let g=ctx.createLinearGradient(x0,0,x0+w,0);g.addColorStop(0,'#9ae4ec');g.addColorStop(.5,'#e4bb86');g.addColorStop(1,'#c35742');
  ctx.beginPath();for(let i=0;i<=500;i++){let q=i/500,phase=13*TAU*Math.log(1+3.5*q)/Math.log(4.5)-t*2,amp=65*(1-.72*q),yy=y+Math.sin(phase)*amp;i?ctx.lineTo(x0+w*q,yy):ctx.moveTo(x0+w*q,yy);}ctx.strokeStyle=g;ctx.lineWidth=4;ctx.stroke();
  path([[145,420],[1135,420]],'#698390',1,.45);label('SHORTER WAVELENGTH',210,225,13,P.blue);label('LONGER WAVELENGTH',880,225,13,P.orange);arrow(310,475,955,475,P.muted,2);
  label('FREQUENCY & BRIGHTNESS ARE SCHEMATIC',640,520,12,P.muted,'center');
 }
 function gradient(t){
  hole(1035,330,.72,t,{disk:false});traveller(545,335,1.55,t,-PI/2);
  label('FARTHER',425,222,13,P.blue,'center');label('CLOSER',650,222,13,P.gold,'center');
  arrow(398,260,510,260,P.blue,3);arrow(610,260,820,260,P.gold,4);
  path([[410,423],[675,423]],'#719aa3',2,.65);label('DIFFERENCE IN PULL',545,462,15,P.cream,'center');label('ARROW LENGTHS ARE ILLUSTRATIVE',545,486,11,P.muted,'center');
 }
 function massComparison(t,which){
  const small=which==='small',left=small?1:.45,right=small?.45:1;
  ctx.save();ctx.globalAlpha=left;hole(360,325,.62,t,{disk:false});arrow(360,240,360,160,P.gold,4);arrow(360,410,360,490,P.gold,4);ctx.restore();
  ctx.save();ctx.globalAlpha=right;hole(880,325,1.22,t,{disk:false});arrow(880,180,880,150,P.blue,4);arrow(880,470,880,500,P.blue,4);ctx.restore();
  label('SMALLER MASS',360,530,14,P.gold,'center');label('SUPERMASSIVE',880,530,14,P.blue,'center');
  label('STRONGER HORIZON TIDES',360,554,12,P.muted,'center');label('WEAKER HORIZON TIDES',880,554,12,P.muted,'center');
 }
 function futureLimit(t){
  panel(110,165,1060,350);traveller(300,330,1.3,t);star(550,220,14,P.gold);galaxy(715,290,.7,t);galaxy(965,225,.8,-t);
  arrow(530,245,383,295,P.blue,3);path([[670,330],[430,362]],P.blue,3,.7);path([[900,285],[500,410]],'#5b6c76',2,.45);
  label('REACHABLE LIGHT',510,455,13,P.blue,'center');label('NOT AN UNLIMITED VIEW',900,455,13,P.muted,'center');
 }
 function informationFall(t,u){
  panel(150,175,980,330);traveller(mix(345,565,u),325,.9,t,PI/2);infoBits(t,mix(260,480,u),270);arrow(630,325,720,325,P.blue,3);ellipse(860,325,105,105,'#050910',P.gold,2);label('?',1000,340,50,P.cream,'center');label('ILLUSTRATIVE STATE',365,470,12,P.blue,'center');label('HORIZON ICON',860,470,12,P.gold,'center');
 }
 function encoded(t){
  ellipse(480,325,105,105,'#050910',P.gold,3);for(let i=0;i<36;i++){let a=i*2.399963,q=((t*.11+i*.071)%1+1)%1,r=130+q*160;ellipse(480+Math.cos(a)*r,325+Math.sin(a)*r*.72,3,3,i%2?P.blue:P.gold);}
  infoBits(t,850,270);label('?',770,345,50,P.cream,'center');label('RADIATION',480,505,13,P.gold,'center');label('INFORMATION?',905,505,13,P.blue,'center');
 }
 return {draw(scene,t,u){
  switch(scene){case 'policy':policy(t);return true;case 'glass':glass(t,false);return true;case 'noglass':glass(t,true);return true;case 'spiral':spiral(t);return true;case 'hazards':hazards(t);return true;case 'complaint':complaint(t,u);return true;case 'slowing':slowing(t,u);return true;case 'questions':questions(t);return true;case 'signals':receivedSignals(t);return true;case 'redshift':redshift(t);return true;case 'gradient':gradient(t);return true;case 'massSmall':massComparison(t,'small');return true;case 'massLarge':massComparison(t,'large');return true;case 'futurelimit':futureLimit(t);return true;case 'informationfall':informationFall(t,u);return true;case 'encoded':encoded(t);return true;default:return false;}
 }};
}
