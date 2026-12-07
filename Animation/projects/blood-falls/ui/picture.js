// Only spoken captions and the occasional essential science cue.
// No persistent film title, shot counter, slogans, labels or progress bar.
export function createPicture(ctx,n){
 const gold='#f4c471',cream='#fff1d5',cyan='#8ee1dd';
 return function paint(t,shot,w,h,captions=true){ctx.save();ctx.scale(w/540,h/960);
  if(shot.cue&&t>=(shot.cueAt??shot.start)&&t-(shot.cueAt??shot.start)<1.7){ctx.font='750 24px Film,sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=3.5;ctx.strokeStyle='#08212c';ctx.strokeText(shot.cue,30,104);ctx.fillStyle=gold;ctx.fillText(shot.cue,30,104);}
  if(n.vo08&&n.chrome){ // revision-08 chapter chrome
   ctx.save();ctx.scale(w/540,h/960);const ch=n.chrome.chapters.find(c2=>t>=c2.start&&t<c2.end);
   ctx.textBaseline='middle';ctx.font='650 15px Film,sans-serif';
   if(ch){ctx.textAlign='left';ctx.fillStyle='rgba(255,241,213,.78)';ctx.fillText(ch.n+' / '+ch.name,30,54);}
   ctx.textAlign='right';ctx.fillStyle='rgba(255,241,213,.6)';ctx.fillText('BLOOD FALLS',510,54);
   const st=n.chrome.statements.find(s3=>t>=s3.t&&t<s3.t+3.4);
   if(st){const a2=Math.max(0,Math.min(1,(t-st.t)/.5))*Math.max(0,Math.min(1,(st.t+3.4-t)/.7));
    ctx.globalAlpha=a2;ctx.textAlign='center';
    ctx.font='600 13px Film,sans-serif';ctx.fillStyle='rgba(244,196,113,.92)';ctx.fillText(st.eyebrow,270,298);
    ctx.font='850 44px Film,sans-serif';ctx.lineJoin='round';ctx.lineWidth=7;ctx.strokeStyle='#08212c';
    ctx.strokeText(st.text,270,340);ctx.fillStyle='#fff1d5';ctx.fillText(st.text,270,340);}
   if(shot.scene==='sub'){ctx.textAlign='center';ctx.font='500 11px Film,sans-serif';ctx.fillStyle='rgba(255,241,213,.55)';ctx.fillText(n.chrome.footer,270,934);}
   ctx.restore();}
  if(captions){const c=n.captions.find(c=>t>=c.start&&t<c.end);if(c){let fs=39;ctx.font=`850 ${fs}px Film`;while(ctx.measureText(c.text).width>450){fs--;ctx.font=`850 ${fs}px Film`;}const words=c.text.split(' '),gap=ctx.measureText(' ').width,ww=words.map(w=>ctx.measureText(w).width),total=ww.reduce((a,b)=>a+b)+gap*(words.length-1);let x=270-total/2;
   const active=c.words?.findIndex(word=>t>=word.start&&t<word.end)??-1;
   ctx.textAlign='left';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=4.5;ctx.strokeStyle='#08212c';words.forEach((word,i)=>{ctx.strokeText(word,x,758);ctx.fillStyle=i===active?cyan:/falls?|glacier|brine|iron|salt|saltiest|seawater|microbes?|rust|red|water|pressure|sun(light)?|freez(es|ing)?|valley|reservoir|nanospheres|sulfate|sulfur|antarctic/i.test(word)?gold:cream;ctx.fillText(word,x,758);x+=ww[i]+gap;});}}
  ctx.restore();};
}
