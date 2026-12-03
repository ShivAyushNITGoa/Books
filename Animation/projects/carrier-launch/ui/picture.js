export function picture(ctx,n){
 const cream='#fff3dc',cyan='#b5e7ef',gold='#ffc88e';
 function text(s,x,y,size=24,color=cream,align='left'){ctx.font=`750 ${size}px Film,sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(s,x,y);}
 function pill(s,x,y,color=cyan){ctx.font='650 15px Film';const w=ctx.measureText(s).width+26;ctx.fillStyle='rgba(7,30,46,.88)';ctx.beginPath();ctx.roundRect(x,y-18,w,36,18);ctx.fill();text(s,x+13,y,15,color);}
 function wrap(s,max,size){ctx.font=`750 ${size}px Film`;const lines=[];let line='';for(const w of s.split(' ')){if(line&&ctx.measureText(line+' '+w).width>max){lines.push(line);line=w;}else line+=(line?' ':'')+w;}if(line)lines.push(line);return lines;}
 return function draw(t,d,{width,height,captions=true,pose={}}){ctx.save();ctx.scale(width/540,height/960);
 const shade=ctx.createLinearGradient(0,690,0,950);shade.addColorStop(0,'rgba(3,21,34,0)');shade.addColorStop(1,'rgba(3,21,34,.42)');ctx.fillStyle=shade;ctx.fillRect(0,690,540,270);
 if(d.cue==='opening'){text("WHERE’S THE",38,125,33);text('RUNWAY?',38,166,40);}
 if(d.cue==='scale')pill('A few hundred metres of deck',38,125);
 if(d.cue==='catapult'){text('CATAPULT',38,125,37);pill('Deck launch system',38,170);}
 if(d.cue==='bar'||d.cue==='lock'){
  pill(d.cue==='lock'?'Locked onto the shuttle':'Nose-gear launch bar',38,170,gold);
  pill('Deck shuttle',315,590,cyan);
 }
 if(d.cue==='launch')pill('Launch · slowed for clarity',38,125,gold);
 if(d.cue==='analogy'){pill('Slingshot analogy',38,125,gold);text('Not an elastic-cable mechanism',38,670,16,cyan);}
 if(d.cue==='ski'){pill('SKI-JUMP',38,125,gold);text('No catapult on this carrier',38,170,17,cream);}
 if(d.cue==='ramp')pill('Upward-curving deck',38,125,gold);
 if(d.cue==='rampLaunch'||d.cue==='rampLift'){pill('Own engine thrust + ramp',38,125,gold);text('Ramp redirects the takeoff path',38,670,16,cyan);}
 if(d.cue==='heading'){pill('Bow turns into the wind',38,125,cyan);text('Oncoming airflow',38,665,17,cyan);}
 if(d.cue==='airflow'){pill('Relative airflow',38,125,cyan);pill('Lift ↑',365,255,gold);}
 if(d.cue==='ending'&&t>88.3)pill('RUNWAY AT SEA',38,125,gold);
 if(captions){const c=n.captions.find(c=>t>=c.start&&t<c.end);if(c){const lines=wrap(c.text,403,27),h=lines.length*33+20,y=785-h/2;ctx.fillStyle='rgba(5,25,39,.90)';ctx.beginPath();ctx.roundRect(33,y,434,h,12);ctx.fill();lines.forEach((s,i)=>text(s,250,y+26+i*33,27,cream,'center'));}}
 ctx.restore();};
}
