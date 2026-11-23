const titles={
 'desert-bow':['A ship. No sea.','The Aral Sea'],
 'working-port':['A sea that sustained a region','1960s'],
 'irrigation-plan':['Water for the desert','Soviet irrigation expansion'],
 'cotton-close':['Cotton','A thirsty crop in an arid landscape'],
 'turn-the-gate':['The rivers were redirected','Canals → irrigation → fields'],
 'retreating-berth':['The harbour fell silent','Same berth. Retreating water.'],
 'fisheries-collapse':['An industry disappears','Late 1970s → early 1980s'],
 'salt-crust':['Not ordinary sand','Exposed lakebed • salt and chemical residues'],
 'dust-storm':['The disaster takes to the air','Wind carries exposed-bed dust'],
 'orbital-observer':['A change visible from space','Cartographic Earth • illustrative spacecraft'],
 'saving-the-north':['A smaller, achievable recovery','North Aral Sea'],
 'kok-aral-works':['Kok-Aral Dam','Completed 2005 • Kazakhstan / World Bank support'],
 'fish-return':['Life returns in the north','Partial recovery, not full restoration'],
};
const mapNotes={1960:['One connected sea','The historic shoreline stays outlined throughout.'],1975:['The retreat begins','Less river inflow. Evaporation continues.'],1989:['A sea divided','The northern and southern basins separate.'],2000:['Scattered water','The southern sea fragments further.'],2014:['The eastern basin dries','Summer 2014 • not the entire Aral Sea.']};
function rounded(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
function wrap(ctx,text,max){const rows=[];let row='';for(const word of text.split(' ')){const next=row?row+' '+word:word;if(ctx.measureText(next).width>max&&row){rows.push(row);row=word;}else row=next;}if(row)rows.push(row);return rows;}
export function overlay(ctx,W,H,t,n,shot,details,captions=true){
 const s=W/1280;ctx.save();ctx.scale(s,s);
 const vignette=ctx.createRadialGradient(640,330,200,640,330,770);vignette.addColorStop(0,'rgba(11,26,31,0)');vignette.addColorStop(1,'rgba(11,26,31,.27)');ctx.fillStyle=vignette;ctx.fillRect(0,0,1280,720);
 ctx.textAlign='left';ctx.fillStyle='#fff4da';ctx.font='600 15px Film';ctx.letterSpacing='2px';ctx.fillText('THE ARAL SEA',42,39);ctx.letterSpacing='0px';
 const title=titles[shot.id];
 if(title){
  const age=t-shot.start,alpha=Math.min(1,age/.3,Math.max(0,(Math.min(shot.end-shot.start,7)-age)/.4));ctx.globalAlpha=alpha;
  const g=ctx.createLinearGradient(0,40,0,180);g.addColorStop(0,'rgba(14,30,34,.6)');g.addColorStop(1,'rgba(14,30,34,0)');ctx.fillStyle=g;ctx.fillRect(0,48,850,140);
  ctx.fillStyle='#fff5df';ctx.font='650 31px Film';ctx.fillText(title[0],42,91);ctx.font='450 17px Film';ctx.fillStyle='#e2e9dc';ctx.fillText(title[1],44,121);ctx.globalAlpha=1;
 }
 if(shot.scene==='map'){
  const year=details.year,notes=mapNotes[year];ctx.fillStyle='rgba(20,43,47,.8)';rounded(ctx,38,68,270,188,9);ctx.fill();
  ctx.fillStyle='#f5e6bb';ctx.font='700 54px Film';ctx.fillText(String(year),58,129);
  ctx.fillStyle='#ffffff';ctx.font='600 19px Film';ctx.fillText(notes[0],60,168);
  ctx.font='450 15px Film';ctx.fillStyle='#d3e1db';wrap(ctx,notes[1],227).forEach((row,i)=>ctx.fillText(row,60,198+i*22));
  ctx.fillStyle='rgba(20,43,47,.74)';rounded(ctx,38,273,245,49,7);ctx.fill();ctx.strokeStyle='#efc578';ctx.setLineDash([6,5]);ctx.beginPath();ctx.moveTo(55,297);ctx.lineTo(91,297);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#e8e1cf';ctx.font='450 14px Film';ctx.fillText('1960 shoreline reference',103,302);
  ctx.textAlign='right';ctx.font='600 17px Film';ctx.fillStyle='#203f46';ctx.fillText('N ↑',1232,97);ctx.font='450 13px Film';ctx.fillText('RECONSTRUCTED COASTLINES',1232,122);ctx.fillText('Illustrative, not satellite imagery',1232,142);
  if(year===2014){ctx.fillStyle='rgba(20,43,47,.8)';rounded(ctx,958,170,282,116,8);ctx.fill();ctx.textAlign='left';ctx.fillStyle='#f2e5c8';ctx.font='600 17px Film';ctx.fillText('Not a permanent total drying',975,201);ctx.font='450 14px Film';wrap(ctx,'Some eastern water returned in later wet years. The North Aral partly recovered.',244).forEach((row,i)=>ctx.fillText(row,975,228+i*20));}
 }
 let captionBox=null;
 if(captions){const c=n.captions.find(c=>t>=c.start&&t<c.end);if(c){
  ctx.font='550 27px Film';ctx.textAlign='center';const lines=wrap(ctx,c.text,1055);const width=Math.min(1130,Math.max(...lines.map(r=>ctx.measureText(r).width))+48),height=lines.length*34+21,x=(1280-width)/2,y=692-height;
  ctx.fillStyle='rgba(10,24,29,.84)';rounded(ctx,x,y,width,height,9);ctx.fill();ctx.fillStyle='#fff9e9';lines.forEach((line,i)=>ctx.fillText(line,640,y+34+i*34));captionBox={x,y,w:width,h:height,rows:lines.length};
 }}
 ctx.restore();return {captionBox};
}
