// Turns the generated narration into timed sentences and caption cues.
//
// Inputs: the spoken text per segment, and ffmpeg silencedetect pause points.
// Method: split each segment into *speech runs* (the gaps between detected
// pauses), then distribute words across those runs by character weight. Because
// both total speech time and every pause position are exact, the only error is
// inside a run - typically far below one caption. This is NOT forced alignment
// (no ASR/anchor model is available offline), but it keeps every cue boundary on
// real audio rather than on a guess. `verify` in the CLI reports the drift.
import {readFileSync, existsSync} from 'node:fs';
import path from 'node:path';

export function loadNarration(dir){
  const speech = JSON.parse(readFileSync(path.join(dir,'render/speech.json'),'utf8'));
  const texts = [];
  for (const f of ['render/segments-a.json','render/segments-b.json']) {
    const p = path.join(dir,f);
    if (existsSync(p)) for (const s of JSON.parse(readFileSync(p,'utf8'))) texts.push(s);
  }
  const segments = speech.segments.map((seg,i)=>({
    ...seg, index:i, text: texts[i]?.text ?? '',
    startAbs: seg.offset, endAbs: seg.offset+seg.dur,
  }));
  const sentences=[];
  for (const seg of segments){
    const sents = splitSentences(seg.text);
    if (!sents.length) continue;
    const words = [];
    sents.forEach((s,si)=>s.split(/\s+/).forEach(w=>words.push({w, si})));
    const times = timeWords(seg, words);
    let i=0;
    for (let si=0; si<sents.length; si++){
      const mine = words.map((x,k)=>x.si===si?k:-1).filter(k=>k>=0);
      if (!mine.length) continue;
      const a = times[mine[0]].s;
      const b = times[mine[mine.length-1]].e;
      // 0.18 s, not 0.22: the VO is tempo-shifted 1.10x (guide Step A), which
      // shrinks short beats like "Yes." below the old gate and would silently
      // shift every BEATS index after it.
      if (b-a < 0.18) continue;
      sentences.push({text:sents[si], start:round(a), end:round(b), segment:seg.index,
                      words: mine.map(k=>times[k])});
    }
  }
  sentences.sort((a,b)=>a.start-b.start);
  return {total:speech.totalSeconds, fps:speech.fps, segments, sentences,
    captions: toCaptions(sentences)};
}

const round = x => Math.round(x*1000)/1000;

/** Build speech runs for a segment, then lay words into them by weight. */
export function timeWords(seg, words){
  const D = seg.dur;
  // runs of actual speech inside [0,D]
  const runs=[]; let cur=0;
  for (const [a,b] of seg.pauses){
    if (a > cur + 0.02) runs.push([cur, a]);
    cur = Math.max(cur, b);
  }
  if (cur < D - 0.02) runs.push([cur, D]);
  if (!runs.length) runs.push([0,D]);
  const speech = runs.reduce((s,[a,b])=>s+(b-a),0);
  const wt = words.map(x=> 1 + x.w.replace(/[^A-Za-z0-9']/g,'').length/6.2);
  const totalWt = wt.reduce((a,b)=>a+b,0);
  const out=[]; let wi=0, acc=0;
  for (const [a,b] of runs){
    // words whose cumulative fraction falls inside this run
    while (wi < words.length && acc/totalWt < (a+ (b-a))/D*0 ) break;
    const runStartFrac = acc/totalWt;
    let runWt = 0;
    const startIdx = wi;
    while (wi < words.length && (runStartFrac + (runWt + wt[wi])/totalWt) <= (b)/D + 1e-9){
      runWt += wt[wi]; wi++;
    }
    if (wi === startIdx && wi < words.length){ runWt += wt[wi]; wi++; } // never leave a run empty
    const per = (b-a)/Math.max(runWt,1e-9);
    let t = a;
    for (let k=startIdx;k<wi;k++){
      const d = wt[k]*per;
      out.push({w:words[k].w, si:words[k].si, s: seg.offset+t, e: seg.offset+t+d});
      t += d;
    }
    acc += runWt;
  }
  // any trailing words land in the last known speech time
  while (wi < words.length){
    const last = out[out.length-1];
    out.push({w:words[wi].w, si:words[wi].si, s:last?last.e:seg.offset, e:(last?last.e:seg.offset)+0.18});
    wi++;
  }
  return out;
}

const ABBR = ['Mr','Mrs','Ms','Dr','St','approx','e.g','i.e','vs','No','Fig'];
export function splitSentences(text){
  let t = text.replace(/\s+/g,' ').trim();
  // protect abbreviations so "Mr. Syn" never becomes two sentences
  for (const a of ABBR) t = t.split(a+'. ').join(a+'\u0001 ');
  return t.split(/(?<=[.!?])\s+/)
    .map(s=>s.replace(/\u0001 /g,'. ').trim())
    .filter(s=>s.length>1);
}

/** Caption cards: cut long sentences at clause marks, keep two balanced lines. */
export function toCaptions(sentences){
  const cues=[];
  for (const s of sentences){
    const cards = breakInto(s.text, 74);
    const per = (s.end-s.start)/cards.length;
    cards.forEach((t,i)=>cues.push({text:t, start:round(s.start+i*per),
      end:round(s.start+(i+1)*per), segment:s.segment}));
  }
  return cues;
}
function breakInto(text,max){
  if (text.length<=max) return [text];
  const clauses = text.split(/(?<=[,;:—])\s+/);
  const out=[]; let cur='';
  for (const cl of clauses){
    const cand = cur? cur+' '+cl : cl;
    if (cand.length<=max) cur=cand;
    else {
      if (cur) out.push(cur);
      if (cl.length<=max) cur=cl;
      else { const parts=chunkWords(cl,max); out.push(...parts.slice(0,-1)); cur=parts[parts.length-1]; }
    }
  }
  if (cur) out.push(cur);
  // rebalance a tiny trailing card into its neighbour
  if (out.length>1 && out[out.length-1].length<18){
    const last=out.pop(); out[out.length-1]+=' '+last;
  }
  return out;
}
function chunkWords(text,max){
  const words=text.split(' '); const out=[]; let cur='';
  for (const w of words){
    if (!cur) cur=w;
    else if ((cur+' '+w).length<=max) cur+=' '+w;
    else { out.push(cur); cur=w; }
  }
  if (cur) out.push(cur);
  return out;
}
