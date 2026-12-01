// Procedural editorial graphics over the continuous 3D world. These are
// conceptual diagrams, not literal black-hole interiors or GR simulations.
export function createGraphics(canvas){
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 const colors={white:'#edf6ff',muted:'#9ab3c9',blue:'#82d8ff',gold:'#f2bf82',red:'#ff8d72'};
 function line(x1,y1,x2,y2,color=colors.blue,width=2){ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
 function circle(x,y,r,color=colors.blue,width=2){ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();}
 function arrow(x1,y1,x2,y2,color=colors.blue){line(x1,y1,x2,y2,color,2);const a=Math.atan2(y2-y1,x2-x1);line(x2,y2,x2-8*Math.cos(a-.5),y2-8*Math.sin(a-.5),color,2);line(x2,y2,x2-8*Math.cos(a+.5),y2-8*Math.sin(a+.5),color,2);}
 function box(x,y,width,height){ctx.fillStyle='rgba(4,11,22,.82)';ctx.fillRect(x,y,width,height);ctx.strokeStyle='rgba(142,190,216,.38)';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,width-1,height-1);}
 function small(text,x,y,color=colors.muted){ctx.fillStyle=color;ctx.font='600 13px system-ui';ctx.textAlign='left';ctx.fillText(text,x,y);}
 function captionWrap(text,x,y,maxWidth){ctx.fillStyle=colors.white;ctx.font='700 23px system-ui';ctx.textAlign='left';const words=text.split(' ');let current='',rows=[];for(const word of words){let next=current?current+' '+word:word;if(current&&ctx.measureText(next).width>maxWidth){rows.push(current);current=word;}else current=next;}if(current)rows.push(current);rows.slice(0,2).forEach((s,i)=>ctx.fillText(s,x,y+29*i));}
 function arrowLabel(){small('ILLUSTRATION · NOT TO SCALE',w-271,48,colors.muted);}
 return function draw(t,beat,interior=0,alpha=1){
  ctx.clearRect(0,0,w,h);if(!beat)return;
  // When the narration moves past the horizon, transition to an explicitly
  // schematic coordinate grid. This does not claim a real interior view.
  if(interior>.001){ctx.save();ctx.globalAlpha=interior;ctx.fillStyle='rgba(2,8,18,.78)';ctx.fillRect(0,0,w,h);const glow=ctx.createRadialGradient(w*.52,h*.44,5,w*.52,h*.44,w*.6);glow.addColorStop(0,'rgba(75,130,180,.20)');glow.addColorStop(1,'rgba(2,7,17,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);ctx.strokeStyle='rgba(112,194,236,.14)';ctx.lineWidth=1;const drift=(t*.035)%1;for(let n=0;n<13;n++){const x=w*(n-6)/10;ctx.beginPath();ctx.moveTo(w*.52,h*.43);ctx.quadraticCurveTo(w*.52+x*.45,h*.7,w*.52+x*2,h*1.25);ctx.stroke();}for(let n=1;n<8;n++){const scale=(n+drift)/8;ctx.beginPath();ctx.ellipse(w*.52,h*.43,w*.65*scale,h*.33*scale,0,0,Math.PI*2);ctx.stroke();}small('SCHEMATIC · INTERIOR PHYSICS UNCERTAIN',26,35,colors.blue);ctx.restore();}
  const fade=Math.min(1,Math.max(0,(t-beat.start)/.45))*Math.min(1,Math.max(0,(beat.end-t)/.4));ctx.save();ctx.globalAlpha=fade*alpha;
  // Editorial lower-third avoids both the center of the world and GUI.
  ctx.fillStyle='rgba(3,10,20,.80)';ctx.fillRect(26,h-118,535,90);ctx.fillStyle=colors.gold;ctx.fillRect(26,h-118,4,90);
  small('FIELD NOTES  /  CONCEPTUAL VISUALIZATION',43,h-94,colors.gold);captionWrap(beat.text,43,h-68,500);
  const mode=beat.view;if(!['lens','horizon','clock','tidal','compare','concept','future','information','radiation','observer'].includes(mode)){ctx.restore();return;}
  const x=w-289,y=65;box(x,y,250,144);arrowLabel();ctx.save();ctx.translate(x,y);
  if(mode==='lens'){
   small('LIGHT PATHS BEND',14,22);circle(125,78,24,colors.gold,2);
   for(let i=-1;i<=1;i++){ctx.beginPath();ctx.strokeStyle=colors.blue;ctx.lineWidth=1.5;ctx.moveTo(12,78+i*28);ctx.bezierCurveTo(68,78+i*28,79,78+i*47,112,78+i*31);ctx.moveTo(138,78+i*31);ctx.bezierCurveTo(171,78+i*47,182,78+i*28,238,78+i*28);ctx.stroke();}
  }else if(mode==='horizon'){
   small('EVENT HORIZON',14,22);circle(126,82,43,colors.gold,2);circle(126,82,28,'rgba(150,190,220,.4)',1);arrow(32,82,80,82);arrow(171,82,137,82,colors.red);small('BOUNDARY · NO SOLID WALL',28,132);
  }else if(mode==='clock'||mode==='observer'){
   small('DIFFERENT PERSPECTIVES',14,22);for(const [cx,txt,speed] of [[67,'DISTANT',.3],[182,'ON BOARD',1]]){circle(cx,74,31,colors.blue,2);line(cx,74,cx+15*Math.sin(t*speed),74-15*Math.cos(t*speed),colors.gold,2);line(cx,74,cx+21*Math.sin(t*speed*.18),74-21*Math.cos(t*speed*.18),colors.white,2);small(txt,cx-28,124);}
  }else if(mode==='tidal'){
   small('DIFFERENTIAL GRAVITY',14,22);circle(126,48,10,colors.white,2);line(126,58,126,100,colors.white,5);line(126,72,107,91,colors.white,3);line(126,72,145,91,colors.white,3);line(126,100,115,119,colors.white,3);line(126,100,137,119,colors.white,3);arrow(64,68,91,68,colors.gold);arrow(187,68,160,68,colors.gold);arrow(126,36,126,27,colors.red);arrow(126,118,126,137,colors.red);
  }else if(mode==='compare'){
   small('TIDES AT THE HORIZON',14,22);circle(64,78,16,colors.gold,2);circle(179,78,37,colors.blue,2);small('SMALLER',29,127);small('SUPERMASSIVE',139,127);
  }else if(mode==='concept'){
   small('CLASSICAL THEORY',14,22);for(let i=0;i<5;i++){const px=23+i*48;line(px,42,125+(px-125)*.22,111,colors.blue,1);}line(23,42,227,42,colors.blue,1);circle(125,112,7,colors.red,2);small('UNKNOWN REGIME',65,136,colors.gold);
  }else if(mode==='future'){
   small('ONLY LIGHT THAT CAN REACH YOU',14,22);circle(52,82,10,colors.blue,2);circle(197,82,13,colors.gold,2);arrow(68,82,177,82,colors.blue);line(88,48,160,113,'rgba(242,191,130,.35)',1);line(88,113,160,48,'rgba(242,191,130,.35)',1);
  }else if(mode==='information'){
   small('INFORMATION PARADOX',14,22);for(let j=0;j<12;j++){let x=35+(j%4)*18,y=50+Math.floor(j/4)*18;ctx.fillStyle=j%3?colors.blue:colors.gold;ctx.fillRect(x,y,7,7);}arrow(112,80,156,80,colors.gold);circle(188,80,27,colors.gold,2);small('OPEN QUESTION',132,129);
  }else if(mode==='radiation'){
   small('HAWKING RADIATION',14,22);circle(66,78,29,colors.gold,2);arrow(104,68,162,48,colors.blue);arrow(105,88,164,108,colors.blue);circle(182,43,5,colors.blue,2);circle(187,113,5,colors.blue,2);small('NOT DIRECTLY OBSERVED',29,134);
  }
  ctx.restore();ctx.restore();
 };
}
