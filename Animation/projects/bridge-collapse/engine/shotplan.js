// Cut planning.
//
// Cuts are chosen from REAL speech pauses, never a fixed grid. Within a scene the
// planner walks candidate pauses and keeps one whenever the accumulated shot has
// reached a target length. The target itself varies per scene (and per shot), so
// the film has authored rhythm instead of a metronome: short bursts for gags,
// longer holds for explanations.

/** deterministic pseudo-random in [0,1) from a string seed */
export function hash01(str){
  let h = 2166136261;
  for (let i=0;i<str.length;i++){ h ^= str.charCodeAt(i); h = Math.imul(h,16777619) }
  h ^= h>>>13; h = Math.imul(h,1274126177); h ^= h>>>16;
  return (h>>>0)/4294967296;
}

/**
 * Split [t0,t1] into shots.
 * @param pauses   absolute pause start times inside the range
 * @param profile  {min, target, max} seconds
 * @param seed     string, keeps each scene distinct but reproducible
 */
export function planCuts(t0, t1, pauses, profile, seed){
  const {min=2.2, target=3.4, max=7.5} = profile||{};
  const inner = pauses.filter(p=>p>t0+min && p<t1-min);
  const cuts=[t0];
  let cursor=t0, k=0;
  while (true){
    const remaining = t1-cursor;
    if (remaining <= max) break;                       // last shot absorbs the rest
    const jitter = hash01(seed+'#'+k);
    const want = target * (0.78 + jitter*0.62);         // 0.78x .. 1.40x target
    const aim = cursor + Math.max(min, Math.min(max*0.85, want));
    // nearest pause to the aim point
    let best=null, bd=Infinity;
    for (const p of inner){ if (p<=cursor+min) continue; const d=Math.abs(p-aim); if(d<bd){bd=d;best=p} }
    let cut = best ?? aim;
    if (cut-cursor < min) cut = cursor+Math.max(min, target*0.6);
    if (cut >= t1-min*0.75) break;
    cuts.push(cut); cursor=cut; k++;
  }
  cuts.push(t1);
  // merge a too-short tail shot into the previous one
  const n=cuts.length;
  if (n>=3 && cuts[n-1]-cuts[n-2] < min*0.75){ cuts.splice(n-2,1) }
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
