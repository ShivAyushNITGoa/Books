import {makeDetailScenes} from './story-2d-details.js';
import {makeClarityScenes,horizonModel} from './story-2d-clarity.js';
import {makeExplainScenes} from './story-2d-explain.js';
import {makeNarrativeScenes} from './story-2d-narrative.js';
import {makeBeatScenes} from './story-2d-beats.js';
import {makeReasoningScenes} from './story-2d-reasoning.js';
import {makeLearningScenes} from './story-2d-learning.js';
import {makeComparisonScenes} from './story-2d-comparisons.js';
import {makeArtDirection} from './story-2d-art-direction.js';
import {makeWideDesign} from './story-2d-wide-design.js';
import {makeFinalDesign} from './story-2d-final-design.js';
// A wholly independent 2.5D visual direction. Canvas paths and gradients are
// drawn on layered planes with parallax; no 3D renderer or image plates are used.
// Visuals are illustrations and the unreviewed narration clock is unchanged.
const DURATION=581.427854, W=1280, H=720;
const canvas=document.querySelector('#film'),ctx=canvas.getContext('2d');
// The interactive preview defaults to 1280×720; the export mode draws every
// vector and label natively into a 2560×1440 backing store, not an upscaled
// 720p capture. All story coordinates remain in the original 1280×720 space.
const renderScale=new URLSearchParams(location.search).get('quality')==='2k'?2:1;
canvas.width=W*renderScale;canvas.height=H*renderScale;
const audio=new Audio('./exports/black-hole-voice-score-sfx.mp3?v=sfx01');audio.preload='metadata';
const play=document.querySelector('#play'),seek=document.querySelector('#seek'),timeEl=document.querySelector('#time'),captionButton=document.querySelector('#captions'),scoreButton=document.querySelector('#score'),sfxButton=document.querySelector('#sfx');
const captions=(await fetch('./caption-draft.json').then(r=>{if(!r.ok)throw Error('Cannot load caption draft');return r.json();})).cues;
let captionsOn=true,scoreOn=true,sfxOn=true,raf,soundSwitch=0,switchPending=false,resumeAfterSwitch=false;

// These are editorial, not verified word-level sync. The clock and supplied
// narration are unchanged. Separate conceptual scenes are explicitly labeled.
const sequences=[
 [0,2.26,'drift','A TRAVELLER IN SPACE','IMAGINED EXTERIOR'],
 [2.26,5.33,'stars','ALONE AMONG THE STARS','ILLUSTRATION'],
 [5.33,7.67,'ship','ALL SYSTEMS NORMAL','IMAGINED EXTERIOR'],
 [7.67,9.6,'reveal','SOMETHING AHEAD','IMAGINED EXTERIOR'],
 [9.6,13.3,'reveal','A BLACK HOLE','ARTISTIC EXTERIOR'],
 [13.3,18.48,'choice','THE SENSIBLE CHOICE?','ILLUSTRATION'],
 [18.48,24.17,'approach','CURIOSITY WINS','IMAGINED EXTERIOR'],
 [24.17,33.39,'shadow','A DARK SHADOW','DISK OMITTED · SHADOW IS NOT THE HORIZON'],
 [33.39,41.4,'gravity','DARKNESS AND GRAVITY','CONCEPTUAL GRAPHIC'],
 [41.4,43.1,'lightTrap','LIGHT CANNOT ESCAPE','RADIAL CAUSAL SCHEMATIC'],
 [43.1,46.99,'oneway','THE ONE-WAY BOUNDARY','CAUSAL SCHEMATIC'],
 [46.99,49.53,'approach','HEADING CLOSER','IMAGINED EXTERIOR'],
 [49.53,52.47,'fall','WHAT IF YOU FALL?','IMAGINED EXTERIOR'],
 [52.47,54.53,'tides','TIDAL STRETCHING?','SCHEMATIC'],
 [54.53,56.42,'clocks','TWO PERSPECTIVES?','ILLUSTRATIVE CLOCKS'],
 [56.42,58.35,'future','THE ENTIRE FUTURE?','IMAGINED · NOT A PREDICTION'],
 [58.35,61.93,'policy','WHAT ABOUT INSURANCE?','AN IMAGINED POLICY · METAPHOR'],
 [61.93,63.11,'cockpit','THE JOURNEY BEGINS','IMAGINED INTERIOR'],
 [63.11,66.53,'window','APPROACHING THE HOLE','IMAGINED VIEW · NOT RAY-TRACED'],
 [66.53,69.31,'lensingLesson','THE STARS DISTORT','SCHEMATIC · NOT RAY-TRACED'],
 [69.31,71.6,'lensingLesson','LIGHT TAKES A CURVED PATH','SCHEMATIC · NOT COMPUTED GEODESICS'],
 [71.6,74.79,'lensingLesson','RINGS AND ARCS','SCHEMATIC · NOT RAY-TRACED'],
 [74.79,78.92,'glass','LIKE A GLASS LENS','ANALOGY · NO ACTUAL GLASS'],
 [78.92,80.89,'noglass','EXCEPT THERE IS NO GLASS','SCHEMATIC LENSING ANALOGY'],
 [80.89,84.98,'curvedSpace','GRAVITY BENDS SPACETIME','GRID IS A METAPHOR'],
 [84.98,88.17,'light','LIGHT PATHS CURVE','SCHEMATIC · NOT COMPUTED'],
 [88.17,90.85,'lens','GRAVITATIONAL LENSING','SCHEMATIC · NOT RAY-TRACED'],
 [90.85,96.73,'lensingLesson','ONE SOURCE, MULTIPLE PATHS','ILLUSTRATIVE ALIGNMENT'],
 [96.73,99.07,'window','A STRANGE VIEW','IMAGINED VIEW · NOT RAY-TRACED'],
 [99.07,106.55,'warpedWindow','THE FUNHOUSE VIEW','IMAGINED · NOT RAY-TRACED'],
 [106.55,108.69,'approach','GETTING CLOSER','IMAGINED EXTERIOR'],
 [108.69,114.21,'disk','THE ACCRETION DISK','STYLIZED GAS'],
 [114.21,117.55,'gasLesson','FAST, HOT GAS','ILLUSTRATION · NOT FLUID SIMULATION'],
 [117.55,122.89,'gasLesson','GAS SPIRALS INWARD','ARTISTIC FLOW · NOT A SIMULATION'],
 [122.89,129.26,'hazards','A HOSTILE NEIGHBORHOOD','ILLUSTRATIVE DISPLAY · NO TELEMETRY'],
 [129.26,132.49,'quietChoice','A QUIET SUPERMASSIVE HOLE','COMPARISON · CONDITIONS VARY'],
 [132.49,138.1,'quietRisk','A QUIETER ENVIRONMENT','ILLUSTRATION · CONDITIONS VARY'],
 [138.1,141.28,'fall','THE IMPORTANT MOMENT','IMAGINED EXTERIOR'],
 [141.28,143.39,'horizonMap','APPROACHING THE HORIZON','CROSS-SECTION · SCHEMATIC'],
 [143.39,147.6,'boundary','THE EVENT HORIZON','CAUSAL SCHEMATIC'],
 [147.6,154.04,'escapeExamples','NOT LIGHT OR MATTER','CAUSAL SCHEMATIC'],
 [154.04,156.81,'crossing','NOT A SOLID SURFACE','DIAGRAM · NOT AN INTERIOR VIEW'],
 [156.81,164.73,'surfaceContrast','NOT A COSMIC WALL','COMPARISON · SCHEMATIC'],
 [164.73,171.96,'crossing','CROSSING A BOUNDARY','DIAGRAM · NOT A CAMERA VIEW'],
 [171.96,176.24,'futurePaths','EVERY FUTURE PATH LEADS IN','RADIAL CAUSAL SCHEMATIC'],
 [176.24,182.17,'engines','NO ENGINE CAN REVERSE IT','CAUSAL SCHEMATIC'],
 [182.17,185.08,'rocketFull','ENGINES AT FULL POWER','INSIDE HORIZON · SCHEMATIC'],
 [185.08,186.43,'turnAround','TURNING AROUND','INSIDE HORIZON · SCHEMATIC'],
 [186.43,191.91,'complaint','A VERY STRONGLY WORDED COMPLAINT','METAPHOR · NOT A PHYSICAL VIEW'],
 [191.91,198.05,'causal','NO FUTURE EXIT','RADIAL CAUSAL SCHEMATIC'],
 [198.05,210.17,'observerLesson','THE DISTANT OBSERVER','TWO PERSPECTIVES · ILLUSTRATIVE'],
 [210.17,214.36,'slowing','MOTION APPEARS TO SLOW','DISTANT VIEW · SCHEMATIC'],
 [214.36,217,'signals','SIGNALS ARRIVE LATER','SCHEMATIC · NOT COMPUTED'],
 [217,219.32,'redshift','REDSHIFT','SCHEMATIC · NOT QUANTITATIVE'],
 [219.32,222.35,'redshiftFainter','REDDER AND FAINTER','SCHEMATIC · NOT QUANTITATIVE'],
 [222.35,225.28,'fadeObserver','FADING FROM VIEW','DISTANT VIEW · SCHEMATIC'],
 [225.28,230.5,'stallView','A DISTANT VIEW','ILLUSTRATIVE OBSERVATION'],
 [230.5,237.05,'clockComparison','YOUR CLOCK KEEPS TICKING','LOCAL PROPER TIME · SCHEMATIC'],
 [237.05,242.34,'fastforward','NO COSMIC FAST-FORWARD','METAPHOR · NOT AN INTERIOR VIEW'],
 [242.34,246.41,'crossing','FINITE LOCAL TIME','SCHEMATIC · NOT A CAMERA VIEW'],
 [246.41,248.3,'clockComparison','BOTH PERSPECTIVES','ILLUSTRATIVE · NOT QUANTITATIVE'],
 [248.3,258.4,'clockComparison','BOTH PERSPECTIVES MATTER','ILLUSTRATIVE SIGNALS'],
 [258.4,265.53,'lightWindow','NOT A COSMIC FAST-FORWARD','LIGHT ACCESS · SCHEMATIC'],
 [265.53,271.36,'futureNotStream','NO SUBSCRIPTION TO THE FUTURE','METAPHOR · NOT A PREDICTION'],
 [271.36,274.64,'fall','DEEPER IN THE STORY','ILLUSTRATION · NOT AN INTERIOR VIEW'],
 [274.64,279.02,'bodyGradient','GRAVITY IS NOT UNIFORM','TIDAL DIFFERENCE · SCHEMATIC'],
 [279.02,284.49,'bodyGradient','NEARER AND FARTHER','TIDAL DIFFERENCE · SCHEMATIC'],
 [284.49,287.9,'namedGradient','WHAT IS A TIDAL FORCE?','RELATIVE PULL · SCHEMATIC'],
 [287.9,300,'bodyTides','STRETCHED AND SQUEEZED','SCHEMATIC · NOT BIOMECHANICS'],
 [300,310.2,'bodyTides','SPAGHETTIFICATION','EXAGGERATED ILLUSTRATION'],
 [310.2,314.79,'pastaAnalogy','WHY THE NAME?','METAPHOR · NOT LITERAL'],
 [314.79,320.26,'massComparison','SMALLER BLACK HOLE','TIDAL COMPARISON · NOT TO SCALE'],
 [320.26,323.01,'massComparison','TIDES BEFORE THE HORIZON','SCHEMATIC · CONDITIONS VARY'],
 [323.01,328.75,'massComparison','SUPERMASSIVE BLACK HOLE','TIDAL COMPARISON · NOT TO SCALE'],
 [328.75,333.96,'massComparison','CROSSING IN WEAKER TIDES','SCHEMATIC · CONDITIONS VARY'],
 [333.96,337.85,'temporaryComfort','WEAKER TIDES ARE NOT SAFETY','CONDITIONAL · SCHEMATIC'],
 [337.85,341.29,'causal','THE EXIT IS STILL LOST','CAUSAL SCHEMATIC'],
 [341.29,345.4,'elevator','AN UNCOMFORTABLE ANALOGY','METAPHOR · NOT AN INTERIOR VIEW'],
 [345.4,349.93,'unknown','WHERE OUR MODEL ENDS','CLASSICAL DESCRIPTION · SCHEMATIC'],
 [349.93,358.76,'singularity','A CLASSICAL SINGULARITY','NON-ROTATING MODEL · NOT OBSERVED'],
 [358.76,362.28,'singularity','THE CLASSICAL LIMIT','NOT AN OBSERVED INTERIOR'],
 [362.28,369.1,'classicalBreakdown','WHEN EQUATIONS BREAK DOWN','CLASSICAL LIMIT · NOT OBSERVED'],
 [369.1,384.66,'quantumGap','WE DO NOT YET KNOW','QUANTUM GRAVITY IS UNRESOLVED'],
 [384.66,393.28,'questions','QUESTIONS WITHOUT AN ANSWER','ABSTRACT · NOT A PHYSICAL VIEW'],
 [393.28,398.96,'theory','WHEN THE MATH ENDS','CURRENT THEORIES ARE INCOMPLETE'],
 [398.96,404.9,'fall','STILL FALLING','ILLUSTRATION · NOT AN INTERIOR VIEW'],
 [404.9,416.44,'future','THE COSMIC-FAST-FORWARD IDEA','IMAGINED · NOT A PREDICTION'],
 [416.44,424.86,'galaxies','AN IMAGINED COSMIC FUTURE','NOT A PREDICTION'],
 [424.86,433.21,'lightWindow','WHAT CAN REACH YOU?','CONCEPTUAL LIGHT ACCESS'],
 [433.21,436.41,'lightWindow','ONLY LIGHT THAT CAN ARRIVE','SCHEMATIC · NOT COMPUTED'],
 [436.41,440.16,'whatMatters','WHAT CAN YOU OBSERVE?','CONCEPTUAL · NOT COMPUTED'],
 [440.16,448.97,'lightWindow','ONLY LIGHT THAT CAN ARRIVE','SCHEMATIC · NOT COMPUTED'],
 [448.97,457.79,'future','NO GUARANTEED FAST-FORWARD','ILLUSTRATIVE'],
 [457.79,466.26,'paradoxChain','THE INFORMATION PARADOX','SYMBOLIC GRAPHIC'],
 [466.26,475.63,'stateQuestion','A PHYSICAL STATE','SYMBOLIC · NOT A QUANTUM MODEL'],
 [475.63,480.59,'fallingState','WHAT HAPPENS TO INFORMATION?','STATE & BOUNDARY · SYMBOLIC'],
 [480.59,484.38,'endpointQuestion','IF THE HOLE DISAPPEARS?','OPEN QUESTION · SYMBOLIC'],
 [484.38,491.24,'hawking','HAWKING RADIATION','SEMICLASSICAL PREDICTION · SYMBOLIC'],
 [491.24,499.14,'evaporation','AN ISOLATED HOLE CAN EVAPORATE','EXAGGERATED TIMESCALE'],
 [499.14,502.82,'paradoxChain','WHERE DOES THE INFORMATION GO?','UNRESOLVED · SYMBOLIC'],
 [502.82,505.38,'encoded','INFORMATION IN THE RADIATION?','OPEN QUESTION · SYMBOLIC'],
 [505.38,511.42,'research','PROGRESS AND OPEN QUESTIONS','RESEARCH · SYMBOLIC'],
 [511.42,519.74,'theory','THE MYSTERY REMAINS','THEORY STILL DEVELOPING'],
 [519.74,524.04,'noShortcut','THE SHIP CANNOT REPORT BACK','CAUSAL SCHEMATIC'],
 [524.04,530.06,'lens','A DISTORTED UNIVERSE','RECAP · SCHEMATIC'],
 [530.06,533.92,'boundary','A ONE-WAY BOUNDARY','RECAP · SCHEMATIC'],
 [533.92,538.0,'clocks','TIME AND PERSPECTIVE','RECAP · ILLUSTRATIVE'],
 [538.0,543.98,'tides','TIDAL FORCES','RECAP · SCHEMATIC'],
 [543.98,554.82,'knowledgeMap','THE LIMITS OF WHAT WE KNOW','RECAP · ABSTRACT'],
 [554.82,558.62,'evidenceBridge','MEASURING THEIR EFFECTS','EVIDENCE · SYMBOLIC'],
 [558.62,562.11,'shadowObservation','IMAGING A SHADOW','SYMBOLIC · NOT TELESCOPE DATA'],
 [562.11,565.46,'theory','THE MYSTERY REMAINS','RECAP · ABSTRACT'],
 [565.46,570.75,'departure','REMEMBER THE RULE','ARTISTIC EXTERIOR · NOT AN ESCAPE FROM INSIDE'],
 [570.75,575.47,'chooseAway','YOU DO NOT HAVE TO INVESTIGATE','EXTERIOR THOUGHT EXPERIMENT'],
 [575.47,581.427854,'departure','SOME THINGS ARE BETTER LEFT UNEXPLORED','ARTISTIC EXTERIOR · NOT AN ESCAPE FROM INSIDE']
].map(([start,end,scene,title,note],index)=>({start,end,scene,title,note,index}));
for(let i=0;i<sequences.length;i++){if(sequences[i].end<=sequences[i].start||i&&sequences[i].start!==sequences[i-1].end)throw Error('Invalid 2.5D story sequence');}
const palette={ink:'#08111b',night:'#050914',cream:'#f5ead4',muted:'#9bb1bb',blue:'#89d4e1',gold:'#f6bf84',orange:'#eb8051',red:'#c95843'};
const PI=Math.PI,TAU=PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),smooth=(a,b,x)=>{let q=clamp((x-a)/(b-a),0,1);return q*q*(3-2*q);},mix=(a,b,u)=>a+(b-a)*u;
function hash(n){const x=Math.sin(n*127.1+18.73)*43758.5453;return x-Math.floor(x);}
function path(points,stroke,width=1,alpha=1){ctx.save();ctx.globalAlpha*=alpha;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();ctx.restore();}
function ellipse(x,y,rx,ry,fill,stroke=null,lineWidth=1){ctx.beginPath();ctx.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,TAU);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lineWidth;ctx.stroke();}}
function round(x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.stroke();}}
function label(text,x,y,size=13,color=palette.muted,align='left',weight=600){ctx.fillStyle=color;ctx.font=`${weight} ${size}px system-ui,sans-serif`;ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.fillText(text,x,y);}
function glow(x,y,r,color,opacity=1){ctx.save();ctx.globalAlpha*=opacity;let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore();}
function arrow(x1,y1,x2,y2,color=palette.blue,width=3){const a=Math.atan2(y2-y1,x2-x1),h=11;ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x2-h*Math.cos(a-.5),y2-h*Math.sin(a-.5));ctx.lineTo(x2-h*Math.cos(a+.5),y2-h*Math.sin(a+.5));ctx.closePath();ctx.fill();}
function withTransform(x,y,scale,angle,fn){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);fn();ctx.restore();}
// Chapter tint is editorial atmosphere, not a physical temperature or a
// map of the interior. Blend boundaries so a direct seek and continuous play
// use the same color without a one-frame flash.
const atmosphere=[
 {at:0,rgb:[48,74,100]},{at:63,rgb:[41,86,105]},
 {at:138,rgb:[98,68,58]},{at:198,rgb:[50,80,102]},
 {at:271,rgb:[95,70,62]},{at:345,rgb:[70,64,90]},
 {at:405,rgb:[50,79,95]},{at:458,rgb:[86,69,76]},
 {at:524,rgb:[58,78,91]}
];
function atmosphereAt(t){
 let index=0;while(index+1<atmosphere.length&&t>=atmosphere[index+1].at-3)index++;
 if(index===0)return atmosphere[0].rgb;
 const a=atmosphere[index-1],b=atmosphere[index],u=smooth(b.at-3,b.at+3,t);
 return a.rgb.map((v,i)=>Math.round(mix(v,b.rgb[i],u)));
}
// The star planes are static vector artwork rendered once at the chosen native
// resolution. Their independent absolute-time offsets are still evaluated on
// every frame; caching avoids repainting hundreds of identical dots per frame.
const starPlanes=[];
function starPlane(layer){
 if(starPlanes[layer])return starPlanes[layer];
 const c=document.createElement('canvas');c.width=1440*renderScale;c.height=720*renderScale;
 const g=c.getContext('2d');g.scale(renderScale,renderScale);g.translate(70,0);
 for(let i=0;i<95+layer*25;i++){
  const x=hash(i+layer*941)*1440-70,y=hash(i+layer*313+700)*720,r=(.45+hash(i+layer*99)*1.15)*(1+layer*.22);
  g.globalAlpha=.17+hash(i+110)*.6;g.beginPath();g.ellipse(x,y,r,r,0,0,TAU);g.fillStyle=layer===2?'#f2d7b7':'#a7c8da';g.fill();
 }
 starPlanes[layer]=c;return c;
}
function background(t,shot){let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#060b17');g.addColorStop(.55,'#101b29');g.addColorStop(1,'#070c14');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);const [r,green,b]=atmosphereAt(t);glow(970,170,490,`rgba(${r},${green},${b},.20)`);glow(150,510,400,`rgba(${r},${green},${b},.12)`);
 for(let layer=0;layer<3;layer++){ctx.save();let drift=(t*(.6+layer*.8))%W;ctx.translate(-drift*.16,Math.sin(t*.015+layer)*2*layer);ctx.drawImage(starPlane(layer),-70,0,1440,720);ctx.restore();}
}
function hole(x,y,s,t,{disk=true}={}){withTransform(x,y,s,0,()=>{
 if(disk){glow(0,0,250,'rgba(238,122,63,.17)');
 // Painted secondary disk arc suggests lensing. Its geometry and glow are
 // artistic: it is not a ray-traced or radiative-transfer solution.
 ctx.save();ctx.rotate(-.1);ctx.shadowColor='rgba(251,149,84,.7)';ctx.shadowBlur=16;
 for(let k=0;k<7;k++){ctx.beginPath();ctx.moveTo(-212,4);ctx.bezierCurveTo(-145,-35,-115,-145-k*3,0,-147-k*3);ctx.bezierCurveTo(115,-145-k*3,145,-35,212,4);ctx.strokeStyle=`rgba(255,${153+k*6},${88+k*8},${.19+k*.045})`;ctx.lineWidth=4;ctx.stroke();}ctx.restore();
 ctx.save();ctx.rotate(-.1);ellipse(0,0,238,59,'rgba(235,115,56,.18)');for(let i=0;i<17;i++){let r=102+i*7;ellipse(0,0,r,r*.235,null,`rgba(255,${145+i*3},${75+i*4},${.16+i*.018})`,3+i%3);}for(let i=0;i<24;i++){let a=i*2.4+t*.08,r=135+hash(i+99)*95;ellipse(r*Math.cos(a),r*.235*Math.sin(a),2+hash(i)*2,1.2,'rgba(255,222,171,.7)');}ctx.restore();}
 let g=ctx.createRadialGradient(0,0,62,0,0,140);g.addColorStop(0,'#02040a');g.addColorStop(.72,'#02040a');g.addColorStop(.75,'rgba(246,181,118,.9)');g.addColorStop(.79,'rgba(248,155,84,.3)');g.addColorStop(1,'rgba(0,0,0,0)');ellipse(0,0,140,140,g);ellipse(0,0,102,102,'#02040a');
 if(disk){ctx.save();ctx.rotate(-.1);ctx.beginPath();ctx.rect(-270,0,540,100);ctx.clip();for(let i=0;i<14;i++){let r=105+i*8;ellipse(0,0,r,r*.235,null,`rgba(255,${132+i*5},${69+i*6},${.32+i*.025})`,3+i%2);}ctx.restore();}
 ctx.save();ctx.strokeStyle='rgba(181,218,226,.25)';ctx.lineWidth=1.2;for(let i=0;i<2;i++){ctx.beginPath();ctx.ellipse(0,0,115+i*19,115+i*19,0,-1.5,-.25);ctx.stroke();ctx.beginPath();ctx.ellipse(0,0,117+i*19,117+i*19,0,1.65,2.95);ctx.stroke();}ctx.restore();
 });}
function traveller(x,y,s,t,angle=0,stretch=1){withTransform(x,y,s,angle,()=>{let wave=Math.sin(t*.8)*.12;ctx.scale(1/Math.sqrt(stretch),stretch);ctx.lineCap='round';ctx.lineJoin='round';
 // Back pack and articulated suit are flat vector artwork with highlights.
 round(-29,-46,58,82,12,'#263e4b','#8ba9b0');round(-24,-41,48,61,8,'#426270');
 const limb=(x1,y1,x2,y2,w)=>{ctx.strokeStyle='#283f4a';ctx.lineWidth=w+5;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.strokeStyle='#dae4df';ctx.lineWidth=w;ctx.stroke();};
 limb(-16,25,-25-5*wave,78,17);limb(16,25,26+5*wave,78,17);ellipse(-26,80,12,7,'#334d58');ellipse(27,80,12,7,'#334d58');
 limb(-26,-26,-53,-2+wave*20,15);limb(26,-26,52,-2-wave*20,15);ellipse(-53,-2+wave*20,9,9,'#334d58');ellipse(52,-2-wave*20,9,9,'#334d58');
 let g=ctx.createLinearGradient(-30,-42,32,35);g.addColorStop(0,'#f4f3e9');g.addColorStop(1,'#879e9f');round(-29,-38,58,75,20,g,'#45606a');round(-13,-23,27,19,4,'#3e6271');round(-9,-19,8,5,1,palette.orange);round(2,-19,8,5,1,palette.blue);path([[-21,12],[20,12]],'#8b9da0',2);
 ellipse(0,-63,31,33,'#dce8e2','#5d777d',3);ellipse(0,-65,25,21,'#112735');let vg=ctx.createLinearGradient(-20,-78,15,-52);vg.addColorStop(0,'#5c9cad');vg.addColorStop(.5,'#182c3d');vg.addColorStop(1,'#101a29');ellipse(0,-65,24,19,vg);path([[-16,-73],[-5,-77],[7,-77]],'rgba(255,255,255,.45)',2);ellipse(-29,-61,4,8,palette.gold);ellipse(29,-61,4,8,palette.gold);
 });}
// One recognizable craft is reused in the exterior and explanatory cutaways.
// Separate painted layers suggest thickness; proportions are art-directed.
function ship(x,y,s,t,angle=0){withTransform(x,y,s,angle,()=>{
 ctx.lineJoin='round';ctx.lineCap='round';
 for(const side of [-1,1]){
  ctx.fillStyle='#253f4c';ctx.strokeStyle='#91acb0';ctx.lineWidth=1.7;ctx.beginPath();ctx.moveTo(-67,side*13);ctx.lineTo(-91,side*42);ctx.lineTo(-26,side*37);ctx.lineTo(10,side*21);ctx.closePath();ctx.fill();ctx.stroke();
  path([[-81,side*38],[-29,side*33],[0,side*19]],'#c9956e',2);
  let engine=ctx.createLinearGradient(0,side*19,0,side*38);engine.addColorStop(0,'#8ca6a4');engine.addColorStop(1,'#253b4b');round(-96,side*29-9,62,18,8,engine,'#adc3bd');
  ellipse(-96,side*29,7,7,'#142b3b','#81c9dc',1);ellipse(-97,side*29,3.4,3.4,'#8ee7f2');
  for(let i=0;i<4;i++)path([[-82+i*10,side*23],[-82+i*10,side*34]],'#365868',1);
 }
 ctx.shadowColor='rgba(81,191,216,.25)';ctx.shadowBlur=11;let hull=ctx.createLinearGradient(0,-36,0,37);hull.addColorStop(0,'#b4c7c3');hull.addColorStop(.3,'#6e9196');hull.addColorStop(.54,'#365a6b');hull.addColorStop(1,'#182e40');
 ctx.beginPath();ctx.moveTo(-103,0);ctx.quadraticCurveTo(-78,-18,-44,-23);ctx.lineTo(-9,-36);ctx.quadraticCurveTo(50,-37,80,-19);ctx.lineTo(113,0);ctx.quadraticCurveTo(85,21,55,28);ctx.lineTo(-12,36);ctx.lineTo(-50,21);ctx.closePath();ctx.fillStyle=hull;ctx.fill();ctx.strokeStyle='#bdd2cd';ctx.lineWidth=1.8;ctx.stroke();ctx.shadowBlur=0;
 ctx.fillStyle='rgba(17,40,55,.72)';ctx.beginPath();ctx.moveTo(-76,4);ctx.lineTo(-36,18);ctx.lineTo(18,27);ctx.lineTo(73,15);ctx.lineTo(99,2);ctx.lineTo(54,9);ctx.lineTo(-35,9);ctx.closePath();ctx.fill();
 path([[-88,-3],[-47,-16],[-8,-27],[54,-23],[91,-10]],'rgba(247,237,210,.72)',1.5);path([[-78,10],[-41,20],[-7,27],[47,23]],'#8eb0b2',1);
 for(let i=0;i<5;i++){path([[-55+i*10,-12],[-51+i*10,-3]],'#31586a',1.2);ellipse(-55+i*9,13,1,1,'#dcb28b');}
 round(-47,-8,33,15,4,'#284d5b','#89a9a9');for(let i=0;i<3;i++)round(-41+i*9,-5,5,4,1,i===1?'#dba477':'#a9d9dc');
 let canopy=ctx.createLinearGradient(4,-17,39,15);canopy.addColorStop(0,'#97c9cb');canopy.addColorStop(.32,'#24556a');canopy.addColorStop(1,'#0a1b2a');ellipse(26,-2,27,16,canopy,'#d0dbcf',1.6);
 ellipse(21,-4,4,4,'#b9d2ce');round(17,0,8,7,3,'#91aca8');path([[8,-10],[22,-14],[34,-12]],'rgba(255,255,255,.6)',1.2);
 path([[61,-12],[80,-8],[96,0]],'#d6b38d',2);ellipse(101,0,2.5,2.5,Math.sin(t*2)>0?'#ffdb9f':'#cd8a60');
 });}
function star(x,y,r,color=palette.cream){ctx.save();ctx.translate(x,y);glow(0,0,r*4,color,.15);ctx.fillStyle=color;ctx.beginPath();for(let i=0;i<8;i++){let a=i*PI/4-PI/2,q=i%2?r*.23:r;ctx.lineTo(Math.cos(a)*q,Math.sin(a)*q);}ctx.closePath();ctx.fill();ctx.restore();}
function clock(x,y,r,t,rate=1,color=palette.blue){ctx.save();glow(x,y,r*1.7,color,.08);ellipse(x,y,r,r,'#102330',color,3);for(let i=0;i<12;i++){let a=i*TAU/12;path([[x+Math.sin(a)*r*.8,y-Math.cos(a)*r*.8],[x+Math.sin(a)*r*.91,y-Math.cos(a)*r*.91]],color,i%3?2:4);}let a=t*rate*TAU/60;path([[x,y],[x+Math.sin(a)*r*.64,y-Math.cos(a)*r*.64]],palette.gold,4);ellipse(x,y,5,5,palette.cream);ctx.restore();}
function panel(x,y,w,h){round(x,y,w,h,10,'rgba(5,13,22,.74)','rgba(139,185,193,.35)');}
function wave(x,y,w,h,phase,color,cycles=5,alpha=1){ctx.save();ctx.globalAlpha*=alpha;ctx.beginPath();for(let i=0;i<=160;i++){let q=i/160,yy=y+Math.sin(q*cycles*TAU-phase)*h; i?ctx.lineTo(x+q*w,yy):ctx.moveTo(x,yy);}ctx.strokeStyle=color;ctx.lineWidth=3;ctx.stroke();ctx.restore();}
function rays(x,y,s,t){withTransform(x,y,s,0,()=>{ellipse(0,0,76,76,'#03070e','#eab582',2);star(-250,0,15);ellipse(250,0,17,17,'#35566a',palette.blue,2);for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(-235,0);ctx.bezierCurveTo(-150,0,-130,side*120,0,side*115);ctx.bezierCurveTo(130,side*120,150,0,235,0);ctx.strokeStyle=side<0?palette.gold:palette.blue;ctx.lineWidth=3;ctx.stroke();let q=((t*.15+(side+1)*.22)%1+1)%1,z=q<.5?q*2:(q-.5)*2,inv=1-z;const point=q<.5?[[-235,0],[-150,0],[-130,side*120],[0,side*115]]:[[0,side*115],[130,side*120],[150,0],[235,0]];let x=inv**3*point[0][0]+3*inv**2*z*point[1][0]+3*inv*z*z*point[2][0]+z**3*point[3][0],y=inv**3*point[0][1]+3*inv**2*z*point[1][1]+3*inv*z*z*point[2][1]+z**3*point[3][1];ellipse(x,y,6,6,side<0?palette.gold:palette.blue);} });}
function galaxy(x,y,s,t){withTransform(x,y,s,0,()=>{glow(0,0,120,'rgba(231,162,124,.3)');for(let i=0;i<220;i++){let r=6+hash(i+79)*95,a=i*2.399963+r*.04+t*.02;ellipse(Math.cos(a)*r,Math.sin(a)*r*.35,1+hash(i)*2,1+hash(i)*1.2,i%5?palette.blue:palette.gold);}ellipse(0,0,8,5,palette.cream);});}
function observer(x,y,s,t){withTransform(x,y,s,0,()=>{round(-38,-26,76,52,6,'#334e5b','#b9d1ce');ellipse(0,0,17,17,'#0e202f',palette.blue,2);ellipse(0,0,6,6,palette.gold);for(const d of [-1,1]){path([[d*38,0],[d*70,0]],'#8bacb5',4);round(d<0?-120:70,-20,50,40,2,'#243b52',palette.blue);for(let i=0;i<4;i++)path([[d<0?-119:71,-17+i*10],[d<0?-70:119,-17+i*10]],'#7397a6',1);}path([[0,-26],[0,-48]],'#a3bdc1',3);ellipse(0,-50,4,4,palette.gold);});}
function building(x,y,s,t){withTransform(x,y,s,0,()=>{round(-140,-150,280,300,4,'#263b4c','#7b98a2');for(let side of [-1,1])for(let row=0;row<4;row++)for(let col=0;col<2;col++){round(side*(52+col*43)-13,-117+row*62,26,34,2,(row+col)%3?'#719da2':'#dba175');}round(-24,-140,48,274,2,'#0b1926','#9fb8b6');const liftY=mix(75,-60,((t-341.29)/4.11)%1);round(-20,liftY-26,40,52,2,'#5e808a');ellipse(0,liftY-7,7,8,'#e4d4b7');round(-5,liftY+2,10,15,2,'#e4d4b7');for(let i=0;i<9;i++){let fx=-125+i*30;ctx.fillStyle=i%2?palette.orange:palette.gold;ctx.beginPath();ctx.moveTo(fx-8,-150);ctx.quadraticCurveTo(fx-12,-162,fx+Math.sin(t*4+i)*5,-178-8*hash(i));ctx.quadraticCurveTo(fx+13,-161,fx+8,-150);ctx.fill();}});}
function grid(x,y,w,h){ctx.save();ctx.globalAlpha=.22;for(let i=0;i<=8;i++)path([[x+i*w/8,y],[x+i*w/8,y+h]],palette.blue,1);for(let i=0;i<=5;i++)path([[x,y+i*h/5],[x+w,y+i*h/5]],palette.blue,1);ctx.restore();}
function schematicHorizon(t,u){grid(220,190,840,300);path([[650,184],[650,503]],palette.gold,2);label('OUTSIDE',360,480,13,palette.blue,'center');label('INSIDE',900,480,13,palette.gold,'center');label('HORIZON',650,174,13,palette.gold,'center');arrow(290,402,980,402,'#719eaa',2);let x=mix(365,925,u);traveller(x,333,.68,t,PI/2);clock(990,245,43,t,1);}
function causal(t){grid(270,170,740,330);path([[850,160],[850,500]],palette.gold,2);label('HORIZON',850,149,12,palette.gold,'center');label('FUTURE ↑',1000,225,14,palette.blue,'center');label('← DEEPER',410,500,14,palette.blue,'center');for(let i=0;i<4;i++){let x=755-i*70;let pts=[];for(let j=0;j<=30;j++){let q=j/30;pts.push([x-120*q-40*q*q,460-250*q]);}path(pts,i%2?palette.gold:palette.blue,3,.8);let q=((t*.12+i*.22)%1+1)%1;ellipse(x-120*q-40*q*q,460-250*q,6,6,i%2?palette.gold:palette.blue);}}
function tides(t,u,mode='tides'){let amount=mode==='stretch'?mix(1.35,2.15,u):mode==='gradient'?1:mix(1,1.45,u);traveller(640,338,1.68/Math.sqrt(amount),t,0,amount);arrow(640,165,640,108,palette.gold,4);arrow(640,495,640,552,palette.gold,4);arrow(450,338,510,338,palette.blue,4);arrow(830,338,770,338,palette.blue,4);label('RADIAL STRETCH',900,240,12,palette.gold,'left');label('SIDEWAYS COMPRESSION',900,265,12,palette.blue,'left');}
function infoBits(t,x,y,spreading=false){for(let i=0;i<36;i++){let xx=x+(i%6)*22,yy=y+Math.floor(i/6)*22;let a=t*.4+i;ctx.save();ctx.translate(xx,yy);ctx.rotate(a*.15);round(-7,-7,14,14,2,i%3?palette.blue:palette.gold);ctx.restore();}}
// A shared 2.5D exterior world. The coordinates are editorial plane units,
// not a physical orbit. All cameras sample the same absolute-time trajectories
// instead of moving or respawning the traveller/vehicle at editorial cuts.
function worldAt(t){
 const approach=smooth(0,138,t),depart=smooth(565,581.427854,t);
 return {hole:{x:960,y:300},traveller:{x:mix(mix(340,650,approach),360,depart),y:mix(315,300,approach)},ship:{x:mix(mix(220,520,approach),245,depart),y:mix(475,450,approach)}};
}
// Withhold the visual reveal until the narrated encounter; the world track
// remains continuous, only the object is withheld by the opening edit.
function exteriorHoleVisible(scene,t){return !(t<7.67&&(scene==='drift'||scene==='ship'));}
function exterior(scene,t,shot){
 const world=worldAt(t),shift=[0,-60,60][shot.variant]+5*Math.sin(t*.08);
 let anchor=world.traveller,center={x:350,y:305},zoom=1;
 if(scene==='ship'){anchor=world.ship;center={x:570,y:325};zoom=1.8;}
 if(scene==='reveal'||scene==='shadow'){anchor=world.hole;center={x:760,y:300};zoom=1.52;}
 if(scene==='departure'){anchor=world.traveller;center={x:340,y:305};zoom=1;}
 const at=(p,depth)=>({x:center.x+(p.x-anchor.x)*zoom+shift*depth,y:center.y+(p.y-anchor.y)*zoom});
 const h=at(world.hole,.16),a=at(world.traveller,.85),v=at(world.ship,.55);
 if(exteriorHoleVisible(scene,t))hole(h.x,h.y,zoom,t,{disk:scene!=='shadow'});
 if(scene!=='shadow'){
  if(scene!=='ship')traveller(a.x,a.y,1.55*zoom,t,-.18);
  if(scene!=='reveal')ship(v.x,v.y,1.0*zoom,t,.06);
 }
 if(scene==='departure')arrow(500,480,320,440,palette.blue,2);
}
const details=makeDetailScenes({ctx,palette,PI,TAU,mix,clamp,hash,path,ellipse,round,label,glow,arrow,traveller,ship,hole,clock,panel,star,galaxy,observer,infoBits});
const clarity=makeClarityScenes({ctx,palette,PI,TAU,mix,clamp,path,ellipse,round,label,glow,arrow,traveller,ship,hole,clock,panel,observer,infoBits});
const explain=makeExplainScenes({ctx,palette,PI,TAU,mix,clamp,hash,path,ellipse,round,label,glow,arrow,ship,traveller,hole,star,galaxy,observer,panel});
const narrative=makeNarrativeScenes({ctx,palette,PI,TAU,mix,clamp,hash,path,ellipse,round,label,glow,arrow,ship,traveller,hole,clock,panel,star,galaxy,observer,infoBits,horizonModel});
const beatScenes=makeBeatScenes({ctx,palette,PI,TAU,hash,path,ellipse,round,label,glow,arrow,ship,traveller,hole,clock,panel,star,galaxy,observer,infoBits});
const reasoning=makeReasoningScenes({ctx,palette,PI,TAU,path,ellipse,round,label,glow,arrow,traveller,ship,hole,clock,panel,star,observer});
const learning=makeLearningScenes({ctx,palette,PI,TAU,path,ellipse,round,label,glow,arrow,ship,traveller,hole,star,observer,panel});
const comparisons=makeComparisonScenes({ctx,palette,PI,TAU,path,ellipse,round,label,glow,arrow,traveller,ship,star,observer,clock,panel});
const artDirection=makeArtDirection({ctx,palette,PI,TAU,path,ellipse,round,label,glow,arrow,ship,traveller,star,clock});
const wideDesign=makeWideDesign({ctx,palette,PI,TAU,hash,path,ellipse,round,label,glow,arrow,ship,traveller,hole,star,observer});
const finalDesign=makeFinalDesign({ctx,palette,PI,TAU,path,ellipse,round,label,glow,arrow,ship,traveller,star,observer,clock});
function sceneDraw(scene,t,u,shot){if(scene==='lens'&&t>=524&&artDirection.draw('lensingLesson',t))return;if(finalDesign.draw(scene,t,u,shot)||wideDesign.draw(scene,t,u,shot)||artDirection.draw(scene,t,u,shot)||comparisons.draw(scene,t,u,shot)||learning.draw(scene,t,u,shot)||reasoning.draw(scene,t,u,shot)||beatScenes.draw(scene,t,u,shot)||narrative.draw(scene,t,u,shot)||explain.draw(scene,t,u,shot)||clarity.draw(scene,t,u,shot)||details.draw(scene,t,u,shot))return;const v=shot.variant,parallax=[0,-60,60][v]+Math.sin(t*.08)*5;
 switch(scene){
 case 'drift':case 'fall':case 'approach':case 'departure':case 'ship':case 'reveal':case 'shadow':{exterior(scene,t,shot);break;}
 case 'stars':{for(let i=0;i<18;i++)star(160+hash(i)*970,120+hash(i+33)*360,3+hash(i+8)*6,i%4?palette.blue:palette.gold);traveller(370,340,1.6,t,-.12);break;}
 case 'choice':{panel(155,174,465,302);panel(660,174,465,302);ship(372,335,1.35,t,PI);arrow(430,400,260,400,palette.blue,3);hole(900,315,.94,t);arrow(750,400,840,400,palette.gold,3);label('TURN AWAY',390,210,15,palette.blue,'center');label('GET CLOSER',895,210,15,palette.gold,'center');break;}
 case 'gravity':{grid(180,180,920,320);for(let i=0;i<5;i++){let y=205+i*58;ctx.beginPath();ctx.moveTo(200,y);ctx.bezierCurveTo(435,y,470,y+(i-2)*15,540,330+(i-2)*35);ctx.bezierCurveTo(740,330+(i-2)*35,820,y,1080,y);ctx.strokeStyle='rgba(131,208,222,.6)';ctx.lineWidth=2;ctx.stroke();}hole(650,330,.9,t,{disk:false});star(230,265,10);break;}
 case 'oneway':case 'causal':{causal(t);break;}
 case 'boundary':case 'crossing':{let progress=t>=143.39&&t<154.04?u*.30:t>=154.04&&t<171.96?(t-154.04)/(171.96-154.04):u;schematicHorizon(t,progress);break;}
 case 'engines':{causal(t);ship(500,380,.95,t,PI);for(let i=0;i<4;i++)path([[555,380+i*9],[620+15*Math.sin(t*3+i),380+i*9]],palette.orange,3,.8);label('THRUST DOES NOT CREATE AN EXIT',645,568,14,palette.cream,'center');break;}
 case 'cockpit':case 'window':{ctx.fillStyle='#142b39';ctx.fillRect(0,0,W,100);ctx.fillRect(0,490,W,230);ctx.fillRect(0,0,120,H);ctx.fillRect(1160,0,120,H);path([[120,102],[1160,102],[1160,490],[120,490],[120,102]],'#7694a0',5);hole(745,292,1.15,t);if(scene==='cockpit'){traveller(360,455,1.6,t,0);for(let i=0;i<12;i++)round(530+i*42,535,26,9,2,i%3?palette.blue:palette.gold);}else for(let i=0;i<7;i++)star(240+hash(i)*700,160+hash(i+4)*240,4);break;}
 case 'lens':{hole(640,320,1.5,t,{disk:false});for(let i=0;i<12;i++){const a=i*TAU/12,r=220+(i%3)*38;ctx.beginPath();ctx.arc(640,320,r,a-.18,a+.18);ctx.strokeStyle=i%2?palette.blue:palette.gold;ctx.lineWidth=3;ctx.stroke();star(640+Math.cos(a)*r,320+Math.sin(a)*r,5);}break;}
 case 'light':{rays(640,330,1.4,t);break;}
 case 'disk':{hole(670,320,2.05,t);break;}
 case 'gas':{for(let j=0;j<10;j++){let pts=[];for(let i=0;i<=90;i++){let x=110+i*12,y=195+j*31+25*Math.sin(x*.008+j*.6);pts.push([x,y]);}path(pts,j%3?palette.orange:palette.gold,2,.55);for(let k=0;k<12;k++){let q=((t*.1+k/12+j*.071)%1+1)%1,x=110+q*1080,y=195+j*31+25*Math.sin(x*.008+j*.6);ellipse(x,y,3+hash(j*19+k)*3,3+hash(j*19+k)*3,j%3?palette.gold:palette.blue);}}break;}
 case 'quiet':{panel(140,180,1000,330);hole(400,335,1.1,t,{disk:false});ellipse(400,335,162,162,null,'rgba(134,210,220,.2)',2);label('RELATIVELY QUIET',710,285,26,palette.cream,'center');label('SURROUNDINGS AND RADIATION VARY',710,320,14,palette.muted,'center');label('SCALE AND ENVIRONMENT ARE ARTISTIC',710,355,13,palette.muted,'center');break;}
 case 'observer':case 'signals':{panel(90,165,520,335);panel(670,165,520,335);hole(445,325,.85,t);ship(310,330,.95,t);observer(920,320,1.3,t);let pulse=((t*.18)%1+1)%1;arrow(570,325,710,325,palette.blue,2);ellipse(570+pulse*140,325,7,7,palette.gold);label('FALLING OBSERVER',350,205,14,palette.gold,'center');label('DISTANT OBSERVER',930,205,14,palette.blue,'center');break;}
 case 'redshift':{label('SHORTER WAVELENGTH',300,205,14,palette.blue,'center');label('LONGER WAVELENGTH',970,205,14,palette.orange,'center');wave(100,305,450,55,t*2,palette.blue,9);wave(730,305,450,55,t*.8,palette.orange,3,.65);arrow(590,305,690,305,palette.muted,2);for(let i=0;i<8;i++)ellipse(750+i*54,440,7,7,`rgba(227,105,73,${.75-i*.07})`);break;}
 case 'localclock':{clock(640,320,145,t,1);label('LOCAL CLOCK',640,525,16,palette.cream,'center');break;}
 case 'clocks':{clock(420,325,120,t,.6,palette.gold);clock(860,325,120,t,1,palette.blue);label('DISTANT SIGNALS',420,505,14,palette.gold,'center');label('LOCAL CLOCK',860,505,14,palette.blue,'center');break;}
 case 'gradient':case 'tides':case 'stretch':{tides(t,u,scene);break;}
 case 'masses':{hole(375,315,.65,t,{disk:false});hole(880,315,1.35,t,{disk:false});for(const [x,r,len,c] of [[375,75,87,palette.gold],[880,145,43,palette.blue]]){arrow(x,315-r-16,x,315-r-16-len,c,4);arrow(x,315+r+16,x,315+r+16+len,c,4);}label('SMALLER MASS',375,525,14,palette.gold,'center');label('SUPERMASSIVE',880,525,14,palette.blue,'center');label('STRONGER HORIZON TIDES',375,550,12,palette.muted,'center');label('WEAKER HORIZON TIDES',880,550,12,palette.muted,'center');break;}
 case 'elevator':{building(640,320,1.1,t);break;}
 case 'unknown':case 'singularity':case 'theory':{let radius=scene==='singularity'?mix(70,22,u):75;for(let j=0;j<7;j++){ctx.save();ctx.translate(640,320);ctx.rotate(j*PI/7+t*.02);ellipse(0,0,220,55,null,j%2?'rgba(129,212,224,.28)':'rgba(246,184,132,.25)',1.4);ctx.restore();}glow(640,320,190,'rgba(200,134,109,.18)');ellipse(640,320,radius,radius,'#050911','#e9b88c',2);label(scene==='theory'?'GENERAL RELATIVITY  +  QUANTUM THEORY':'?',640,500,scene==='theory'?17:38,palette.cream,'center');break;}
 case 'future':case 'galaxies':{let left=scene==='galaxies'?mix(360,560,u):420,right=scene==='galaxies'?mix(850,660,u):780;galaxy(left,285,1.4,t);galaxy(right,310,1.2,-t);star(170,420,22,palette.gold);ctx.save();if(scene==='galaxies')ctx.globalAlpha=.15+.85*Math.sin(PI*u);round(970,365,98,85,5,'#273e49');for(let i=0;i<7;i++)round(980+i*12,385+(i%3)*7,7,50-(i%3)*7,1,palette.blue);ctx.restore();path([[120,510],[1160,510]],palette.muted,2,.55);for(let x of [170,420,780,1020])ellipse(x,510,5,5,palette.gold);break;}
 case 'lightaccess':{traveller(830,335,1.35,t,0);for(let i=0;i<5;i++){let pts=[];for(let j=0;j<=50;j++){let q=j/50;pts.push([150+630*q,185+i*65+Math.sin(q*PI)*((i-2)*22)]);}path(pts,i<3?palette.blue:'#546672',2,i<3?.85:.45);if(i<3){let q=((t*.14+i*.25)%1+1)%1;ellipse(150+630*q,185+i*65+Math.sin(q*PI)*((i-2)*22),6,6,palette.gold);}}label('ARRIVING LIGHT',240,170,12,palette.blue);label('NOT ALL SIGNALS CAN ARRIVE',240,525,12,palette.muted);break;}
 case 'state':case 'information':{panel(170,190,940,300);infoBits(t,300,260);arrow(485,325,610,325,palette.blue,2);ellipse(750,325,100,100,'#050910',palette.gold,2);label('?',940,350,72,palette.cream,'center');label('STATE',355,455,13,palette.blue,'center');label('HORIZON ICON',750,455,13,palette.gold,'center');break;}
 case 'hawking':case 'evaporation':{let size=scene==='evaporation'?mix(125,62,u):105;ellipse(640,325,size,size,'#050910',palette.gold,3);for(let i=0;i<36;i++){let a=i*2.399963,q=((t*.11+i*.071)%1+1)%1,r=size+20+q*210;ellipse(640+Math.cos(a)*r,325+Math.sin(a)*r*.7,3+2*hash(i),3+2*hash(i),i%2?palette.blue:palette.gold);}break;}
 case 'observatory':{ctx.fillStyle='#172635';ctx.fillRect(0,500,W,220);for(let i=0;i<3;i++){let x=350+i*270,y=400+i*20,s=1-i*.18;withTransform(x,y,s,-.25,()=>{ctx.strokeStyle='#99b7bc';ctx.lineWidth=7;ctx.beginPath();ctx.arc(0,0,75,0,PI);ctx.stroke();path([[0,70],[0,135]],'#99b7bc',8);path([[-35,135],[35,135]],'#99b7bc',8);for(let j=0;j<7;j++)path([[0,35],[(j-3)*23,0]],'#75969d',1);});}hole(1020,205,.65,t);break;}
 }
}

// Editorial markers are separate from the continuously time-evaluated layers.
// Cinematic scenes use these for cuts; explanatory layouts can hold steady.
function shotAt(t,sequence){const duration=sequence.end-sequence.start,limit=sequence.start<63?2.2:4.4;let count=Math.max(1,Math.ceil(duration/limit));let i=Math.min(count-1,Math.floor((t-sequence.start)/duration*count));return {id:`${sequence.index}-${i}`,index:i,count,variant:(sequence.index+i)%3,progress:clamp(((t-sequence.start)/duration*count)-i,0,1)};}
// Explanation layouts have one stable absolute-time framing across editorial
// markers; arbitrary cuts must not move a boundary or swap positions while a
// diagram is being read. Exterior and cockpit shots retain their camera cuts.
const cinematicScenes=new Set(['drift','stars','ship','reveal','shadow','approach','fall','departure','cockpit','window','warpedWindow','disk']);
function cameraAt(t,scene,shot){
 if(cinematicScenes.has(scene))return {pan:[-28,42,-38][shot.variant],zoom:[1,1.10,.92][shot.variant]+.008*shot.progress};
 return {pan:5*Math.sin(t*.11),zoom:.99+.006*Math.sin(t*.09)};
}
function chapter(t){return t<63?'01 / THE APPROACH':t<138?'02 / LIGHT & GAS':t<198?'03 / THE HORIZON':t<271?'04 / TWO PERSPECTIVES':t<345?'05 / TIDAL FORCES':t<405?'06 / THE UNKNOWN':t<458?'07 / THE FUTURE':t<524?'08 / INFORMATION':'09 / RECAP';}
function titleCard(sequence,t){ctx.save();let alpha=Math.min(1,(t-sequence.start)*3+.15);ctx.globalAlpha=alpha;ctx.font='700 17px system-ui,sans-serif';const titleWidth=ctx.measureText(sequence.title).width;ctx.font='650 11px system-ui,sans-serif';const noteWidth=ctx.measureText(sequence.note).width;round(42,38,Math.min(800,32+Math.max(titleWidth,noteWidth)),69,4,'rgba(4,11,19,.84)');round(42,38,3,69,1,palette.gold);label(sequence.title,58,65,17,palette.cream,'left',700);label(sequence.note,58,89,11,palette.muted,'left',650);ctx.restore();}
// Balance two-line captions without rewriting the provisional text. This
// improves readability in both preview and native-resolution export.
function captionLines(text,maxWidth=940){
 const words=text.trim().split(/\s+/),whole=words.join(' ');
 if(ctx.measureText(whole).width<=maxWidth)return [whole];
 let best=null;
 for(let i=1;i<words.length;i++){
  const a=words.slice(0,i).join(' '),b=words.slice(i).join(' '),wa=ctx.measureText(a).width,wb=ctx.measureText(b).width;
  if(wa<=maxWidth&&wb<=maxWidth){const cost=Math.abs(wa-wb);if(!best||cost<best.cost)best={lines:[a,b],cost};}
 }
 if(best)return best.lines;
 const lines=[''];for(const word of words){const i=lines.length-1,next=(lines[i]+' '+word).trim();if(ctx.measureText(next).width>maxWidth&&lines[i])lines.push(word);else lines[i]=next;}return lines;
}
function caption(t){if(!captionsOn)return;let c=captions.find(c=>t>=c.start&&t<c.end);if(!c)return;ctx.save();ctx.font='600 27px system-ui,sans-serif';let lines=captionLines(c.text);let w=Math.min(1000,Math.max(...lines.map(l=>ctx.measureText(l).width))+36),h=lines.length*35+18,y=H-h-40;round((W-w)/2,y,w,h,3,'rgba(3,8,14,.90)');lines.forEach((l,i)=>label(l,640,y+30+i*35,27,'#fff','center',600));ctx.restore();}
function describe(t){t=clamp(t,0,DURATION);const sequence=sequences.find(s=>t>=s.start&&t<s.end)||sequences.at(-1);const shot=shotAt(Math.min(t,sequence.end-1e-8),sequence);return {time:t,scene:sequence.scene,sequence:sequence.index,shot:shot.id,variant:shot.variant,note:sequence.note};}
function draw(t){t=clamp(t,0,DURATION);let sequence=sequences.find(s=>t>=s.start&&t<s.end)||sequences.at(-1),u=clamp((t-sequence.start)/(sequence.end-sequence.start),0,1),shot=shotAt(Math.min(t,sequence.end-1e-8),sequence);
 ctx.setTransform(renderScale,0,0,renderScale,0,0);ctx.clearRect(0,0,W,H);background(t,shot);
 // Multiplane camera: a small deterministic pan/dolly on the foreground plane;
 // the background planes have their own slower time offsets. Cinematic shots
 // can cut; educational diagrams hold a stable time-driven frame.
 ctx.save();let {pan,zoom}=cameraAt(t,sequence.scene,shot);ctx.translate(W/2+pan,H/2);ctx.scale(zoom,zoom);ctx.translate(-W/2,-H/2);sceneDraw(sequence.scene,t,u,shot);ctx.restore();
 ctx.save();let vignette=ctx.createRadialGradient(640,320,180,640,320,790);vignette.addColorStop(0,'rgba(0,0,0,0)');vignette.addColorStop(1,'rgba(0,0,0,.45)');ctx.fillStyle=vignette;ctx.fillRect(0,0,W,H);ctx.restore();
 titleCard(sequence,t);label(chapter(t),1230,59,12,'rgba(204,220,219,.72)','right',600);caption(t);
 seek.value=t;timeEl.textContent=`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')} / 9:41`;
 window.story2dState={time:t,scene:sequence.scene,sequence:sequence.index,shot:shot.id,variant:shot.variant,note:sequence.note,caption:captionsOn?(captions.find(c=>t>=c.start&&t<c.end)?.text||null):null};return window.story2dState;
}
function tick(){if(audio.ended||audio.currentTime>=DURATION-.01){audio.pause();play.textContent='Play';draw(DURATION);return;}draw(audio.currentTime);if(!audio.paused)raf=requestAnimationFrame(tick);}
play.onclick=async()=>{if(audio.paused){if(audio.ended||audio.currentTime>=DURATION-.05)audio.currentTime=0;try{await audio.play();}catch(e){console.error('Playback failed',e);}}else audio.pause();};
audio.onplay=()=>{play.textContent='Pause';cancelAnimationFrame(raf);tick();};audio.onpause=()=>{play.textContent='Play';cancelAnimationFrame(raf);draw(audio.currentTime);};audio.onended=()=>{play.textContent='Play';draw(DURATION);};
seek.oninput=()=>{audio.currentTime=Number(seek.value);draw(Number(seek.value));};document.querySelector('#chapter').onchange=e=>{seek.value=e.target.value;seek.oninput();};
captionButton.onclick=()=>{captionsOn=!captionsOn;captionButton.textContent=`Captions: ${captionsOn?'on':'off'}`;captionButton.setAttribute('aria-pressed',String(captionsOn));draw(Number(seek.value));};
// Four precombined mixes keep one audio master clock: no second media element
// can drift out of sync when seeking, changing tracks or resuming playback.
function selectedSound(){
 if(scoreOn&&sfxOn)return './exports/black-hole-voice-score-sfx.mp3?v=sfx01';
 if(scoreOn)return './exports/black-hole-voice-score.mp3?v=2d01';
 if(sfxOn)return './exports/black-hole-voice-sfx.mp3?v=sfx01';
 return './exports/narration-full.mp3?v=2d01';
}
async function changeSound(){
 const t=audio.currentTime,wasPlaying=!audio.paused||(switchPending&&resumeAfterSwitch),id=++soundSwitch;
 switchPending=true;resumeAfterSwitch=wasPlaying;audio.pause();audio.src=selectedSound();audio.currentTime=t;
 if(wasPlaying)try{await audio.play();}catch(e){if(id===soundSwitch)console.error('Playback failed',e);}
 else draw(t);
 if(id===soundSwitch)switchPending=false;
}
scoreButton.onclick=()=>{scoreOn=!scoreOn;scoreButton.textContent=`Score: ${scoreOn?'on':'off'}`;scoreButton.setAttribute('aria-pressed',String(scoreOn));void changeSound();};
sfxButton.onclick=()=>{sfxOn=!sfxOn;sfxButton.textContent=`SFX: ${sfxOn?'on':'off'}`;sfxButton.setAttribute('aria-pressed',String(sfxOn));void changeSound();};
document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.pause();});
window.story2dRenderScale=renderScale;window.story2dCaptionLines=text=>{ctx.save();ctx.font='600 27px system-ui,sans-serif';const lines=captionLines(text),widths=lines.map(line=>ctx.measureText(line).width);ctx.restore();return {lines,widths};};window.story2dCamera=t=>{const d=describe(t),s=sequences[d.sequence];return cameraAt(t,s.scene,shotAt(Math.min(t,s.end-1e-8),s));};window.story2dExteriorHoleVisible=exteriorHoleVisible;window.story2dAtmosphere=atmosphereAt;window.story2dHorizonModel=horizonModel;window.story2dWorld=worldAt;window.story2dDescribe=describe;window.story2dSequences=sequences;window.story2dAudio=audio;window.story2dDraw=draw;window.story2dCapture=t=>{draw(t);return canvas.toDataURL('image/jpeg',.9);};window.story2dCaptions=captions;window.story2dReady=true;draw(0);
