import{smooth}from'../direction.js';
export function picture(ctx,narration){
 const cream='#fff4dc',blue='#ade8fa',orange='#f7b486';
 function text(value,x,y,size=24,color=cream,weight=750,align='left'){ctx.font=`${weight} ${size}px Film,sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(value,x,y);}
 function label(value,y,color=blue){text(value,38,y,12,color,700);}
 function heading(lines,y,size=42,color=cream){lines.forEach((l,i)=>text(l,38,y+i*size*1.05,size,color,800));}
 function pill(value,x,y,color=cream,bg='#153c51'){ctx.font='700 12px Film';const w=ctx.measureText(value).width+24;ctx.fillStyle=bg;ctx.beginPath();ctx.roundRect(x,y-14,w,28,14);ctx.fill();text(value,x+12,y,12,color,700);}
 function wrap(value,max,size){ctx.font=`750 ${size}px Film`;const lines=[];let s='';for(const w of value.split(' ')){if(ctx.measureText((s?s+' ':'')+w).width>max&&s){lines.push(s);s=w;}else s+=(s?' ':'')+w;}if(s)lines.push(s);return lines;}
 return function draw(t,d,{width,height,captions=true}={}){
 ctx.save();ctx.scale(width/540,height/960);const g=ctx.createLinearGradient(0,0,0,310);g.addColorStop(0,'rgba(4,23,36,.66)');g.addColorStop(1,'rgba(4,23,36,0)');ctx.fillStyle=g;ctx.fillRect(0,0,540,310);const bottom=ctx.createLinearGradient(0,685,0,930);bottom.addColorStop(0,'rgba(3,23,38,0)');bottom.addColorStop(1,'rgba(3,23,38,.58)');ctx.fillStyle=bottom;ctx.fillRect(0,685,540,275);
 if(t<3){pill('LOOK UP',38,68,'#143448',orange);heading(['WHY IS IT','DOING THIS?!'],128,46);}
 else if(d.id==='white-line-in-sky')label('ONE AIRPLANE. ONE WHITE LINE.',75);
 else if(d.id==='smoke-question'){heading(['Smoke?'],90,43);pill('SOOT / SMOKE?',38,266,orange);pill('ICE CRYSTALS?',38,540,blue);}
 else if(d.id==='healthy-running-engine')label('THE ENGINE IS RUNNING NORMALLY',77);
 else if(d.id==='pilot-doodles')label('OR… A VERY CREATIVE PILOT?',76);
 else if(d.id==='follow-the-wake')label('LET’S FOLLOW THAT WHITE LINE',75);
 else if(d.id==='not-smoke-but-ice'){heading(['Not smoke.'],96,42);pill('SOOT / SMOKE',38,270,orange);pill('ICE CRYSTALS',38,549,blue);}
 else if(d.id==='first-cloud-reveal'){heading(['A CLOUD.'],116,59);label('MADE OF TINY ICE CRYSTALS',177);}
 else if(d.id==='airplane-makes-cloud')label('YES. THE AIRPLANE MAKES THIS.',76);
 else if(d.id==='investigate-the-nozzle')heading(['But how?'],96,44);
 else if(d.id==='high-above-river-valley')label('HIGH ABOVE THE GROUND',76);
 else if(d.id==='freezing-temperature'){label('THE SURROUNDING AIR',75);const u=smooth(28.71,31.1,t);text('−'+Math.round(40*u)+'°C',315,300,49,blue,750);text('sometimes colder',317,342,14,cream,500);ctx.strokeStyle=`rgba(190,236,250,${u*.45})`;ctx.lineWidth=1.4;for(let i=0;i<16;i++){const x=i%2?525:14,y=90+i*39,dir=i%2?-1:1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dir*(12+i%4*6),y-16);ctx.moveTo(x+dir*8,y-8);ctx.lineTo(x+dir*4,y-21);ctx.stroke();}}
 else if(d.scene==='engine'){label('INSIDE A JET ENGINE · CUTAWAY',76);heading(d.id==='fuel-combustion'?['Fuel burns.','Water is produced.']:['Hot exhaust.','Water vapour.'],126,34);pill('AIR IN',38,647,blue);pill('COMBUSTION',164,647,orange);pill('EXHAUST',351,647,blue);if(d.id==='water-in-exhaust')label('MOLECULES SHOWN ENLARGED',213);}
 else if(d.phase==='mix'){label('MIXING WITH THE SURROUNDING AIR',76);pill('WARM + MOIST',38,159,orange);pill('FREEZING AIR',306,159,blue);}
 else if(d.phase==='nucleate'){label('MAGNIFIED · NOT TO SCALE',76);pill('VAPOUR  →  DROPLETS  →  ICE',38,142,blue);}
 else if(d.phase==='stream'){label('MILLIONS OF TINY LIGHT-SCATTERERS',76);}
 else if(d.phase==='burst'){heading(['BOOM.'],114,61);}
 else if(d.id==='a-trail-appears')label('MANY ICE CRYSTALS. ONE WHITE TRAIL.',76);
 else if(d.id==='contrail-name'){heading(['CONTRAILS'],110,43);text('condensation trails',38,163,20,blue,500);}
 else if(d.id==='but-wait')heading(['But wait…'],104,44);
 else if(d.id==='short-lived-trail'){pill('GONE IN SECONDS',38,80,orange);}
 else if(d.id==='hours-in-the-sky'){pill('STILL HERE, HOURS LATER',38,80,blue);label('TIME-COMPRESSED CLOUD GROWTH',125);const a=(t-62.254)*Math.PI*2;ctx.strokeStyle=cream;ctx.lineWidth=2;ctx.beginPath();ctx.arc(80,201,25,0,Math.PI*2);ctx.moveTo(80,201);ctx.lineTo(80+Math.sin(a)*19,201-Math.cos(a)*19);ctx.moveTo(80,201);ctx.lineTo(80+Math.sin(a/12)*12,201-Math.cos(a/12)*12);ctx.stroke();}
 else if(d.scene==='moisture'){label('THE SECRET IS THE SURROUNDING AIR',76);text('Moisture',270,294,22,blue,650,'center');text('enough for ice to survive?',270,623,18,cream,500,'center');}
 else if(d.phase==='sublimate'){pill('DRY AIR',38,80,orange);heading(['Ice → water vapour'],141,30);}
 else if(d.phase==='deposit'){pill('HUMID AIR',38,80,blue);label('WATER MOLECULES JOIN THE ICE',132);}
 else if(d.phase==='grow'){pill('THE ICE CRYSTALS GROW',38,80,blue);}
 else if(d.id==='spreading-contrail-cirrus'){label('WIND SPREADS THE CRYSTALS',76);heading(['A thin cloud.'],134,38);}
 else if(d.id==='look-up-again')label('NEXT TIME YOU LOOK UP…',76);
 else if(d.scene==='compare'){
 label('THE CLOUD ARTIST',69);heading(t>=89.07?['Making its','own cloud.']:['Not smoke.','A cloud.'],119,38);
 pill('DRY AIR',38,264,orange);text('Ice disappears',38,296,15,cream,500);ctx.strokeStyle='rgba(215,240,248,.19)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(38,499);ctx.lineTo(474,499);ctx.stroke();pill('HUMID AIR',38,551,blue);text('Ice grows + spreads',38,582,15,cream,500);
 }
 if(captions){const c=narration.captions.find(c=>t>=c.start&&t<c.end);if(c){const lines=wrap(c.text,396,27),h=lines.length*33+18,y=785-h/2;ctx.fillStyle='rgba(5,26,41,.87)';ctx.beginPath();ctx.roundRect(35,y,429,h,12);ctx.fill();lines.forEach((s,i)=>text(s,250,y+25+i*33,27,cream,750,'center'));}}
 ctx.restore();
 };
}
