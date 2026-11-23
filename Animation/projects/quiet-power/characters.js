/*
 * Shared articulated stick-figure rig.
 *
 * The figure is intentionally drawn with a line torso and jointed line limbs,
 * not a filled human silhouette. Identity is carried by short dark hair,
 * A's charcoal / B's olive spine accent and B's stubble. All dimensions use
 * the existing stage coordinates so props and furniture keep their positions.
 * The caller supplies its prop painters; this module has no timeline or audio
 * assumptions and can be used in any set.
 */
const INK = '#201d20';
const SHADOW = '#1b17204a';
const FACE = '#f2dfc4';
const LINE = '#514746';
const MIX = (a,b,t) => a+(b-a)*t;
const clamp = x => Math.max(0,Math.min(1,x));
const smooth = x => { x=clamp(x); return x*x*(3-2*x); };

function disc(ctx,x,y,r,color) {
  ctx.fillStyle=color;
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
}
function oval(ctx,x,y,rx,ry,color) {
  ctx.fillStyle=color;
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();
}
function stroke(ctx,points,width,color=INK) {
  ctx.strokeStyle=color;ctx.lineWidth=width;
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);
  for(let i=1;i<points.length;i++) ctx.lineTo(points[i][0],points[i][1]);
  ctx.stroke();
}
function arc(ctx,x,y,r,a,b,width,color=INK) {
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';
  ctx.beginPath();ctx.arc(x,y,r,a,b);ctx.stroke();
}
function bezier(ctx,from,control,to,width,color=INK) {
  ctx.strokeStyle=color;ctx.lineWidth=width;
  ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
  ctx.moveTo(...from);ctx.quadraticCurveTo(...control,...to);ctx.stroke();
}

function limb(ctx,start,joint,end,{width=7,hand=false}={}) {
  stroke(ctx,[start,joint,end],width);
  // A small rounded joint maintains a readable silhouette during fast moves.
  disc(ctx,joint[0],joint[1],width*.48,INK);
  if(hand){
    disc(ctx,end[0],end[1],6.2,INK);
    disc(ctx,end[0]-.8,end[1]-1,2.1,'#7f7069');
  }
}

function armJoint(start,end,side,anticipation=0) {
  return [MIX(start[0],end[0],.48)+side*(9+anticipation),
          MIX(start[1],end[1],.51)+12];
}

function feet(ctx,x,y,flip=false) {
  oval(ctx,x+(flip?-4:4),y,12,4.8,INK);
  stroke(ctx,[[x-4,y-1],[x+6,y-1]],1.1,'#817572');
}

function hair(ctx,who) {
  ctx.fillStyle=INK;
  ctx.beginPath();
  ctx.moveTo(-36,-12);
  ctx.bezierCurveTo(-35,-34,-18,-43,0,-43);
  ctx.bezierCurveTo(20,-43,35,-33,36,-12);
  if(who==='A') {
    ctx.bezierCurveTo(24,-15,15,-22,7,-28);
    ctx.bezierCurveTo(-5,-21,-19,-18,-36,-12);
  } else {
    ctx.bezierCurveTo(23,-17,13,-20,4,-22);
    ctx.bezierCurveTo(-9,-18,-23,-16,-36,-12);
  }
  ctx.closePath();ctx.fill();
  bezier(ctx,[-22,-32],[-6,-40],[12,-34],1.4,'#6e6260');
}

function face(ctx,who,opt,time,phase) {
  const look=opt.look||0;
  const sad=opt.mood==='sad';
  const neutral=opt.mood==='neutral'||opt.prop==='phone';
  const bob=opt.moving?.055*Math.sin(phase):.026*Math.sin(time*1.6+(who==='A'?0:1.3));
  const tilt=(sad?-.035:0)+bob+look*.008;
  ctx.save();ctx.translate(0,-244);ctx.rotate(tilt);
  // Warm paper-coloured head with a single hand-inked outline, not skin shading.
  disc(ctx,1.5,2.2,41,SHADOW);
  disc(ctx,0,0,41,INK);
  disc(ctx,0,0,37.5,FACE);
  hair(ctx,who);
  const blink=opt.blink||((time+(who==='A'?.65:1.25))%4.6<.11);
  const shift=Math.max(-3,Math.min(3,look))*.7;
  const eyeY=opt.prop==='phone'?3:0;
  for(const x of [-15,15]) {
    if(blink) stroke(ctx,[[x-4,eyeY],[x+4,eyeY]],2.3,LINE);
    else {
      disc(ctx,x+shift,eyeY,3.1,LINE);
      if(neutral) stroke(ctx,[[x-6,eyeY-4],[x+6,eyeY-4]],2.4,LINE);
    }
  }
  // Simple brows provide the emotional read without realistic facial detail.
  if(sad) {
    stroke(ctx,[[-21,-11],[-12,-14]],2.3,LINE);
    stroke(ctx,[[12,-14],[21,-11]],2.3,LINE);
  } else {
    bezier(ctx,[-21,-12],[-16,-14],[-11,-12],2.1,LINE);
    bezier(ctx,[11,-12],[16,-14],[21,-12],2.1,LINE);
  }
  if(who==='B') {
    for(let i=0;i<9;i++) disc(ctx,(i-4)*4,25+Math.abs(i-4)*.45,.9,'#89796d');
  }
  if(opt.speaking) {
    const h=1.7+4.5*Math.abs(Math.sin(time*6.7+(who==='A'?0:1)));
    oval(ctx,0,18,4.8,h,LINE);
  } else if(sad) {
    arc(ctx,0,27,6,Math.PI*1.14,Math.PI*1.86,2.1,LINE);
  } else if(neutral) {
    stroke(ctx,[[-5,19],[5,19]],2,LINE);
  } else {
    arc(ctx,0,13,7,Math.PI*.16,Math.PI*.84,2.1,LINE);
  }
  ctx.restore();
}

/** Draw a consistent A/B performer. Coordinates are relative to planted feet.
 * L/R are hand targets, sit is 0..1, walk is a phase in radians.
 */
export function drawStickFigure(ctx,x,y,who,opt,time,props) {
  const A=who==='A';
  const accent=who==='A'?'#647a80':who==='B'?'#a39d72':'#c79573';
  const phase=opt.walk||0;
  const walking=!!opt.moving;
  const sit=typeof opt.sit==='number'?clamp(opt.sit):(opt.sit?1:0);
  const stride=walking?Math.sin(phase)*21:0;
  const bounce=walking?Math.abs(Math.sin(phase))*2:0;
  const drop=18*sit;
  const footY=-3-drop+bounce;
  ctx.save();ctx.translate(x,y);
  const scale=opt.scale||1;ctx.scale(scale,scale);
  if(opt.flip)ctx.scale(-1,1);
  oval(ctx,0,4,39,5,SHADOW);
  ctx.translate(0,drop-bounce);
  // Bent knees blend continuously between standing, sitting and walking.
  const leftKnee=[MIX(-11+stride*.8,9,sit),MIX(-49,-72,sit)];
  const rightKnee=[MIX(11-stride*.8,37,sit),MIX(-49,-72,sit)];
  const leftFoot=[MIX(-15+stride,9,sit),footY];
  const rightFoot=[MIX(15-stride,37,sit),footY];
  limb(ctx,[-6,-99],leftKnee,leftFoot,{width:7});
  limb(ctx,[6,-99],rightKnee,rightFoot,{width:7});
  feet(ctx,...leftFoot,true);feet(ctx,...rightFoot);
  // A single narrow torso stroke makes the body recognizably a stick figure.
  stroke(ctx,[[0,-201],[0,-99]],11,INK);
  stroke(ctx,[[0,-194],[0,-111]],5,accent);
  stroke(ctx,[[-20,-189],[0,-198],[20,-189]],6.8,INK);
  disc(ctx,0,-99,5,INK);
  let left=opt.L?[...opt.L]:[-42+(walking?stride*.65:0),-119];
  let right=opt.R?[...opt.R]:[42-(walking?stride*.65:0),-119];
  if(opt.speaking) {
    const beat=smooth((time%3.4-.2)/.6)*(1-smooth((time%3.4-2)/.9));
    const gesture=3*Math.sin(time*3.1+(A?0:.8));
    if(A){right[0]+=beat*11+gesture;right[1]-=beat*15;}
    else{left[0]-=beat*11+gesture;left[1]-=beat*15;}
  }
  const leftShoulder=[-20,-189],rightShoulder=[20,-189];
  limb(ctx,leftShoulder,armJoint(leftShoulder,left,-1),left,{width:6.5,hand:true});
  limb(ctx,rightShoulder,armJoint(rightShoulder,right,1),right,{width:6.5,hand:true});
  stroke(ctx,[[0,-204],[0,-210]],5,INK);
  face(ctx,who,opt,time,phase);
  const hand=(pt)=>disc(ctx,pt[0],pt[1],5.5,INK);
  if(opt.prop==='phone'){props.phone(right[0],right[1]-18,opt.notify);hand(right);}
  if(opt.prop==='book'){props.book(left[0],left[1]-7);hand([left[0]-19,left[1]+1]);hand(right);}
  if(opt.prop==='file'){props.file(right[0]+13,right[1]-15);hand(right);}
  ctx.restore();
}
