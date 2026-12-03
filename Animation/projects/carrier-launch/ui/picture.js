export function picture(ctx,n){
 const cream='#fff8e7',cyan='#71f2f4',gold='#ffd16c';
 function text(s,x,y,size=24,color=cream,align='left'){ctx.font=`800 ${size}px Film,sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(s,x,y);}
 function pill(s,x=38,y=125,color=cyan){ctx.font='750 15px Film';const w=ctx.measureText(s).width+26;ctx.fillStyle='rgba(5,23,38,.94)';ctx.beginPath();ctx.roundRect(x,y-18,w,36,12);ctx.fill();ctx.strokeStyle=color+'55';ctx.lineWidth=1;ctx.stroke();text(s,x+13,y,15,color);}
 function callout(label,x,y,key,color=cyan){const p=currentAnchors[key];if(!p||p[2]>1||p[0]<0||p[0]>540||p[1]<70||p[1]>710)return;ctx.font='750 15px Film';const w=ctx.measureText(label).width+26;ctx.strokeStyle=color+'aa';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(x+w/2,y+(p[1]>y?19:-19));ctx.lineTo(x+w/2,p[1]);ctx.lineTo(p[0],p[1]);ctx.stroke();ctx.fillStyle=color;ctx.beginPath();ctx.arc(p[0],p[1],3,0,Math.PI*2);ctx.fill();pill(label,x,y,color);}
 let currentAnchors={};
 const keywords=/catapult|ski.jump|ramp|runway|WHOOSH|launch|speed|power|engines?|thrust|lift|wind|airflow|ocean|warship|aircraft|fighter|ship|slingshot/i;
 function caption(c,t){
  const words=c.text.split(' ');let size=39;const font=()=>ctx.font=`850 ${size}px Film,sans-serif`;font();while(ctx.measureText(c.text).width>420&&size>28){size--;font();}
  const gap=ctx.measureText(' ').width,measure=words.map(w=>ctx.measureText(w).width),total=measure.reduce((a,b)=>a+b,0)+gap*(words.length-1),x=250-total/2,y=792;
  const active=Math.min(words.length-1,Math.floor((t-c.start)/(c.end-c.start)*words.length));
  ctx.fillStyle='rgba(3,16,29,.94)';ctx.beginPath();ctx.roundRect(x-19,y-31,total+38,66,15);ctx.fill();
  ctx.strokeStyle='rgba(113,242,244,.38)';ctx.lineWidth=1.2;ctx.stroke();
  ctx.fillStyle=gold;ctx.beginPath();ctx.roundRect(x-19,y+31,total+38,3,1.5);ctx.fill();
  let cursor=x;for(let i=0;i<words.length;i++){
   font();ctx.textAlign='left';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.strokeStyle='#020f1c';ctx.lineWidth=4;ctx.strokeText(words[i],cursor,y);ctx.fillStyle=keywords.test(words[i])?gold:(i===active?cyan:cream);ctx.fillText(words[i],cursor,y);cursor+=measure[i]+gap;
  }
 }
 return function draw(t,d,{width,height,captions=true,pose={},anchors={},captionOverride=null}){ctx.save();ctx.scale(width/540,height/960);currentAnchors=anchors;
 const shade=ctx.createLinearGradient(0,695,0,950);shade.addColorStop(0,'rgba(3,21,34,0)');shade.addColorStop(1,'rgba(3,21,34,.36)');ctx.fillStyle=shade;ctx.fillRect(0,695,540,255);
 if(d.cue==='opening'){pill('WHERE’S THE RUNWAY?',38,120,gold);}
 if(d.cue==='land')pill('Long runway');
 if(d.cue==='scale')pill('Short deck',38,125,gold);
 if(d.cue==='catapult')pill('CATAPULT',38,125,gold);
 if(d.scene==='system')pill('Electromagnetic example',38,110,cyan);
 if(d.cue==='emOverview'){pill('Steam systems differ',38,155,cream);callout('Deck shuttle',330,300,'shuttle',gold);}
 if(d.cue==='emExploded'){pill('Exploded · paused',38,155,gold);callout('Drive plate',38,610,'armature');callout('Fixed stator',325,650,'stator',gold);}
 if(d.cue==='emField'){pill('Field schematic',38,155);callout('Induced current',305,260,'current',gold);callout('Sequenced coils',38,630,'stator');}
 if(d.cue==='emHoldback'){callout('Holdback engaged',38,240,'holdback',gold);callout('Launch coupling',302,620,'shuttle');}
 if(d.cue==='emBrake'){callout('Shuttle braking',38,240,'brake',gold);callout('Aircraft free',310,620,'bar');}
 if(d.cue==='emReset'){callout('Return stroke',38,230,'armature');}
 if(d.cue==='emEnergy'){callout('Energy storage',38,240,'storage');callout('Power converter',302,620,'converter',gold);}
 if(d.cue==='emDrive'){callout(t>26.45?'Induced current':'Moving field',38,230,t>26.45?'current':'stator',t>26.45?gold:cyan);callout('Armature plate',310,620,'armature',gold);}
 if(d.cue==='emConnection'){callout('Deck shuttle',323,250,'shuttle',gold);callout('Drive plate',38,625,'armature');}
 if(d.cue==='emCouple'){callout('Launch bar',38,240,'bar',gold);callout('Shuttle socket',310,625,'shuttle');}
 if(d.cue==='emLaunch'){callout('Forward force',310,625,'armature',gold);}
 if(d.cue==='emRelease'){callout(pose.braking?'Shuttle braking':'Shuttle stops',38,230,'shuttle');callout('Jet releases',310,620,'bar',gold);}
 if(d.cue==='bar')pill('Launch bar',38,125,gold);
 if(d.cue==='cutaway'||d.cue==='boost'){pill('Deck cutaway');pill('Shuttle',38,620,gold);}
 if(d.cue==='lock')pill('Lock engages',38,125,gold);
 if(d.cue==='crew')pill('Deck team');
 if(d.cue==='ready')pill('Ready…',38,125,gold);
 if(d.cue==='launch')pill('Slowed launch',38,125,gold);
 if(d.cue==='gear')pill('Gear retracts');
 if(d.cue==='analogy')pill('Slingshot analogy',38,125,gold);
 if(d.cue==='ski')pill('SKI-JUMP',38,125,gold);
 if(d.cue==='noCatapult')pill('No catapult');
 if(d.cue==='profile'){pill('Flat reference');pill('Curved ramp',322,610,gold);}
 if(d.cue==='ramp')pill('Curved bow',38,125,gold);
 if(d.cue==='rampLaunch')pill('Engine thrust',38,125,gold);
 if(d.cue==='rampLift')pill('Upward path',38,125,gold);
 if(d.cue==='heading')pill('Into wind');
 if(d.cue==='airflow')pill('Relative airflow');
 if(d.cue==='liftSection'){pill('Wing section');pill('Lift ↑',365,250,gold);}
 if(d.cue==='ending'&&t>88.3)pill('RUNWAY AT SEA',38,125,gold);
 if(captionOverride)caption({text:captionOverride,start:0,end:1},.5);
 else if(captions){const c=n.captions.find(c=>t>=c.start&&t<c.end);if(c)caption(c,t);}
 ctx.restore();};
}
