// Exports the sound-design cue sheet from the real picture: the camera's flights
// (direction.js, default calm camera), the location runs, and the stamp/reveal
// beats. tools/add-sfx.py reads sfx-cues.json. Run: node tools/sfx-cues.mjs
import{readFile,writeFile}from'node:fs/promises';
const P=new URL('../',import.meta.url);
const D=await import(new URL('direction.js',P));
const story=JSON.parse(await readFile(new URL('storyboard.json',P)));const n=JSON.parse(await readFile(new URL('narration.json',P)));
D.compileDirection(story.shots);const G=D.globalKeys();
const len=a=>Math.hypot(...a);
const flights=G.transfers.map(tr=>({pair:tr.pair,t0:+tr.t0.toFixed(3),t1:+tr.t1.toFixed(3),D:+tr.D.toFixed(3),pathLength:+(tr.path?.L||0).toFixed(2),turn:+tr.theta.toFixed(3)}));
const runs=G.runs.map(r=>({scene:r.scene,start:+r.start.toFixed(3),end:+r.end.toFixed(3)}));
const word=(w,after=0)=>{for(const x of n.words||[])if(x.start>=after&&x.text.toLowerCase().replace(/[^a-z]/g,'')===w)return +x.start.toFixed(3);return null;};
const cues={duration:n.duration,flights,runs,
 stamps:[58.28,59.29,60.59].map(t=>+(t+.12).toFixed(3)), // world/scenes.js MYTH_AT + the 0.16 s scale-in landing
 reveals:[word('tiny',28),word('smallest',60)].filter(v=>v!=null)};
await writeFile(new URL('sfx-cues.json',P),JSON.stringify(cues,null,1)+'\n');
console.log(JSON.stringify({flights:flights.length,runs:runs.length,stamps:cues.stamps,reveals:cues.reveals}));
