// Only spoken captions and the occasional essential science cue.
// No persistent film title, shot counter, slogans, labels or progress bar.
export function createPicture(ctx,n){
 const gold='#f4c471',cream='#fff1d5',cyan='#8ee1dd';
 return function paint(t,shot,w,h,captions=true){ctx.save();ctx.scale(w/540,h/960);
  if(shot.cue&&t>=(shot.cueAt??shot.start)&&t-(shot.cueAt??shot.start)<1.7){ctx.font='750 24px Film,sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=3.5;ctx.strokeStyle='#08212c';ctx.strokeText(shot.cue,30,104);ctx.fillStyle=gold;ctx.fillText(shot.cue,30,104);}
  if(captions){const c=n.captions.find(c=>t>=c.start&&t<c.end);if(c){let fs=39;ctx.font=`850 ${fs}px Film`;while(ctx.measureText(c.text).width>450){fs--;ctx.font=`850 ${fs}px Film`;}const words=c.text.split(' '),gap=ctx.measureText(' ').width,ww=words.map(w=>ctx.measureText(w).width),total=ww.reduce((a,b)=>a+b)+gap*(words.length-1);let x=270-total/2;
   const active=c.words?.findIndex(word=>t>=word.start&&t<word.end)??-1;
   ctx.textAlign='left';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=4.5;ctx.strokeStyle='#08212c';words.forEach((word,i)=>{ctx.strokeText(word,x,758);ctx.fillStyle=i===active?cyan:/falls?|glacier|brine|iron|salt|saltiest|seawater|microbes?|rust|red|water|pressure|sun(light)?|freez(es|ing)?|valley|reservoir|nanospheres|sulfate|sulfur|antarctic/i.test(word)?gold:cream;ctx.fillText(word,x,758);x+=ww[i]+gap;});}}
  ctx.restore();};
}
