// Only spoken captions and the occasional essential science cue.
// No persistent film title, shot counter, slogans, labels or progress bar.
export function createPicture(ctx,n,shots=[]){
 // R10: cues are timed from the shot list (not the current shot), so a cue no
 // longer cuts off when its shot ends early; cues and captions fade in/out.
 const cues=shots.filter(s=>s.cue).map(s=>({text:s.cue,at:s.cueAt??s.start}));
 const C=n.captions,BRIDGE=.45,fade=(t,a,b,i,o)=>Math.max(0,Math.min(1,(t-a)/i,(b-t)/o));
 const gold='#f4c471',cream='#fff1d5',cyan='#8ee1dd';
 return function paint(t,shot,w,h,captions=true){ctx.save();ctx.scale(w/540,h/960);
  const cue=cues.find(c=>t>=c.at&&t<c.at+1.7)||(cues.length?null:shot.cue&&t>=(shot.cueAt??shot.start)&&t-(shot.cueAt??shot.start)<1.7?{text:shot.cue,at:shot.cueAt??shot.start}:null);
  if(cue){ctx.save();ctx.globalAlpha=fade(t,cue.at,cue.at+1.7,.2,.3);ctx.font='750 24px Film,sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=3.5;ctx.strokeStyle='#08212c';ctx.strokeText(cue.text,30,104);ctx.fillStyle=gold;ctx.fillText(cue.text,30,104);ctx.restore();}
  if(captions){let ci=-1;for(let i=0;i<C.length&&C[i].start<=t;i++)ci=i;const c=ci>=0?C[ci]:null,nx=C[ci+1],pv=C[ci-1];
   const end=c&&nx&&nx.start-c.end<BRIDGE?nx.start:c?c.end:0,joinIn=c&&pv&&c.start-pv.end<BRIDGE;
   if(c&&t<end){ctx.save();ctx.globalAlpha=fade(t,joinIn?-1e9:c.start,end===c.end?c.end:1e9,.08,.12);let fs=39;ctx.font=`850 ${fs}px Film`;while(ctx.measureText(c.text).width>450){fs--;ctx.font=`850 ${fs}px Film`;}const words=c.text.split(' '),gap=ctx.measureText(' ').width,ww=words.map(w=>ctx.measureText(w).width),total=ww.reduce((a,b)=>a+b)+gap*(words.length-1);let x=270-total/2;
   let active=-1;if(c.words)for(let i=0;i<c.words.length&&c.words[i].start<=t;i++)active=i;if(active>=0&&t>=c.words[active].end&&!(c.words[active+1]))active=t<c.words[active].end+.25?active:-1;
   ctx.textAlign='left';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=4.5;ctx.strokeStyle='#08212c';
   // R02: on the glowing code board the caption gets a soft dark plate so it never fights the code text
   if(shot&&shot.scene==='digital'){ctx.save();ctx.globalAlpha*=.86;ctx.fillStyle='#050c14';ctx.beginPath();ctx.roundRect(x-20,758-31,total+40,62,20);ctx.fill();ctx.restore();}
   words.forEach((word,i)=>{ctx.strokeText(word,x,758);ctx.fillStyle=i===active?cyan:/hole|pane|panes|glass|window|pressure|cabin|air(?!craft)|moisture|fog|fogging|layers?|equalize|outer|inner|crack|aircraft|plane|climb/i.test(word)?gold:cream;ctx.fillText(word,x,758);x+=ww[i]+gap;});ctx.restore();}}
  ctx.restore();};
}
