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
export const BEATS = [
  // --- cold open
  [0,'titleCard'],[1,'openCarPass'],[2,'openCarPass'],[3,'openStand'],[4,'openStand'],[5,'openPressure'],[6,'openLookDown'],
  [7,'openCliffs'],[8,'openQuit'],[9,'openQuit'],[10,'openCollapse'],
  // --- the question: how can a thin road do it?
  [11,'p1ThinRoad'],[12,'openSuperMetal'],[13,'openSecretMuscles'],[14,'openGravityBribe'],
  [15,'openStand'],[16,'p1System'],[17,'p1System'],[18,'openCliffs'],[19,'p1System'],[20,'p1Layers'],
  [21,'p1System'],[22,'p1PushDown'],[23,'p1PushDown'],[24,'p1System'],[25,'p1Layers'],[26,'p1PassParcel'],[27,'p1PassParcel'],
  // --- spread the load
  [28,'p2Many'],[29,'p2Many'],[30,'p2Many'],[31,'p2Stick'],[32,'p2Stick'],[33,'p2Stick'],
  [34,'p2Many'],[35,'p2Many'],[36,'p2Many'],[37,'p2Many'],[38,'p2Teamwork'],[39,'p2Teamwork'],[40,'p2Teamwork'],[41,'p2Teamwork'],
  // --- tension and compression
  [42,'p3Forces'],[43,'p3Forces'],[44,'p3Compression'],[45,'p3Compression'],[46,'p3Compression'],[47,'p3Compression'],
  [48,'p3CanCrush'],[49,'p3CanCrush'],[50,'p3Compression'],[51,'p3Tension'],[52,'p3Forces'],
  [53,'p3Tension'],[54,'p3Tension'],[55,'p3Tension'],
  [56,'p5Types'],[57,'p3ConcreteSteel'],[58,'p3ConcreteSteel'],[59,'p3ConcreteSteel'],[60,'p3ConcreteSteel'],[61,'p3ConcreteSteel'],
  [62,'p3Duo'],[63,'p3Duo'],[64,'p3Duo'],[65,'p3Duo'],
  // --- triangles
  [66,'p4Triangles'],[67,'p4Geom'],[68,'p4Geom'],[69,'p4Triangles'],[70,'p4Triangles'],[71,'p4Geom'],
  [72,'p4Triangles'],[73,'p4Triangles'],[74,'p4Triangles'],[75,'p4Triangles'],[76,'p4Triangles'],[77,'p4Triangles'],
  [78,'p4Triangles'],[79,'p4Spider'],[80,'p4Spider'],
  // --- bridge families
  [81,'p5Types'],[82,'p5Types'],[83,'p5Types'],[84,'p5Types'],
  [85,'p5Beam'],[86,'p5Beam'],[87,'p5Beam'],[88,'p5Beam'],[89,'p5Beam'],[90,'p5Beam'],[91,'p5Beam'],
  [92,'p5Arch'],[93,'p5Arch'],[94,'p5ArchThrust'],[95,'p5ArchThrust'],[96,'p5ArchThrust'],[97,'p5ArchThrust'],
  [98,'p5LeanWall'],[99,'p5LeanWall'],[100,'p5WallBridge'],
  [101,'p5Suspension'],[102,'p5Suspension'],[103,'p5Suspension'],[104,'p5Suspension'],[105,'p5LoadPath'],
  [106,'p5Suspension'],[107,'p5Suspension'],[108,'p5Suspension'],
  [109,'p5CableStayed'],[110,'p5CableStayed'],[111,'p5CableStayed'],[112,'p5Orchestra'],[113,'p5Music'],
  // --- dynamic loads
  [114,'p6Truck'],[115,'p6Truck'],[116,'p6Truck'],[117,'p6Bumps'],[118,'p6Bumps'],[119,'p6Bumps'],
  [120,'p6Uneven'],[121,'p6Uneven'],[122,'p6Uneven'],[123,'p6Uneven'],[124,'p6LoadCases'],[125,'p6LoadCases'],
  [126,'p6WeighIn'],[127,'p6WeighIn'],[128,'p6SelfWeight'],[129,'p6SelfWeight'],[130,'p6SelfWeight'],[131,'p6Safety'],
  // --- nature
  [132,'p7ToDoList'],[133,'p7ToDoList'],[134,'p7ToDoList'],[135,'p7ToDoList'],
  [136,'p7Wind'],[137,'p7Wind'],[138,'p7Wind'],[139,'p7Wind'],
  [140,'p7Heat'],[141,'p7Heat'],[142,'p7Heat'],[143,'p7Heat'],[144,'p7Wardrobe'],[145,'p7Heat'],[146,'p7Bearing'],[147,'p7Bearing'],
  [148,'p7Quake'],[149,'p7Quake'],[150,'p7Seismic'],[151,'p7Seismic'],[152,'p7SpeedLimit'],
  // --- ageing
  [153,'p8Inspect'],[154,'p8Inspect'],[155,'p8Inspect'],[156,'p8Tired'],[157,'p8Inspect'],[158,'p8Inspect'],[159,'p8Inspect'],
  [160,'p8Fatigue'],[161,'p8Fatigue'],[162,'p8Fatigue'],[163,'p8Fatigue'],
  [164,'p8Scour'],[165,'p8Scour'],[166,'p8Scour'],[167,'p8Repair'],[168,'p8Repair'],[169,'p8Inspect'],
  // --- recap + close
  [170,'p9Recap'],[171,'p9Recipe'],[172,'p9Recipe'],[173,'p9Recap'],[174,'p9Recap'],[175,'p9Recap'],[176,'p9Recap'],
  [177,'p9Recap'],[178,'p9Recap'],[179,'p9Recap'],[180,'p9Recap'],[181,'p9Recap'],[182,'p9Recap'],
  [183,'openCarPass'],[184,'openCarPass'],[185,'openStand'],[186,'openStand'],
  [187,'p9Superheroes'],[188,'p9Superheroes'],[189,'p9Superheroes'],[190,'p9Superheroes'],[191,'p9Superheroes'],
  [192,'p9World'],[193,'endCard'],[194,'endCard'],[195,'endCard'],
];

// Fast-paced cut scaling: scene profiles were authored for an ASL near 3.9 s;
// 0.72 brings the plan to ~2.2 s while keeping each scene's relative rhythm.
const PACE = 0.72;
const MAX_SHOT = 3.7;          // hard ceiling for a normal shot (seconds)
const HOLD_KEYS = new Set(['endCard']);   // deliberate holds keep their authored profile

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

  // Cut candidates. Tier 0 = both edges of every detected silence (the exact,
  // audio-verified cut points). Tier 2 = clause breaks inside a captioned
  // sentence, used only as a fallback inside a long unbroken phrase so no shot
  // has to run past its profile's max just because the narrator didn't breathe.
  const pauses = [];
  for (const seg of nar.segments) for (const [a,b] of seg.pauses){
    pauses.push({t:+(seg.startAbs+a).toFixed(3), tier:0});
    pauses.push({t:+(seg.startAbs+b).toFixed(3), tier:0});
  }
  // Tier 2 = inside a sentence, at a word boundary that follows punctuation or
  // starts a new clause. The per-word times come from the narration's weighted
  // distribution inside each verified speech run, so these are still anchored
  // to real audio, just less exact than a silence edge.
  const CLAUSE_STARTERS = new Set(['and','but','which','while','when','that','so','then','if','because',
    'where','as','or','with','without','to','unless','although','though','until','since','these','they','their',
    'this','it','its','you','your','we','our','now','imagine','here','there','much','together','even','only',
    'over','after','before','around','into','under','above','through','between','instead','basically','first',
    'next','finally','for','from','assuming','without','different']);
  for (const s of sents){
    const ws = s.words || [];
    for (let k=1;k<ws.length;k++){
      const prev = ws[k-1].w, cur = ws[k].w.replace(/^[^A-Za-z0-9]+/,'').toLowerCase();
      if (/[,;:—–-]$/.test(prev) || CLAUSE_STARTERS.has(cur)){
        pauses.push({t:+ws[k].s.toFixed(3), tier:2});
      }
    }
  }
  pauses.sort((a,b)=>a.t-b.t);
  // dedupe: keep the best tier within 80 ms
  const uniqPauses = [];
  for (const c of pauses){
    const last = uniqPauses[uniqPauses.length-1];
    if (last && Math.abs(last.t - c.t) < 0.08){ if (c.tier < last.tier) last.tier = c.tier; }
    else uniqPauses.push({...c});
  }
  pauses.length = 0; pauses.push(...uniqPauses);

  // captions get attached to shots so the renderer can draw word-accurate cues
  const shots = [];
  let idx=0;
  for (let bi=0; bi<beats.length-1; bi++){
    const b0 = beats[bi].t, b1 = beats[bi+1].t;
    const key = beats[bi].key;
    const scene = SCENES[key];
    if (!scene){ console.warn('missing scene', key); continue; }
    // Pacing: the film is cut faster than the scene profiles were authored for
    // (ASL ~2.2 s). Scale every profile down by PACE, cap the max, and leave
    // the deliberate holds (endCard, titleCard) at their authored length.
    const base = scene.profile || {min:2.2,target:3.2,max:7};
    const profile = HOLD_KEYS.has(key)
      ? {min:base.min, target:base.target, max:base.max}
      : {min:base.min*PACE, target:base.target*PACE, max:Math.min(base.max*PACE, MAX_SHOT)};
    profile.allowClause = true;
    const cuts = planCuts(b0, b1, pauses, profile, key+bi);
    for (let k=0;k<cuts.length-1;k++){
      const t0=cuts[k], t1=cuts[k+1];
      const frames = Math.max(1, Math.round((t1-t0)*nar.fps));
      const prevShot = shots[shots.length-1];
      const isNewScene = !prevShot || prevShot.scene !== key;
      const framing = pickFraming(scene, key, bi, k, idx, isNewScene);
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

  // Attach caption cues to every shot they overlap, keeping the cue's real
  // start/end so a phrase that straddles a cut is drawn continuously rather
  // than clipped (the fast-cut plan makes straddling cues common). The
  // renderer only consults the active shot, so nothing is drawn twice.
  // Cues shorter than 0.30 s are dropped: the burn-in fade is 0.26 s and a
  // one-frame flash reads as a glitch (the spoken word is still in the audio).
  for (const sh of shots){
    sh.captions = nar.captions
      .filter(c => c.end > sh.t0 + 0.001 && c.start < sh.t1 - 0.001 && (c.end - c.start) >= 0.30)
      .map(c=>({text:c.text, s:+c.start.toFixed(3), e:+c.end.toFixed(3)}));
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
  plan.cutQuality = { beatT: beats.map(b=>b.t), pauses };
  const {cutQuality, ...written} = plan;
  writeFileSync(path.join(dir,'render/shots.json'), JSON.stringify(written,null,1));
  if (verbose) { report(plan, nar); console.log('beats', beats.length-1); }
  return plan;
}

function pickFraming(scene, key, bi, k, idx, isNewScene){
  const n = scene.framings.length;
  if (n===1) return 0;
  if (isNewScene) { _lastFraming[key]=0; return 0; } // establishing frame when a scene arrives
  // Continuing in the same scene: step away from the last framing so a fast-cut
  // run does not play as a static backdrop. The establishing framing still
  // recurs, but never twice in a row while other framings exist.
  const prev = _lastFraming[key] ?? 0;
  let f = Math.floor(hash01(key+'f'+bi+'_'+idx)*n);
  if (f===prev) f=(prev+1+ (k%Math.max(1,n-1)))%n;
  if (f===prev) f=(prev+1)%n;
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
  const over4 = plan.shots.filter(s=>s.dur>4).length;
  const shortShots = plan.shots.filter(s=>s.dur<0.9).length;
  console.log(`shots >4s: ${over4} | <0.9s: ${shortShots} | cuts/min ${(plan.shotCount/(plan.totalSeconds/60)).toFixed(1)}`);
  // cut quality: each internal cut is on a silence edge, a clause break, or a beat
  const cutT = plan.shots.slice(1).map(s=>s.t0);
  const q2 = plan.cutQuality || {beatT:[], pauses:[]};
  const beatT = q2.beatT;
  let onPause=0, onClause=0, onBeat=0;
  const pauseT = q2.pauses.filter(c=>c.tier===0).map(c=>c.t);
  const clauseT = q2.pauses.filter(c=>c.tier===2).map(c=>c.t);
  for (const t of cutT){
    if (beatT.some(b=>Math.abs(b-t)<0.02)) onBeat++;
    else if (pauseT.some(b=>Math.abs(b-t)<0.02)) onPause++;
    else if (clauseT.some(b=>Math.abs(b-t)<0.02)) onClause++;
  }
  console.log(`cuts: beat ${onBeat} | pause-edge ${onPause} | clause-fallback ${onClause} | elsewhere ${cutT.length-onBeat-onPause-onClause}`);
}

if (import.meta.url === `file://${process.argv[1]}`){
  const dir = process.argv[2] || '.';
  build(dir, {verbose:true});
}
