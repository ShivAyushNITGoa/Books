// Cut planning.
//
// Cuts are chosen from REAL speech pauses, never a fixed grid. Within a scene the
// planner walks candidate pauses and keeps one whenever the accumulated shot has
// reached a target length. The target itself varies per scene (and per shot), so
// the film has authored rhythm instead of a metronome: short bursts for gags,
// longer holds for explanations.
//
// Candidates are two-tier (profile.cutsMode):
//   'pause'  - only the edges of detected silences (default, as before)
//   'pause+clause' - silence edges first; inside long unbroken phrases the
//                    planner may also cut on a caption-clause boundary, so no
//                    shot runs past the profile max just because the narrator
//                    didn't breathe.
// A tail shorter than min*0.6 is merged back into the shot before it.

/** deterministic pseudo-random in [0,1) from a string seed */
export function hash01(str){
  let h = 2166136261;
  for (let i=0;i<str.length;i++){ h ^= str.charCodeAt(i); h = Math.imul(h,16777619) }
  h ^= h>>>13; h = Math.imul(h,1274126177); h ^= h>>>16;
  return (h>>>0)/4294967296;
}

/**
 * Split [t0,t1] into shots.
 * @param pauses   absolute pause start times inside the range (numbers, or {t,tier} with 0=pause 2=clause)
 * @param profile  {min, target, max, allowClause}
 * @param seed     string, keeps each scene distinct but reproducible
 */
export function planCuts(t0, t1, pauses, profile, seed){
  const {min=2.2, target=3.4, max=7.5, allowClause=false} = profile||{};
  const cand = (pauses||[]).map(p=> typeof p==='number' ? {t:p, tier:0} : p)
    .filter(c=>c.t>t0 && c.t<t1)
    .sort((a,b)=>a.t-b.t);
  const inner = cand.filter(c=>c.t>t0+min && c.t<t1-min);
  const cuts=[t0];
  let cursor=t0, k=0;
  while (true){
    const remaining = t1-cursor;
    if (remaining <= target*1.25) break;                // this beat is small enough already
    const jitter = hash01(seed+'#'+k);
    const want = target * (0.84 + jitter*0.50);         // 0.84x .. 1.34x target
    const aim = cursor + Math.max(min, Math.min(max*0.92, want));
    const hi = Math.min(t1 - min*0.6, cursor + max);
    const lo = cursor + min;
    if (hi <= lo) break;
    // tier 0 = real pause edges only
    let best=null, bd=Infinity;
    for (const c of inner){ if (c.t<=lo || c.t>hi) continue; const d=Math.abs(c.t-aim); if(d<bd){bd=d;best=c} }
    if (!best && allowClause){
      // long unbroken phrase: the nearest pause is out of reach, so take a
      // clause boundary (caption start) instead of stretching the shot.
      const hi2 = Math.min(t1 - min*0.6, cursor + max*1.45);
      for (const c of inner){ if (c.t<=lo || c.t>hi2) continue; const d=Math.abs(c.t-aim); if(d<bd){bd=d;best=c} }
    }
    let cut = best?.t;
    if (cut===undefined && allowClause){
      // Still nothing: let the shot be slightly under the profile min rather
      // than run past max. A short beat is better than a stalled one. Only
      // real anchored candidates (pause edge or post-punctuation word) qualify.
      const lo2 = cursor + min*0.7;
      const hi2 = Math.min(t1 - min*0.6, cursor + max*1.45);
      let b2=null, bd2=Infinity;
      for (const c of inner){ if (c.t<=lo2 || c.t>hi2) continue; const d=Math.abs(c.t-aim); if(d<bd2){bd2=d;b2=c} }
      cut = b2?.t;
    }
    // No usable candidate: let the shot run to the next pause rather than
    // cutting mid-word. (A cut is never placed on a guess.)
    if (cut===undefined) break;
    if (cut-cursor < min*0.7) break;
    if (cut >= t1-min*0.6) break;
    cuts.push(cut); cursor=cut; k++;
    if (k>40) break;
  }
  cuts.push(t1);
  // merge a too-short tail shot into the previous one
  const n=cuts.length;
  if (n>=3 && cuts[n-1]-cuts[n-2] < min*0.6){ cuts.splice(n-2,1) }
  return cuts;
}

/** Assign one authored framing per shot, avoiding immediate repeats. */
export function assignFramings(shots, framings, seed){
  const out=[];
  let last=-1;
  for (let i=0;i<shots.length;i++){
    let idx;
    if (framings.length===1) idx=0;
    else {
      // authored order when provided, otherwise a deterministic spread
      const order = framings.order;
      if (order) idx = order[i % order.length];
      else idx = Math.floor(hash01(seed+'f'+i)*framings.length);
      if (idx===last) idx=(idx+1)%framings.length;
    }
    out.push(idx); last=idx;
  }
  return out;
}
