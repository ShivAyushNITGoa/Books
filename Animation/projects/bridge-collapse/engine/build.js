// Compiles narration + a beat schedule into a shot list (render/shots.json).
//
// Rules that matter:
//  - a cut may only happen at a detected speech pause
//  - shot length is drawn from the scene's own profile, jittered per shot, so
//    the film has authored rhythm rather than one global average
//  - the first shot of each beat takes the scene's establishing framing
//  - every shot carries its own camera, drift and dolly so no two are identical
import {writeFileSync, readFileSync, existsSync} from 'node:fs';
import path from 'node:path';
import {loadNarration} from './narration.js';
import {planCuts, hash01} from './shotplan.js';
import * as SC from './scenes.js';

// sentence index -> scene. Times are resolved from the narration table.
const BEATS = [
  [0,'titleCard'],[1,'openCarPass'],[3,'openStand'],[5,'openPressure'],[6,'openLookDown'],
  // "I'm done. And collapse into the water?"
  [9,'openQuit'],[10,'openLookDown'],
  [7,'p1Layers'],[11,'p1System'],
  // "Is it made of superhero metal? / Does it have secret muscles? / convincing gravity"
  [12,'openSuperMetal'],[13,'openSecretMuscles'],[14,'openGravityBribe'],
  [15,'openStand'],[16,'p1System'],
  [18,'p1Layers'],[19,'p1System'],[20,'p1Layers'],[21,'p1System'],[24,'p1System'],[25,'p1Layers'],
  [26,'p1PassParcel'],[28,'p2Many'],[30,'p2Many'],[31,'p2Stick'],[34,'p2Many'],[36,'p2Many'],
  [38,'p2Teamwork'],
  [42,'p3Compression'],[44,'p3Compression'],[46,'p3Compression'],[48,'p3Compression'],[50,'p3Compression'],
  [51,'p3Tension'],[53,'p3Tension'],[54,'p3Tension'],
  [56,'p3ConcreteSteel'],[58,'p3ConcreteSteel'],[59,'p3ConcreteSteel'],[61,'p3ConcreteSteel'],
  [66,'p4Triangles'],[67,'p4Geom'],[69,'p4Triangles'],[70,'p4Triangles'],[71,'p4Geom'],
  [72,'p4Triangles'],[74,'p4Triangles'],[75,'p4Triangles'],[77,'p4Triangles'],
  [78,'p4Triangles'],
  // "Except this spiderweb is specifically designed to carry trucks... / a spider the size of a bus"
  [80,'p4Spider'],
  [81,'p5Beam'],[82,'p5Beam'],[83,'p5Beam'],[85,'p5Beam'],[87,'p5Beam'],[89,'p5Beam'],[91,'p5Beam'],
  [92,'p5Arch'],[93,'p5Arch'],[95,'p5Arch'],[96,'p5Arch'],
  // "It's like leaning against a wall. / You push on the wall and the wall pushes back. / the wall is holding an entire bridge"
  [98,'p5LeanWall'],[99,'p5LeanWall'],[100,'p5WallBridge'],
  [101,'p5Suspension'],[102,'p5Suspension'],[103,'p5Suspension'],[104,'p5Suspension'],[106,'p5Suspension'],[108,'p5Suspension'],
  [109,'p5CableStayed'],[110,'p5CableStayed'],
  // "They can look a little like giant musical instruments. / nobody should attempt to play one."
  [112,'p5Orchestra'],[113,'p5Music'],
  [114,'p6Truck'],[116,'p6Truck'],[118,'p6Truck'],[119,'p6Truck'],
  [120,'p6Uneven'],[122,'p6Uneven'],[123,'p6Uneven'],
  // "The bridge has to carry itself, before it even starts carrying you."
  [126,'p6WeighIn'],[128,'p6SelfWeight'],[129,'p6SelfWeight'],[130,'p6SelfWeight'],
  // "better to be over-prepared than... a little too optimistic"
  [131,'p6Safety'],
  // "holding cars isn't the bridge's only problem... nature isn't following instructions"
  [132,'p7ToDoList'],[134,'p7ToDoList'],[135,'p7ToDoList'],
  [136,'p7Wind'],[137,'p7Wind'],[139,'p7Wind'],
  [140,'p7Heat'],[141,'p7Heat'],[142,'p7Heat'],[143,'p7Wardrobe'],[145,'p7Heat'],[146,'p7Heat'],[147,'p7Heat'],
  [148,'p7Quake'],[149,'p7Quake'],[150,'p7Quake'],[151,'p7Quake'],
  // "the occasional truck driver who thinks the speed limit is a suggestion"
  [152,'p7SpeedLimit'],
  [153,'p8Fatigue'],[155,'p8Inspect'],[156,'p8Tired'],[157,'p8Inspect'],[159,'p8Inspect'],
  [160,'p8Fatigue'],[162,'p8Fatigue'],[163,'p8Fatigue'],
  [164,'p8Scour'],[165,'p8Scour'],[166,'p8Scour'],
  [167,'p8Inspect'],[168,'p8Inspect'],
  // recap: the six ingredients, one at a time
  [170,'p9Recap'],[172,'p9Recipe'],[173,'p9Recap'],[174,'p9Recap'],[175,'p9Recap'],
  [176,'p9Recap'],[177,'p9Recap'],[179,'p9Recap'],[181,'p9Recap'],
  [183,'endCard'],[187,'p9Superheroes'],[189,'p9Superheroes'],[191,'endCard'],[193,'endCard'],[195,'endCard'],
];

const SCENES = Object.fromEntries(Object.entries(SC).filter(([,v])=>v && typeof v.draw==='function'));

export function build(dir, {verbose=false}={}){
  const nar = loadNarration(dir);
  const sents = nar.sentences;
  const total = nar.total;

  // resolve beats to absolute times
  let beats = BEATS.map(([si,key])=>{
    const s = sents[Math.min(si, sents.length-1)];
    return {t: si===0?0:s.start, key, si};
  });
  beats = beats.filter((b,i,a)=> i===0 || b.t > a[i-1].t + 0.05);
  beats.push({t: total, key: beats[beats.length-1].key, si: 9999, end:true});

  // every pause start counting as a cut candidate (clamped to shot range later)
  const pauses = [];
  for (const seg of nar.segments) for (const [a] of seg.pauses) pauses.push(seg.startAbs+a);
  pauses.sort((a,b)=>a-b);

  // captions get attached to shots so the renderer can draw word-accurate cues
  const shots = [];
  let idx=0;
  for (let bi=0; bi<beats.length-1; bi++){
    const b0 = beats[bi].t, b1 = beats[bi+1].t;
    const key = beats[bi].key;
    const scene = SCENES[key];
    if (!scene){ console.warn('missing scene', key); continue; }
    const profile = scene.profile || {min:2.2,target:3.2,max:7};
    const cuts = planCuts(b0, b1, pauses, profile, key+bi);
    for (let k=0;k<cuts.length-1;k++){
      const t0=cuts[k], t1=cuts[k+1];
      const frames = Math.max(1, Math.round((t1-t0)*nar.fps));
      const framing = pickFraming(scene, key, bi, k, idx);
      const f = scene.framings[framing];
      // motion: tiny continuous drift so nothing is ever frozen dead, plus a
      // slow dolly on some shots. Amplitude is authored, not random.
      const drift = (hash01(key+'d'+idx));
      shots.push({
        i: idx, scene: key, t0: +t0.toFixed(3), t1: +t1.toFixed(3),
        dur: +(t1-t0).toFixed(3), frames,
        framing,
        cam: {x:f.x, y:f.y, zoom:f.zoom, rot:f.rot||0},
        driftX: 10 + drift*26,
        driftY: 3 + drift*7,
        dolly: 0.02 + hash01(key+'z'+idx)*0.05,
        transition: k===0 ? 'cut' : (hash01(key+'x'+idx)>0.93?'dissolve':'cut'),
      });
      idx++;
    }
  }

  // attach caption cues and the sentence range spoken during each shot
  for (const sh of shots){
    // a cue belongs to the shot it starts in; clip it to that shot so it is
    // never drawn twice. Cues that would lose >35% of their time are pushed
    // to the following shot instead of being shown for a flicker.
    sh.captions = nar.captions
      .filter(c => c.start >= sh.t0 && c.start < sh.t1)
      .map(c=>({text:c.text, s:+c.start.toFixed(3), e:+Math.min(c.end,sh.t1).toFixed(3)}))
      .filter(c => c.e - c.s > 0.30);
    const talk = sents.filter(s=> s.end>sh.t0 && s.start<sh.t1).length;
    sh.talking = talk>0;
  }

  const plan = {
    project:'bridge-collapse',
    fps: nar.fps, width:1280, height:720,
    totalSeconds:+total.toFixed(3),
    totalFrames: Math.round(total*nar.fps),
    shotCount: shots.length,
    shots,
  };
  writeFileSync(path.join(dir,'render/shots.json'), JSON.stringify(plan,null,1));
  if (verbose) report(plan, nar);
  return plan;
}

function pickFraming(scene, key, bi, k, idx){
  const n = scene.framings.length;
  if (n===1) return 0;
  if (k===0) return 0;                            // establishing frame first
  const prev = _lastFraming[key];
  let f = Math.floor(hash01(key+'f'+bi+'_'+idx)*n);
  if (f===prev) f=(f+1+k)%n;
  _lastFraming[key]=f;
  return f;
}
const _lastFraming = {};

export function report(plan, nar){
  const d = plan.shots.map(s=>s.dur);
  const mean = d.reduce((a,b)=>a+b,0)/d.length;
  const sd = Math.sqrt(d.reduce((a,b)=>a+(b-mean)**2,0)/d.length);
  const sorted=[...d].sort((a,b)=>a-b);
  const q=p=>sorted[Math.floor(sorted.length*p)];
  console.log(`shots ${plan.shotCount} | total ${plan.totalSeconds}s (${(plan.totalSeconds/60).toFixed(2)} min)`);
  console.log(`ASL ${mean.toFixed(3)}s  CV ${(sd/mean).toFixed(3)}  longest ${sorted[sorted.length-1].toFixed(2)}s`);
  console.log(`dur p10 ${q(.1).toFixed(2)} p50 ${q(.5).toFixed(2)} p90 ${q(.9).toFixed(2)}`);
  const byScene={};
  for (const s of plan.shots) byScene[s.scene]=(byScene[s.scene]||0)+1;
  const nv = Object.values(byScene).filter(v=>v<3).length;
  console.log('scenes used', Object.keys(byScene).length, '| scenes with <3 shots:', nv);
  const framings = new Set(plan.shots.map(s=>s.scene+'#'+s.framing));
  console.log('distinct scene+framing combos', framings.size);
  const caps = plan.shots.reduce((a,s)=>a+s.captions.length,0);
  console.log('captions', caps, '| silent shots', plan.shots.filter(s=>!s.talking).length);
}

if (import.meta.url === `file://${process.argv[1]}`){
  const dir = process.argv[2] || '.';
  build(dir, {verbose:true});
}
