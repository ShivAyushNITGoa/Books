// Loom clock: every moving part of the loom is a pure function of the
// absolute pick count p(t) (one pick = one card = one woven row). The loom
// runs at 1 pick/s and speeds up to 5 picks/s while the narration says the
// weavers feed it a different set of cards, so the new pattern visibly grows.
// R04: frame rate of the picture (?fps=, default 30 - the delivery rate). Everything that
// integrates over one frame (mechanism box-average, shutter, motion samples) reads it.
export const FPS=(()=>{try{const q=Number(new URLSearchParams(location.search).get('fps'));return[12,24,25,30,60].includes(q)?q:30;}catch{return 30;}})();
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
//  pins press [0,.14] hold [.14,.20] retract [.20,.34]
//  shed opens [.08,.26], shuttle crosses [.28,.68], beater [.68,.92],
//  shed closes [.84,.98], card chain steps to the next card [.56,1] (eased, ~11 frames at 1 pick/s)
//  (R02: shed, chain, press and beater moves lengthened so close-ups never snap in 3 frames)
export const pickRate=rate;
const raw=f=>({press:f<.14?smooth(f/.14):f<.2?1:f<.34?1-smooth((f-.2)/.14):0,
  shed:f<.08?0:f<.26?smooth((f-.08)/.18):f<.84?1:f<.98?1-smooth((f-.84)/.14):0,
  beat:f<.68?0:f<.8?smooth((f-.68)/.12):f<.92?1-smooth((f-.8)/.12):0});
// w = the picks swept during one frame (rate/FPS). The oscillating parts (press,
// shed, beater) are box-averaged over that window - an exact per-part motion blur,
// so when the loom runs at 5 picks/s the beater reads as a soft blur instead of
// strobing between two positions on alternate frames (A-B-A flicker).
export const phases=(p,w=0)=>{const k=Math.floor(p),f=p-k;let o;
 if(w>1e-4){o={press:0,shed:0,beat:0};const S=7;for(let i=0;i<S;i++){const q=p+w*((i+.5)/S-.5),r=raw(q-Math.floor(q));o.press+=r.press/S;o.shed+=r.shed/S;o.beat+=r.beat/S;}}
 else o=raw(f);
 return{k,f,...o,shuttle:smooth((f-.28)/.40),dir:k%2?-1:1,step:k+smooth((f-.56)/.44)};};
