// 28 authored visual-blocking shots. Frame allocation is estimated, NOT measured VO sync.
// Native bounded Canvas primitives; no hidden renderer, imported audio or approval bypass.
import {shots} from './shot-plan.js';
import {W,H,clamp,smooth,lerp,cameraAt,projectPoint,treePoint,clipPolygon,clipLine,frontResponse} from './direction-math.js';
const C={bg:'#08131e',ink:'#06121b',deep:'#122e3a',tree:'#163d43',teal:'#2b626a',mist:'#8fb4b1',amber:'#f4b76d',white:'#f1eddf',soil:'#18383e'};
let out=[],serial=0,cam,alpha=1,warmth=0;
const shade=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(lerp(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t)).toString(16).padStart(2,'0')).join('');
function emit(type,data){if((data.opacity??1)*alpha<.002)return;out.push({id:'s'+serial++,type,...data,opacity:(data.opacity??1)*alpha});}
function polygon(pts,fill,p=1,subject=false,opacity=1,screen=false){
 const a=clipPolygon(pts.map(v=>screen?v:projectPoint(v,cam,p)));
 if(a.length<3||Math.abs(a.reduce((s,v,i)=>{const b=a[(i+1)%a.length];return s+v[0]*b[1]-b[0]*v[1];},0))<.01)return;
 emit('path',{points:a.map(([x,y])=>[x/W,y/H]),closed:true,fill,subject,opacity});
}
function seg(a,b,col=C.mist,lw=2,p=1,opacity=1,screen=false,subject=false){
 const n=screen?lw:lw*cam.zoom;const v=clipLine(screen?a:projectPoint(a,cam,p),screen?b:projectPoint(b,cam,p),n/2+.001);
 if(v)emit('line',{x:v[0][0]/W,y:v[0][1]/H,x2:v[1][0]/W,y2:v[1][1]/H,stroke:col,lineWidth:n/W,opacity,subject});
}
function chain(pts,col=C.mist,lw=2,p=1,opacity=1,closed=false,screen=false){
 const a=pts.map(v=>screen?v:projectPoint(v,cam,p));const n=screen?lw:lw*cam.zoom;
 // A single bounded path when possible; clip each segment at viewport crossings.
 if(a.every(([x,y])=>x>=n/2&&x<=W-n/2&&y>=n/2&&y<=H-n/2))emit('path',{points:a.map(([x,y])=>[x/W,y/H]),closed,stroke:col,lineWidth:n/W,opacity});
 else for(let i=0;i<a.length-(closed?0:1);i++)seg(a[i],a[(i+1)%a.length],col,n,0,opacity,true);
}
function box(x,y,w,h,col,p=1,subject=false,opacity=1,screen=false){polygon([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],col,p,subject,opacity,screen);}
function disk(x,y,r,col,p=1,opacity=1,subject=false){
 const [sx,sy]=projectPoint([x,y],cam,p),sr=r*cam.zoom;
 if(sx-sr>=0&&sy-sr>=0&&sx+sr<=W&&sy+sr<=H)emit('circle',{x:sx/W,y:sy/H,r:sr/W,fill:col,opacity,subject});
 else polygon(Array.from({length:40},(_,i)=>[x+r*Math.cos(i*Math.PI/20),y+r*Math.sin(i*Math.PI/20)]),col,p,subject,opacity);
}
function label(s,x,y,size=24,col=C.white,align='left',opacity=1){emit('text',{text:s,x:x/W,y:y/H,size:size/W,fill:col,align,opacity});}
function arrow(x,y,x2,y2,col=C.amber,p=1,lw=2){
 seg([x,y],[x2,y2],col,lw,p);const a=Math.atan2(y2-y,x2-x),r=11;
 polygon([[x2,y2],[x2-r*Math.cos(a-.48),y2-r*Math.sin(a-.48)],[x2-r*Math.cos(a+.48),y2-r*Math.sin(a+.48)]],col,p);
}
function arc(x,y,r,start,end,col=C.amber,lw=2,p=1,opacity=1){chain(Array.from({length:45},(_,i)=>{const a=lerp(start,end,i/44);return [x+Math.cos(a)*r,y+Math.sin(a)*r];}),col,lw,p,opacity);}
function glow(x,y,r,strength=1,p=.08){
 let prior=0;
 for(let i=32;i>0;i--){const target=Math.min(.94,clamp(strength*.65*Math.exp(-4*(i/32)**2)));disk(x,y,r*i/32,C.amber,p,(target-prior)/(1-prior));prior=target;}
}
function sky(warm=0){
 for(let i=0;i<48;i++)box(0,i*H/48,W,H/48+.01,shade('#112737',warm?'#4c5147':'#31535b',i/47),0,false,1,true);
}
function tree(x,y,h,col,p=.65,angle=0,bare=false,subject=false){
 const pt=(dx,dy)=>treePoint(x,y,dx,dy,angle),hero=p>.5&&h>128;
 seg(pt(0,0),pt(0,-h),col,Math.max(2,h*.037),p,1,false,subject);
 if(bare){
  for(const f of [.34,.54,.72]){
   seg(pt(0,-h*f),pt(-h*.12,-h*(f+.1)),col,Math.max(2,h*.019),p);
   seg(pt(0,-h*(f+.05)),pt(h*.10,-h*(f+.14)),col,Math.max(2,h*.017),p);
   if(hero)seg(pt(-h*.105,-h*(f+.09)),pt(-h*.14,-h*(f+.15)),C.mist,1,p,.5);
  }
 }else{
  for(const f of [.20,.43,.66]){
   const span=h*(1-f)*.26,top=h*(f+.34),base=h*f;
   polygon([pt(0,-top),pt(-span*.42,-base-h*.13),pt(-span*.28,-base-h*.13),pt(-span*.83,-base-h*.055),pt(-span*.63,-base-h*.05),pt(-span,-base),pt(-span*.2,-base+h*.02),pt(span*.6,-base+h*.01),pt(span,-base-h*.008),pt(span*.61,-base-h*.055),pt(span*.75,-base-h*.062),pt(span*.3,-base-h*.16)],col,p);
   if(hero&&f===.43)polygon([pt(0,-top),pt(span*.73,-base-h*.065),pt(span*.15,-base-h*.03)],warmth>.4?'#50716a':'#29545a',p,false,.7);
  }
 }
 if(hero){
  seg(pt(-h*.008,-h*.03),pt(-h*.013,-h*.37),warmth>.4?C.amber:C.teal,Math.max(1,h*.008),p,.6);
  seg(pt(h*.012,-h*.42),pt(h*.008,-h*.76),C.mist,1,p,.16);
  if(bare)seg(pt(-h*.025,-h*.05),pt(-h*.11,-h*.015),col,3,p);
  if(h>175){
   for(const f of [.38,.61]){
    const side=f===.38?-1:1;
    seg(pt(side*h*.04,-h*f),pt(side*h*.13,-h*(f+.035)),warmth>.4?'#719180':C.teal,1,p,.55);
    seg(pt(side*h*.10,-h*(f+.015)),pt(side*h*.12,-h*(f+.065)),C.mist,.8,p,.28);
   }
   polygon([pt(-h*.07,0),pt(-h*.018,-h*.045),pt(h*.06,0)],C.ink,p,false,.8);
  }
 }
}
function terrain(x){return 760+16*Math.sin(x*.011)+7*Math.cos(x*.023);}
function landmark(angle=0,p=1){
 const x=85,y=terrain(x);const pt=(dx,dy)=>treePoint(x,y,dx,dy,angle);
 seg(pt(0,0),pt(-8,-270),C.ink,18,p);seg(pt(-6,-160),pt(-65,-230),C.ink,12,p);seg(pt(-8,-205),pt(35,-290),C.ink,10,p);
 polygon([pt(-8,-300),pt(-70,-210),pt(48,-210)],C.ink,p);
 chain([pt(-3,-28),pt(-2,-89),pt(-8,-125)],C.teal,1,p,.65);
 chain([pt(-12,-128),pt(-5,-160),pt(-12,-188)],C.teal,1,p,.4);
 for(let j=0;j<3;j++)seg(pt(-26+j*8,-218-j*10),pt(-14+j*6,-224-j*11),C.teal,1,p,.5);
}
function clouds(){
 for(let j=0;j<3;j++){
  const y=255+j*93;
  const top=Array.from({length:15},(_,i)=>[-200+i*70,y+8*Math.sin(i*.7+j)]);
  polygon(top.concat([...top].reverse().map(([x,y],i)=>[x,y+9+5*Math.sin(i)])),'#54757b',.08,false,.10-j*.02);
 }
}
function mistRibbon(y,p=.3,opacity=.16){
 const pts=Array.from({length:18},(_,i)=>[-200+i*57,y+9*Math.sin(i*.52)]);
 polygon(pts.concat([...pts].reverse().map(([x,y])=>[x,y+25])),C.mist,p,false,opacity);
}
function ellipse(x,y,rx,ry,col=C.mist,lw=1,p=1,opacity=.5){
 chain(Array.from({length:29},(_,i)=>{const a=i/28*Math.PI*2;return [x+Math.cos(a)*rx,y+Math.sin(a)*ry];}),col,lw,p,opacity,true);
}
function cone(x,y,h=18,p=1){
 polygon([[x-h*.24,y],[x-h*.35,y-h*.55],[x-h*.05,y-h],[x+h*.24,y-h*.81],[x+h*.31,y-h*.25],[x+h*.12,y+h*.05]],'#485b50',p);
 for(let j=0;j<3;j++)chain([[x-h*.24,y-h*(.2+j*.24)],[x,y-h*(.08+j*.24)],[x+h*.22,y-h*(.3+j*.22)]],C.mist,.8,p,.32);
}
function groundMoss(x,y,p=1){
 polygon([[x-24,y],[x-18,y-8],[x-9,y-3],[x-2,y-13],[x+7,y-5],[x+15,y-10],[x+25,y-2],[x+18,y+4],[x-11,y+5]],'#264b45',p,false,.8);
 seg([x-12,y-1],[x+10,y-3],'#477366',1,p,.65);
}
function woodRings(x,y,rx,ry,p=.65){
 for(let j=1;j<=3;j++)ellipse(x,y,rx*j/3,ry*j/3,'#acb69a',.8,p,.42);
 chain([[x-rx*.9,y],[x-rx*.25,y-ry*.2],[x+rx*.45,y+ry*.7]],C.ink,1,p,.65);
}
function fieldStone(x,y,r=16,p=1){
 polygon([[x-r,y],[x-r*.7,y-r*.52],[x+r*.25,y-r*.8],[x+r,y-r*.15],[x+r*.6,y+r*.3],[x-r*.55,y+r*.2]],'#31525a',p);
 polygon([[x-r*.7,y-r*.52],[x+r*.25,y-r*.8],[x+r*.4,y-r*.24],[x-r*.2,y-r*.1]],'#537573',p,false,.8);
}
function fern(x,y,h,p=1){
 seg([x,y],[x-h*.12,y-h],C.teal,1.5,p);
 for(const f of [.3,.6,.85])polygon([[x-h*.12*f,y-h*f],[x-h*(.32+f*.15),y-h*(f+.15)],[x-h*.12*f,y-h*(f+.12)],[x+h*(.22+f*.06),y-h*(f+.23)]],C.tree,p);
}
function understory(){
 for(let i=0;i<5;i++)fern(20+i*133,914+(i%2)*28,33+(i%3)*12,1);
 for(let i=0;i<5;i++)fieldStone(65+i*115,934+(i%3)*30,7+(i%2)*6,1);
 for(let i=0;i<7;i++)seg([i*93-20,882+(i%3)*20],[i*93+8,874+(i%3)*20],C.teal,1,1,.45);
 for(let i=0;i<4;i++){groundMoss(38+i*154,943+i%2*25,1);cone(86+i*153,960+i%2*17,16+i%3*4,1);}
 for(let i=0;i<4;i++)ellipse(142+i*113,970+(i%2)*30,19,3,C.teal,1,1,.25);
}
function lightShaft(x,y,spread=320,opacity=.05){
 for(let i=0;i<3;i++)polygon([[x-10+i*9,y],[x+spread+i*30,830],[x-spread*.7+i*20,830]],C.amber,.3,false,opacity);
}
function surveyContours(x=270,y=500){
 for(let j=0;j<4;j++)chain(Array.from({length:49},(_,i)=>{const a=i/48*Math.PI*2,r=150+j*37+9*Math.sin(a*5+j);return [x+Math.cos(a)*r,y+Math.sin(a)*r*.75];}),C.teal,1,.65,.3,true);
}
function compass(x,y,p=.65){
 arrow(x,y+22,x,y-24,C.mist,p,1);seg([x-12,y],[x+12,y],C.mist,1,p,.65);
}
function driftingDust(front,u){
 for(let i=0;i<12;i++){
  const x=front-22-(i*47)%190,y=terrain(x)-25-((i*29)%105)*smooth(u);
  disk(x,y,1.5+i%3,C.mist,.65,.18*(1-u*.5));
 }
}
function forest({fallen=0,front=null,bare=false,foreground=true,landmarkAngle=null,warm=0}={}){
 warmth=warm;sky(warm);clouds();
 polygon([[-200,620],[-60,575],[80,592],[210,553],[370,589],[520,560],[750,615],[750,1250],[-200,1250]],C.deep,.3,true);
 for(let row=0;row<2;row++){
  const p=row?.65:.3,col=row?C.tree:C.teal;
  for(let i=-2;i<15;i++){
   const x=i*47+(row?17:0),y=terrain(x)-(row?18:105),h=75+((i*13+row*19+390)%64);
   const f=front===null?fallen:frontResponse(x,front);
   tree(x,y,h,col,p,67*f,bare);
  }
  if(row===0)mistRibbon(621,.3,.12);
 }
 polygon(Array.from({length:20},(_,i)=>{const x=-160+i*47;return [x,terrain(x)];}).concat([[760,1260],[-160,1260]]),C.soil,.65);
 // Midground trees are in front of the ground fill; pivots use the same terrain function.
 for(let i=-1;i<9;i++){
  const x=i*79+15,y=terrain(x),f=front===null?fallen:frontResponse(x,front);
  tree(x,y,135+(i*23+340)%87,C.ink,.65,72*f,bare,i===4);
 }
 if(foreground){
  polygon([[-200,905],[-50,858],[110,875],[290,847],[470,898],[760,865],[760,1260],[-200,1260]],C.ink,1);
  understory();
  if(landmarkAngle!==null)landmark(landmarkAngle);
 }
}
function fire(x,y,u=1,scale=1,p=.3){
 polygon([[x-222*scale,y-83*scale],[x-97*scale,y-47*scale],[x-22*scale,y-8*scale],[x-79*scale,y-33*scale]],C.mist,p,false,.18);
 chain([[x-200*scale,y-77*scale],[x-110*scale,y-42*scale],[x-25*scale,y-9*scale]],C.mist,1,p,.4);
 glow(x,y,66*scale,1,p);
 polygon([[x-190*scale,y-69*scale],[x-62*scale,y-14*scale],[x+6*scale,y+4*scale]],C.amber,p,false,.9);
 polygon([[x-120*scale,y-40*scale],[x,y-5*scale],[x+8*scale,y+5*scale]],C.white,p,false,.8);
 disk(x,y,8*scale,C.white,p,1,true);
}
function fallenDebris(y=700,p=.65){
 for(let i=-1;i<6;i++){
  const x=30+i*109,dy=(i*17+34)%46;
  polygon([[x-51,y+dy-4],[x+53,y+dy-28],[x+57,y+dy-18],[x-46,y+dy+9]],'#294b50',p);
  seg([x-43,y+dy-1],[x+49,y+dy-23],C.mist,1,p,.4);
  seg([x+10,y+dy-14],[x-8,y+dy-40],C.teal,4,p);
  seg([x+29,y+dy-19],[x+38,y+dy-39],C.teal,3,p);
  polygon([[x-52,y+dy-4],[x-47,y+dy-8],[x-45,y+dy-1],[x-46,y+dy+9],[x-54,y+dy+6]],'#7e8e77',p);
  woodRings(x-49,y+dy+1,4,7,p);
  chain([[x-34,y+dy+2],[x-10,y+dy-5],[x-5,y+dy-3],[x+20,y+dy-12]],C.ink,1,p,.55);
  seg([x+31,y+dy-23],[x+45,y+dy-25],C.mist,.8,p,.45);
 }
}
function evidence(id,u){
 sky();clouds();
 polygon([[-200,575],[70,539],[260,559],[450,525],[760,574],[760,1200],[-200,1200]],C.deep,.3);
 for(let i=-1;i<13;i++)tree(i*57,591,52+(i*7+20)%39,C.teal,.3,45);
 polygon([[-200,594],[70,578],[240,600],[480,579],[760,601],[760,1300],[-200,1300]],C.soil,.65,true);
 fallenDebris(599);
 for(let j=0;j<3;j++)chain(Array.from({length:19},(_,i)=>[-100+i*45,650+j*67+5*Math.sin(i*.7+j)]),'#24464b',2,.65,.65);
 for(let i=0;i<6;i++)fieldStone(50+i*88,680+(i%3)*45,9+i%3*3,.65);
 fern(45,811,46,.65);fern(446,886,41,1);
 for(let i=0;i<4;i++)groundMoss(110+i*100,718+i%2*38,.65);
 cone(109,793,19,.65);cone(379,856,15,.65);
 if(id.startsWith('08')){
  for(const x of [94,430]){seg([x,670],[x,609],C.mist,3,.65);seg([x-7,617],[x+7,617],C.amber,2,.65);}
  seg([94,621],[430,621],C.mist,1,.65,.5);
  const scan=lerp(100,424,smooth(u/.65));seg([scan,628],[scan,687],C.amber,1,.65,.6*(1-smooth((u-.65)/.15)));
 }
 chain([[-200,770],[40,748],[240,773],[460,745],[760,779]],C.teal,2,.65);
 chain([[-200,835],[80,813],[330,832],[760,816]],C.teal,2,.65);
 if(id==='02a'||id==='08b'){
  // Expected crater is an investigative annotation; the visible surface stays intact.
  if(u<.48){for(let i=0;i<12;i++){const x=70+i*32;seg([x,578-67*Math.sin(i/11*Math.PI)],[x+15,578-67*Math.sin((i+.45)/11*Math.PI)],C.mist,1,.65,1-smooth((u-.3)/.18));}}
  label('NO LARGE CRATER',270,220,27,C.white,'center',smooth(u/.18));
 }else{
  for(const [x,y] of [[100,690],[365,784]])polygon([[x,y],[x+28,y-12],[x+49,y+10],[x+4,y+15]],C.teal,.65);
  const reveal=smooth(u/.3);
  for(const [x,y,dx,dy] of [[170,635,24,34],[370,635,-24,34],[170,754,24,-34],[370,754,-24,-34]]){
   seg([x,y],[x+dx*reveal,y],C.amber,2,.65);seg([x,y],[x,y+dy*reveal],C.amber,2,.65);
  }
  label('NO GIANT ROCK FOUND',270,220,25,C.white,'center',smooth(u/.2));
 }
}
function footprint(x,y,s=1,u=1){
 const pts=Array.from({length:65},(_,i)=>{const a=i/64*Math.PI*2,r=(140+40*Math.cos(a*2)-18*Math.cos(a*4)+8*Math.sin(a*7))*s;return [x+Math.cos(a)*r,y+Math.sin(a)*r*.86];});
 polygon(pts,C.tree,.65,true,.6);chain(pts,C.amber,2,.65,smooth(u/.5),true);
 for(let i=0;i<57;i++){
  const a=i*2.399963,r=(22+((i*71)%115))*s;
  const tx=x+Math.cos(a)*r,ty=y+Math.sin(a)*r*.86;
  if(i/57>u*1.4)continue;
  if(r<35){seg([tx,ty-6*s],[tx,ty+6*s],C.mist,2,.65);}
  else {
   seg([tx,ty],[tx+Math.cos(a)*18*s,ty+Math.sin(a)*18*s],C.mist,2,.65);
   if(i%4===0){
    const normal=[-Math.sin(a)*6*s,Math.cos(a)*6*s],mx=tx+Math.cos(a)*10*s,my=ty+Math.sin(a)*10*s;
    seg([mx+normal[0],my+normal[1]],[tx+Math.cos(a)*18*s,ty+Math.sin(a)*18*s],C.teal,2,.65);
    seg([mx-normal[0],my-normal[1]],[tx+Math.cos(a)*18*s,ty+Math.sin(a)*18*s],C.teal,2,.65);
   }
  }
 }
}
function notebook(u){
 const pts=[[75,570],[385,528],[443,953],[132,998]];
 polygon([[90,583],[398,543],[454,968],[145,1008]],C.ink,1,false,.4);
 polygon(pts,'#bac2ad',1,true);chain(pts,C.mist,2,1,1,true);
 polygon([[75,570],[94,568],[151,995],[132,998]],'#7c9486',1);
 polygon([[348,534],[385,528],[390,567]],'#d4d8bd',1);
 const c=[225,681];
 polygon([[c[0]-50,c[1]-10],[c[0]-10,c[1]-35],[c[0]+40,c[1]-4],[c[0]+25,c[1]+48],[c[0]-28,c[1]+33]],'#a1b3a0',1);
 chain([[175,671],[215,646],[265,677],[250,729],[197,714]],C.teal,2,1,1,true);
 chain([[175,671],[220,685],[265,677]],C.teal,1,1);seg([220,685],[250,729],C.teal,1,1);
 for(let i=0;i<6;i++)seg([136+i*3,792+i*23],[365+i*3,758+i*23],C.teal,1,1,.6);
 seg([152,607],[324,583],C.teal,4,1,.6);
 // Pencil, ruled measurements and a sewn spine; no invented historical names/dates.
 polygon([[350,602],[356,600],[399,894],[394,907]],'#7d8061',1);
 polygon([[394,907],[399,894],[402,909]],C.ink,1);
 for(let i=0;i<7;i++)seg([81+i*6,606+i*48],[94+i*6,604+i*48],C.ink,1,1,.6);
 // Page-stack edges, marginal survey sketch and a small measuring strip.
 chain([[137,986],[438,943],[436,932]],C.teal,1,1,.55);
 chain([[144,976],[432,934]],C.teal,1,1,.3);
 for(let j=0;j<4;j++)seg([178+j*11,738-j*2],[196+j*11,721-j*3],C.teal,.8,1,.45);
 polygon([[121,846],[132,845],[145,934],[135,937]],'#859681',1);
 for(let j=0;j<6;j++)seg([125+j*2,858+j*12],[131+j*2,857+j*12],C.teal,.9,1,.7);
 chain([[285,680],[299,672],[314,682],[307,702],[294,703],[285,680]],C.teal,1,1,.55);
}
function observer(){
 // Anonymous illustrative silhouette, planted in the foreground; not a historical portrait.
 const x=430,y=892,p=1;
 polygon([[x-22,y+1],[x+29,y+1],[x+28,y+10],[x-25,y+10]],C.ink,p);
 disk(x,y-66,7,C.ink,p);polygon([[x-8,y-57],[x+8,y-57],[x+15,y-23],[x-13,y-23]],C.ink,p);
 seg([x-6,y-25],[x-9,y],C.ink,6,p);seg([x+6,y-25],[x+12,y],C.ink,6,p);
 seg([x+5,y-49],[x+21,y-58],C.ink,5,p);seg([x+21,y-58],[x+20,y-69],C.ink,4,p);
 seg([x+6,y-57],[x+12,y-31],C.amber,1,p,.4);
}
function boulder(x,y,r,p=.65,opacity=1){
 const pts=Array.from({length:13},(_,i)=>{const a=i/13*Math.PI*2,d=r*(.88+(i%3)*.08);return [x+Math.cos(a)*d,y+Math.sin(a)*d*.85];});
 polygon(pts,'#315a63',p,true,opacity);chain(pts,C.mist,1.5,p,opacity,true);
 polygon([[x-r*.65,y-r*.57],[x+r*.28,y-r*.83],[x+r*.17,y-r*.12],[x-r*.12,y+r*.17]],'#547b7c',p,false,opacity*.8);
 polygon([[x-r*.12,y+r*.17],[x+r*.17,y-r*.12],[x+r*.83,y-r*.18],[x+r*.60,y+r*.55],[x+r*.08,y+r*.79]],'#21434d',p,false,opacity);
 chain([[x-r*.5,y-r*.28],[x-r*.18,y-r*.02],[x+r*.08,y-r*.1],[x+r*.31,y+r*.2]],C.ink,1.5,p,opacity*.8);
 if(r>30){
  chain([[x+r*.08,y-r*.1],[x+r*.26,y-r*.44],[x+r*.52,y-r*.51]],C.ink,1,p,opacity*.6);
  chain([[x-r*.16,y+r*.18],[x-r*.33,y+r*.51],[x-r*.19,y+r*.64]],C.mist,1,p,opacity*.25);
  polygon([[x-r*.41,y-r*.41],[x-r*.23,y-r*.51],[x-r*.18,y-r*.24]],'#78918b',p,false,opacity*.35);
 }
}

function atmosphere(stage,u){
 sky();
 polygon([[-180,238],[720,238],[720,770],[-180,770]],C.teal,.08,false,.06);
 mistRibbon(650,.3,.09);
 for(const y of [240,350,460])for(let i=0;i<17;i++)seg([i*36-30,y],[i*36-13,y],C.teal,1,.08,.5);
 polygon([[-200,768],[90,752],[300,775],[750,750],[750,1250],[-200,1250]],C.soil,.65,true);
 for(let j=0;j<3;j++)chain([[-160,796+j*24],[60,804+j*24],[270,797+j*24],[750,810+j*24]],C.teal,1,.65,.45);
 const front=stage===3?lerp(240,850,smooth((u-.25)/.65)):null;
 for(let i=-2;i<13;i++){
  const x=25+i*48;const f=front===null?0:frontResponse(Math.abs(x-270)+270,front,80);
  tree(x,763+8*Math.sin(x*.02),57+(i*7+20)%16,C.teal,.65,Math.sign(x-270)*65*f);
 }
 if(stage===1){
  const x=lerp(180,318,smooth(u/.8)),y=lerp(265,410,smooth(u/.8));fire(x,y,u,.65,.65);
  boulder(x-3,y-2,8,.65,.85);arc(x-15,y-6,36,-.7,.8,C.amber,1,.65,.6);
  for(let k=0;k<3;k++)chain([[x-110-k*12,y-64-k*11],[x-70,y-41-k*8],[x-22,y-14-k*3]],C.mist,1,.65,.3);
  seg([442,420],[442,744],C.mist,1,.65);seg([428,420],[456,420],C.amber,2,.65);seg([428,744],[456,744],C.mist,1,.65);
  label('DENSER AIR',54,666,24,C.mist);label('LIKELY ASTEROID',54,170,27);label('SEVERAL km',400,578,24,C.mist,'right');label('ABOVE GROUND',400,614,24,C.mist,'right');
 }else if(stage===2){
  const f=smooth((u-.2)/.6);glow(285,407,130,f,.65);
  const rock=[[220,363],[270,347],[294,385],[271,420],[233,412]];
  boulder(256,384,56,.65,1-f);
  polygon([[305,365],[322,379],[327,411],[312,431],[320,406]],C.amber,.65,false,.4+.3*f);
  for(let k=0;k<4;k++)chain([[170,336+k*23],[204,348+k*19],[228,361+k*15]],C.mist,1,.65,.5*(1-f));
  for(let i=0;i<9;i++){const x=283+i*11+f*43,y=405+i*5+Math.sin(i*2)*25*f;disk(x,y,2+(i%3),C.amber,.65,f*(1-f*.6)*.65);}
  for(let i=0;i<6;i++){
   const x=242+i*14+f*i*14,y=379+i*9+f*i*11,r=lerp(25,8,i/5);
   const o=f*(1-.25*u);
   polygon([[x-r,y-r*.65],[x-r*.25,y-r],[x+r*.75,y-r*.45],[x+r,y+r*.25],[x+r*.2,y+r],[x-r*.7,y+r*.58]],i%2?'#d3a16c':'#a5b4a5',.65,true,o);
   polygon([[x-r*.25,y-r],[x+r*.75,y-r*.45],[x+r*.15,y+r*.08],[x-r*.65,y-r*.12]],i%2?C.amber:C.white,.65,false,o*.65);
   seg([x-r*.7,y-r*.3],[x-r*.25,y-r*.8],C.white,1,.65,o*.75);
  }
  for(let i=0;i<3;i++)arc(260,404,78+i*17,-.85,.8,C.mist,2,.65,.35+.35*f);
  arrow(154,311,210,350,C.amber,.65);
  seg([340,442],[405,500],C.amber,1,.65,.7);
  label('AIR COMPRESSES',415,555,24,C.mist,'right');
  label('BODY BREAKS UP',415,590,24,C.mist,'right');
  label('PRESSURE + HEAT' ,54,170,28);label('BREAKUP ALOFT',54,800,24,C.mist);
 }else{
  glow(270,355,100,1,.65);disk(270,355,10,C.white,.65,1,true);
  const r=lerp(50,550,smooth(u/.85));arc(270,355,r,0,Math.PI,C.amber,3,.65,.8);arc(270,355,r*.72,0,Math.PI,C.amber,1,.65,.25);
  if(u>.32)for(const [x,y] of [[175,585],[270,650],[365,585]])arrow(x,y-40,x,y+26,C.amber,.65);
  label('AIRBURST',54,165,34);label('PRESSURE → TREE FALL',54,205,24,C.amber);
 }
}
function windowInsert(u){
 sky();
 // Window exterior first, opaque wall and mullions afterwards: proper planar occlusion.
 polygon([[0,570],[180,540],[380,578],[540,547],[540,900],[0,900]],C.deep,.3);
 for(let i=0;i<9;i++)tree(45+i*60,645,80+(i%3)*16,C.teal,.3);
 box(-160,-240,225,1500,C.ink);box(475,-240,225,1500,C.ink);box(65,-240,410,510,C.ink);box(65,700,410,550,C.ink);
 // Weathered boards, shaded sill and a hanging fabric edge ground the remote insert.
 for(let i=0;i<10;i++){
  const y=300+i*48;seg([-130,y],[65,y],C.tree,2,1);seg([475,y],[710,y],C.tree,2,1);
  if(i%2===0){seg([-40,y+9],[56,y+10],C.teal,1,1,.4);seg([485,y+17],[620,y+15],C.teal,1,1,.3);}
 }
 const flutter=12*Math.sin(u*9)*smooth((u-.12)/.2)*Math.exp(-Math.max(0,u-.3)*2);
 polygon([[82,278],[116,278],[142+flutter,666],[96+flutter,689]],'#35565a',1,false,.7);
 seg([105,290],[120+flutter*.5,650],C.mist,1,1,.25);
 polygon([[53,699],[487,699],[511,728],[35,728]],'#29454b',1);
 seg([55,700],[486,700],C.mist,2,1,.4);
 for(const [x,y,w,h] of [[65,270,410,13],[65,688,410,13],[65,270,13,430],[462,270,13,430],[265,270,12,430],[65,473,410,12]])box(x,y,w,h,C.teal,1,true);
 for(const x of [83,279,456])seg([x,287],[x,462],C.mist,1,1,.3);
 if(u<.3){seg([295,318],[366,410],C.mist,1,1,.35);seg([306,311],[376,402],C.mist,1,1,.2);}
 for(const [x,y] of [[42,410],[493,555],[33,650]]){ellipse(x,y,8,17,C.teal,1,1,.4);ellipse(x,y,3,7,C.mist,.8,1,.2);}
 for(let i=0;i<7;i++){const drift=smooth((u-.16)/.7);disk(155+i*37+drift*12,705+(i%3)*18-drift*(30+i*3),.8+i%2,C.mist,1,.13);}
 const v=smooth((u-.06)/.27);
 const cracks=[[125,305],[232,446],[344,540],[425,650]];
 if(v>0){const count=Math.min(3,Math.ceil(v*3));for(let i=0;i<count;i++)seg(cracks[i],cracks[i+1],C.white,1.5);}
 if(u>.28){seg([232,446],[178,548],C.mist,1.5);seg([344,540],[418,491],C.mist,1.5);}
 if(u>.36){
  const fall=210*((u-.36)/.64)**2;
  polygon([[284,522+fall],[337,567+fall],[299,641+fall]],C.teal,1,false,.75);
  chain([[284,522+fall],[337,567+fall],[299,641+fall]],C.mist,1,1,.65,true);
  polygon([[387,556+fall*.8],[414,583+fall*.8],[398,620+fall*.8]],C.mist,1,false,.4);
 }
 label('REMOTE LOCATION',270,175,26,C.white,'center');label('ILLUSTRATIVE INSERT',270,815,24,C.mist,'center');
}
function skyline(u,id){
 sky();glow(325,305,125,1,.08);disk(325,305,7,C.white,.08,1,true);
 const mix=id==='12a'?smooth(u/.45):1;
 for(let i=-1;i<10;i++){
  const x=i*74-30,h=58+(i*31+90)%93;
  polygon([[x,752],[x,752-h*mix],[x+27,752-h],[x+55,752-h*mix],[x+55,930],[x,930]],'#2f515b',.3,false,.65);
 }
 mistRibbon(728,.3,.12);
 for(let i=-3;i<17;i++){
  const x=i*46-12,h=[80,135,96,180,120,202,110,158,95,150,90,132,75][(i+26)%13];
  const base=775,col=i%3?C.deep:C.teal;
  // Morph canopy peaks into roofs in one silhouette family, not a cut to a second explosion.
  polygon([[x,base],[x,base-h*mix],[x+20,base-h],[x+40,base-h*mix],[x+40,1000],[x,1000]],col,.65,true);
  if(mix>.4){
   polygon([[x+31,base-h+7],[x+40,base-h*mix],[x+40,base],[x+31,base]],C.ink,.65,false,(mix-.4)*.5);
   seg([x+4,base-h],[x+35,base-h],C.mist,1,.65,(mix-.4)*.4);
   if(i%3===0)box(x+11,base-h-7,13,7,C.deep,.65,false,mix);
   for(let j=0;j<Math.floor(h/27)-1;j++){
    box(x+9,base-h+20+j*25,5,5,C.mist,.65,false,(mix-.4)*.65);
    box(x+22,base-h+20+j*25,5,5,C.mist,.65,false,(mix-.4)*.4);
   }
  }
 }
 box(-160,775,900,500,C.ink,.65);
 polygon([[302,778],[325,778],[432,1120],[140,1120]],C.deep,1,false,mix*.8);
 for(const x of [209,408]){
  seg([x,846],[x,802],C.tree,2,1,mix);seg([x,803],[x+10,801],C.tree,1,1,mix);
  disk(x+10,802,2,C.amber,1,.35*mix);
 }
 seg([313,796],[313,816],C.amber,1,1,mix*.5);seg([313,837],[312,882],C.amber,2,1,mix*.5);seg([311,911],[309,990],C.amber,3,1,mix*.5);
 label('HYPOTHETICAL' ,270,165,29,C.amber,'center');label('NOT A HISTORICAL CITY SCENE',270,203,24,C.mist,'center');
}
function render(s,u){
 out=[];serial=0;alpha=1;warmth=0;cam=cameraAt(s.camera.keys,u);const id=s.id;
 if(['01a','04a'].includes(id)){
  forest({landmarkAngle:0});if(id==='04a')observer();fire(lerp(150,460,smooth(u)),lerp(250,348,smooth(u)),u,1,.3);
  if(id==='01a')label('SIBERIA',54,150,27,C.mist);
  else {label('WITNESS',54,148,24,C.mist);label('RECONSTRUCTION',54,180,24,C.mist);}
 }else if(id==='01b'){
  const f=smooth((u-.28)/.48);forest({front:lerp(-200,900,f),landmarkAngle:65*frontResponse(85,lerp(-200,900,f)),warm:1});
  glow(415,285,310,1-smooth((u-.5)/.5),.08);lightShaft(415,285,350,.05*(1-u));driftingDust(lerp(-200,900,f),f);
  if(f>.05&&f<.98)arc(50,400,lerp(80,780,f),-.4,1.2,C.amber,2,.65,.35);
 }else if(['02a','02b','08b','08c'].includes(id))evidence(id,u);
 else if(id==='02c'){forest({fallen:1});fallenDebris(780);}
 else if(id==='03a'){
  sky();for(let x=-160;x<760;x+=60)seg([x,320],[x,790],C.teal,1,.3,.45);
  for(let y=320;y<800;y+=60)seg([-160,y],[760,y],C.teal,1,.3,.45);
  for(let j=0;j<3;j++)chain(Array.from({length:20},(_,i)=>[i*38-100,460+j*77+24*Math.sin(i*.6+j)]),C.mist,1,.3,.5);
  const m=smooth((u-.2)/.3);disk(325,489,8,C.amber,.3,.25+.75*m,true);arc(325,489,32+18*u,0,Math.PI*2,C.amber,1,.3,m);
  compass(458,355,.3);
  for(let j=0;j<3;j++)chain(Array.from({length:24},(_,i)=>[-140+i*38,454+j*74+18*Math.sin(i*.48+j)+8*Math.cos(i*.9)]),C.teal,1,.3,.7);
  chain([[68,390],[145,420],[198,470],[243,498],[265,552],[312,593],[362,674],[440,722]],C.mist,2,.3,.25);
  chain([[265,421],[378,421],[378,554],[265,554]],C.amber,1,.3,m*.5,true);
  label('30 JUNE',54,182,45);label('1908',54,247,64);label('SIBERIA',270,645,27,C.amber,'center',m);label('SCHEMATIC LOCATOR',270,810,24,C.mist,'center');
  // Grid is visibly schematic; no generic polygon passed off as accurate national borders.
  if(u<.21)disk(325,489,8,C.amber,.3,.25,true);
 }else if(id==='04b'||id==='04c'){
  forest({landmarkAngle:0,warm:1});observer();const v=id==='04b'?Math.sin(Math.PI*smooth(u)):.65+.35*smooth(u);
  lightShaft(350,275,320,.025+v*.045);glow(350,275,130+140*v,1.6*v,.08);disk(350,275,14+22*v,C.white,.08,.85,true);
 }else if(id==='05a'){
  forest({foreground:false});polygon([[-160,642],[180,632],[400,666],[760,646],[760,1250],[-160,1250]],C.soil,1,true);
  const root=[[95,-200],[90,510],[65,605],[-45,710],[40,680],[115,597],[180,668],[378,730],[245,661],[147,545],[135,-200]];polygon(root,C.ink,1,true);
  chain([[112,100],[110,440],[91,556],[53,640]],C.teal,2,1,.45);
  chain([[125,110],[126,467],[155,569],[213,642]],C.teal,1,1,.35);
  for(let j=0;j<3;j++)chain([[-110,735+j*53],[50,720+j*53],[220,738+j*53],[475,721+j*53],[700,745+j*53]],C.teal,1,1,.45);
  fern(465,842,43,1);
  const d=Math.sin(u*Math.PI*10)*Math.exp(-u*5)*6;
  for(let i=0;i<4;i++){const x=205+i*63,y=720+i%2*70+Math.max(0,-d);polygon([[x-15,y],[x,y-11],[x+17,y+4],[x-3,y+8]],C.mist,1);}
  for(let i=0;i<5;i++)seg([150+i*43,850+i%2*13+d],[177+i*43,844+i%2*13+d],C.teal,2,1);
 }else if(id==='05b')windowInsert(u);
 else if(id==='05c'){
  const front=lerp(-220,1000,smooth(u));forest({front,foreground:false});
  if(u>.04&&u<.95)chain(Array.from({length:20},(_,i)=>[front-50*Math.sin(i/19*Math.PI),240+i*31]),C.amber,4,.65,.6);
  driftingDust(front,u);mistRibbon(725,.65,.1);label('PRESSURE WAVE',54,170,27);
 }else if(id==='06a'){
  forest({fallen:1});fallenDebris(765);if(u<.75){alpha=1-smooth((u-.5)/.25);notebook(u);alpha=1;}label('LATER INVESTIGATION',54,165,25);
 }else if(id==='06b'){
  sky();surveyContours(270,485);compass(446,314);footprint(270,485,1.05,u);label('~2,000 km²',270,770,42,C.white,'center',smooth((u-.25)/.3));label('APPROXIMATE AREA',270,814,24,C.mist,'center',smooth((u-.25)/.3));
 }else if(id==='07a'){
  forest({bare:true});fallenDebris(790);tree(32,1030,840,C.ink,1);tree(520,1050,830,C.ink,1);label('NEAR THE CENTRE',270,175,26,C.white,'center');
 }else if(id==='07b'){
  forest({bare:true,foreground:false});polygon([[218,1180],[233,900],[229,740],[245,600],[247,430],[259,220],[255,-160],[302,-160],[308,220],[300,410],[318,560],[317,740],[331,940],[332,1180]],'#284a50',1,true);
  polygon([[230,1140],[251,713],[256,480],[274,160],[266,1130]],'#36565b',1);
  polygon([[288,1120],[291,630],[282,290],[291,-100],[306,310],[303,425],[321,815],[329,1120]],'#1c3b43',1);
  seg([246,488],[146,414],C.mist,18,1);seg([307,582],[405,502],C.teal,18,1);
  for(let i=0;i<8;i++){const x=256+(i%4)*14,y=180+i*79;chain([[x,y],[x-3,y+29],[x+1,y+54]],i%2?C.ink:C.mist,1,1,.35);}
  for(let i=0;i<6;i++)chain([[253+(i%3)*15,530+i*73],[250+(i%3)*15,557+i*73],[258+(i%3)*15,578+i*73],[254+(i%3)*15,593+i*73]],C.ink,.9,1,.4);
  ellipse(282,640,11,23,C.mist,1,1,.24);ellipse(282,640,5,12,C.ink,1,1,.6);
  polygon([[264,330],[272,342],[279,323],[297,300],[288,360],[292,414],[281,401],[260,438]],C.mist,1,true);
  polygon([[242,482],[213,465],[225,490],[199,481],[218,500]],'#7c9887',1);
  seg([266,316],[274,413],'#d1d5b7',1,1,.7);
  for(let i=0;i<5;i++)seg([270+i*3,348-i*3],[269+i*3,395-i*4],'#d6ddc4',.7,1,.45);
  polygon([[221,485],[210,474],[213,489],[203,485],[218,501]],'#a0b49c',1);
  arc(282,368,65,0,Math.PI*2,C.amber,2,1,smooth((u-.15)/.4));label('DETAIL RECONSTRUCTION',270,820,24,C.mist,'center');
 }else if(id==='08a'){
  forest({fallen:1});notebook(u);label('WHERE WAS IT?',270,180,36,C.white,'center');
 }else if(id==='09a'){
  forest({foreground:false});const f=smooth((u-.25)/.55);glow(270,338,100,f,.08);
  label('ABOVE THE GROUND',270,175,27,C.white,'center',smooth((u-.3)/.5));
 }else if(id==='09b')atmosphere(1,u);
 else if(id==='09c')atmosphere(2,u);
 else if(id==='09d'){
  if(u<.75)atmosphere(3,clamp(u/.72));
  else {sky();surveyContours(270,505);compass(441,328);footprint(270,505,1.05,1);label('TREE-FALL PATTERN',270,178,28,C.white,'center');label('OVERHEAD / SCHEMATIC',270,810,24,C.mist,'center');}
 }else if(id==='10a'){
  sky();surveyContours(270,520);footprint(270,520,1,1);label('TUNGUSKA',270,176,48,C.white,'center',smooth(u/.22));label('EVENT',270,237,48,C.white,'center',smooth(u/.22));label('1908',270,806,29,C.amber,'center');
 }else if(id==='11a'){
  sky();const x=270,y=405;const pts=Array.from({length:11},(_,i)=>{const a=i/11*Math.PI*2,r=105+(i%3)*9;return [x+Math.cos(a)*r,y+Math.sin(a)*r*.88];});
  boulder(x,y,117,.65);
  label('ESTIMATED DIAMETER',270,180,25,C.white,'center');
  const f=smooth((u-.35)/.5);seg([160,590],[380,590],C.amber,2,.65,f);seg([160,578],[160,602],C.amber,2,.65,f);seg([380,578],[380,602],C.amber,2,.65,f);
  label('50–100 m',270,654,34,C.amber,'center',f);seg([100,755],[440,755],C.mist,2,.65);
  for(let i=0;i<=10;i++)seg([100+i*34,746],[100+i*34,765],C.mist,1,.65);
  label('100 m REFERENCE',270,818,24,C.mist,'center');
 }else if(id==='11b'){
  sky();polygon([[116,171],[146,153],[174,172],[170,208],[134,215],[108,196]],C.teal,.65,true);
  label('50–100 m',232,184,28);label('OBJECT DIAMETER',232,223,24,C.mist);
  for(let i=0;i<15;i++)seg([45+i*30,295],[60+i*30,295],C.amber,2,0,1,true);
  label('DIFFERENT SCALES',270,349,25,C.amber,'center');footprint(270,586,.88,smooth((u-.1)/.5));label('~2,000 km²',270,825,38,C.white,'center');
 }else if(id==='12a'||id==='12b')skyline(u,id);
 else throw Error('Unknown authored shot '+id);
 // Soft edge falloff, not black letterboxing; keep the explanation and type readable.
 for(let i=0;i<3;i++){
  box(i*9,0,9,H,C.ink,0,false,.08*(3-i),true);
  box(W-(i+1)*9,0,9,H,C.ink,0,false,.08*(3-i),true);
 }
 if(!out.some(v=>v.subject))throw Error('Missing principal subject in '+id+' at '+u);
 return out;
}
export function shotState(s,frame){const u=clamp((frame-s.startFrame)/Math.max(1,s.endFrame-s.startFrame-1));return {u,camera:cameraAt(s.camera.keys,u)};}
export const scene={background:C.bg,shots:shots.map(s=>({id:s.id,startFrame:s.startFrame,endFrame:s.endFrame,frame(t,{frame}){return render(s,shotState(s,frame).u);}})),audio:{events:[],beds:[],music:{on:false}}};
