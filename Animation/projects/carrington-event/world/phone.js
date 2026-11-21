import {T,group,box,ball,tube,segment,material,C} from './common.js';
/** A single-sided screen inset in a bevelled solid case. No front/back overlap.
 * UI distinguishes passive GNSS position uncertainty from cell/data loss. */
export function makePhone(parent,position=[0,0,0],scale=1){
 const root=group(parent,position);root.scale.setScalar(scale);
 const w=1.2,h=2.5,r=.16,shape=new T.Shape();
 shape.moveTo(-w/2+r,-h/2);shape.lineTo(w/2-r,-h/2);shape.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);
 shape.lineTo(w/2,h/2-r);shape.quadraticCurveTo(w/2,h/2,w/2-r,h/2);
 shape.lineTo(-w/2+r,h/2);shape.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);
 shape.lineTo(-w/2,-h/2+r);shape.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
 const geometry=new T.ExtrudeGeometry(shape,{depth:.105,bevelEnabled:true,bevelThickness:.025,bevelSize:.025,bevelSegments:3,steps:1});
 const shell=new T.Mesh(geometry,material(0x152832));root.add(shell);
 const canvas=document.createElement('canvas');canvas.width=480;canvas.height=960;
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
 const screen=new T.Mesh(new T.PlaneGeometry(1.09,2.23),new T.MeshBasicMaterial({map:texture}));screen.position.set(0,-.015,.135);root.add(screen);
 box(root,0x0a161c,[0,1.17,.14],[.26,.035,.012]);ball(root,0x425e69,[.25,1.17,.14],[.024,.024,.01]);
 box(root,0x84969b,[.626,.49,.05],[.035,.29,.06]);box(root,0x84969b,[-.626,.6,.05],[.035,.38,.06]);
 const ctx=canvas.getContext('2d');let last='';
 return {root,screen,update(t,{uncertain=false,offline=false}={}){
  const tick=Math.floor(t*3)+':'+uncertain+':'+offline;if(tick===last)return;last=tick;
  ctx.fillStyle='#d9e5dc';ctx.fillRect(0,0,480,960);
  ctx.fillStyle='#122d3d';ctx.fillRect(0,0,480,175);ctx.fillStyle='#e6f1ee';ctx.font='22px sans-serif';ctx.fillText('09:41',26,34);
  for(let i=0;i<4;i++)ctx.fillRect(335+i*12,34-i*5,7,9+i*5);
  ctx.strokeStyle='#d8ece5';ctx.strokeRect(405,15,42,20);ctx.fillStyle='#b9e9cc';ctx.fillRect(408,18,32,14);
  ctx.fillStyle='#ffffff';ctx.font='bold 39px sans-serif';ctx.fillText('Navigation',28,101);
  ctx.fillStyle=uncertain?'#ffd493':'#98e4d0';ctx.font='24px sans-serif';ctx.fillText(uncertain?'GNSS accuracy reduced':'GNSS position available',28,144);
  ctx.fillStyle='#a9c9c4';ctx.beginPath();ctx.moveTo(330,175);ctx.bezierCurveTo(220,400,420,590,280,820);ctx.lineTo(480,820);ctx.lineTo(480,175);ctx.fill();
  ctx.strokeStyle='#f6f5e8';ctx.lineWidth=18;
  for(let x=-100;x<600;x+=110){ctx.beginPath();ctx.moveTo(x,175);ctx.lineTo(x+120,820);ctx.stroke();}
  for(let y=230;y<820;y+=115){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(480,y-35);ctx.stroke();}
  ctx.strokeStyle='#6d8b8c';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(0,810);ctx.lineTo(480,810);ctx.stroke();
  ctx.strokeStyle='#3677a1';ctx.lineWidth=11;ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(120,700);ctx.lineTo(99,585);ctx.lineTo(220,578);ctx.lineTo(200,455);ctx.lineTo(320,446);ctx.stroke();
  const px=uncertain?132+Math.sin(t*.4)*20:120,py=uncertain?674+Math.cos(t*.4)*18:700;
  ctx.fillStyle=uncertain?'rgba(215,145,65,.22)':'rgba(56,133,174,.15)';ctx.beginPath();ctx.arc(px,py,uncertain?90:23,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=uncertain?'#b56832':'#317ba6';ctx.strokeStyle='white';ctx.lineWidth=5;ctx.beginPath();ctx.arc(px,py,12,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle='#233f4a';ctx.fillRect(0,825,480,135);ctx.fillStyle='#f1eee0';ctx.font='26px sans-serif';ctx.fillText(uncertain?'Position estimate uncertain':'Route guidance',25,868);
  ctx.font='22px sans-serif';ctx.fillStyle='#b9d7d4';ctx.fillText(offline?'Cell data unavailable':'GNSS receive-only signals',25,912);
  texture.needsUpdate=true;
 }};
}
