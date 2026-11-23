/* Reusable, deterministic performance beats, in storyboard seconds.
 * Poses use hand targets in the shared stick-figure coordinate system.
 * These are authored acting cues, not speech or phoneme alignment.
 */
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const lerp=(a,b,t)=>a+(b-a)*t;
const between=(t,a,b)=>ease((t-a)/(b-a));
const blend=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];

export function openingA(t) {
  const offer=between(t,.35,1.25);
  const withdraw=between(t,3.2,4.4);
  const gesture=blend([36,-119],[68,-156],offer);
  return {
    sit:true,
    speaking:t>.4&&t<3.8,
    L:[-42,-116],
    R:blend(gesture,[25,-122],withdraw),
    look:3,
    mood:t>4?'sad':undefined,
    blink:Math.sin(t*1.7)>.995,
  };
}

export function openingB(t) {
  // B remains occupied by the phone; a small thumb movement makes the prop active.
  const tap=Math.sin(t*5.2)*2.5;
  return {sit:true,prop:'phone',mood:'neutral',R:[12,-146],L:[-5+tap,-146],look:-2};
}

export function noticingB(t) {
  // B lowers the phone and looks toward the empty place after A has left.
  const notice=between(t,5.0,6.8);
  return {sit:true,prop:'phone',mood:'neutral',
    R:blend([12,-146],[27,-112],notice),
    L:blend([-5,-146],[-27,-111],notice),
    look:lerp(0,-3,notice)};
}

export function texting(t) {
  const tap=Math.pow(Math.max(0,Math.sin(t*7.5)),5);
  return {prop:'phone',R:[10,-150],L:[-8+tap*7,-153+tap*2],look:2,mood:'neutral'};
}

export function handoff(t) {
  // B extends a file; A accepts it, then B turns away.
  const extend=between(t,.15,.85);
  const receive=between(t,.8,1.65);
  const exit=between(t,2.65,4.0);
  const bX=320+130*exit;
  const bx=lerp(-25,-60,extend);
  const ax=lerp(30,75,between(t,.45,1.2));
  return {
    ax:180,bx:bX,
    A:{R:[ax,-147],mood:t>2?'sad':undefined,look:3},
    B:{R:[bx,-147],look:-3,mood:'neutral',moving:t>2.65,walk:t*9},
    fileX:lerp(bX+bx+13,180+ax+13,receive),
    fileY:603,
    showFile:t<3,
    exit,
  };
}

export function boundaryA(t) {
  // A's palm comes forward rather than matching the generic speaking gesture.
  const raise=between(t,.15,.8);
  return {sit:true,speaking:t<2.5,R:blend([39,-119],[72,-170],raise),L:[-32,-120],look:3,mood:'neutral'};
}

export function listeningB(t) {
  const settle=between(t,0,.8);
  return {sit:true,look:-3,mood:'neutral',L:blend([-40,-119],[-52,-131],settle),R:[35,-119]};
}
