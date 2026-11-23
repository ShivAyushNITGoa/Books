/* Original 2D illustrated film. Deterministic canvas timeline: no 3D assets. */
const W=1440,H=2560,DUR=134;
const canvas=document.querySelector('#c');canvas.width=W;canvas.height=H;
const c=canvas.getContext('2d',{alpha:false});
await document.fonts.load('700 36px NotoDeva');await document.fonts.ready;
const scenes=[
 ['home',0,7,'मौजूदगी की कद्र?'],['cafe',7,15,'जब बात एकतरफ़ा हो'],['office',15,24,'समय की अहमियत'],
 ['gallery',24,39,'कम उपलब्धता  •  ज़्यादा ध्यान?'],['bus',39,47,'हर बार आप ही पहल करें'],
 ['library',47,55,'अपनी उपलब्धता तय करें'],['contrast',55,65,'याद करना ≠ कद्र करना'],
 ['workshop',65,73,'ध्यान  •  मदद  •  समय'],['conversation',73,82,'शब्दों से ज़्यादा व्यवहार'],
 ['park',82,89,'भावनाएँ और सीमाएँ'],['boundaries',89,99,'दूरी कोई खेल नहीं'],
 ['priorities',99,109,'आपका समय भी महत्वपूर्ण है'],['rooftop',109,118,'प्रयास दोनों तरफ़ से'],
 ['garden',118,124,'आपकी कीमत आपकी है'],['loop',124,134,'आपकी कमी या सुविधा की?']
];
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}, ramp=(u,a,b)=>smooth((u-a)/(b-a)), lerp=(a,b,x)=>a+(b-a)*x;
const ink='#26313a',paper='#fff5dd',teal='#258c80',orange='#db8752';
function rect(x,y,w,h,col,r=0){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function line(x1,y1,x2,y2,col=ink,w=4){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
function circle(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function ellipse(x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
function text(str,x,y,size,col=ink,align='center',font='NotoDeva'){c.fillStyle=col;c.font=`700 ${size}px ${font}, sans-serif`;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y)}
function panel(x,y,w,h,col,border=ink){rect(x,y,w,h,border,8);rect(x+5,y+5,w-10,h-10,col,4)}
function windowAt(x,y,w,h,night=false){panel(x,y,w,h,night?'#435b79':'#b9e1e2','#746359');line(x+w/2,y+5,x+w/2,y+h-5,'#746359',6);line(x+5,y+h*.58,x+w-5,y+h*.58,'#746359',6);if(night){circle(x+w*.72,y+h*.26,22,'#ffdf97');for(let i=0;i<6;i++)circle(x+20+(i*43)%(w-30),y+22+(i*37)%(h-40),2,'#fff4d2')}}
function plant(x,y,s=1){rect(x-22*s,y-50*s,44*s,50*s,'#b9694f',4*s);for(let i=0;i<5;i++){c.save();c.translate(x+(i-2)*8*s,y-50*s);c.rotate((i-2)*.28);ellipse(0,-34*s,11*s,33*s,i%2?'#4b8b6c':'#80aa74');c.restore()}}
function books(x,y,n=7){for(let i=0;i<n;i++){const h=42+(i%3)*9;rect(x+i*20,y-h,16,h,['#dc845f','#5e9d92','#eacb85','#8993ac'][i%4],2)}}
function desk(x,y,w=260){rect(x,y,w,15,'#815846',3);rect(x+12,y+15,12,170,'#705143',2);rect(x+w-24,y+15,12,170,'#705143',2)}
function mug(x,y){rect(x,y,27,29,'#f9f0dd',3);c.strokeStyle='#f9f0dd';c.lineWidth=5;c.beginPath();c.arc(x+27,y+11,8,-1.3,1.3);c.stroke()}
function shelf(x,y){rect(x,y,172,185,'#725644',4);for(let j=0;j<3;j++){rect(x+8,y+50+j*58,156,7,'#4f4139',2);books(x+13,y+50+j*58,7)}}
function table(x,y){ellipse(x,y,105,20,'#986b4c');rect(x-7,y,14,117,'#795640');ellipse(x,y+117,52,8,'#795640')}
function clouds(){for(let i=0;i<4;i++){let x=70+i*185,y=130+(i%2)*48;ellipse(x,y,50,15,'#e9f4ef');ellipse(x+20,y-8,24,18,'#e9f4ef')}}
function skyline(){for(let i=0;i<9;i++){let x=i*88-15,h=105+(i%4)*34;rect(x,510-h,78,h,['#aec9c1','#c6b8a2','#9db7bf','#d4c5ae'][i%4]);for(let j=0;j<3;j++)for(let k=0;k<2;k++)rect(x+14+k*30,510-h+20+j*31,12,17,'#e2e8dc')}}
function tree(x,y,s=1){rect(x-10*s,y-170*s,20*s,170*s,'#8b6d53',3);for(let i=0;i<5;i++)circle(x+(i-2)*24*s,y-170*s-(i%2)*21*s,38*s,i%2?'#6fa47e':'#88b88c')}
function bench(x,y){rect(x,y,180,14,'#a77554',3);rect(x,y-53,180,48,'#bf9066',5);rect(x+15,y+10,10,65,'#67554b');rect(x+155,y+10,10,65,'#67554b')}
function baseRoom(wall='#d8c4ab',floor='#b48160',night=false){rect(0,0,720,1280,wall);rect(0,765,720,515,floor);line(0,765,720,765,'#8e694e',8);for(let i=0;i<8;i++)line(i*130-70,812, i*130+85,1280,'#ffffff18',2);for(let i=0;i<8;i++)line(i*105,60,i*105,750,'#ffffff18',2)}
function outdoor(sky='#b7dede',floor='#a8c2a1'){rect(0,0,720,1280,sky);clouds();skyline();rect(0,510,720,770,floor);line(0,510,720,510,'#8fa99b',5)}
function wallArt(x,y){panel(x,y,112,92,'#a8c2b5','#79594d');circle(x+36,y+50,18,'#efcb91');circle(x+62,y+42,23,'#dca889');circle(x+81,y+36,20,'#87afa8')}
function phone(x,y,ang=0){c.save();c.translate(x,y);c.rotate(ang);rect(-13,-26,26,52,ink,5);rect(-10,-21,20,41,'#d4ece1',2);rect(-5,-18,10,2,'#73958f');rect(-7,-11,14,4,'#efc36e',1);rect(-7,-3,12,4,'#b2cec0',1);rect(-7,5,14,4,'#b2cec0',1);c.restore()}
function book(x,y,ang=0){c.save();c.translate(x,y);c.rotate(ang);rect(-25,-18,50,36,'#a65f4e',3);rect(-22,-15,44,30,'#f5e9cc',2);line(0,-13,0,13,'#bda98e',2);line(-17,-8,-4,-8,'#c9b79c',1);line(4,-8,17,-8,'#c9b79c',1);line(-17,-2,-4,-2,'#c9b79c',1);line(4,-2,17,-2,'#c9b79c',1);c.restore()}
function note(x,y){rect(x,y,58,70,'#fff1ca',3);for(let i=0;i<3;i++)line(x+10,y+18+i*12,x+48-i*7,y+18+i*12,'#d0b694',2)}
function room(id){switch(id){
 case 'home':case 'loop':baseRoom('#3b4f69','#8b665a',true);windowAt(40,155,180,240,true);desk(110,650,300);panel(195,495,130,100,'#a9dadd');mug(132,615);books(340,650,3);shelf(510,260);wallArt(350,170);plant(650,765);break;
 case 'cafe':case 'conversation':baseRoom(id==='cafe'?'#e7be99':'#bdd0c1','#b17d5e');windowAt(32,150,170,210);windowAt(510,150,170,210);wallArt(305,165);table(360,725);mug(320,682);mug(380,682);plant(650,765);for(let x of [150,570]){line(x,0,x,110,'#6c5140',5);ellipse(x,115,30,12,'#6c5140');circle(x,120,8,'#f4d69b')}break;
 case 'office':baseRoom('#d7d4c8','#b3977f');windowAt(490,140,190,230);desk(95,650,310);panel(180,480,145,110,'#a6d9dc');rect(190,627,135,12,'#ddd9c9',3);mug(110,615);shelf(20,260);plant(650,765);wallArt(340,160);break;
 case 'gallery':baseRoom('#b5d1c5','#9cafa4');panel(50,170,620,360,'#527d72');text('उपलब्धता',360,220,35,paper);for(let j=0;j<2;j++){let x=135+j*300;rect(x-90,440,220,12,'#e1bd87');for(let k=0;k<(j?2:6);k++){let xx=x-55+(k%3)*50, yy=405-Math.floor(k/3)*47;rect(xx,yy,32,35,'#e7bd75',4)}text(j?'कम':'अधिक',x+15,490,24,paper)}plant(655,765);break;
 case 'bus':outdoor('#b6dce2','#b7a998');rect(135,240,450,15,'#4f7c76',3);rect(155,255,12,400,'#61746b');rect(558,255,12,400,'#61746b');panel(176,286,370,250,'#d0e3d8','#6d8a81');bench(280,640);tree(50,600,.8);rect(625,270,8,300,'#596b65');circle(629,255,22,'#efd48e');break;
 case 'library':baseRoom('#bfd0bb','#ae987d');windowAt(525,155,150,210);shelf(20,230);shelf(215,230);shelf(410,230);desk(48,665,245);books(65,665,5);plant(660,765);break;
 case 'contrast':baseRoom('#e4d9c7','#b2a49a');for(let j=0;j<2;j++){let x=105+j*300;panel(x,240,205,390,j?'#a7cdb8':'#e8c397');text(j?'कद्र करना':'याद करना',x+103,195,28,ink);circle(x+175,445,6,'#785c4b')}break;
 case 'workshop':baseRoom('#dfb991','#ae8368');windowAt(36,145,190,220);shelf(500,190);desk(180,675,370);books(200,675,4);rect(340,630,65,45,'#bb7458',4);for(let i=0;i<4;i++)rect(518+i*30,420,12,80,i%2?'#d18e65':'#668579',4);plant(660,765);break;
 case 'park':case 'garden':outdoor('#c2e4e2','#a8c8a4');for(let i=0;i<5;i++)tree(40+i*165,570,.8+(i%2)*.15);rect(0,690,720,90,'#d6c9aa');bench(50,635);plant(660,600,.8);break;
 case 'boundaries':baseRoom('#c9cdc2','#b28d74');windowAt(495,160,180,215);desk(55,665,270);books(75,665,4);wallArt(320,150);plant(655,765);panel(280,300,210,70,'#f5ead0');text('स्पष्ट सीमाएँ',385,335,24,ink);break;
 case 'priorities':baseRoom('#e0caa6','#b58d6d');windowAt(35,150,190,230);desk(50,650,230);books(75,650,5);mug(235,615);panel(400,400,230,200,'#9ec3ae');plant(660,765);wallArt(310,160);break;
 case 'rooftop':outdoor('#b4d9e6','#baab95');rect(0,505,720,140,'#e1c1a5');for(let x=20;x<720;x+=85)rect(x,535,10,110,'#967e6e');line(0,535,720,535,'#967e6e',9);plant(65,670,1.4);plant(655,670,1.3);break;
 }}
// Figures are flat vector drawings with jointed limbs. All prop contact is at a hand.
function figure(x,y,scale,opts={}){c.save();c.translate(x,y);c.scale(scale,scale);const shirt=opts.shirt||teal,walk=opts.walk||0, sway=Math.sin(walk)*21*(opts.moving?1:0);let L=opts.L||[-50,-110],R=opts.R||[50,-110],face=opts.face||'neutral';
 ellipse(0,3,59,9,'#29353a28');line(-20,-88,-25-sway,-4,ink,11);line(20,-88,25+sway,-4,ink,11);line(-25-sway,-4,-42-sway,-4,ink,12);line(25+sway,-4,42+sway,-4,ink,12);
 // Arms: elbow is calculated between shoulder and hand with a bend; hands terminate exactly at prop.
 function arm(side,p){let sx=side*32,sy=-196,ex=lerp(sx,p[0],.52)+side*18,ey=lerp(sy,p[1],.52)+16;line(sx,sy,ex,ey,ink,11);line(ex,ey,p[0],p[1],ink,10);circle(ex,ey,6,ink);circle(p[0],p[1],8,'#f6d7b3')}
 rect(-39,-210,78,121,ink,23);rect(-35,-207,70,115,shirt,21);line(0,-202,0,-102,'#dcece0',2);for(let i=0;i<4;i++)circle(0,-177+i*19,2,'#f5e6c8');rect(-27,-155,20,25,'#ffffff25',2);rect(8,-155,20,25,'#ffffff25',2);arm(-1,L);arm(1,R);
 circle(0,-258,54,ink);circle(0,-261,50,'#f7ddbb');c.fillStyle='#433a35';c.beginPath();c.arc(0,-267,49,Math.PI,Math.PI*2);c.lineTo(48,-261);c.quadraticCurveTo(32,-273,19,-280);c.quadraticCurveTo(-4,-269,-48,-260);c.closePath();c.fill();
 let look=opts.look||0;circle(-18+look,-258,4.5,ink);circle(18+look,-258,4.5,ink);line(-26,-276,-12,-278,ink,3);line(12,-278,26,-276,ink,3);c.strokeStyle=ink;c.lineWidth=3;c.beginPath();if(face==='sad'){c.arc(0,-232,13,Math.PI*1.13,Math.PI*1.87)}else{c.arc(0,-242,13,.18*Math.PI,.82*Math.PI)}c.stroke();circle(-32,-245,5,'#eabaaa');circle(32,-245,5,'#eabaaa');
 if(opts.prop==='phone'){phone(R[0],R[1]-19,opts.phoneAngle||0);circle(R[0],R[1],7,'#f6d7b3');}if(opts.prop==='book'){book(L[0],L[1]-10,opts.bookAngle||0);circle(L[0]-21,L[1]+3,6,'#f6d7b3');circle(R[0],R[1],7,'#f6d7b3');}
 c.restore()}
function actor(x,y,opt={}){figure(x,y,opt.scale||1.05,opt)}
function action(id,u,d){let a,b,h,walk=0,p;
 switch(id){
 case 'home':case 'loop':p=ramp(u,d*.65,d*.85);actor(442,922,{prop:'phone',face:'sad',R:[18,-154+35*p],L:[5+5*Math.sin(u*4),-163+35*p],look:-2});break;
 case 'cafe':actor(225,930,{R:[60,-155+8*Math.sin(u*2)],L:[-45,-112],look:3});p=ramp(u,4,6);actor(515,930,{shirt:orange,prop:'phone',R:[20,-150+40*p],L:[-42,-115],look:-3});break;
 case 'office':actor(300,828,{prop:'phone',R:[55,-135+20*Math.sin(u*.7)],L:[-65,-150+8*Math.sin(u*7)],look:-3});break;
 case 'gallery':p=ramp(u,1.5,4)*(-85)+ramp(u,8,12)*170;actor(360+p,925,{moving:(u>1.5&&u<4)||(u>8&&u<12),walk:u*8,L:[-80,-180],R:[45,-115],look:u<7?-3:3});break;
 case 'bus':p=ramp(u,.4,2.7);actor(180+100*p,920,{moving:u<2.7,walk:u*8,prop:'phone',R:[15,-155],L:[0+4*Math.sin(u*6),-155],look:2});actor(515,920,{shirt:orange,L:[-60,-157+10*Math.sin(u*2)],look:-3});break;
 case 'library':actor(420,930,{prop:'book',L:[-5,-150],R:[20,-152+5*Math.sin(u*3)],look:-2});break;
 case 'contrast':p=ramp(u,3,5);actor(360,935,{L:[-70,-150-30*(1-p)],R:[70,-150-30*p],look:lerp(-4,4,p)});break;
 case 'workshop':actor(250,925,{prop:'book',L:[0,-155],R:[35,-160],look:3});actor(500,925,{shirt:orange,L:[-70,-150+7*Math.sin(u*2)],look:-3});break;
 case 'conversation':a=Math.floor(u/2)%2===0;actor(220,930,{R:a?[72,-165+5*Math.sin(u*3)]:[42,-115],look:3});actor(510,930,{shirt:orange,L:a?[-42,-115]:[-72,-165+5*Math.sin(u*3)],look:-3});break;
 case 'park':p=ramp(u,.3,3);actor(220+70*p,920,{moving:u<3,walk:u*8,R:[65,-150],look:3});actor(450+70*p,920,{shirt:orange,moving:u<3,walk:u*8,L:[-65,-155],look:-3});break;
 case 'boundaries':p=ramp(u,1.5,3);actor(425,925,{prop:'phone',R:[15,-150],L:[-35-45*p,-150-25*p],look:-3});break;
 case 'priorities':p=ramp(u,4,7);actor(445-80*p,925,{moving:u>4&&u<7,walk:u*8,prop:'book',L:[-4,-150],R:[22,-150+7*Math.sin(u*3)],look:-2});break;
 case 'rooftop':{p=ramp(u,1,2.5);let m=65*ramp(u,3,6),lift=30*p;actor(240+m,930,{R:[85,-110-lift],look:3});actor(480+m,930,{shirt:orange,L:[-85,-110-lift],look:-3});const x=360+m,y=930+(-110-lift)*1.05;rect(x-32,y-5,64,52,'#b9684f',5);rect(x-35,y-10,70,12,'#d48e6d',4);for(let k=0;k<5;k++){line(x,y-8,x+(k-2)*13,y-65-Math.abs(k-2)*3,'#578b68',4);ellipse(x+(k-2)*13,y-63-Math.abs(k-2)*3,8,18,k%2?'#5e9b70':'#80b47b')}break;}
 case 'garden':p=ramp(u,.4,2.8);actor(465-100*p,920,{moving:u<2.8,walk:u*8,prop:'book',L:[-2,-150],R:[22,-150],look:-2});break;
 }}
function caption(s,alpha){c.save();c.globalAlpha=alpha;rect(45,1100,630,68,'#23343ded',20);text(s,360,1137,28,'#fff8e8');c.restore()}
function render(t){t=Math.max(0,Math.min(DUR,t));let ch=scenes.at(-1);for(const s of scenes)if(t>=s[1]&&t<s[2]){ch=s;break}let [id,start,end,title]=ch,u=t-start,d=end-start;
 c.setTransform(2,0,0,2,0,0);c.fillStyle='#26313a';c.fillRect(0,0,720,1280);
 // Short, deliberate 2D camera moves followed by holds; no navigation overlay.
 let q=ramp(u,d*.31-.32,d*.31+.32),q2=ramp(u,d*.72-.32,d*.72+.32),zoom=1.05+.055*q-.035*q2,panX=lerp(-10,12,q)-8*q2,panY=lerp(0,-8,q)+4*q2;
 c.save();c.translate(360+panX,600+panY);c.scale(zoom,zoom);c.translate(-360,-600);room(id);action(id,u,d);c.restore();
 caption(title,Math.max(0,Math.min(1,u/.3,(end-t)/.3)));
 let fade=Math.max(0,1-u/.18,1-(end-t)/.18);if(t<.2)fade=Math.max(fade,1-t/.2);if(t>133.8)fade=Math.max(fade,(t-133.8)/.2);if(fade>0){c.fillStyle=`rgba(18,25,29,${Math.min(1,fade)})`;c.fillRect(0,0,720,1280)}
}
window.setT=render;window.renderSafe=async t=>{render(t);return true};render(0);window.ready=true;
