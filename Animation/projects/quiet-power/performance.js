/* Blocking and acting for each shot. A is the rapid speaker (charcoal accent),
 * B listens (olive accent, stubble), and C is a coworker (terracotta accent).
 * Mouth motion is illustrative; the Hindi VO is narration, not character dialogue.
 */
import {drawStickFigure} from './characters.js';
const ink='#252326',paper='#ecdcc3',gold='#d2af79';
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
function R(c,x,y,w,h,col,r=0){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function E(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
function L(c,x,y,X,Y,col=ink,w=3){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function phone(c,x,y,notice=false){R(c,x-11,y-22,22,45,ink,4);R(c,x-8,y-18,16,33,'#cbdad0',2);L(c,x-5,y-7,x+5,y-7,'#859c92',1);L(c,x-5,y-2,x+3,y-2,'#859c92',1);if(notice)R(c,x-6,y+3,12,7,gold,2)}
function book(c,x,y){R(c,x-23,y-15,46,30,'#765a4a',3);R(c,x-20,y-12,40,24,paper,1);L(c,x,y-11,x,y+10,'#b49e81',1)}
function file(c,x,y){R(c,x-18,y-20,36,38,'#b8936a',3);R(c,x-15,y-16,30,29,paper,2);L(c,x-10,y-8,x+9,y-8,'#9e8d78',1)}
function person(c,x,y,who,opt,t){drawStickFigure(c,x,y,who,opt,t,{phone:(x,y,n)=>phone(c,x,y,n),book:(x,y)=>book(c,x,y),file:(x,y)=>file(c,x,y)})}
function bubble(c,x,y,w=86,h=47,alpha=1){
 c.save();c.globalAlpha=alpha;R(c,x,y,w,h,ink,13);R(c,x+3,y+3,w-6,h-6,paper,10);
 c.fillStyle=paper;c.beginPath();c.moveTo(x+20,y+h-3);c.lineTo(x+11,y+h+12);c.lineTo(x+37,y+h-3);c.closePath();c.fill();
 for(let i=0;i<3;i++)L(c,x+14,y+14+i*9,x+w-14-(i%2)*13,y+14+i*9,'#a18f7c',2);c.restore();
}
function thoughts(c,x,y,t){
 E(c,x,y,34,28,'#ead9ba');E(c,x-25,y+30,5,5,'#ead9ba');E(c,x-36,y+39,3,3,'#ead9ba');
 L(c,x-14,y-6,x+14,y-6,'#a48f75',2);L(c,x-14,y+2,x+8,y+2,'#a48f75',2);L(c,x-14,y+10,x+3,y+10,'#a48f75',2);
}
function plan(c,x,y){
 R(c,x-55,y-40,110,80,ink,5);R(c,x-51,y-36,102,72,'#e9ddc2',3);
 E(c,x-27,y,9,9,'#b17b67');E(c,x+25,y,9,9,'#849c86');
 L(c,x-14,y,x+10,y,'#a58b6d',3);L(c,x+8,y-6,x+15,y,'#a58b6d',3);L(c,x+8,y+6,x+15,y,'#a58b6d',3);
}
function paired(c,t,{talkA=false,talkB=false,sit=false,phoneA=false,phoneB=false,sadA=false}={}){
 person(c,155,765,'A',{sit,speaking:talkA,look:3,mood:sadA?'sad':undefined,
  R:phoneA?[10,-149]:talkA?[70,-155+7*Math.sin(t*3)]:[42,-118],
  L:phoneA?[-8+3*Math.sin(t*7),-150]:[-42,-118],prop:phoneA?'phone':undefined},t);
 person(c,385,765,'B',{sit,speaking:talkB,look:-3,mood:talkB?undefined:'neutral',
  L:talkB?[-70,-153+6*Math.sin(t*2.5)]:[-40,-119],
  R:phoneB?[10,-145]:[42,-119],prop:phoneB?'phone':undefined},t);
}
export function drawPerformance(c,shot,time){
 const t=time-shot.start,d=shot.endTime-shot.start,p=Math.max(0,Math.min(1,t/d)),u=smooth(p);
 switch(shot.action){
  case 'hook':paired(c,time,{talkA:true,sit:true});bubble(c,80,350,95,48,.72);break;
  case 'overExplain':paired(c,time,{talkA:true,sit:true});bubble(c,65,340,100,52,.86);bubble(c,150,375,85,44,.72);bubble(c,31,405,82,42,.6);break;
  case 'listen':if(shot.clip===1)person(c,270,746,'C',{scale:.74,look:3,mood:'neutral'},time);paired(c,time,{talkA:true,sit:true});bubble(c,67,348,95,48,.76);break;
  case 'question':person(c,270,765,'B',{look:-2,mood:'neutral'},time);thoughts(c,355,360,t);break;
  case 'clarity':person(c,175,765,'A',{look:3,mood:'neutral'},time);person(c,380,765,'B',{look:-3,R:[-55,-150]},time);plan(c,270,380);break;
  case 'noise':person(c,270,746,'C',{scale:.74,look:3,mood:'neutral'},time);paired(c,time,{talkA:true});bubble(c,45,340,105,48);bubble(c,130,395,110,47,.8);bubble(c,50,455,90,43,.62);break;
  case 'think':person(c,260+30*u,765,shot.clip===7?'A':'B',{moving:p<.65,walk:time*7,look:2,mood:'neutral'},time);if(p>.5)thoughts(c,360,380,t);break;
  case 'clearAnswer':person(c,265,765,'B',{speaking:true,R:[65,-155],look:2},time);plan(c,375,365);break;
  case 'meeting':person(c,270,746,'C',{scale:.74,look:2,mood:'neutral'},time);paired(c,time,{talkA:true,sit:true});break;
  case 'interrupt':person(c,270,746,'C',{scale:.74,speaking:p<.35,look:-2},time);paired(c,time,{talkA:true,sit:true});bubble(c,62,355,100,50);bubble(c,145,400,92,46,.8);break;
  case 'meetingListen':person(c,270,746,'C',{scale:.74,look:-2,mood:'neutral'},time);paired(c,time,{talkA:true,sit:true});break;
  case 'solution':person(c,270,746,'C',{scale:.74,look:3},time);paired(c,time,{talkB:true,sit:true});plan(c,270,365);break;
  case 'agree':person(c,270,746,'C',{scale:.74,look:3},time);paired(c,time,{talkB:true,sit:true});plan(c,270,365);break;
  case 'homeTalk':paired(c,time,{talkA:true,sit:true,phoneB:true});break;
  case 'reply':paired(c,time,{phoneA:true,sit:true,sadA:true});bubble(c,70,360,100,48,.8);bubble(c,130,410,84,40,.6);break;
  case 'pause':person(c,250+30*u,765,'B',{prop:'phone',R:[mix(10,38,u),mix(-150,-110,u)],look:mix(0,3,u),moving:p<.55,walk:time*7,mood:'neutral'},time);break;
  case 'balance':paired(c,time,{talkB:p>.5});bubble(c,300,350,85,42,.75);break;
  case 'boundary':person(c,175,765,'A',{prop:'phone',R:[mix(10,40,u),mix(-150,-112,u)],moving:p>.35,walk:time*7,look:3,mood:'neutral'},time);person(c,380,765,'B',{L:[-55,-155],look:-3,mood:'neutral'},time);break;
  case 'choice':person(c,270,765,'A',{look:0,mood:'neutral'},time);bubble(c,115,350,95,45,.65*(1-u));thoughts(c,375,372,t);break;
  default:throw Error('Unknown performance action: '+shot.action);
 }
}
