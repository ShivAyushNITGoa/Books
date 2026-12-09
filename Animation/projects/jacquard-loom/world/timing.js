// Loom clock: every moving part of the loom is a pure function of the
// absolute pick count p(t) (one pick = one card = one woven row). The loom
// runs at 1 pick/s and speeds up to 5 picks/s while the narration says the
// weavers feed it a different set of cards, so the new pattern visibly grows.
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const smooth=u=>{u=clamp(u);return u*u*(3-2*u);};
export const plateau=(t,a,b,c,d)=>t<=a||t>=d?0:t<b?smooth((t-a)/(b-a)):t<=c?1:1-smooth((t-c)/(d-c));
export const SWAP_T=52.95; // spoken "different (set of cards)"
const rate=t=>1+4*plateau(t,52.6,53.6,58.2,59.2);
const DT=1/480,N=Math.ceil(130/DT)+2,TAB=new Float64Array(N);
for(let i=1;i<N;i++){const t0=(i-1)*DT;TAB[i]=TAB[i-1]+DT*(rate(t0)+4*rate(t0+DT/2)+rate(t0+DT))/6;}
export function pick(t){t=clamp(t,0,129.9);const f=t/DT,i=Math.floor(f);return TAB[i]+(TAB[i+1]-TAB[i])*(f-i);}
export const SWAP_ROW=Math.ceil(pick(SWAP_T));
// per-pick phases (phi = frac(p)):
//  pins press [0,.10] hold [.10,.20] retract [.20,.30]
//  shed opens [.12,.24], shuttle crosses [.28,.72], beater [.74,.86],
//  shed closes [.86,.97], card chain steps to the next card [.86,1]
export const phases=p=>{const k=Math.floor(p),f=p-k;
 return{k,f,press:f<.1?smooth(f/.1):f<.2?1:f<.3?1-smooth((f-.2)/.1):0,
  shed:f<.12?0:f<.24?smooth((f-.12)/.12):f<.86?1:f<.97?1-smooth((f-.86)/.11):0,
  shuttle:smooth((f-.28)/.44),dir:k%2?-1:1,beat:f<.74?0:f<.8?smooth((f-.74)/.06):f<.86?1-smooth((f-.8)/.06):0,
  step:k+smooth((f-.86)/.14)};};
