/* 2D storyboard animation, all characters and sets drawn from one consistent vector rig. */
const canvas=document.querySelector('#c');canvas.width=1080;canvas.height=1920;
const c=canvas.getContext('2d',{alpha:false});
await document.fonts.load('700 32px NotoDeva');await document.fonts.ready;
const P={ink:'#211e20',line:'#312b2b',dark:'#251f25',burg:'#542a33',burg2:'#73404a',wine:'#3a252c',gold:'#d2aa72',cream:'#eedbc0',paper:'#f7e9d1',skinA:'#ba896d',skinB:'#ab7a5f',shirtA:'#394046',shirtB:'#66634c'};
let frameTime=0;
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,x)=>a+(b-a)*x,ease=x=>{x=clamp(x);return x*x*(3-2*x)},ramp=(x,a,b)=>ease((x-a)/(b-a));
function R(x,y,w,h,color,r=0){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function E(x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
function C(x,y,r,color){E(x,y,r,r,color)}
function L(x,y,X,Y,color=P.line,w=3){c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function poly(points,color){c.fillStyle=color;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);c.closePath();c.fill()}
function curve(points,color,w){c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);c.stroke()}
// One rig for every appearance: A (clean-shaven charcoal) and B (stubble olive).
// Coordinates are relative to hip; hand endpoints are exposed to scene-level choreography.
function person(x,y,who,opt={}){c.save();c.translate(x,y);let sc=opt.scale||1;c.scale(sc,sc);if(opt.flip)c.scale(-1,1);let A=who==='A',skin=A?P.skinA:P.skinB,shirt=A?P.shirtA:P.shirtB, seated=!!opt.sit,phase=opt.walk||0,amp=opt.moving?1:0;
 const sw=Math.sin(phase)*22*amp, lift=Math.max(0,Math.sin(phase))*8*amp;
 E(0,4,53,7,'#16131740');
 let sit=typeof opt.sit==='number'?clamp(opt.sit):(seated?1:0);
 let lK=[mix(-20+sw,8,sit),mix(-47,-60,sit)],lF=[mix(-24+sw,31,sit),-3-lift*(1-sit)];
 let rK=[mix(20-sw,38,sit),mix(-45,-65,sit)],rF=[mix(24-sw,53,sit),-3];
 curve([[-17,-91],lK,lF],P.ink,13);curve([[17,-91],rK,rF],P.ink,13);
 L(lF[0],lF[1],lF[0]+mix(-16,17,sit),lF[1],P.ink,10);L(rF[0],rF[1],rF[0]+17,rF[1],P.ink,10);
 // Outer body and shirt details: consistent costume across every scene.
 R(-38,-206,76,121,P.line,20);R(-34,-202,68,113,shirt,17);poly([[-12,-200],[0,-184],[12,-200],[5,-205],[-5,-205]],'#d9c4a8');L(0,-182,0,-101,'#949c9580',2);for(let i=0;i<4;i++)C(0,-168+i*18,1.5,'#c6c4af');R(-28,-150,18,16,'#ffffff12',2);R(10,-150,18,16,'#ffffff12',2);
 let left=opt.L||[-45+(opt.moving?sw*.6:0),-112],right=opt.R||[45-(opt.moving?sw*.6:0),-112];function arm(side,hand){let sx=side*30,sy=-192,ex=mix(sx,hand[0],.5)+side*13,ey=mix(sy,hand[1],.52)+10;curve([[sx,sy],[ex,ey],[hand[0],hand[1]]],P.line,14);curve([[sx,sy],[ex,ey]],shirt,10);C(hand[0],hand[1],6.5,skin)}arm(-1,left);arm(1,right);
 // Head, hair, eyes, brows, nose and restrained expression.
 R(-10,-222,20,28,skin,7);c.save();c.translate(0,-216);c.rotate((opt.moving?0.025*Math.sin(phase):.012*Math.sin(frameTime*1.7+(A?0:1.7))));c.translate(0,216);E(0,-250,37,44,P.line);E(0,-253,34,40,skin);C(-34,-252,5,skin);C(34,-252,5,skin);
 c.fillStyle='#292626';c.beginPath();c.ellipse(0,-267,35,31,0,Math.PI,Math.PI*2);c.lineTo(33,-259);c.quadraticCurveTo(17,-267,10,-274);c.quadraticCurveTo(-7,-264,-33,-259);c.closePath();c.fill();
 if(!A){for(let j=0;j<10;j++){let x=(j-4.5)*4,y=-232+Math.abs(j-4.5)*.5;C(x,y,1.1,'#60493e')}}
 let look=opt.look||0;L(-22,-263,-10,-264,'#41342e',2.5);L(10,-264,22,-263,'#41342e',2.5);
 if(opt.blink || ((frameTime+(A?0:1.25))%4.6<.11)){ L(-21,-254,-10,-254,'#332c28',2);L(10,-254,21,-254,'#332c28',2)}else{C(-15+look,-253,3,'#292626');C(15+look,-253,3,'#292626');C(-14+look,-254,1,'#f8ebd3');C(16+look,-254,1,'#f8ebd3')}
 L(0,-252,-2,-243,'#8c654f',1.5);let sad=opt.mood==='sad';c.strokeStyle='#69463d';c.lineWidth=2;c.beginPath();if(sad)c.arc(0,-229,8,Math.PI*1.15,Math.PI*1.85);else c.arc(0,-238,8,Math.PI*.18,Math.PI*.82);c.stroke();c.restore();
 if(opt.prop==='phone'){phone(right[0],right[1]-18,opt.notify);C(right[0],right[1],5.5,skin)}
 if(opt.prop==='book'){book(left[0],left[1]-7);C(left[0]-19,left[1]+1,5,skin);C(right[0],right[1],5,skin)}
 if(opt.prop==='file'){file(right[0]+13,right[1]-15);C(right[0],right[1],5.5,skin)}
 c.restore()}
function phone(x,y,notify=false){R(x-11,y-22,22,45,'#161c20',4);R(x-8.5,y-17,17,33,'#d6dfd6',2);R(x-4,y-20,8,2,'#899b9c',1);if(notify){R(x-6,y-8,12,7,'#d5ae74',2)}else{L(x-5,y-6,x+5,y-6,'#a5b4ad',1);L(x-5,y-1,x+3,y-1,'#a5b4ad',1)}}
function book(x,y){R(x-23,y-15,46,30,'#755442',2);R(x-20,y-13,40,26,'#e9d8b8',1);L(x,y-12,x,y+11,'#bca98a',1);for(let j=0;j<3;j++){L(x-16,y-7+j*5,x-4,y-7+j*5,'#c0aa8d',1);L(x+4,y-7+j*5,x+16,y-7+j*5,'#c0aa8d',1)}}
function file(x,y){R(x-18,y-20,37,37,'#bf9a70',2);R(x-15,y-15,31,27,'#dfc69f',1);L(x-10,y-8,x+10,y-8,'#a58c70',1);L(x-10,y-2,x+8,y-2,'#a58c70',1)}
function reference(who){c.setTransform(2,0,0,2,0,0);R(0,0,540,960,P.wine);R(48,70,444,820,'#3d3031',24);E(270,710,180,50,'#1c181b55');person(270,700,who,{scale:1.85});}
window.drawReference=reference;
window.setT=t=>reference('A');window.ready=true;
// Shared locations: every return reuses the same set, not random artwork.
function panel(x,y,w,h,fill,border='#332b2a',r=3){R(x,y,w,h,border,r);R(x+4,y+4,w-8,h-8,fill,Math.max(0,r-1))}
function window3(x,y,w,h,sky='#b7987d'){panel(x,y,w,h,sky,'#33292a',3);L(x+w/2,y+2,x+w/2,y+h-2,'#49383a',6);L(x+2,y+h*.62,x+w-2,y+h*.62,'#49383a',6);}
function frame(x,y){panel(x,y,110,78,'#766e5d','#382b2b');C(x+37,y+43,15,'#d5b788');C(x+60,y+35,20,'#a5816f');C(x+78,y+28,16,'#8f9b81')}
function plant(x,y,sc=1){R(x-19*sc,y-42*sc,38*sc,42*sc,'#875643',3);for(let i=0;i<5;i++){c.save();c.translate(x+(i-2)*6*sc,y-40*sc);c.rotate((i-2)*.3);E(0,-25*sc,8*sc,27*sc,i%2?'#657959':'#899172');c.restore()}}
function floor(y=695){R(0,y,540,960-y,'#62483f');R(0,y,540,8,'#3b2b2b');for(let i=0;i<7;i++)L(0,y+30+i*46,540,y+30+i*46,'#ffffff0a',1)}
function wall(col=P.burg){R(0,0,540,960,col);for(let i=0;i<7;i++)L(i*96-20,0,i*96-20,695,'#ffffff0b',2)}
function sofa(x=105,y=640,w=340){R(x,y-95,w,130,'#322728',18);R(x+10,y-85,w-20,92,'#806152',13);L(x+w/2,y-82,x+w/2,y+3,'#54413c',3);R(x-8,y-8,w+16,42,'#58443e',9);R(x+10,y+30,14,40,'#292224');R(x+w-24,y+30,14,40,'#292224')}
function chair(x,y){R(x-52,y-125,104,116,'#4b3531',10);R(x-45,y-117,90,100,'#8c6b55',7);R(x-60,y-18,120,22,'#61483d',5);L(x-45,y+4,x-45,y+75,'#342b2b',8);L(x+45,y+4,x+45,y+75,'#342b2b',8)}
function table(x,y,w=260){R(x-w/2,y,w,13,'#3e2d2a',5);R(x-w/2+5,y-3,w-10,9,'#9a7556',4);L(x-w*.42,y+10,x-w*.42,y+120,'#382c29',8);L(x+w*.42,y+10,x+w*.42,y+120,'#382c29',8)}
function cup(x,y){R(x-10,y-20,20,22,'#e2d2b7',3);c.strokeStyle='#e2d2b7';c.lineWidth=3;c.beginPath();c.arc(x+11,y-11,5,-1.4,1.4);c.stroke()}
function books(x,y,n=5){for(let i=0;i<n;i++)R(x+i*14,y-25-(i%3)*7,11,25+(i%3)*7,['#ac795c','#8b8d6e','#bf9a69','#6e7c76'][i%4],1)}
function lamp(x,y){R(x-4,y-95,8,95,'#ad8d61');poly([[x-25,y-95],[x+25,y-95],[x+16,y-120],[x-15,y-120]],'#d5b57c');E(x,y+4,30,5,'#2c2422')}
function living(){wall('#54343b');window3(30,145,165,220,'#8b7872');frame(335,150);R(405,270,82,8,'#3b2b2a');books(409,270,5);floor(695);sofa(75,640,385);table(270,770,170);cup(225,770);plant(505,700,.8);lamp(35,690)}
function workroom(){wall('#493b3a');window3(45,140,165,205,'#aa8f76');frame(340,150);R(335,325,150,9,'#382a29');books(342,325,8);floor(695);table(275,685,355);R(205,605,130,74,'#282a2b',3);R(211,611,118,61,'#9fa9a1');R(225,680,100,7,'#ddd1b6',2);cup(143,685);lamp(430,685);plant(490,695,.7)}
function cafe(){wall('#6e4841');window3(35,145,180,240,'#bd9e7c');window3(325,145,180,240,'#bf9f7c');for(let x of [125,420]){L(x,0,x,95,'#302726',5);E(x,99,26,10,'#302726');C(x,103,7,'#cda96c')}floor(695);chair(132,702);chair(411,702);E(272,690,105,19,'#977254');L(272,690,272,786,'#40302b',12);E(272,787,55,9,'#40302b');cup(237,685);cup(302,685);plant(510,695,.65)}
function office(){wall('#5c4740');window3(345,130,160,225,'#a99b85');R(32,160,170,9,'#362b29');books(37,160,10);frame(230,160);floor(695);table(250,675,330);file(290,657);cup(150,675);plant(495,695,.8)}
function park(){R(0,0,540,960,'#9d897d');for(let i=0;i<7;i++)R(i*86-20,230-(i%3)*30,70,200+(i%3)*30,['#6c6260','#7c6c64','#8b7369'][i%3]);R(0,430,540,530,'#747666');for(let j=0;j<7;j++){let x=j*90;R(x-6,325,12,215,'#58463f');E(x,340,55,65,j%2?'#657361':'#7c8067')}R(0,700,540,120,'#a99a7f');L(0,702,540,702,'#5a544a',4);plant(490,685,.65)}
function abstract(){R(0,0,540,960,'#2d2328');R(42,80,456,710,'#493039',6);for(let i=0;i<10;i++)L(42,110+i*64,498,110+i*64,'#ffffff08',1)}
function clock(x,y,time=0){C(x,y,26,'#c5a572');C(x,y,22,'#3b3030');for(let i=0;i<12;i++){let a=i*Math.PI/6;C(x+18*Math.sin(a),y-18*Math.cos(a),1.2,'#e5d4b5')}L(x,y,x+13*Math.sin(time),y-13*Math.cos(time),'#e4d4b6',2);L(x,y,x+8*Math.sin(time*.13+.8),y-8*Math.cos(time*.13+.8),'#e4d4b6',3);C(x,y,2,'#e4d4b6')}
function bigPhone(x,y,scale=1,notice=false){c.save();c.translate(x,y);c.scale(scale,scale);R(-63,-118,126,236,'#171a1c',18);R(-55,-104,110,205,'#c1c8bc',10);R(-18,-111,36,5,'#6a7270',3);R(-43,-75,78,16,'#a3b1a8',5);R(-43,-45,65,25,'#e0ddc9',6);R(-22,-10,65,25,'#d4bc8d',6);if(notice){R(-47,28,94,32,'#e8d7b7',8);C(-36,44,5,'#bb966b');L(-26,42,30,42,'#b5a68e',3);L(-26,48,13,48,'#c2b69f',2)}c.restore()}
function thought(x,y,kind,alpha=1){c.save();c.globalAlpha=alpha;C(x,y,33,'#ead8b9');C(x-23,y+28,5,'#ead8b9');C(x-32,y+38,3,'#ead8b9');if(kind==='heart')heart(x,y,14,'#9a5b57');if(kind==='phone')phone(x,y,false);if(kind==='file')file(x,y);if(kind==='question')label('?',x,y+2,27,'#765e50');c.restore()}
function heart(x,y,s,col){c.fillStyle=col;c.beginPath();c.moveTo(x,y+s*.7);c.bezierCurveTo(x-s*1.7,y-s*.35,x-s*.65,y-s*1.15,x,y-s*.35);c.bezierCurveTo(x+s*.65,y-s*1.15,x+s*1.7,y-s*.35,x,y+s*.7);c.fill()}
function label(str,x,y,size,col=P.paper){c.font=`700 ${size}px NotoDeva, sans-serif`;c.fillStyle=col;c.textBaseline='middle';c.textAlign='center';c.fillText(str,x,y)}
function handIcon(x,y){c.save();c.translate(x,y);c.rotate(-.32);R(-10,-10,20,38,'#d0a67e',7);for(let j=0;j<4;j++)R(-10+j*5,-31-(j%2)*4,4,27,'#d0a67e',2);R(-19,-9,13,5,'#d0a67e',3);c.restore()}
function eyeIcon(x,y){c.strokeStyle='#d1ad7b';c.lineWidth=4;c.beginPath();c.moveTo(x-30,y);c.quadraticCurveTo(x,y-28,x+30,y);c.quadraticCurveTo(x,y+28,x-30,y);c.stroke();C(x,y,8,'#d1ad7b')}
function worker(u,respond=false){if(respond){person(265,785,'A',{prop:'phone',R:[20,-150],L:[-4,-148],look:1});return;}let x=275+4*Math.sin(u*7);person(265,785,'A',{R:[x-265,-102],L:[-20,-102],look:-2});book(265,681);L(x,682,x+8,669,'#e8d0a4',3);C(x,683,5,P.skinA)}
function talkA(x,y,opts={}){person(x,y,'A',{...opts,R:opts.R||[65,-153+5*Math.sin((opts.time||0)*3)],look:3})}
function talkB(x,y,opts={}){person(x,y,'B',{...opts,L:opts.L||[-65,-150+5*Math.sin((opts.time||0)*3)],look:-3})}
const timeline=[
 [0,8.1,'taken'],[8.1,16.6,'message'],[16.6,24.1,'absence'],[24.1,28,'scarcity'],
 [28,36,'constant'],[36,40,'cafe'],[40,45,'initiate'],[45,49.4,'habit'],[49.4,53.2,'busy'],[53.2,55.1,'empty'],
 [55.1,57.7,'difference'],[57.7,61.8,'valuing'],[61.8,65.8,'convenience'],[65.8,73.1,'needs'],
 [73.1,78.5,'behaviour'],[78.5,81.7,'boundaries'],[81.7,89.3,'pattern'],[89.3,96,'nogames'],
 [96,102,'time'],[102,106.5,'life'],[106.5,111.8,'mutual'],[111.8,117.6,'worth'],[117.6,127.1,'question'],[127.1,134,'loop']
];
// A short title is shown without obscuring faces; text is added in editing, not painted into images.
const captions={scarcity:'SCARCITY EFFECT',valuing:'याद करना ≠ कद्र करना',convenience:'सुविधा या भावना?',behaviour:'शब्द नहीं, व्यवहार देखिए',life:'अपनी प्राथमिकताओं को महत्व दीजिए',mutual:'प्रयास दोनों तरफ से होना चाहिए',question:'आपकी जरूरत है या आपकी आदत?'};
function caption(s,alpha){c.save();c.globalAlpha=alpha;R(28,818,484,66,'#211b1bdc',9);c.font='700 26px NotoDeva, sans-serif';c.fillStyle='#f5e9d4';c.textAlign='center';c.textBaseline='middle';c.fillText(s,270,853,442);c.restore()}
function roomPair(u,mode){living();if(mode==='opening'){
 person(190,735,'A',{sit:true,L:[-45,-115],R:[65,-150+8*Math.sin(u*2)],look:3,mood:u>4?'sad':undefined,blink:Math.sin(u*1.7)>0.995});
 person(345,735,'B',{sit:true,prop:'phone',R:[12,-146+3*Math.sin(u*2)],L:[-5,-146],look:-2,blink:Math.sin(u*1.9)>0.996});
 }else if(mode==='leaving'){
 let k=ramp(u,.3,1.0),walk=ramp(u,1.0,4.4);if(walk<.99)person(190-260*walk,735,'A',{sit:1-k,moving:walk>0,walk:u*8,mood:'sad',look:walk>0?-3:3});
 person(345,735,'B',{sit:true,prop:'phone',R:[12,-146],L:[-5,-146],look:u>5?-3:0});
 }else if(mode==='empty')person(345,735,'B',{sit:true,prop:'phone',R:[12,-146],look:-3});}
function drawScene(id,u,d){let q,cut;
 switch(id){
 case 'taken':roomPair(u,'opening');break;
 case 'message':if(u<2.5){workroom();person(265,785,'A',{prop:'phone',R:[8,-155],L:[-3+4*Math.sin(u*5),-150],look:2});}else if(u<5.7){living();bigPhone(275,460,1.18,true);clock(450,180,(u-2.5)*2);person(420,750,'B',{sit:true,prop:'phone',R:[5,-145],look:-3,scale:.65});}else{workroom();worker(u);phone(390,662,false);clock(445,170,u*.4)}break;
 case 'absence':roomPair(u,u<5.1?'leaving':'empty');break;
 case 'scarcity':abstract();for(let j=0;j<7;j++){let remain=u<.8+j*.36||j===3;if(remain){let x=120+j*50;R(x,455,32,52,'#b98f58',5);R(x+5,460,22,39,'#d7b478',3)}}E(270,542,180,12,'#1c191b');break;
 case 'constant':if(u<2.7){cafe();talkB(390,760,{sit:true,time:u});person(150,760,'A',{sit:true,look:3});}else if(u<5.4){office();person(184,766,'A',{R:[75,-150],look:3});person(320,766,'B',{prop:'file',R:[-56,-145],look:-3});}else{workroom();person(260,778,'A',{prop:'phone',R:[10,-150],L:[-5,-150]});thought(415,390,'phone')}break;
 case 'cafe':cafe();person(140,760,'A',{sit:true,R:[68,-150+8*Math.sin(u*2)],look:3,mood:'sad'});person(398,760,'B',{sit:true,prop:'phone',R:[10,-150],look:-2});break;
 case 'initiate':if(u<1.7){workroom();person(260,782,'A',{prop:'phone',R:[10,-150],L:[-6+4*Math.sin(u*6),-151]});}else if(u<3.3){cafe();talkB(390,760,{sit:true,time:u});person(140,760,'A',{sit:true,look:3});}else{office();person(180,765,'A',{R:[75,-150]});person(320,765,'B',{prop:'file',R:[-55,-150]})}break;
 case 'habit':office();q=ramp(u,.3,1.2);person(180,765,'A',{R:[mix(35,75,q),-147],mood:u>2?'sad':undefined,look:3});person(320+130*ramp(u,2.7,4),765,'B',{prop:u<2?'file':undefined,R:[-62,-147],look:-3,moving:u>2.7,walk:u*9});break;
 case 'busy':workroom();worker(u);phone(390,662,u>1);break;
 case 'empty':roomPair(u,'empty');break;
 case 'difference':abstract();R(266,180,8,510,'#c8a978');person(150,745,'A',{scale:.72,look:3});talkB(230,745,{scale:.72,time:u});person(350,745,'A',{scale:.72,mood:'sad',look:3});person(430,745,'B',{scale:.72,prop:'file',R:[-60,-140],look:-3});label('?',270,340,40,'#e0c291');break;
 case 'valuing':if(u<1.8){living();person(350,735,'B',{sit:true,prop:'phone',R:[10,-145],look:-2});thought(160,390,'heart',ramp(u,.4,1));}else{cafe();talkB(400,760,{sit:true,time:u});person(140,760,'A',{sit:true,look:3,mood:'sad'});}break;
 case 'convenience':office();person(345,770,'B',{prop:'phone',R:[10,-155],look:-2});file(205,657);if(u>1&&u<3.5)thought(140,390,u<2?'file':u<2.8?'heart':'phone',.9);break;
 case 'needs':abstract();person(130,755,'A',{mood:'sad',look:3,scale:.95});person(396,755,'B',{L:[-80,-175],look:-3,scale:.95});if(u>.2)eyeIcon(205,285);if(u>1.6)handIcon(275,285);if(u>3)clock(345,285,u*.3);L(270,410,270,700,'#b89d7455',3);break;
 case 'behaviour':cafe();person(145,760,'A',{sit:true,look:3});q=ramp(u,.2,1.4);if(u>3.4)person(400,760,'B',{sit:true,L:[-75,-142],look:-3});else talkB(470-70*q,760,{sit:true,time:u,look:-3});break;
 case 'boundaries':cafe();talkA(140,760,{sit:true,time:u});person(400,760,'B',{sit:true,look:-3});break;
 case 'pattern':cut=Math.floor(u/2.55)%3;office();person(185,765,'A',{R:cut===1?[60,-155]:[70,-147],look:3,mood:cut===2?'sad':undefined});person(320,765,'B',{prop:cut!==1?'file':'phone',R:cut!==1?[-55,-147]:[15,-150],look:cut===1?0:-3});break;
 case 'nogames':workroom();worker(u,u>4.1);if(u<=4.1)phone(390,662,u>1);break;
 case 'time':workroom();worker(u,u>4.6);if(u<=4.6)phone(390,662,u>1&&u<4);clock(455,200,u*.5);break;
 case 'life':if(u<1.5){workroom();person(265,785,'A',{prop:'book',L:[-5,-150],R:[18,-150]});}else if(u<3){office();person(265,785,'A',{R:[-25,-150+4*Math.sin(u*7)]});}else{park();person(210+90*ramp(u,3,4.5),785,'A',{moving:true,walk:u*8,look:3})}break;
 case 'mutual':if(u<3.7){cafe();if(u<1.8){talkA(140,760,{sit:true,time:u});person(400,760,'B',{sit:true,look:-3})}else{person(140,760,'A',{sit:true,look:3});talkB(400,760,{sit:true,time:u})}}else{park();let z=80*ramp(u,3.7,5.3);person(155+z,785,'A',{moving:true,walk:u*8,look:3});person(370+z,785,'B',{moving:true,walk:u*8,look:-3})}break;
 case 'worth':park();person(240+110*ramp(u,.4,4),785,'A',{moving:u<4,walk:u*8,look:3});person(95,745,'B',{scale:.58,look:3});break;
 case 'question':abstract();person(125,760,'A',{look:3});person(415,760,'B',{look:-3});q=ramp(u,2,5);heart(270-65*q,340,25,'#d19982');handIcon(270+65*q,340);break;
 case 'loop':if(u<5.2)roomPair(u,'leaving');else if(u<5.85)roomPair(u,'empty');else if(u<6.55){roomPair(u,'empty');c.save();c.globalAlpha=ramp(u,5.85,6.55);frameTime=0;roomPair(0,'opening');c.restore()}else{frameTime=0;roomPair(0,'opening')}break;
 }}
function render(t){frameTime=t;t=Math.max(0,Math.min(133.999999,t));let ch=timeline.find(v=>t>=v[0]&&t<v[1])||timeline.at(-1),[start,end,id]=ch,u=t-start,d=end-start;c.setTransform(2,0,0,2,0,0);R(0,0,540,960,'#2a2023');
 // Controlled 2D push or lateral pan; last frame matches first without a fade.
 let loopStart=id==='loop'&&u>=6.55,cam=(id==='loop'||id==='taken')?0:Math.min(.035,u*.007),pan=(id==='loop'||id==='taken')?0:Math.sin(Math.min(u,d)*.16)*5;
 c.save();c.translate(270+pan,475);c.scale(1+cam,1+cam);c.translate(-270,-475);drawScene(id,u,d);c.restore();
 if(captions[id])caption(captions[id],Math.min(1,u/.35,(end-t)/.35));
}
window.setT=render;window.renderSafe=async t=>{render(t);return true};render(0);window.ready=true;
