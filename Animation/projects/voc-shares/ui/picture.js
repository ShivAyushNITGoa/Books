export function createPicture(ctx,n,shots){
 const gold='#f4c471',cream='#fff1d5',cyan='#8ee1dd';
 function text(s,x,y,size,color=cream,weight=750,align='left'){ctx.font=`${weight} ${size}px Film,sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(s,x,y);}
 return function paint(t,shot,w,h,captions=true){ctx.save();ctx.scale(w/540,h/960);
 const upper=ctx.createLinearGradient(0,0,0,210);upper.addColorStop(0,'#061c2bd9');upper.addColorStop(1,'#061c2b00');ctx.fillStyle=upper;ctx.fillRect(0,0,540,210);
 text('PIECES OF AN EMPIRE',30,48,13,gold,800);text(String(shots.indexOf(shot)+1).padStart(2,'0')+' / '+shots.length,510,48,11,cream,650,'right');
 ctx.fillStyle=gold;ctx.fillRect(30,73,42,3);let size=23;ctx.font=`750 ${size}px Film`;while(ctx.measureText(shot.label).width>475){size--;ctx.font=`750 ${size}px Film`;}text(shot.label,30,103,size);
 if(shot.phrase===5||shot.phrase===3){text('VOC · 1602',30,146,29,gold);text('Among the earliest major transferable-share companies',30,178,13,cream,650);}
 if(shot.scene==='routes')text('Schematic geography / time-compressed journey',30,145,12,cream,600);
 if(shot.scene==='ownership')text('Ownership diagram · not fixed-value share certificates',30,145,12,cream,600);
 if(shot.phrase===18)text('Future profits were not guaranteed',30,172,13,gold,700);
 if(shot.phrase===25)text('Colonial coercion · forced labour · territorial control',30,145,13,'#ffb5a0',700);
 if(shot.phrase===30)text('Earlier joint-stock ventures also existed',30,145,13,gold,700);
 if(captions){const c=n.captions.find(c=>t>=c.start&&t<c.end);if(c){let fs=39;ctx.font=`850 ${fs}px Film`;while(ctx.measureText(c.text).width>450){fs--;ctx.font=`850 ${fs}px Film`;}const words=c.text.split(' '),gap=ctx.measureText(' ').width,ww=words.map(w=>ctx.measureText(w).width),total=ww.reduce((a,b)=>a+b)+gap*(words.length-1);let x=270-total/2;const active=Math.min(words.length-1,Math.floor((t-c.start)/(c.end-c.start)*words.length));ctx.textAlign='left';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=4.5;ctx.strokeStyle='#08212c';words.forEach((word,i)=>{ctx.strokeText(word,x,810);ctx.fillStyle=/shares?|VOC|profits?|money|power|company|ships?|stock|trade|1602|Amsterdam|fortunes/i.test(word)?gold:i===active?cyan:cream;ctx.fillText(word,x,810);x+=ww[i]+gap;});}}
 ctx.fillStyle='#f4c471';ctx.fillRect(30,919,480*t/n.duration,2);text('HISTORY / FINANCE',30,941,10,'#b9c9c6',600);text('VOC',510,941,10,gold,800,'right');ctx.restore();};
}
