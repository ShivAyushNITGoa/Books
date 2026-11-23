/* Reference-informed storybook stickfigure animation: layered canvas, perspective sets and editorial cuts. */
import {drawRoomDetails, drawScarcityLab} from './world-details.js';
import {shotFor, foreground, grade} from './direction.js';
const canvas=document.querySelector('#c');canvas.width=1080;canvas.height=1920;
const c=canvas.getContext('2d',{alpha:false});
await document.fonts.load('700 32px NotoDeva');await document.fonts.ready;
const P={ink:'#211e20',line:'#312b2b',dark:'#251f25',burg:'#542a33',burg2:'#73404a',wine:'#3a252c',gold:'#d2aa72',cream:'#eedbc0',paper:'#f7e9d1',skinA:'#ba896d',skinB:'#ab7a5f',shirtA:'#394046',shirtB:'#66634c'};
let frameTime=0,sceneId="",sceneU=0,depthMotion=0;
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,x)=>a+(b-a)*x,ease=x=>{x=clamp(x);return x*x*(3-2*x)},ramp=(x,a,b)=>ease((x-a)/(b-a));
function R(x,y,w,h,color,r=0){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function E(x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
function C(x,y,r,color){E(x,y,r,r,color)}
function L(x,y,X,Y,color=P.line,w=3){c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function poly(points,color){c.fillStyle=color;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);c.closePath();c.fill()}
function curve(points,color,w){c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);c.stroke()}
// One rig for every appearance: A (clean-shaven charcoal) and B (stubble olive).
// Coordinates are relative to hip; hand endpoints are exposed to scene-level choreography.
function person(x,y,who,opt={}){
 c.save();c.translate(x,y);let sc=opt.scale||1;c.scale(sc,sc);if(opt.flip)c.scale(-1,1);
 const A=who==='A',ink='#19191c',shirt=A?'#414c50':'#85825b';
 let phase=opt.walk||0,sw=Math.sin(phase)*(opt.moving?22:0),sit=typeof opt.sit==='number'?clamp(opt.sit):(opt.sit?1:0);
 E(0,5,44,7,'#15131b55');
 // Lower the upper body onto the seat but keep the feet planted on the floor.
 let seatDrop=18*sit,stepBounce=opt.moving?Math.abs(Math.sin(phase))*2:0;
 c.translate(0,seatDrop-stepBounce);
 const lk=[mix(-13+sw,9,sit),mix(-45,-72,sit)],lf=[mix(-17+sw,9,sit),-3-seatDrop+stepBounce],rk=[mix(13-sw,38,sit),mix(-45,-72,sit)],rf=[mix(17-sw,38,sit),-3-seatDrop+stepBounce];
 // Simple flexible black stick limbs and oval shoes, as in the reference.
 curve([[-11,-99],lk,lf],ink,18);curve([[11,-99],rk,rf],ink,18);curve([[-11,-99],lk,lf],A?'#30363a':'#44483c',13);curve([[11,-99],rk,rf],A?'#343b3e':'#4a4d40',13);E(lf[0]-4,lf[1],15,7,ink);E(rf[0]+4,rf[1],15,7,ink);E(lf[0]-5,lf[1]-1.5,8,2,A?'#56585b':'#6f6852');E(rf[0]+3,rf[1]-1.5,8,2,A?'#56585b':'#6f6852');
 // A rounded, tapered shirt and oval hem give the reference's compact costume silhouette.
 let cloth=c.createLinearGradient(-33,-160,34,-160);cloth.addColorStop(0,A?'#283136':'#555a3a');cloth.addColorStop(.34,A?'#586a6c':'#9c9b70');cloth.addColorStop(.7,shirt);cloth.addColorStop(1,A?'#303b3d':'#626745');
 c.fillStyle=ink;c.beginPath();c.moveTo(-19,-204);c.bezierCurveTo(-31,-201,-33,-181,-34,-130);c.bezierCurveTo(-37,-102,-28,-91,0,-91);c.bezierCurveTo(28,-91,37,-102,34,-130);c.bezierCurveTo(33,-181,31,-201,19,-204);c.closePath();c.fill();
 c.fillStyle=cloth;c.beginPath();c.moveTo(-18,-200);c.bezierCurveTo(-27,-196,-29,-175,-30,-130);c.bezierCurveTo(-32,-106,-25,-96,0,-96);c.bezierCurveTo(25,-96,32,-106,30,-130);c.bezierCurveTo(29,-175,27,-196,18,-200);c.closePath();c.fill();
 E(0,-99,27,7,A?'#394749':'#717451');c.strokeStyle=ink;c.lineWidth=2;c.beginPath();c.ellipse(0,-99,27,7,0,0,Math.PI);c.stroke();
 poly([[-15,-200],[0,-184],[15,-200],[8,-204],[-8,-204]],'#e9d7ba');L(0,-184,0,-112,'#dfd3b780',1.1);for(let i=0;i<3;i++)C(0,-173+i*17,1.5,'#e3d2ac');

 let left=opt.L?[...opt.L]:[-46+(opt.moving?sw*.6:0),-113],right=opt.R?[...opt.R]:[46-(opt.moving?sw*.6:0),-113];
 if(opt.speaking){let f=(frameTime+(A?.2:1.1))%3.4,beat=ramp(f,.2,.8)*(1-ramp(f,2,2.9)),g=Math.sin(frameTime*3.1+(A?0:.8));if(A){right[0]+=beat*13+g*3;right[1]-=beat*18}else{left[0]-=beat*13+g*3;left[1]-=beat*18}}
 function hand(x,y){C(x,y,8,ink);C(x,y,6.2,A?'#c99b7f':'#b98569');L(x-3,y+1,x+3,y+1,'#9b6d5c',.8)}
 function arm(side,pt){let sx=side*25,sy=-191,ex=mix(sx,pt[0],.5)+side*12,ey=mix(sy,pt[1],.53)+12;c.strokeStyle=ink;c.lineWidth=13;c.lineCap='round';c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(ex,ey,pt[0],pt[1]);c.stroke();c.strokeStyle=A?'#a97e68':'#9e705c';c.lineWidth=8;c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(ex,ey,pt[0],pt[1]);c.stroke();c.strokeStyle=shirt;c.lineWidth=12;c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(sx+side*9,sy+12,mix(sx,pt[0],.27),mix(sy,pt[1],.27));c.stroke();hand(pt[0],pt[1]);}
 arm(-1,left);arm(1,right);
 // Large, warm ivory circular head, bold contours and minimal brows/eyes.
 R(-10,-215,20,23,'#9d715d',5);R(-7,-214,14,19,A?'#c99b7f':'#b98569',4);c.save();c.translate(0,-241);c.scale(.82,.88);c.rotate((opt.moving?.04*Math.sin(phase):.035*Math.sin(frameTime*1.7+(A?0:1.5))));
 E(2,3,48,47,'#16111855');E(0,0,48,47,ink);let face=c.createRadialGradient(-16,-18,2,0,1,65);face.addColorStop(0,A?'#e0b394':'#ce9d7e');face.addColorStop(.68,A?'#cd9a7b':'#bc886c');face.addColorStop(1,'#9f6e59');E(-44,4,6,10,'#ae7d66');E(44,4,6,10,'#ae7d66');E(0,0,45,44,face);
 // Short black hair in distinct silhouettes, not a borrowed monk costume.
 c.fillStyle=ink;c.beginPath();c.ellipse(0,-12,45,32,0,Math.PI,Math.PI*2);c.lineTo(43,-5);if(A)c.quadraticCurveTo(20,-14,9,-24);else c.quadraticCurveTo(20,-13,6,-18);c.quadraticCurveTo(-12,-8,-44,-6);c.closePath();c.fill();
 c.strokeStyle='#6e6862';c.lineWidth=2;c.beginPath();c.moveTo(-29,-25);c.quadraticCurveTo(-10,-38,13,-33);c.stroke();
 let look=opt.look||0,down=opt.prop==='phone'?2:0,sad=opt.mood==='sad',neutral=opt.mood==='neutral';
 // Eyebrows and lids are independent so reactions can move from attentive to doubtful.
 c.strokeStyle='#423d3b';c.lineWidth=3;c.lineCap='round';
 c.beginPath();if(sad){c.moveTo(-29,-12);c.quadraticCurveTo(-22,-17,-12,-13);c.moveTo(12,-13);c.quadraticCurveTo(22,-17,29,-12)}else{c.moveTo(-29,-13);c.quadraticCurveTo(-20,-16,-11,-13);c.moveTo(11,-13);c.quadraticCurveTo(20,-16,29,-13)}c.stroke();
 const blink=opt.blink||((frameTime+(A?0:1.25))%4.6<.11);
 function eye(ex){
   if(blink){L(ex-8,1,ex+8,1,'#514c49',2.5);return}
   c.strokeStyle='#686661';c.lineWidth=2.4;c.beginPath();c.ellipse(ex,0,8.5,9,0,0,Math.PI*2);c.stroke();
   C(ex+look*.45,2+down,3.4,'#575653');
   if(neutral||opt.prop==='phone'){R(ex-9,-8,18,7,A?'#ce9c7e':'#bd896e');L(ex-9,-1,ex+9,-1,'#5a5551',2.4)}
 }
 eye(-19);eye(19);c.strokeStyle='#986b58';c.lineWidth=2;c.beginPath();c.moveTo(2,4);c.quadraticCurveTo(5,13,0,14);c.stroke();
 if(!A)for(let j=0;j<11;j++){let xx=(j-5)*4.1;C(xx,29+Math.abs(j-5)*.32,1,'#827565')}
 if(opt.speaking){let h=2+7*Math.abs(Math.sin(frameTime*6.7+(A?0:1)));E(0,22,8,h,ink);if(h>5)E(0,25,5,2,'#d48c83')}
 else{c.strokeStyle='#514a46';c.lineWidth=2.2;c.beginPath();if(sad)c.arc(0,30,8,Math.PI*1.15,Math.PI*1.85);else if(neutral){c.moveTo(-7,21);c.lineTo(7,21)}else c.arc(0,15,9,Math.PI*.18,Math.PI*.82);c.stroke()}c.restore();
 if(opt.prop==='phone'){phone(right[0],right[1]-18,opt.notify);hand(right[0],right[1])}
 if(opt.prop==='book'){book(left[0],left[1]-7);hand(left[0]-19,left[1]+1);hand(right[0],right[1])}
 if(opt.prop==='file'){file(right[0]+13,right[1]-15);hand(right[0],right[1])}
 c.restore()
}
function phone(x,y,notify=false){R(x-11,y-22,22,45,'#161c20',4);R(x-8.5,y-17,17,33,'#d6dfd6',2);R(x-4,y-20,8,2,'#899b9c',1);if(notify){R(x-6,y-8,12,7,'#d5ae74',2)}else{L(x-5,y-6,x+5,y-6,'#a5b4ad',1);L(x-5,y-1,x+3,y-1,'#a5b4ad',1)}}
function book(x,y){R(x-23,y-15,46,30,'#755442',2);R(x-20,y-13,40,26,'#e9d8b8',1);L(x,y-12,x,y+11,'#bca98a',1);for(let j=0;j<3;j++){L(x-16,y-7+j*5,x-4,y-7+j*5,'#c0aa8d',1);L(x+4,y-7+j*5,x+16,y-7+j*5,'#c0aa8d',1)}}
function file(x,y){R(x-18,y-20,37,37,'#bf9a70',2);R(x-15,y-15,31,27,'#dfc69f',1);L(x-10,y-8,x+10,y-8,'#a58c70',1);L(x-10,y-2,x+8,y-2,'#a58c70',1)}
function reference(who){frameTime=.7;c.setTransform(2,0,0,2,0,0);R(0,0,540,960,P.wine);R(48,70,444,820,'#3d3031',24);E(270,710,180,50,'#1c181b55');person(270,700,who,{scale:1.85});}
window.drawReference=reference;
window.setT=t=>reference('A');window.ready=true;
// Shared locations: every return reuses the same set, not random artwork.
function panel(x,y,w,h,fill,border='#332b2a',r=3){R(x,y,w,h,border,r);R(x+4,y+4,w-8,h-8,fill,Math.max(0,r-1))}
function window3(x,y,w,h,sky='#b7987d'){
 panel(x,y,w,h,sky,'#33292a',3);c.save();c.beginPath();c.rect(x+5,y+5,w-10,h-10);c.clip();
 R(x+5,y+h*.62,w-10,h*.4,'#8d7e75');
 for(let i=0;i<5;i++){let xx=x+8+i*w/5,hh=28+(i%3)*14;R(xx,y+h*.62-hh,w/5-4,hh,['#7b6e6d','#94827c','#6e6566'][i%3]);for(let j=0;j<2;j++)for(let k=0;k<2;k++)R(xx+5+j*9,y+h*.62-hh+7+k*11,4,5,'#e4c79b77',1)}
 C(x+w*.72,y+h*.24,12,'#e3c495');L(x+12,y+15,x+w*.36,y+15,'#e3d1ac33',2);
 c.restore();L(x+w/2,y+2,x+w/2,y+h-2,'#49383a',6);L(x+2,y+h*.62,x+w-2,y+h*.62,'#49383a',6);
 R(x-8,y+h-3,w+16,9,'#382b2b',2);R(x-6,y-8,w+12,7,'#3b2b2b',2);
}
function frame(x,y){panel(x,y,110,78,'#75695e','#382b2b');panel(x+7,y+7,96,64,'#988d78','#b79b7e');C(x+37,y+43,13,'#d5b788');C(x+60,y+35,18,'#a5816f');C(x+78,y+28,15,'#8f9b81');L(x+15,y+60,x+93,y+60,'#685e56',1)}
function plant(x,y,sc=1){E(x,y+2,24*sc,5*sc,'#231b1b55');R(x-19*sc,y-42*sc,38*sc,42*sc,'#875643',3);R(x-21*sc,y-43*sc,42*sc,7*sc,'#b67b59',2);L(x,y-40*sc,x,y-96*sc,'#51674d',2*sc);for(let i=0;i<7;i++){c.save();c.translate(x+(i-3)*5*sc,y-42*sc);c.rotate((i-3)*.22);E(0,-25*sc,7*sc,28*sc,i%2?'#657959':'#899172');L(0,-5*sc,0,-47*sc,'#c9cfaa50',.8*sc);c.restore()}}
function floor(y=695){R(0,y,540,960-y,'#8f674e');R(0,y,540,9,'#281e20');R(0,y+9,540,5,'#d5ab76');
 // Floorboards converge at a vanishing point, establishing room depth.
 for(let j=-4;j<=4;j++)L(270,y,270+j*210,960,'#493128aa',1.5);
 for(let i=1;i<=7;i++){let q=i/7,yy=y+q*q*(960-y);L(0,yy,540,yy,'#4b322b',2);L(0,yy+2,540,yy+2,'#d3a47b44',1)}
}
function wall(col=P.burg){R(0,0,540,960,col);poly([[0,35],[55,68],[55,612],[0,660]],'#1c161b42');poly([[540,35],[485,68],[485,612],[540,660]],'#1c161b2e');L(55,68,55,612,'#d5a87344',2);L(485,68,485,612,'#231b1f77',3);for(let j=0;j<5;j++){let yy=90+j*110;L(0,yy,55,yy+8,'#e3bb8840',1);L(485,yy+8,540,yy,'#241a2077',1)}R(0,0,540,28,'#241b20');R(0,28,540,7,'#c99a66');R(0,35,540,2,'#d6af7a44');for(let i=0;i<5;i++){let x=18+i*112;R(x,72,100,550,'#ffffff05',5);L(x+8,80,x+8,612,'#e3c5a311',1);L(x+92,80,x+92,612,'#1c151822',1)}R(0,620,540,8,'#352729');R(0,628,540,4,'#b28a6b55')}
function rug(x,y,w=310){E(x,y,w/2,42,'#2c202180');E(x,y-2,w/2-4,38,'#825d52');E(x,y-2,w/2-15,30,'#ac8a6b');E(x,y-2,w/2-23,24,'#715249');for(let i=-3;i<=3;i++)C(x+i*30,y-2,2,'#d4b48a') }
function sofa(x=105,y=640,w=340){E(x+w/2,y+65,w/2+12,13,'#1c191a66');R(x,y-98,w,134,'#302728',18);R(x+7,y-90,w-14,103,'#8a6959',13);R(x+14,y-81,w/2-23,69,'#967566',10);R(x+w/2+7,y-81,w/2-23,69,'#957364',10);L(x+w/2,y-83,x+w/2,y+5,'#5c443e',2);
 for(let j=0;j<3;j++){let xx=x+30+j*(w-60)/2;C(xx,y-51,2,'#ba9983')}
 R(x+15,y-51,42,48,'#6c5150',7);R(x+20,y-46,32,38,'#a78369',6);R(x+w-57,y-51,42,48,'#6c5150',7);R(x+w-52,y-46,32,38,'#b08d71',6);
 R(x-8,y-8,w+16,42,'#58433e',9);R(x,y-8,w,8,'#b0937970',3);R(x+10,y+30,14,40,'#292224');R(x+w-24,y+30,14,40,'#292224') }
function chair(x,y){E(x,y+75,58,8,'#221d1d55');R(x-50,y-130,100,120,'#40312c',10);R(x-43,y-122,86,101,'#8e705b',7);for(let i=-1;i<=1;i++)L(x+i*18,y-116,x+i*18,y-25,'#bd9b7c44',1);R(x-58,y-20,116,22,'#61483d',5);R(x-53,y-20,106,5,'#bf9c7c66',3);L(x-45,y+4,x-45,y+75,'#342b2b',8);L(x+45,y+4,x+45,y+75,'#342b2b',8)}
function table(x,y,w=260){E(x,y+123,w*.45,10,'#21191955');L(x-w*.42,y+10,x-w*.42,y+120,'#382c29',8);L(x+w*.42,y+10,x+w*.42,y+120,'#382c29',8);R(x-w/2,y,w,13,'#3e2d2a',5);R(x-w/2+5,y-3,w-10,9,'#9a7556',4);L(x-w*.42,y+1,x+w*.4,y+1,'#d1aa8055',1)}
function cup(x,y){E(x,y+1,14,3,'#2c222044');R(x-10,y-20,20,22,'#e2d2b7',3);R(x-8,y-20,16,3,'#a38069',2);c.strokeStyle='#e2d2b7';c.lineWidth=3;c.beginPath();c.arc(x+11,y-11,5,-1.4,1.4);c.stroke()}
function books(x,y,n=5){for(let i=0;i<n;i++){let h=25+(i%3)*7;R(x+i*14,y-h,11,h,['#ac795c','#8b8d6e','#bf9a69','#6e7c76'][i%4],1);L(x+i*14+2,y-h+5,x+i*14+8,y-h+5,'#ddc4a055',1);L(x+i*14+2,y-5,x+i*14+8,y-5,'#ddc4a055',1)}}
function lamp(x,y){E(x,y+4,30,5,'#2c2422');R(x-4,y-95,8,95,'#ad8d61');R(x-2,y-93,2,90,'#e6c99588');poly([[x-27,y-95],[x+27,y-95],[x+17,y-121],[x-16,y-121]],'#3c302c');poly([[x-23,y-98],[x+23,y-98],[x+14,y-118],[x-13,y-118]],'#d5b57c');L(x-12,y-113,x-19,y-101,'#f0d5a888',1);C(x,y-123,2,'#caa376')}
function drapes(x,y,h){R(x-13,y-4,16,h,'#392a2d',5);R(x-10,y,8,h-7,'#725159',4);L(x-6,y+10,x-6,y+h-15,'#b98a8460',1)}
function pottery(x,y){E(x,y,17,4,'#281d1d55');R(x-12,y-24,24,24,'#ac795c',7);R(x-8,y-28,16,7,'#d2a17c',3);L(x-7,y-12,x+7,y-12,'#e0b58f88',1)}
function wallClock(x,y){C(x,y,24,'#2c2524');C(x,y,21,'#c7a67c');C(x,y,17,'#56423a');for(let i=0;i<12;i++){let a=i*Math.PI/6;C(x+14*Math.sin(a),y-14*Math.cos(a),.9,'#e5d3b1')}L(x,y,x+8,y-4,'#f0dfc1',1.5);L(x,y,x-3,y-10,'#f0dfc1',1.8)}
function living(){
 wall('#54343b');drawRoomDetails(c,'living');window3(30,145,165,220,'#a88e7b');drapes(30,145,220);drapes(203,145,220);frame(335,150);
 R(318,248,178,10,'#322729',2);books(328,248,5);pottery(445,247);R(467,218,16,29,'#8e9e87',3);
 panel(218,150,88,72,'#927c68','#3c2c2b');L(228,201,293,201,'#d9b99588',2);C(245,172,8,'#d4b080');poly([[229,195],[249,174],[267,194],[279,182],[295,195]],'#6c786d');
 floor(695);rug(270,785,420);sofa(75,640,385);table(270,770,170);cup(225,770);book(300,757);plant(505,700,.8);lamp(35,690);
}
function workroom(){
 wall('#405152');drawRoomDetails(c,'workroom');window3(45,140,165,205,'#aa8f76');drapes(45,140,205);frame(340,150);wallClock(275,195);
 R(322,321,174,11,'#302727',2);books(333,321,7);pottery(466,320);
 panel(26,408,117,116,'#65564b','#332b29');for(let j=0;j<3;j++){R(35,425+j*28,96,6,'#44372f');for(let k=0;k<6;k++){R(40+k*14,405+j*28,10,20,['#ac795c','#8b8d6e','#bf9a69','#6e7c76'][k%4],1);L(42+k*14,410+j*28,48+k*14,410+j*28,'#ddc4a077',1)}}
 floor(695);rug(270,798,410);table(275,685,355);R(205,599,130,77,'#282a2b',4);R(211,605,118,62,'#9fa9a1');R(215,609,110,54,'#869d9a');L(225,617,289,617,'#c8d6ca88',2);L(225,624,312,624,'#c8d6ca66',2);R(255,676,30,7,'#373333');R(225,680,100,7,'#ddd1b6',2);cup(143,685);lamp(430,685);plant(490,695,.7);
}
function cafe(){
 wall('#805046');drawRoomDetails(c,'cafe');window3(35,145,180,240,'#bd9e7c');window3(325,145,180,240,'#bf9f7c');drapes(35,145,240);drapes(505,145,240);
 panel(225,165,90,120,'#3c3934','#b5956f');for(let j=0;j<5;j++)L(242,191+j*17,297-(j%2)*15,191+j*17,'#d2c2a377',2);C(270,177,3,'#dec79e');
 for(let x of [125,420]){L(x,28,x,95,'#302726',4);E(x,99,28,11,'#302726');E(x,102,23,8,'#aa8155');C(x,105,6,'#e3c893')}
 R(14,450,105,10,'#352727');books(22,450,5);pottery(103,449);R(420,447,105,10,'#352727');pottery(445,446);books(465,446,4);
 floor(695);rug(272,797,400);chair(132,702);chair(411,702);E(272,690,107,21,'#553d32');E(272,685,101,16,'#af8863');L(272,690,272,786,'#40302b',12);E(272,787,55,9,'#40302b');cup(237,685);cup(302,685);plant(510,695,.65);
}
function office(){
 wall('#42585b');drawRoomDetails(c,'office');window3(345,130,160,225,'#a99b85');drapes(505,130,225);
 R(25,155,178,11,'#342a29',2);books(31,155,9);pottery(174,154);frame(230,150);
 panel(33,272,144,180,'#55463d','#302729');for(let j=0;j<3;j++){R(39,315+j*43,132,6,'#302729');books(44,315+j*43,8)}
 panel(200,270,117,103,'#9e7857','#4d3830');for(let j=0;j<3;j++){let x=210+j*33,y=285+(j%2)*13;R(x,y,24,32,'#e0c49c',2);C(x+12,y+2,2,'#805c4f');L(x+4,y+10,x+19,y+10,'#a78d72',1);L(x+4,y+16,x+17,y+16,'#a78d72',1)}
 floor(695);rug(258,800,380);table(250,675,330);file(290,657);cup(150,675);plant(495,695,.8);
}
function park(){
 R(0,0,540,960,'#a38d7c');C(406,117,35,'#ddba89');for(let i=0;i<7;i++){let x=i*85-20,h=135+(i%3)*36;R(x,425-h,75,h,['#756965','#89766c','#988073'][i%3]);R(x+3,425-h+7,69,4,'#b3947e');for(let j=0;j<3;j++)for(let k=0;k<4;k++)R(x+10+j*18,425-h+20+k*23,8,12,'#d8ba9177',1)}
 R(0,430,540,530,'#747666');for(let j=0;j<7;j++){let x=j*90;R(x-7,325,14,215,'#58463f',3);for(let k=0;k<4;k++)E(x+(k-1.5)*18,340-(k%2)*17,31,49,k%2?'#667862':'#829076');L(x,375,x,500,'#b7ab8b44',1)}
 // A distant iron fence and flowering border make the exterior recognizable.
 for(let x=0;x<=540;x+=28){L(x,487,x,560,'#514e43',3);C(x,486,2,'#c7af85')}L(0,500,540,500,'#514e43',4);L(0,550,540,550,'#514e43',4);
 for(let j=0;j<14;j++){let x=j*42-3;E(x,600,33,20,j%2?'#63725d':'#7d866b');C(x+4,594,2,'#d4b890');C(x-14,600,2,'#c79480')}
 R(0,700,540,120,'#b3a185');L(0,702,540,702,'#5a544a',4);for(let j=0;j<8;j++)L(j*78-20,723,j*78+30,818,'#7d796a55',1);
 R(32,635,130,13,'#5b4335',3);R(37,600,120,30,'#8f6d53',3);for(let i=0;i<4;i++)L(40,607+i*7,153,607+i*7,'#bd95734c',1);L(50,648,50,691,'#554238',6);L(145,648,145,691,'#554238',6);
 L(498,443,498,663,'#443c36',6);R(485,432,26,20,'#473d36',3);R(490,435,16,13,'#dfbc85',3);plant(490,695,.65);
}
function abstract(){R(0,0,540,960,'#2d2328');R(35,70,470,730,'#74505a',10);R(40,75,460,720,'#493039',6);for(let i=0;i<12;i++)L(42,100+i*57,498,100+i*57,'#ffffff09',1);c.strokeStyle='#caa7772b';c.lineWidth=2;c.beginPath();c.arc(270,380,175,0,Math.PI*2);c.stroke();c.beginPath();c.arc(270,380,155,0,Math.PI*2);c.stroke();for(let i=0;i<8;i++){let a=i*Math.PI/4;C(270+165*Math.cos(a),380+165*Math.sin(a),2,'#caa77766')}}

// Environments are separate painted depth planes. Camera drift creates modest parallax
// against the independently positioned character and prop rig (not full 3D geometry).
function backPlane(draw){c.save();c.translate(270+depthMotion*3.2,480-depthMotion*.7);c.scale(1.018,1.018);c.translate(-270,-480);draw();let shade=c.createRadialGradient(245,450,160,270,460,650);shade.addColorStop(0,'#f0ca9408');shade.addColorStop(1,'#140d153a');R(-5,-5,550,970,shade);c.restore()}
const livingBack=living,workroomBack=workroom,cafeBack=cafe,officeBack=office,parkBack=park,abstractBack=abstract;
living=()=>backPlane(livingBack);workroom=()=>backPlane(workroomBack);cafe=()=>backPlane(cafeBack);office=()=>backPlane(officeBack);park=()=>backPlane(parkBack);abstract=()=>backPlane(abstractBack);

function clock(x,y,time=0){C(x,y,26,'#c5a572');C(x,y,22,'#3b3030');for(let i=0;i<12;i++){let a=i*Math.PI/6;C(x+18*Math.sin(a),y-18*Math.cos(a),1.2,'#e5d4b5')}L(x,y,x+13*Math.sin(time),y-13*Math.cos(time),'#e4d4b6',2);L(x,y,x+8*Math.sin(time*.13+.8),y-8*Math.cos(time*.13+.8),'#e4d4b6',3);C(x,y,2,'#e4d4b6')}
function bigPhone(x,y,scale=1,notice=false){c.save();c.translate(x,y);c.scale(scale,scale);R(-63,-118,126,236,'#171a1c',18);R(-55,-104,110,205,'#c1c8bc',10);R(-18,-111,36,5,'#6a7270',3);R(-43,-75,78,16,'#a3b1a8',5);R(-43,-45,65,25,'#e0ddc9',6);R(-22,-10,65,25,'#d4bc8d',6);if(notice){R(-47,28,94,32,'#e8d7b7',8);C(-36,44,5,'#bb966b');L(-26,42,30,42,'#b5a68e',3);L(-26,48,13,48,'#c2b69f',2)}c.restore()}
function thought(x,y,kind,alpha=1){c.save();c.globalAlpha=alpha;C(x,y,33,'#ead8b9');C(x-23,y+28,5,'#ead8b9');C(x-32,y+38,3,'#ead8b9');if(kind==='heart')heart(x,y,14,'#9a5b57');if(kind==='phone')phone(x,y,false);if(kind==='file')file(x,y);if(kind==='question')label('?',x,y+2,27,'#765e50');c.restore()}
function heart(x,y,s,col){c.fillStyle=col;c.beginPath();c.moveTo(x,y+s*.7);c.bezierCurveTo(x-s*1.7,y-s*.35,x-s*.65,y-s*1.15,x,y-s*.35);c.bezierCurveTo(x+s*.65,y-s*1.15,x+s*1.7,y-s*.35,x,y+s*.7);c.fill()}
function label(str,x,y,size,col=P.paper){c.font=`700 ${size}px NotoDeva, sans-serif`;c.fillStyle=col;c.textBaseline='middle';c.textAlign='center';c.fillText(str,x,y)}
function handIcon(x,y){c.save();c.translate(x,y);c.rotate(-.32);R(-10,-10,20,38,'#d0a67e',7);for(let j=0;j<4;j++)R(-10+j*5,-31-(j%2)*4,4,27,'#d0a67e',2);R(-19,-9,13,5,'#d0a67e',3);c.restore()}
function eyeIcon(x,y){c.strokeStyle='#d1ad7b';c.lineWidth=4;c.beginPath();c.moveTo(x-30,y);c.quadraticCurveTo(x,y-28,x+30,y);c.quadraticCurveTo(x,y+28,x-30,y);c.stroke();C(x,y,8,'#d1ad7b')}
function worker(u,respond=false){if(respond){person(265,785,'A',{prop:'phone',R:[20,-150],L:[-4,-148],look:1});return;}let x=275+4*Math.sin(u*7);person(265,785,'A',{R:[x-265,-102],L:[-20,-102],look:-2});book(265,681);L(x,682,x+8,669,'#e8d0a4',3);C(x,683,6,'#19191c')}
function talkA(x,y,opts={}){person(x,y,'A',{...opts,speaking:true,R:opts.R||[65,-153+8*Math.sin((opts.time||0)*3)],look:3})}
function talkB(x,y,opts={}){person(x,y,'B',{...opts,speaking:true,L:opts.L||[-65,-150+8*Math.sin((opts.time||0)*3)],look:-3})}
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
 person(190,735,'A',{sit:true,speaking:u>0.4&&u<3.8,L:[-45,-115],R:[65,-150+8*Math.sin(u*2)],look:3,mood:u>4?'sad':undefined,blink:Math.sin(u*1.7)>0.995});
 person(345,735,'B',{sit:true,prop:'phone',mood:'neutral',R:[12,-146+3*Math.sin(u*2)],L:[-5,-146],look:-2,blink:Math.sin(u*1.9)>0.996});
 }else if(mode==='leaving'){
 let k=ramp(u,.3,1.0),walk=ramp(u,1.0,4.4);if(walk<.99)person(190-260*walk,735,'A',{sit:1-k,moving:walk>0,walk:u*8,mood:'sad',look:walk>0?-3:3});
 person(345,735,'B',{sit:true,prop:'phone',mood:'neutral',R:[12,-146],L:[-5,-146],look:u>5?-3:0});
 }else if(mode==='empty')person(345,735,'B',{sit:true,prop:'phone',mood:'neutral',R:[12,-146],look:-3});}
function drawScene(id,u,d){let q,cut;
 switch(id){
 case 'taken':roomPair(u,'opening');break;
 case 'message':if(u<2.5){workroom();person(265,785,'A',{prop:'phone',R:[8,-155],L:[-3+4*Math.sin(u*5),-150],look:2});}else if(u<5.7){living();bigPhone(275,460,1.18,true);clock(450,180,(u-2.5)*2);person(420,750,'B',{sit:true,prop:'phone',R:[5,-145],look:-3,scale:.65});}else{workroom();worker(u);phone(390,662,false);clock(445,170,u*.4)}break;
 case 'absence':roomPair(u,u<5.1?'leaving':'empty');break;
 case 'scarcity':drawScarcityLab(c,u);break;
 case 'constant':if(u<2.7){cafe();talkB(390,760,{sit:true,time:u});person(150,760,'A',{sit:true,look:3});}else if(u<5.4){office();person(184,766,'A',{R:[75,-150],look:3});person(320,766,'B',{prop:'file',R:[-56,-145],look:-3});}else{workroom();person(260,778,'A',{prop:'phone',R:[10,-150],L:[-5,-150]});thought(415,390,'phone')}break;
 case 'cafe':cafe();person(140,760,'A',{sit:true,speaking:u<2.8,R:[68,-150+8*Math.sin(u*2)],look:3,mood:'sad'});person(398,760,'B',{sit:true,prop:'phone',R:[10,-150],look:-2});break;
 case 'initiate':if(u<1.7){workroom();person(260,782,'A',{prop:'phone',R:[10,-150],L:[-6+4*Math.sin(u*6),-151]});}else if(u<3.3){cafe();talkB(390,760,{sit:true,time:u});person(140,760,'A',{sit:true,look:3});}else{office();person(180,765,'A',{R:[75,-150]});person(320,765,'B',{prop:'file',R:[-55,-150]})}break;
 case 'habit':office();q=ramp(u,.3,1.2);person(180,765,'A',{R:[mix(35,75,q),-147],mood:u>2?'sad':undefined,look:3});let bx=320+130*ramp(u,2.7,4);person(bx,765,'B',{R:[-62,-147],look:-3,mood:'neutral',moving:u>2.7,walk:u*9});if(u<3.0){file(mix(bx-49,268,ramp(u,1,2)),603);C(u<1.5?bx-62:255,618,6,'#19191c')}break;
 case 'busy':workroom();worker(u);phone(390,662,u>1);break;
 case 'empty':roomPair(u,'empty');break;
 case 'difference':abstract();R(266,180,8,510,'#c8a978');person(150,745,'A',{scale:.72,look:3});talkB(230,745,{scale:.72,time:u});person(350,745,'A',{scale:.72,mood:'sad',look:3});person(430,745,'B',{scale:.72,prop:'file',R:[-60,-140],look:-3});label('?',270,340,40,'#e0c291');break;
 case 'valuing':if(u<1.8){living();person(350,735,'B',{sit:true,prop:'phone',R:[10,-145],look:-2});thought(160,390,'heart',ramp(u,.4,1));}else{cafe();talkB(400,760,{sit:true,time:u});person(140,760,'A',{sit:true,look:3,mood:'sad'});}break;
 case 'convenience':office();person(345,770,'B',{prop:'phone',R:[10,-155],look:-2});file(205,657);if(u>1&&u<3.5)thought(140,390,u<2?'file':u<2.8?'heart':'phone',.9);break;
 case 'needs':abstract();person(130,755,'A',{mood:'sad',look:3,scale:.95});person(396,755,'B',{L:[-80,-175],look:-3,scale:.95});if(u>.2)eyeIcon(205,285);if(u>1.6)handIcon(275,285);if(u>3)clock(345,285,u*.3);L(270,410,270,700,'#b89d7455',3);break;
 case 'behaviour':cafe();person(145,760,'A',{sit:true,look:3,mood:'neutral'});q=ramp(u,.2,1.4);if(u<1.3)person(470-70*q,760,'B',{sit:ramp(u,.8,1.3),moving:u<.8,walk:u*8,look:-3,mood:'neutral'});else if(u>3.4)person(400,760,'B',{sit:true,L:[-75,-142],look:-3,mood:'neutral'});else talkB(400,760,{sit:true,time:u,look:-3});break;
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
// The edit uses the old storyboard clock but plays at 1.2× rather than 1.15×.
function render(outputTime){
 let t=Math.max(0,Math.min(133.999999,outputTime*1.2/1.15));
 frameTime=t;
 let ch=timeline.find(v=>t>=v[0]&&t<v[1])||timeline.at(-1),[start,end,id]=ch,u=t-start,d=end-start;
 sceneId=id;sceneU=u;depthMotion=(id==='taken'||id==='loop')?0:Math.sin(Math.min(u,d)*.65);
 c.setTransform(2,0,0,2,0,0);R(0,0,540,960,'#2a2023');
 let shot=shotFor(id,u);
 c.save();c.translate(270,480);c.scale(shot.z,shot.z);c.translate(-shot.x,-shot.y);
 drawScene(id,u,d);c.restore();
 foreground(c,shot.foreground);grade(c);
 if(captions[id])caption(captions[id],Math.min(1,u/.35,(end-t)/.35));
}
window.setT=render;window.renderSafe=async t=>{render(t);return true};render(0);window.ready=true;
