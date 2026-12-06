// Photo-documentary engine: authentic field photographs + paper figures,
// cover-fit reframed with Ken Burns motion; real time-lapse cycling in the
// 'timelapse' scenes; captions and science cues in the established style.
// Photographs/figures: Doran, Siegfried, Dugan, Hubbard & Lawrence (2018),
// github.com/hdugan/MCM_2018BloodFallsEvent, CC BY-NC 4.0 (credit card at end).
export function createPicture(ctx,n,shots,photos){
 const gold='#f4c471',cream='#fff1d5',cyan='#8ee1dd';
 const stills=photos.stills; // [{file,date,...}] sorted by date
 const byDate={};for(const s of stills)byDate[s.date]=s;
 const img={};const get=file=>img[file]||(img[file]=Object.assign(new Image(),{src:file}));
 const days=stills.map(s=>s.date);
 const dayIdx=d=>days.indexOf(d);
 // Ken Burns: [zoom0,zoom1,fx0,fx1,fy0,fy1] in photo-relative focus coords.
 const kb=(z0,z1,fx=0.5,fy=0.5,fx1=fx)=>[z0,z1,fx,fx1,fy,fy];
 const still=d=>`assets/photos/stills/${d}.jpg`;
 const fig=f=>`assets/photos/figures/${f}`;
 // Shot -> photo + motion. Keyed by "phrase:variant"; timelapse phrases cycle
 // the actual daily stills.
 const TABLE={
  '0:0':[still('2018-10-23'),kb(1.00,1.08)],'0:1':[still('2018-10-23'),kb(1.06,1.12,.42,.5,.58)],
  '0:2':[still('2018-10-23'),kb(1.12,1.18,.46,.52)],
  '1:0':[still('2018-09-01'),kb(1.02,1.10)],'1:1':[still('2018-09-01'),kb(1.08,1.16,.44,.5,.56)],
  '1:2':[still('2018-09-01'),kb(1.14,1.20)],
  '2:0':[fig('map.jpg'),kb(1.00,1.12)],'2:1':[fig('map.jpg'),kb(1.12,1.20,.48,.52,.56)],
  '3:0':[fig('map.jpg'),kb(1.20,1.26,.36,.5)],'3:1':[fig('map.jpg'),kb(1.24,1.30,.36,.5,.62)],
  '3:2':[fig('map.jpg'),kb(1.30,1.34,.4,.52)],'4:0':[fig('map.jpg'),kb(1.35,1.44,.48,.52)],
  '4:1':[still('2018-09-01'),kb(1.45,1.56,.5,.44)],
  '5:0':[still('2018-09-05'),kb(1.30,1.42)],'5:1':[still('2018-09-05'),kb(1.40,1.48,.46,.46,.56)],
  '5:2':[still('2018-09-05'),kb(1.50,1.58,.5,.44)],
  '6:0':[fig('event.jpg'),kb(1.05,1.18)],'6:1':[fig('event.jpg'),kb(1.16,1.24,.46,.5,.56)],
  '7:0':[still('2018-09-12'),kb(1.25,1.38)],'7:1':[still('2018-09-12'),kb(1.34,1.44,.46,.46,.54)],
  '7:2':[still('2018-09-12'),kb(1.44,1.52,.5,.44)],
  '11:0':[still('2018-10-23'),kb(1.30,1.06)],'11:1':[still('2018-10-23'),kb(1.08,1.02,.5,.48,.52)],
  '12:0':[fig('sensor.jpg'),kb(1.00,1.12)],
  '13:0':[fig('sensorA.jpg'),kb(1.00,1.15,.55,.5)],'13:1':[fig('sensorA.jpg'),kb(1.12,1.24,.5,.52,.6)],
  '13:2':[fig('sensorA.jpg'),kb(1.42,1.52,.56,.54)],'14:0':[fig('sensorA.jpg'),kb(1.45,1.42,.56,.54)],
  '14:1':[fig('sensorA.jpg'),kb(1.40,1.34,.52,.54,.5)],
  '15:0':[fig('sensorB.jpg'),kb(1.00,1.15)],'15:1':[fig('sensorB.jpg'),kb(1.12,1.22,.48,.52,.56)],
  '15:2':[fig('sensorB.jpg'),kb(1.35,1.45,.5,.52)],
  '16:0':[fig('sensorC.jpg'),kb(1.00,1.16,.5,.62)],'16:1':[fig('sensorC.jpg'),kb(1.14,1.26,.48,.6,.58)],
  '17:0':[fig('sensorC.jpg'),kb(1.20,1.30,.44,.6,.56)],'17:1':[fig('sensorC.jpg'),kb(1.32,1.40,.5,.62)],
  '18:0':[fig('sensorA.jpg'),kb(1.20,1.24,.56,.54)],'18:1':[fig('sensorA.jpg'),kb(1.22,1.34,.56,.54)],
  '19:0':[fig('map.jpg'),kb(1.00,1.15)],'19:1':[fig('map.jpg'),kb(1.15,1.26,.4,.52,.44)],
  '19:2':[fig('map.jpg'),kb(1.26,1.30,.4,.5)],'19:3':[fig('map.jpg'),kb(1.30,1.32,.42,.5)],
  '20:0':[fig('map.jpg'),kb(1.28,1.30,.42,.5,.46)],'20:1':[fig('map.jpg'),kb(1.32,1.34,.42,.5)],
  '20:2':[fig('map.jpg'),kb(1.34,1.36,.44,.5)],
  '21:0':[still('2018-10-06'),kb(1.30,1.44)],'21:1':[still('2018-10-06'),kb(1.42,1.50,.48,.46,.54)],
  '22:0':[still('2018-09-20'),kb(1.45,1.58)],'22:1':[still('2018-09-20'),kb(1.54,1.60,.48,.46,.52)],
  '23:0':[still('2018-10-31'),kb(1.12,1.02)],'23:1':[still('2018-10-31'),kb(1.04,1.00,.5,.48)],
  '25:0':[still('2018-10-23'),kb(1.06,1.00)],'25:1':[still('2018-10-23'),kb(1.00,0.99)],
  '25:2':[still('2018-10-23'),kb(1.00,1.01)]};
 const TL={ // timelapse phrase ranges: [firstDayIdx,lastDayIdx] inclusive, step
  8:[dayIdx('2018-09-14'),dayIdx('2018-09-30'),1],
  9:[dayIdx('2018-10-01'),dayIdx('2018-10-14'),1],
  10:[dayIdx('2018-10-15'),dayIdx('2018-10-31'),1],
  24:[dayIdx('2018-09-09'),dayIdx('2018-10-31'),3]};
 const smooth=u=>u*u*(3-2*u);
 const shotIndex=new Map(shots.map((s,i)=>[s.id,i]));
 function timelapseFrame(t,shot){
  const range=TL[shot.phrase];const p=n.phrases[shot.phrase];
  const u=Math.max(0,Math.min(1,(t-p.start)/(p.end-p.start)));
  const [a,b,step]=range;const list=[];
  for(let i=a;i<=b;i+=step)list.push(stills[i]);
  const i2=Math.min(list.length-1,Math.floor(u*list.length));
  return list[i2];
 }
 function drawPhoto(t,shot,w,h,atEnd=false){
  const p=n.phrases[shot.phrase];let file,params;
  if(TL[shot.phrase]){const s2=timelapseFrame(t,shot);file=s2.file;
   // Keep the terminus/stain region (upper center-left of the field frame)
   // in view; drift gently downward across the shot.
   const u2=atEnd?1:Math.max(0,Math.min(1,(t-shot.start)/Math.max(.01,shot.end-shot.start)));
   params=[1.02,1.07,.4,.44,.3,.36];}
  else{const pick=TABLE[`${shot.phrase}:${shot.variant}`]||TABLE[`${shot.phrase}:0`];
   if(!pick)return false;file=pick[0];params=pick[1];}
  const im=get(file);if(!im.complete||!im.naturalWidth)return false;
  const iw=im.naturalWidth,ih=im.naturalHeight;
  let z0=1.05,z1=1.05,fx0=.5,fx1=.5,fy0=.5,fy1=.5;
  if(params){[z0,z1,fx0,fx1,fy0,fy1]=params;}
  const local=atEnd?1:Math.max(0,Math.min(1,(t-shot.start)/Math.max(.01,shot.end-shot.start)));
  const u=smooth(local);const z=z0+(z1-z0)*u,fx=fx0+(fx1-fx0)*u,fy=fy0+(fy1-fy0)*u;
  const scale=Math.max(w/iw,h/ih)*z;const dw=iw*scale,dh=ih*scale;lastGood=[file,[dw,dh]];
  ctx.drawImage(im,(w-dw)*fx,(h-dh)*fy,dw,dh);
  return file;
 }
 function stamp(t,shot,w,h){
  ctx.save();ctx.scale(w/540,h/960);ctx.font='600 12px Film,sans-serif';ctx.textAlign='left';ctx.textBaseline='alphabetic';
  ctx.fillStyle='rgba(255,241,213,.55)';
  let txt=null;
  if(TL[shot.phrase])txt=timelapseFrame(t,shot).date+' · 12:01 PM';
  else{const f=photoFile(t,shot);
   if(f&&f.includes('/stills/'))txt=f.match(/(\d{4}-\d{2}-\d{2})\.jpg/)?f.match(/(\d{4}-\d{2}-\d{2})\.jpg/)[1]+' · 12:01 PM':null;
   else if(f)txt=f.includes('map')?'SENTINEL-2 · STUDY FIGURE':f.includes('event')?'FIGURE 3 · DATED OUTFLOW CELLS':'FIGURE 2 · DORAN ET AL. 2018';}
  if(txt)ctx.fillText(txt,22,944);
  ctx.restore();
 }
 function credits(t,w,h){
  const t0=89.0;if(t<t0)return;const a=Math.min(1,(t-t0)/.8);if(a<=0)return;
  ctx.save();ctx.scale(w/540,h/960);ctx.globalAlpha=a;
  ctx.fillStyle='rgba(6,24,32,.72)';ctx.fillRect(0,700,540,260);
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle=gold;ctx.font='750 19px Film,sans-serif';ctx.fillText('PHOTOGRAPHS & FIGURES',270,760);
  ctx.fillStyle=cream;ctx.font='500 14.5px Film,sans-serif';
  ctx.fillText('Doran · Siegfried · Dugan · Hubbard · Lawrence (2018)',270,796);
  ctx.fillText('Glacial drop triggers a Blood Falls event',270,820);
  ctx.fillStyle=cyan;ctx.font='500 13px Film,sans-serif';
  ctx.fillText('github.com/hdugan/MCM_2018BloodFallsEvent',270,856);
  ctx.fillStyle='rgba(255,241,213,.6)';ctx.font='500 12px Film,sans-serif';
  ctx.fillText('CC BY-NC 4.0 · field camera: Campbell Scientific CC5MPX',270,884);
  ctx.restore();
 }
 function title(t,w,h){
  if(t>4.6)return;const a=t<3.4?1:Math.max(0,1-(t-3.4)/1.1);if(a<=0)return;
  ctx.save();ctx.scale(w/540,h/960);ctx.globalAlpha=a;
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
  ctx.font='850 52px Film,sans-serif';ctx.lineWidth=7;ctx.strokeStyle='#08212c';
  ctx.strokeText('BLOOD FALLS',270,436);ctx.fillStyle=gold;ctx.fillText('BLOOD FALLS',270,436);
  ctx.font='650 17px Film,sans-serif';ctx.lineWidth=4.5;
  ctx.strokeText('THE GLACIER THAT BLEEDS · SEPTEMBER 2018',270,486);ctx.fillStyle=cream;ctx.fillText('THE GLACIER THAT BLEEDS · SEPTEMBER 2018',270,486);
  ctx.restore();
 }
 function photoFile(t,shot){
  if(TL[shot.phrase])return timelapseFrame(t,shot).file;
  const pick=TABLE[`${shot.phrase}:${shot.variant}`]||TABLE[`${shot.phrase}:0`];
  return pick?pick[0]:null;}
 let lastGood=null; // [file,[dw,dh]] of the last successfully drawn photo
 function paint(t,shot,w,h,captions=true){
  // Photo layer with a short dissolve on non-cut boundaries.
  const i=shotIndex.get(shot.id),prev=i>0?shots[i-1]:null;
  const dur=shot.transition==='chapter-dissolve'?.5:(shot.transition==='matched-cut'?0:.34);
  let drew=false;
  if(dur>0&&prev&&t-shot.start<dur){
   drew=drawPhoto(Math.min(prev.end-.001,t-(shot.end-shot.start)-.0001),prev,w,h,true)||drew;
   ctx.save();ctx.globalAlpha=Math.max(0,Math.min(1,(t-shot.start)/dur));
   drew=drawPhoto(t,shot,w,h)||drew;ctx.restore();
  } else drew=drawPhoto(t,shot,w,h)||drew;
  if(!drew&&lastGood&&get(lastGood[0]).complete){const[dw2,dh2]=lastGood[1];ctx.drawImage(get(lastGood[0]),(w-dw2)/2,(h-dh2)/2,dw2,dh2);drew=true;}
  if(!drew){ctx.fillStyle='#0b2531';ctx.fillRect(0,0,w,h);}
  title(t,w,h);stamp(t,shot,w,h);
  if(shot.cue&&t>=(shot.cueAt??shot.start)&&t-(shot.cueAt??shot.start)<1.7){ctx.save();ctx.scale(w/540,h/960);ctx.font='750 24px Film,sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=3.5;ctx.strokeStyle='#08212c';ctx.strokeText(shot.cue,30,104);ctx.fillStyle=gold;ctx.fillText(shot.cue,30,104);ctx.restore();}
  if(captions){const c=n.captions.find(c=>t>=c.start&&t<c.end);if(c){ctx.save();ctx.scale(w/540,h/960);let fs=39;ctx.font=`850 ${fs}px Film`;while(ctx.measureText(c.text).width>450){fs--;ctx.font=`850 ${fs}px Film`;}const words=c.text.split(' '),gap=ctx.measureText(' ').width,ww=words.map(w=>ctx.measureText(w).width),total=ww.reduce((a,b)=>a+b)+gap*(words.length-1);let x=270-total/2;
   const active=c.words?.findIndex(word=>t>=word.start&&t<word.end)??-1;
   ctx.textAlign='left';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=4.5;ctx.strokeStyle='#08212c';words.forEach((word,i)=>{ctx.strokeText(word,x,758);ctx.fillStyle=i===active?cyan:/falls?|glacier|brine|iron|salt|seawater|rust|red|water|pressure|ice|camera|thermistor|gps|lake|reservoir|bleeds?/i.test(word)?gold:cream;ctx.fillText(word,x,758);x+=ww[i]+gap;});ctx.restore();}}
  credits(t,w,h);
 }
 paint.photoFile=photoFile;
 // Exact mapping readout for tests: [file, [z0,z1,fx0,fx1,fy0,fy1]].
 paint.kb=(t,shot)=>{let file,params;
  if(TL[shot.phrase]){file=timelapseFrame(t,shot).file;params=[1.02,1.07,.4,.44,.3,.36];}
  else{const pick=TABLE[`${shot.phrase}:${shot.variant}`]||TABLE[`${shot.phrase}:0`];
   if(!pick)return null;file=pick[0];params=pick[1];}
  return[file,params];};
 // Warm the painter's own cache: every mapped photo is loaded and decoded
 // here BEFORE ready, so the first paint of any shot never races a load.
 paint.warm=async files=>{await Promise.all(files.map(f=>new Promise(res=>{const im=get(f);if(im.complete&&im.naturalWidth)return res();im.onload=()=>res();im.onerror=()=>res();})));};
 return paint;
}
