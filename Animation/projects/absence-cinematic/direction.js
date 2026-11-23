/* Editorial shot design. Times are in the source storyboard's 1.15× clock.
 * Each cut has a motivated composition and an optional camera move. These are
 * 2D camera transforms on illustrated sets, not simulated 3D camera angles.
 * [start, end, x, y, zoom, endX, endY, endZoom, foreground]
 */
const S = (start,end,x,y,z,ex=x,ey=y,ez=z,foreground='') =>
  ({start,end,x,y,z,ex,ey,ez,foreground});

export const SHOTS = {
  taken: [
    S(0,2.3,270,480,1),
    S(2.3,4.5,185,515,2.05,191,515,2.18,'right'),
    S(4.5,6.5,345,510,2.1,340,513,2.22,'left'),
    S(6.5,8.1,270,510,1.14,270,525,1.25),
  ],
  message: [
    S(0,2.5,265,565,1.75,265,565,1.9),
    S(2.5,5.7,275,460,1.55,275,460,1.72),
    S(5.7,8.5,270,520,1.2,270,550,1.42),
  ],
  absence: [
    S(0,1.6,190,515,1.7,190,530,1.82,'right'),
    S(1.6,4.8,230,545,1.25,155,545,1.3),
    S(4.8,7.5,345,510,2.0,342,512,2.13,'left'),
  ],
  scarcity: [S(0,3.9,270,490,1.03,270,500,1.12)],
  constant: [
    S(0,2.7,270,530,1.15,335,530,1.4),
    S(2.7,5.4,250,545,1.25,260,570,1.43),
    S(5.4,8,265,540,1.55,265,540,1.7),
  ],
  cafe: [S(0,1.9,140,525,1.9,145,525,2.03,'right'),S(1.9,4,395,525,1.9,390,525,2.04,'left')],
  initiate: [S(0,1.7,260,550,1.55,260,550,1.7),S(1.7,3.3,390,530,1.75,390,530,1.85,'left'),S(3.3,5,255,560,1.3,255,570,1.45)],
  habit: [S(0,2.5,255,565,1.24,255,565,1.38),S(2.5,4.4,185,525,1.9,185,525,2.06,'right')],
  busy: [S(0,1.6,265,545,1.5,265,545,1.58),S(1.6,3.8,385,655,2.0,385,650,2.2)],
  empty: [S(0,1.9,345,515,1.75,345,515,1.95)],
  difference: [S(0,2.6,270,490,1.04,270,490,1.14)],
  valuing: [S(0,1.8,345,525,1.65,345,525,1.75),S(1.8,4.1,140,530,1.85,140,530,2.0,'right')],
  convenience: [S(0,2,345,535,1.7,345,535,1.8),S(2,4,235,535,1.13,225,535,1.25)],
  needs: [S(0,3,270,490,1.04,270,490,1.12),S(3,7.3,270,535,1.15,270,535,1.25)],
  behaviour: [S(0,1.5,270,525,1.12,320,530,1.27),S(1.5,3.4,395,525,1.85,395,525,1.98,'left'),S(3.4,5.4,145,525,1.9,145,525,2.05,'right')],
  boundaries: [S(0,1.6,140,525,1.9,140,525,2.03,'right'),S(1.6,3.2,400,525,1.9,400,525,2.02,'left')],
  pattern: [S(0,2.55,260,550,1.25,260,565,1.38),S(2.55,5.1,320,525,1.8,320,525,1.92),S(5.1,7.6,185,525,1.85,185,525,2.0)],
  nogames: [S(0,4.1,265,550,1.35,265,545,1.5),S(4.1,6.7,265,545,1.65,265,540,1.78)],
  time: [S(0,4.6,265,540,1.28,290,545,1.4),S(4.6,6,265,545,1.65,265,545,1.75)],
  life: [S(0,1.5,265,560,1.6,265,560,1.7),S(1.5,3,265,550,1.5,265,550,1.6),S(3,4.5,255,545,1.13,285,550,1.25)],
  mutual: [S(0,1.8,140,525,1.85,140,525,1.95,'right'),S(1.8,3.7,400,525,1.85,400,525,1.95,'left'),S(3.7,5.3,270,530,1.08,320,540,1.15)],
  worth: [S(0,5.8,250,540,1.18,330,540,1.25)],
  question: [S(0,9.5,270,490,1,270,510,1.12)],
  loop: [S(0,6.9,270,480,1)],
};

// Yaw is a real perspective-camera angle. Paired values define a gentle move
// during each setup; cuts jump between intentionally different vantage points.
const ANGLES = {
 taken:[[0,0],[-.11,-.055],[.11,.055],[-.035,.03]],
 message:[[-.08,-.02],[.04,-.04],[.08,.02]],
 absence:[[-.10,-.04],[-.04,.07],[.10,.04]],
 scarcity:[[0,.04]],constant:[[-.06,.04],[.09,.02],[-.08,-.02]],
 cafe:[[-.12,-.06],[.12,.06]],initiate:[[-.08,-.02],[.11,.04],[-.08,.03]],
 habit:[[-.08,.07],[.10,.03]],busy:[[-.08,-.02],[.08,.03]],
 empty:[[.09,.03]],difference:[[0,.035]],valuing:[[.08,.02],[-.1,-.04]],
 convenience:[[.10,.04],[-.05,.05]],needs:[[-.035,.035],[.04,-.04]],
 behaviour:[[-.07,.04],[.11,.04],[-.11,-.04]],boundaries:[[-.12,-.05],[.12,.05]],
 pattern:[[-.08,.05],[.10,.03],[-.10,-.03]],nogames:[[-.08,.02],[.08,.02]],
 time:[[-.08,.02],[.08,.02]],life:[[-.06,.02],[.07,.02],[-.08,.04]],
 mutual:[[-.11,-.04],[.11,.04],[-.06,.06]],worth:[[-.09,.08]],
 question:[[-.025,.025]],loop:[[0,0]],
};

const smooth = x => { x=Math.max(0,Math.min(1,x)); return x*x*(3-2*x); };
const lerp = (a,b,t) => a+(b-a)*t;
export function shotFor(scene, t) {
  const shots=SHOTS[scene];
  if (!shots) throw new Error(`Missing shot plan for ${scene}`);
  const shot=(shots.find(s=>t>=s.start && t<s.end)) || shots[shots.length-1];
  const angle=ANGLES[scene][shots.indexOf(shot)];
  const p=smooth((t-shot.start)/(shot.end-shot.start));
  const z=lerp(shot.z,shot.ez,p);
  const x=Math.max(270/z,Math.min(540-270/z,lerp(shot.x,shot.ex,p)));
  const y=Math.max(480/z,Math.min(960-480/z,lerp(shot.y,shot.ey,p)));
  return {x,y,z,yaw:lerp(angle[0],angle[1],p),foreground:shot.foreground,progress:p};
}

/* Foreground silhouettes suggest an over-the-shoulder setup. The heads are
 * intentionally out of focus and remain at the extreme edge of the frame. */
export function foreground(c, side) {
  if (!side) return;
  c.save();
  if (side==='right') {c.translate(540,0);c.scale(-1,1);}
  c.globalAlpha=.66;
  const g=c.createLinearGradient(0,670,130,780);
  g.addColorStop(0,'#1a161bdd');g.addColorStop(1,'#24202700');
  c.fillStyle=g;
  c.beginPath();c.ellipse(-13,735,96,157,-.2,0,Math.PI*2);c.fill();
  c.beginPath();c.ellipse(1,912,139,119,.08,0,Math.PI*2);c.fill();
  c.restore();
}

export function grade(c) {
  const vignette=c.createRadialGradient(270,475,250,270,475,620);
  vignette.addColorStop(0,'#100a1000');vignette.addColorStop(1,'#130c17a0');
  c.fillStyle=vignette;c.fillRect(0,0,540,960);
}
