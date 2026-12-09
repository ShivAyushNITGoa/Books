// Exports the sound-design cue sheet from the real picture: the camera's flights
// (direction.js), the location runs, and every on-screen mechanical event as a
// pure function of time (the same clocks the world modules animate with).
// tools/add-sfx.py reads sfx-cues.json. Run: node tools/sfx-cues.mjs
import{readFile,writeFile}from'node:fs/promises';
const P=new URL('../',import.meta.url);
const D=await import(new URL('direction.js',P));
const{pick,SWAP_T}=await import(new URL('world/timing.js',P));
const story=JSON.parse(await readFile(new URL('storyboard.json',P)));const n=JSON.parse(await readFile(new URL('narration.json',P)));
D.compileDirection(story.shots);const G=D.globalKeys();
const r3=v=>+v.toFixed(3);
const flights=G.transfers.map(tr=>({pair:tr.pair,t0:r3(tr.t0),t1:r3(tr.t1),D:r3(tr.D)}));
const runs=G.runs.map(r=>({scene:r.scene,start:r3(r.start),end:r3(r.end)}));
// loom: one pick = one card = one woven row (world/timing.js phases). Times when
// p(t) crosses k+phase: pins strike (.06), shuttle flies (.28), beater hits (.79),
// card chain steps (.90). add-sfx.py gates them by the runs that show the loom.
const inv=target=>{let a=0,b=130;for(let i=0;i<50;i++){const m=(a+b)/2;pick(m)<target?a=m:b=m;}return a;};
const loom={pins:[],shuttle:[],beat:[],step:[]};
const pEnd=pick(n.duration);
for(let k=0;k<pEnd;k++)for(const[key,ph]of[['pins',.06],['shuttle',.28],['beat',.79],['step',.9]]){const t=inv(k+ph);if(t>0&&t<n.duration)loom[key].push(r3(t));}
// reader cutaway (world/reader.js): cycle every 3 s from 39.3 s; the pins reach
// the card at u=.35 and the hooked thread lifts over u=[.45,.7]
const reader=[0,1,2].map(k=>({contact:r3(39.3+3*k+.35*3),lift:r3(39.3+3*k+.45*3)})).filter(c=>c.lift<45.9) // the third cycle falls inside the flight out;
// engine (world/london.js): the operation-card chain steps at run*1.2 = k+.8, run=t-62
const engine=[];for(let k=0;;k++){const t=62+(k+.8)/1.2;if(t>n.duration)break;engine.push(r3(t));}
// digital (world/digital.js): 10 cards fly in from 98.9 s every .32 s (1.7 s each);
// the chip powers up over [100.6,102.0]; the follow badge fades in at 108.4
const digital={cards:[...Array(10)].map((_,i)=>r3(98.9+i*.32+1.45)),chip:100.6,follow:108.4};
const cues={duration:n.duration,flights,runs,loom,swap:SWAP_T,reader,engine,digital};
await writeFile(new URL('sfx-cues.json',P),JSON.stringify(cues,null,1)+'\n');
console.log(JSON.stringify({flights:flights.length,runs:runs.map(r=>r.scene).join(','),picks:loom.beat.length,reader,engine:engine.length}));
