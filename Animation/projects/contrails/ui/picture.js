import{smooth}from'../direction.js';
// Captions carry the story. Only cues needed to identify a quantity, a
// comparison or a physical stream are added; no running commentary headlines.
export function picture(ctx,narration){
 const cream='#fff4dc',blue='#b9eaff',orange='#ffc58e';
 function text(value,x,y,size=24,color=cream,weight=700,align='left'){ctx.font=`${weight} ${size}px Film,sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(value,x,y);}
 function pill(value,x,y,color=cream){ctx.font='650 15px Film';const w=ctx.measureText(value).width+26;ctx.fillStyle='rgba(7,33,51,.8)';ctx.beginPath();ctx.roundRect(x,y-17,w,34,17);ctx.fill();text(value,x+13,y,15,color,650);}
 function wrap(value,max,size){ctx.font=`750 ${size}px Film`;const lines=[];let s='';for(const w of value.split(' ')){if(ctx.measureText((s?s+' ':'')+w).width>max&&s){lines.push(s);s=w;}else s+=(s?' ':'')+w;}if(s)lines.push(s);return lines;}
 return function draw(t,d,{width,height,captions=true}={}){
 ctx.save();ctx.scale(width/540,height/960);
 const bottom=ctx.createLinearGradient(0,705,0,940);bottom.addColorStop(0,'rgba(3,23,38,0)');bottom.addColorStop(1,'rgba(3,23,38,.32)');ctx.fillStyle=bottom;ctx.fillRect(0,705,540,255);
 // Preserve the requested opening/reveal beats briefly, not as permanent titles.
 if(t<1.7){text('WHY IS IT DOING THIS?!',38,104,31,cream,800);}
 else if(d.id==='not-smoke-but-ice'){pill('Smoke',38,259,orange);pill('Ice',38,559,blue);}
 else if(d.id==='first-cloud-reveal'&&t<16.5){text('A CLOUD',38,112,40,cream,800);}
 else if(d.id==='freezing-temperature'){const u=smooth(28.71,31.1,t);text('−'+Math.round(40*u)+'°C',318,315,48,blue,750);}
 else if(d.scene==='engine'){pill('Cutaway',38,105,blue);}
 else if(d.phase==='mix'){pill('Warm exhaust',38,180,orange);pill('Cold air',345,180,blue);}
 else if(d.id==='contrail-name'&&t<55.1){pill('CONTRAILS',38,110,blue);}
 else if(d.id==='hours-in-the-sky'){const a=(t-62.254)*Math.PI*2;ctx.strokeStyle=cream;ctx.lineWidth=2;ctx.beginPath();ctx.arc(65,112,23,0,Math.PI*2);ctx.moveTo(65,112);ctx.lineTo(65+Math.sin(a)*17,112-Math.cos(a)*17);ctx.moveTo(65,112);ctx.lineTo(65+Math.sin(a/12)*11,112-Math.cos(a/12)*11);ctx.stroke();}
 else if(d.scene==='moisture'){text('Air moisture',270,225,20,cream,650,'center');text('Dry',157,390,15,orange,650,'center');text('Humid',365,390,15,blue,650,'center');}
 else if(d.phase==='sublimate'){pill('Dry air',38,110,orange);}
 else if(d.phase==='deposit'||d.phase==='grow'){pill('Humid air',38,110,blue);}
 else if(d.scene==='compare'){pill('Dry air',38,264,orange);pill('Humid air',38,551,blue);ctx.strokeStyle='rgba(215,240,248,.19)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(38,499);ctx.lineTo(474,499);ctx.stroke();}
 if(captions){const c=narration.captions.find(c=>t>=c.start&&t<c.end);if(c){const lines=wrap(c.text,396,27),h=lines.length*33+18,y=785-h/2;ctx.fillStyle='rgba(5,26,41,.87)';ctx.beginPath();ctx.roundRect(35,y,429,h,12);ctx.fill();lines.forEach((s,i)=>text(s,250,y+25+i*33,27,cream,750,'center'));}}
 ctx.restore();
 };
}
