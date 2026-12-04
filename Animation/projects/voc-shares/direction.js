export const clamp=x=>Math.max(0,Math.min(1,x));
export const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
export function shotAt(shots,t){return shots.find(s=>t>=s.start&&t<s.end)||shots.at(-1);}
export function cameraPose(shot,t,presets){const u=clamp((t-shot.start)/(shot.end-shot.start)),ease=smooth(u),[origin,aim]=presets[shot.variant%presets.length];return{eye:origin.map((v,i)=>v+(aim[i]-v)*ease*.045+(i===0?(ease-.5)*.28:0)),aim:[...aim],u};}
