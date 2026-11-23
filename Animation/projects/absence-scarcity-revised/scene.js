/* Absence and perceived value — 2.5D short (portrait 1440×2560 @ 30 fps, 134 s).
 * Code-generated dimensional stickfigures and perspective worlds using three.js.
 * Timeline is driven by window.setT(t); animation uses no Math.random.
 */
import * as THREE from '/engine/vendor/three.module.js';

const W = 1440, H = 2560, DUR = 134;
const DARK = '#241a12', SKIN = '#f7e7c6', TEAL = '#2f8f83', CREAM = '#f3e3c2',
      GOLD = '#f2c14e', ORANGE = '#e8a13a', GREEN = '#2c5a3f';

// ---------- utils ----------
const clamp01 = x => x < 0 ? 0 : x > 1 ? 1 : x;
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const lerp = (a, b, x) => a + (b - a) * x;
const ease5 = x => x * x * x * (x * (x * 6 - 15) + 10);
const easeOutBack = x => { const c = 2.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const hash = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const lerp3 = (a, b, x) => [lerp(a[0], b[0], x), lerp(a[1], b[1], x), lerp(a[2], b[2], x)];

// ---------- renderer / camera ----------
// WebGL renders to an offscreen canvas; the visible canvas #c is a 2D
// compositor so captions + dip-fades are baked into every captured frame.
const glCanvas = document.createElement('canvas');
glCanvas.width = W; glCanvas.height = H;
const renderer = new THREE.WebGLRenderer({canvas: glCanvas, antialias: true, preserveDrawingBuffer: true});
renderer.setSize(W, H, false);
renderer.setClearColor('#17120d');
const canvas = document.getElementById('c');
const cctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;
await document.fonts.load('700 66px NotoDeva');
await document.fonts.ready;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 60);
// The shaped character shells use actual lights; existing flat scenery keeps its colors.
scene.add(new THREE.HemisphereLight('#e8f4ff', '#826447', 2.0));
const keyLight = new THREE.DirectionalLight('#ffe1b2', 2.0);
keyLight.position.set(-3, 6, 7); scene.add(keyLight);
const fillLight = new THREE.DirectionalLight('#b8d8fa', 0.8);
fillLight.position.set(5, 3, 4); scene.add(fillLight);

const mat = (color, opacity = 1) => new THREE.MeshBasicMaterial({
  color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1, side: THREE.DoubleSide});

function plane(w, h, color, x, y, z, opacity = 1) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(color, opacity));
  m.position.set(x, y, z); return m;
}
function box(w, h, d, color, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
  m.position.set(x, y, z); return m;
}
function shadow(x, z, rx, rz, opacity = 0.16) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(1, 24), mat('#000000', opacity));
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0.015, z); m.scale.set(rx, rz, 1); return m;
}
function rectCard(w, h, fill, border = 0.022) {
  const g = new THREE.Group();
  g.add(plane(w, h, DARK, 0, 0, 0));
  g.add(plane(w - border * 2, h - border * 2, fill, 0, 0, 0.004));
  return g;
}

// Reference-informed cutout cast: oversized illustrated heads, compact clothed
// bodies, fine articulated limbs, and role-specific wardrobe. All art is drawn
// procedurally on canvas and layered in 3D rather than using human models.
function illustratedTexture(draw, width = 512, height = 512) {
  const c = document.createElement('canvas'); c.width = width; c.height = height;
  const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round';
  draw(x, width, height);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
function imagePlane(w, h, texture, z = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({map:texture, transparent:true, side:THREE.DoubleSide, depthWrite:false, alphaTest:0.01}));
  m.position.z = z; return m;
}
// Project the artwork directly onto a lit hemisphere so it hugs the form
// during camera moves. The back hemisphere remains a solid shaded material.
function projectedFront(rx,ry,rz,w,h,texture,x,y,z) {
  const geometry=new THREE.SphereGeometry(1,40,28,0,Math.PI);
  const pos=geometry.attributes.position, uv=geometry.attributes.uv;
  for(let i=0;i<pos.count;i++) {
    uv.setXY(i,.5+pos.getX(i)*rx/w,.5+pos.getY(i)*ry/h);
  }
  const material=new THREE.MeshStandardMaterial({map:texture,transparent:true,alphaTest:.03,depthWrite:false,side:THREE.FrontSide,roughness:.82});
  const mesh=new THREE.Mesh(geometry,material);
  mesh.scale.set(rx*1.006,ry*1.006,rz*1.006);mesh.position.set(x,y,z);return mesh;
}
function shell(w,h,d,color,x,y,z) {
  const mesh=new THREE.Mesh(new THREE.SphereGeometry(1,32,24),new THREE.MeshStandardMaterial({color,roughness:.82}));
  mesh.scale.set(w,h,d);mesh.position.set(x,y,z);return mesh;
}
function seg2(len, r, material) {
  const g = new THREE.Group();
  const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.01, len - 2 * r), 4, 10), material);
  mesh.position.y = -len / 2; g.add(mesh); return g;
}
function makeFigure({shirt = TEAL, scale = 1, role = 'casual'} = {}) {
  const ink = '#242127', mDark = new THREE.MeshStandardMaterial({color:ink,roughness:.58,metalness:.08});
  const root = new THREE.Group(); root.scale.setScalar(scale);
  // Thin black limbs, small shoes. They remain independent for walking/gestures.
  const mkLeg = side => {
    const hip = seg2(0.40, 0.025, mDark); hip.position.set(0.09 * side, 0.76, -0.01);
    const knee = seg2(0.36, 0.023, mDark); knee.position.y = -0.40; hip.add(knee);
    const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.13, 4, 8), mDark);
    foot.rotation.z = Math.PI / 2; foot.position.set(0.035 * side, -0.36, 0.025); knee.add(foot);
    const joint = new THREE.Mesh(new THREE.SphereGeometry(.032,12,10), mDark);joint.position.y=-.4;hip.add(joint);
    const shoe = shell(.11,.035,.07,'#252a31',.025*side,-.365,.06);knee.add(shoe);
    root.add(hip); return {hip, knee};
  };
  const L = mkLeg(-1), R = mkLeg(1);
  const torso = new THREE.Group(); torso.position.y = 0.74; root.add(torso);
  const mkArm = side => {
    const sh = seg2(0.29, 0.024, mDark); sh.position.set(0.20 * side, 0.46, 0.08);
    const el = seg2(0.27, 0.022, mDark); el.position.y = -0.29; sh.add(el);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.040, 12, 10), mDark);
    hand.position.y = -0.27; hand.scale.set(.80,1,.64); el.add(hand);
    const elbow=new THREE.Mesh(new THREE.SphereGeometry(.029,12,10),mDark);elbow.position.y=-.29;sh.add(elbow);
    const cuff=new THREE.Mesh(new THREE.CylinderGeometry(.034,.032,.045,12),new THREE.MeshStandardMaterial({color:role==='scientist'?'#eae5d8':shirt,roughness:.85}));
    cuff.position.y=-.25;el.add(cuff);
    const thumb=new THREE.Mesh(new THREE.CapsuleGeometry(.009,.028,4,8),mDark);thumb.rotation.z=side*.55;thumb.position.set(-side*.028,-.258,.006);el.add(thumb);
    torso.add(sh); return {sh, el, hand};
  };
  const AL = mkArm(-1), AR = mkArm(1);
  const bodyTex = illustratedTexture((c,w,h) => {
    c.strokeStyle=ink; c.lineWidth=15;
    c.beginPath(); c.moveTo(149,74); c.quadraticCurveTo(85,102,79,207); c.lineTo(71,372);
    c.quadraticCurveTo(70,458,158,468); c.lineTo(353,468); c.quadraticCurveTo(440,458,441,372);
    c.lineTo(433,207); c.quadraticCurveTo(427,102,363,74); c.closePath();
    const grad=c.createLinearGradient(70,0,450,0); grad.addColorStop(0,shirt); grad.addColorStop(.5,shirt); grad.addColorStop(1,'#273e3b');
    c.fillStyle=grad; c.fill(); c.stroke();
    // collar, shirt placket, pockets and buttons distinguish each role
    c.fillStyle='#f9efe1'; c.beginPath(); c.moveTo(176,78); c.lineTo(256,181); c.lineTo(336,78); c.closePath(); c.fill(); c.stroke();
    if(role==='waiter') {
      c.fillStyle='#29252a'; c.beginPath(); c.moveTo(212,121); c.lineTo(254,145); c.lineTo(298,121); c.lineTo(280,169); c.lineTo(256,153); c.lineTo(231,169); c.closePath(); c.fill();
      c.fillStyle='#343039'; c.fillRect(110,210,292,110);
      c.fillStyle='#f4e7d0'; c.fillRect(140,222,232,78); c.strokeRect(140,222,232,78);
      c.fillStyle='#d1ab6b'; c.fillRect(162,240,188,8); c.fillRect(162,260,150,8);
    } else {
      c.fillStyle=role==='scientist'?'#b54544':'#d39b53'; c.beginPath(); c.moveTo(246,145); c.lineTo(267,145); c.lineTo(278,250); c.lineTo(256,279); c.lineTo(235,250); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle='rgba(30,28,28,.75)'; c.lineWidth=9;
      c.strokeRect(111,271,80,73); c.strokeRect(319,271,80,73);
      c.beginPath(); c.moveTo(256,280); c.lineTo(256,449); c.stroke();
      c.fillStyle='#fff4dc'; for(const y of [314,361,408]) {c.beginPath();c.arc(256,y,7,0,Math.PI*2);c.fill();}
    }
    // contrast seams, stitching and soft edge light
    c.strokeStyle='rgba(255,255,255,.40)';c.lineWidth=4;
    c.beginPath();c.moveTo(102,207);c.quadraticCurveTo(96,306,95,391);c.stroke();
    if(role!=='waiter') {c.strokeStyle='rgba(255,240,215,.40)';c.setLineDash([5,7]);c.strokeRect(117,277,68,61);c.strokeRect(325,277,68,61);c.setLineDash([]);}
    c.fillStyle='rgba(255,255,255,.15)'; c.beginPath(); c.ellipse(125,208,14,95,.1,0,Math.PI*2); c.fill();
  });
  // Rounded, shaded body with a dimensional dark rim and textured clothing.
  torso.add(shell(.235,.285,.19,shirt,0,.32,-.02));
  torso.add(projectedFront(.235,.285,.19,.54,.65,bodyTex,0,.32,-.02));
  const head = new THREE.Group(); head.position.y = 0.84; torso.add(head);
  const headTex = illustratedTexture((c,w,h) => {
    // outlined ivory head with gentle shading, contrasting hair and a rim light
    const grad=c.createRadialGradient(202,165,20,260,260,220);
    grad.addColorStop(0,'#fffefa');grad.addColorStop(.72,'#fffaf0');grad.addColorStop(1,'#dbd0c6');
    c.fillStyle=grad;c.strokeStyle=ink;c.lineWidth=15;c.beginPath();c.arc(256,265,193,0,Math.PI*2);c.fill();c.stroke();
    c.fillStyle=role==='scientist'?'#55464b':(role==='customer'?'#5b392c':'#48362c');
    c.beginPath();c.moveTo(67,248);c.quadraticCurveTo(60,80,230,71);c.quadraticCurveTo(407,63,446,206);c.lineTo(429,236);
    c.quadraticCurveTo(410,219,396,170);c.quadraticCurveTo(343,186,299,155);c.quadraticCurveTo(209,181,130,158);c.quadraticCurveTo(116,211,83,239);c.closePath();c.fill();c.stroke();
    c.strokeStyle='rgba(255,228,198,.25)'; c.lineWidth=7; c.beginPath();c.moveTo(135,125);c.quadraticCurveTo(216,78,296,102);c.stroke();
    c.fillStyle='rgba(210,132,113,.19)';c.beginPath();c.ellipse(126,316,28,12,-.1,0,Math.PI*2);c.ellipse(386,316,28,12,.1,0,Math.PI*2);c.fill();

  });
  // Sphere, projected face artwork, and tangible hat/bun geometry.
  head.add(shell(.303,.303,.225,role==='scientist'?'#55464b':'#48362c',0,0,-.035));
  head.add(projectedFront(.303,.303,.225,.76,.76,headTex,0,0,-.035));
  if(role==='waiter') {
    const hatMat=new THREE.MeshStandardMaterial({color:'#eee6d8',roughness:.8});
    const bandMat=new THREE.MeshStandardMaterial({color:'#33353b',roughness:.8});
    const hat=new THREE.Mesh(new THREE.CylinderGeometry(.19,.20,.11,32),hatMat);
    hat.position.set(0,.30,-.035);head.add(hat);
    const brim=new THREE.Mesh(new THREE.CylinderGeometry(.235,.235,.022,32),bandMat);
    brim.position.set(0,.245,-.035);head.add(brim);
    const band=new THREE.Mesh(new THREE.CylinderGeometry(.204,.204,.026,32),bandMat);
    band.position.set(0,.263,-.035);head.add(band);
  } else if(role==='scientist') {
    head.add(shell(.083,.075,.09,'#55464b',.16,.26,-.05));
    const pin=new THREE.Mesh(new THREE.CapsuleGeometry(.009,.075,4,8),mat('#eac687'));
    pin.position.set(.16,.265,.05);pin.rotation.z=.75;head.add(pin);
  }
  // Ears and spherical eye forms have depth and remain attached as the head turns.
  for(const side of [-1,1]) {
    const ear=shell(.041,.056,.035,'#edcfb7',side*.287,-.008,.006);head.add(ear);
    const stud=shell(.01,.01,.01,role==='scientist'?'#e6bb69':'#a26c55',side*.304,-.033,.035);head.add(stud);
  }
  const eyeGeo = new THREE.SphereGeometry(.028, 16, 12);
  const eyeL = new THREE.Mesh(eyeGeo,mDark), eyeR = new THREE.Mesh(eyeGeo,mDark);
  eyeL.scale.set(1,1.25,.55);eyeR.scale.set(1,1.25,.55);
  eyeL.position.set(-.095,.01,.191);eyeR.position.set(.095,.01,.191);head.add(eyeL,eyeR);
  const shineMat=mat('#fffdf3');
  for (const eye of [eyeL,eyeR]) {const shine=new THREE.Mesh(new THREE.SphereGeometry(.007,8,6),shineMat);shine.position.set(-.007,.009,.026);eye.add(shine);}
  const nose=shell(.018,.015,.018,'#e6c3a8',0,-.035,.205);head.add(nose);
  if(role==='scientist') {
    const glasses = illustratedTexture(c=>{c.strokeStyle='#594c48';c.lineWidth=20;
      c.beginPath();c.arc(158,252,88,0,Math.PI*2);c.arc(354,252,88,0,Math.PI*2);c.moveTo(246,251);c.quadraticCurveTo(256,239,266,251);c.stroke();});
    const specs=imagePlane(.46,.23,glasses,.213);specs.position.y=.01;head.add(specs);
  }
  const browGeo=new THREE.CapsuleGeometry(.010,.065,4,8);
  const browL=new THREE.Mesh(browGeo,mDark),browR=new THREE.Mesh(browGeo,mDark);
  browL.position.set(-.095,.085,.186);browR.position.set(.095,.085,.186);browL.rotation.z=Math.PI/2+.08;browR.rotation.z=Math.PI/2-.08;head.add(browL,browR);
  const mouthTex=illustratedTexture((c)=>{c.fillStyle=ink;c.beginPath();c.moveTo(78,180);c.quadraticCurveTo(256,315,434,180);c.quadraticCurveTo(370,355,256,355);c.quadraticCurveTo(142,355,78,180);c.fill();c.fillStyle='#fff9ee';c.beginPath();c.moveTo(135,218);c.quadraticCurveTo(256,269,377,218);c.quadraticCurveTo(355,265,256,282);c.quadraticCurveTo(157,265,135,218);c.fill();});
  const mouth=imagePlane(.15,.085,mouthTex,.200);mouth.position.y=-.11;head.add(mouth);
  const worriedTex=illustratedTexture(c=>{c.strokeStyle=ink;c.lineWidth=42;c.lineCap='round';c.beginPath();c.moveTo(110,310);c.quadraticCurveTo(256,145,402,310);c.stroke();});
  return {root,torso,head,L,R,AL,AR,eyeL,eyeR,browL,browR,mouth,smileTex:mouthTex,worriedTex,scale};
}

function blink(fig, t, seed) {
  const phase = (t + seed) % 2.8;
  const s = phase < 0.09 ? 0.12 : 1;
  fig.eyeL.scale.y = 1.25 * s; fig.eyeR.scale.y = 1.25 * s;
}
function idle(fig, t, seed, amp = 1) {
  fig.torso.position.y = 0.74 + 0.012 * Math.sin(t * 2.1 + seed) * amp;
  fig.head.rotation.z = 0.02 * Math.sin(t * 1.3 + seed * 2);
}
function walkPose(fig, phase) {
  const s = Math.sin(phase), c = Math.cos(phase);
  fig.L.hip.rotation.x = 0.15 * s; fig.R.hip.rotation.x = -0.15 * s;
  fig.L.hip.rotation.z = 0.32 * s; fig.R.hip.rotation.z = -0.32 * s;
  fig.L.knee.rotation.x = Math.max(0, -0.7 * s); fig.R.knee.rotation.x = Math.max(0, 0.7 * s);
  fig.AL.sh.rotation.x = -0.45 * s; fig.AR.sh.rotation.x = 0.45 * s;
  fig.AL.el.rotation.x = -0.25; fig.AR.el.rotation.x = -0.25;
  fig.torso.position.y = 0.74 + 0.02 * Math.abs(c);
  fig.torso.rotation.x = 0.05;
}
function standPose(fig) {
  fig.L.hip.rotation.x = 0; fig.R.hip.rotation.x = 0;
  fig.L.hip.rotation.z = 0; fig.R.hip.rotation.z = 0;
  fig.L.knee.rotation.x = 0; fig.R.knee.rotation.x = 0;
  fig.torso.rotation.x = 0;
}
function shrugPose(fig, x) { // x: 0..1
  const e = ease5(clamp01(x));
  fig.AL.sh.rotation.z = 1.15 * e; fig.AR.sh.rotation.z = -1.15 * e;
  fig.AL.sh.rotation.x = -0.2 * e; fig.AR.sh.rotation.x = -0.2 * e;
  fig.AL.el.rotation.x = -1.25 * e; fig.AR.el.rotation.x = -1.25 * e;
  fig.browL.position.y = 0.085 + 0.03 * e; fig.browR.position.y = 0.085 + 0.03 * e;
}
function resetArms(fig) {
  fig.AL.sh.rotation.set(0, 0, 0); fig.AR.sh.rotation.set(0, 0, 0);
  fig.AL.el.rotation.set(0, 0, 0); fig.AR.el.rotation.x = -0.15;
  fig.browL.position.y = 0.085; fig.browR.position.y = 0.085;
}

// Procedural timber grain; lit floor surfaces help the rounded cast share the
// surrounding world's lighting rather than sit on a plain color field.
const woodTexture = (() => {
  const c=document.createElement('canvas'); c.width=512;c.height=512;
  const ctx=c.getContext('2d');ctx.fillStyle='#b79272';ctx.fillRect(0,0,512,512);
  for(let i=0;i<90;i++) {
    const y=hash(i+23)*512;
    ctx.strokeStyle=`rgba(63,37,23,${.025+hash(i+91)*.07})`;
    ctx.lineWidth=.6+hash(i+55)*1.8;ctx.beginPath();ctx.moveTo(0,y);
    ctx.bezierCurveTo(150,y+hash(i+7)*6-3,320,y+hash(i+27)*6-3,512,y);ctx.stroke();
  }
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(6,6);return tex;
})();
function woodFloor(size,color,x,z) {
  const m=new THREE.Mesh(new THREE.PlaneGeometry(size,size),new THREE.MeshStandardMaterial({map:woodTexture,color,roughness:1,side:THREE.DoubleSide}));
  m.rotation.x=-Math.PI/2;m.position.set(x,-.01,z);return m;
}


const sets = {};
const lightMat = color => new THREE.MeshStandardMaterial({color,roughness:.82});
function solid(w,h,d,color,x,y,z) {
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),lightMat(color));
  m.position.set(x,y,z);return m;
}
function cyl(r1,r2,h,color,x,y,z,n=24) {
  const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,n),lightMat(color));m.position.set(x,y,z);return m;
}
function label(text,w,h,bg='#f2e2bc',fg='#2b241b',font=68) {
  const c=document.createElement('canvas');c.width=1024;c.height=320;const q=c.getContext('2d');
  q.fillStyle=bg;q.fillRect(0,0,c.width,c.height);q.strokeStyle='#403327';q.lineWidth=14;q.strokeRect(12,12,c.width-24,c.height-24);
  q.fillStyle=fg;q.font=`bold ${font}px NotoDeva, sans-serif`;q.textAlign='center';q.textBaseline='middle';q.fillText(text,512,164,930);
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;
  return imagePlane(w,h,tx);
}
function wallset(g,wall='#e4c5a3',floor='#a0714f') {
  g.add(plane(30,14,wall,0,4,-6));g.add(woodFloor(30,floor,0,-1));
  g.add(solid(30,.14,.12,'#604431',0,.42,-5.9));
  for(let i=-4;i<=4;i++)g.add(solid(.035,.45,.03,'#ad886a',i*.9,.22,-5.89));
}
function window3(g,x,y=2.6,sky='#a9d7e8',z=-5.89) {
  g.add(solid(1.65,2.02,.12,'#4a342a',x,y,z));
  g.add(plane(1.48,1.84,sky,x,y,z+.075));
  g.add(solid(.055,1.84,.03,'#543b2d',x,y,z+.10));
  g.add(solid(1.48,.055,.03,'#543b2d',x,y,z+.10));
}
function pendant(g,x,z=-4.4) {
  g.add(cyl(.015,.015,.8,'#5d493a',x,3.85,z));
  const shade=new THREE.Mesh(new THREE.ConeGeometry(.24,.22,20),lightMat('#6e4933'));
  shade.rotation.x=Math.PI;shade.position.set(x,3.42,z);g.add(shade);
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.075,12,8),lightMat('#ffe3a1'));bulb.position.set(x,3.36,z);g.add(bulb);
}
function table(g,x,z) {
  g.add(cyl(.56,.56,.085,'#996b42',x,.79,z));g.add(cyl(.055,.07,.75,'#584031',x,.39,z));
  g.add(cyl(.32,.32,.04,'#584031',x,.04,z));g.add(shadow(x,z,.6,.28,.16));
}
function chair(g,x,z,color='#745239') {
  g.add(solid(.50,.07,.48,color,x,.50,z));g.add(solid(.50,.64,.07,color,x,.83,z-.20));
  for(const dx of [-.20,.20])for(const dz of [-.17,.17])g.add(solid(.045,.49,.045,'#503c30',x+dx,.245,z+dz));
}
function actor(g,opts,x,z,angle=0) {
  const a=makeFigure(opts);a.root.position.set(x,0,z);a.root.rotation.y=angle;
  const sh=shadow(x,z,.38,.18,.18);g.add(sh,a.root);a.floorShadow=sh;return a;
}
// A genuinely joined three-dimensional arm: upper arm, elbow, forearm and grasp.
function linkArm(parent, shoulder, elbow, hand, color) {
  const material=lightMat(color);
  const makeSegment=(a,b,r)=>{
    const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b),d=vb.clone().sub(va);
    const mesh=new THREE.Mesh(new THREE.CapsuleGeometry(r,Math.max(.001,d.length()-2*r),5,10),material);
    mesh.position.copy(va.add(vb).multiplyScalar(.5));mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());parent.add(mesh);
  };
  makeSegment(shoulder,elbow,.025);makeSegment(elbow,hand,.022);
  for(const [pt,r] of [[shoulder,.029],[elbow,.03],[hand,.039]]){const m=new THREE.Mesh(new THREE.SphereGeometry(r,12,10),material);m.position.set(...pt);parent.add(m);}
  const thumb=new THREE.Mesh(new THREE.CapsuleGeometry(.009,.027,4,8),material);thumb.position.set(hand[0]*.88,hand[1]+.018,hand[2]+.02);thumb.rotation.z=.8;parent.add(thumb);
}
function cup(g,x,y,z) {
  g.add(cyl(.09,.075,.16,'#f3ecdd',x,y,z,16));const h=new THREE.Mesh(new THREE.TorusGeometry(.055,.014,8,16,Math.PI*1.6),lightMat('#f3ecdd'));h.position.set(x+.09,y,z);g.add(h);
}
function shelf(g,x,y,z) {
  g.add(solid(1.45,.06,.30,'#79553c',x,y,z));
  for(let i=0;i<7;i++)g.add(solid(.13,.28+(i%3)*.05,.16,['#bd7154','#4c8d83','#e1c58b','#6b6c94'][i%4],x-.6+i*.2,y+.19,z));
}
function desk(g,x,z) {
  g.add(solid(1.75,.09,.76,'#966440',x,.83,z));
  for(const dx of [-.75,.75])for(const dz of [-.29,.29])g.add(solid(.07,.8,.07,'#61432c',x+dx,.4,z+dz));
}
function makeSet(id,index) {
  const g=new THREE.Group();g.position.x=index*70;scene.add(g);sets[id]={g, origin:index*70};return sets[id];
}
function attachTask(g,x,y,z,color='#f4e7cc') {
  const card=rectCard(.43,.27,color,.014);card.position.set(x,y,z);
  card.add(plane(.24,.018,'#765f4d',.025,.045,.02));card.add(plane(.18,.018,'#765f4d',.015,-.025,.02));g.add(card);return card;
}
// Original relationship story; every set has its own identity, props and blocking.
const chapters=[
 {id:'home',start:0,end:7,title:'मौजूदगी की कद्र?'},
 {id:'cafe',start:7,end:15,title:'जब बात एकतरफ़ा हो'},
 {id:'office',start:15,end:24,title:'समय की अहमियत'},
 {id:'gallery',start:24,end:39,title:'कम उपलब्धता  •  ज़्यादा ध्यान?'},
 {id:'bus',start:39,end:47,title:'हर बार आप ही पहल करें'},
 {id:'library',start:47,end:55,title:'अपनी उपलब्धता तय करें'},
 {id:'contrast',start:55,end:65,title:'याद करना ≠ कद्र करना'},
 {id:'workshop',start:65,end:73,title:'ध्यान  •  मदद  •  समय'},
 {id:'conversation',start:73,end:82,title:'शब्दों से ज़्यादा व्यवहार'},
 {id:'park',start:82,end:89,title:'भावनाएँ और सीमाएँ'},
 {id:'boundaries',start:89,end:99,title:'दूरी कोई खेल नहीं'},
 {id:'priorities',start:99,end:109,title:'आपका समय भी महत्वपूर्ण है'},
 {id:'rooftop',start:109,end:118,title:'प्रयास दोनों तरफ़ से'},
 {id:'garden',start:118,end:124,title:'आपकी कीमत आपकी है'},
 {id:'loop',start:124,end:134,title:'आपकी कमी या सुविधा की?'}
];
const ink='#2b2527', warm='#f4e6cb', teal='#378e83', terracotta='#c5794c';
function title(g,text,x,y,z,w=1.7,h=.36,bg='#f6e9cf',fg='#514238') {const p=label(text,w,h,bg,fg,105);p.position.set(x,y,z);g.add(p);return p;}
function plant(g,x,z,size=1) {
 g.add(cyl(.16*size,.11*size,.24*size,'#b66a4d',x,.12*size,z,16));
 for(let i=0;i<7;i++){let p=shell(.06*size,.21*size,.045*size,i%2?'#3e8068':'#759e72',x+(i-3)*.07*size,.33*size+(i%3)*.06*size,z);p.rotation.z=(i-3)*-.26;g.add(p);}
}
function art(g,x,y,z,color='#8eab9b'){
 g.add(solid(.86,.64,.06,'#735446',x,y,z));g.add(plane(.76,.54,color,x,y,z+.04));
 for(let i=0;i<3;i++){let p=new THREE.Mesh(new THREE.CircleGeometry(.10+i*.035,24),mat(['#f1d199','#ddac87','#94b7b4'][i]));p.position.set(x-.2+i*.2,y-.04+i*.06,z+.048);g.add(p);}
}
function phone(g,x,y,z,scale=1){const p=new THREE.Group();p.add(solid(.32,.58,.055,'#292c39',0,0,0));p.add(plane(.267,.49,'#c6e8e1',0,0,.031));p.add(solid(.085,.013,.01,'#61787d',0,.19,.039));for(let i=0;i<3;i++)p.add(solid(.17-i*.025,.045,.01,i===0?'#edc77b':'#e8efdf',-.02,.11-i*.095,.04));p.position.set(x,y,z);p.scale.setScalar(scale);g.add(p);return p;}
function bookstack(g,x,y,z){for(let i=0;i<4;i++){const b=solid(.35,.055,.24,['#d9946d','#e8cd94','#7c9f98','#e5e4cc'][i],x+i*.015,y+i*.06,z);b.rotation.y=i*.09;g.add(b);}}
function outdoor(g,sky='#a5d6e2',ground='#b6a381'){
 g.add(plane(34,17,sky,0,5,-8));g.add(woodFloor(32,ground,0,0));
 for(let i=0;i<6;i++){let h=shell(1.3,.55,.5,i%2?'#9db9a1':'#85a9a0',-3.5+i*1.4,.43,-6.4);g.add(h);}
}
function tree(g,x,z,k=1){g.add(cyl(.075*k,.10*k,1.35*k,'#745441',x,.67*k,z));for(let i=0;i<4;i++)g.add(shell(.34*k,.35*k,.25*k,i%2?'#5b9472':'#82ad7a',x+(i-1.5)*.22*k,1.45*k+(i%2)*.16*k,z));}
function lamp(g,x,z){g.add(cyl(.035,.055,2.5,'#485e5a',x,1.25,z));g.add(cyl(.14,.16,.12,'#e9c981',x,2.55,z));}
function figure(g,shirt,x,z,role='casual',a=0){return actor(g,{shirt,role},x,z,a);}
function paired(g){const a=figure(g,teal,-.7,-1.3,'casual',.08);const b=figure(g,terracotta,.75,-1.8,'customer',-.1);return [a,b];}
function bench(g,x,z){g.add(solid(1.3,.08,.42,'#a36d4a',x,.50,z));g.add(solid(1.3,.40,.08,'#bf8b61',x,.78,z-.17));for(let dx of [-.5,.5])g.add(solid(.07,.48,.07,'#63594f',x+dx,.24,z));}
function city(g){for(let i=0;i<9;i++){let x=-4.8+i*1.2,h=1.9+(i%4)*.5;g.add(solid(.95,h,.5,['#caa998','#d9bea3','#aabcb3','#d4ad88'][i%4],x,h/2,-6.9));for(let y=.7;y<h-.2;y+=.55)for(let dx of [-.23,.23])g.add(plane(.14,.21,'#e8e3c8',x+dx,y,-6.63));}}
// 0 / 14: a persistent opening and ending world, separate group for easy seeking.
function makeHome(id,i){const s=makeSet(id,i),g=s.g;wallset(g,'#34455c','#6d564e');window3(g,-2.2,2.6,'#293d64');
 const moon=new THREE.Mesh(new THREE.CircleGeometry(.19,30),mat('#f8e2af'));moon.position.set(-1.98,2.85,-5.7);g.add(moon);
 desk(g,-.65,-2.5);g.add(solid(.82,.49,.06,'#303641',-.65,1.18,-2.65));g.add(plane(.73,.39,'#9bd2d4',-.65,1.18,-2.61));cup(g,-1.35,.96,-2.35);bookstack(g,-.12,.90,-2.40);shelf(g,2.3,2.55,-5.66);plant(g,2.8,-3.8,.9);art(g,.75,2.9,-5.65,'#758f98');
 s.hero=figure(g,teal,.45,-.55);s.phone=phone(g,-1.20,1.03,-2.33,.52);
 for(let j=0;j<10;j++){let star=new THREE.Mesh(new THREE.CircleGeometry(.017,8),mat('#ebdbb1'));star.position.set(-2.75+(j%5)*.22,2.25+Math.floor(j/5)*.3,-5.70);g.add(star);}
 return s;}
makeHome('home',0);makeHome('loop',14);
// Cafe / conversation: believable multi-table interiors, expressive two-person action.
function makeCafe(id,i,wall,floor){const s=makeSet(id,i),g=s.g;wallset(g,wall,floor);window3(g,-2.4,2.65,'#b3dce5');window3(g,2.4,2.65,'#b7d8cc');pendant(g,-1.7);pendant(g,1.7);shelf(g,2.5,2.65,-5.64);art(g,0,3.0,-5.66,'#a0bda9');
 table(g,0,-3.2);chair(g,-1,-3.8);chair(g,1,-3.8);cup(g,-.2,.92,-3.2);cup(g,.24,.92,-3.2);table(g,-2.9,-4.5);chair(g,-3.5,-4.8);plant(g,3,-3.7,.85);[s.hero,s.friend]=paired(g);return s;}
makeCafe('cafe',1,'#deb592','#ab7957');makeCafe('conversation',8,'#b6c6bd','#9b735e');
// Office: varied prop silhouette and computer station.
{const s=makeSet('office',2),g=s.g;wallset(g,'#d5cdbf','#af8d70');window3(g,2.4,2.65,'#aed8ea');desk(g,-.6,-2.5);g.add(solid(.85,.53,.08,'#384652',-.7,1.2,-2.6));g.add(plane(.75,.43,'#9bcad2',-.7,1.2,-2.55));bookstack(g,.05,.9,-2.25);cup(g,-1.35,.97,-2.42);shelf(g,-2.7,2.5,-5.7);plant(g,2.8,-3.4,1);art(g,-1.1,2.9,-5.7);s.hero=figure(g,teal,.5,-.7);s.phone=phone(g,-1.18,1.11,-2.38,.8);}
// Visual concept gallery: identically coloured vessels, restrained explanation.
{const s=makeSet('gallery',3),g=s.g;wallset(g,'#accac0','#98a79d');g.add(solid(4.6,2.6,.12,'#5d8277',0,2.3,-5.7));title(g,'उपलब्धता',0,3.25,-5.59,1.8,.45,'#5d8277','#f5edd9');
 for(let k=0;k<2;k++){const x=k?1.1:-1.1;g.add(solid(1.6,.08,.55,'#deb980',x,1,-3.2));for(let i=0;i<(k?2:6);i++){const x2=x-.48+(i%3)*.45,z=-3.3+Math.floor(i/3)*.23;g.add(cyl(.095,.07,.19,'#e5bf79',x2,1.13,z,20));}title(g,k?'कम':'अधिक',x,1.52,-3.1,.7,.25);}
 s.hero=figure(g,teal,0,-.4);}
// Outdoor transit: visible city skyline, shelter, tree, pavement and clock.
{const s=makeSet('bus',4),g=s.g;outdoor(g,'#b7d6d9','#ad9c8f');city(g);g.add(solid(3,.10,1.4,'#47746d',0,2.7,-4));for(const x of [-1.4,1.4])g.add(solid(.07,2.7,.08,'#5d6c66',x,1.35,-4));g.add(plane(2.6,1.5,'#d9e5d9',0,1.72,-4.1,.56));bench(g,0,-3.55);tree(g,-3.1,-4.2,1.3);lamp(g,3.0,-4.1);s.hero=figure(g,teal,-.6,-.8);s.friend=figure(g,terracotta,.9,-1.8,'customer');}
// Library: deep shelves, desk, readable but minimal book forms.
{const s=makeSet('library',5),g=s.g;wallset(g,'#b8c5af','#b39979');window3(g,2.7,2.7,'#b6dfe3');for(let x of [-2.8,-.8,1.2]){g.add(solid(1.7,2.8,.25,'#745b49',x,1.7,-5.6));for(let y of [.8,1.4,2,2.6])shelf(g,x,y,-5.4);}desk(g,-.9,-2.7);bookstack(g,-1.25,.92,-2.6);cup(g,-.25,.96,-2.5);plant(g,2.5,-3.6,.8);s.hero=figure(g,teal,.45,-.6);}
// Contrast installation: warm and cool doorways rather than inferring minds.
{const s=makeSet('contrast',6),g=s.g;wallset(g,'#e1d2bd','#a69991');for(let i=0;i<2;i++){let x=i?1.18:-1.18;g.add(solid(1.55,2.1,.14,i?'#739f91':'#d1a475',x,1.5,-4.8));g.add(plane(1.35,1.85,i?'#a9d1bd':'#edc8a0',x,1.5,-4.71));title(g,i?'कद्र करना':'याद करना',x,2.92,-4.6,1.5,.35);g.add(solid(.05,.05,.04,'#725543',x+.52,1.47,-4.65));}s.hero=figure(g,teal,0,-.6);}
// Workshop: concrete props ground the acts of support.
{const s=makeSet('workshop',7),g=s.g;wallset(g,'#d7ad87','#a2795f');window3(g,-2.2,2.6,'#acd7dd');desk(g,0,-2.7);bookstack(g,-.5,.93,-2.5);g.add(solid(.4,.18,.25,'#c98556',.35,.96,-2.55));for(let i=0;i<5;i++)g.add(solid(.045,.32,.04,['#607b74','#c89060'][i%2],1.8+i*.13,2.05,-5.62));shelf(g,1.8,2.5,-5.65);plant(g,-2.8,-3.7,.9);[s.hero,s.friend]=paired(g);}
// Park: actual exterior, layered foliage and paths.
function parkSet(id,i,sky,ground){const s=makeSet(id,i),g=s.g;outdoor(g,sky,ground);city(g);for(let j=0;j<6;j++)tree(g,-3.8+j*1.4,-5.6+(j%2)*.5,.8+(j%3)*.18);bench(g,-1.5,-3.1);lamp(g,2.9,-4.1);g.add(solid(9,.025,.9,'#c9bda1',0,.01,-2.4));plant(g,2,-3.4,.75);return s;}
{const s=parkSet('park',9,'#bddde3','#a5b99d');[s.hero,s.friend]=paired(s.g);}
// Boundary room: warm neutral not punitive; icons represent unhelpful tactics.
{const s=makeSet('boundaries',10),g=s.g;wallset(g,'#c9c7bc','#a9866f');window3(g,2.3);desk(g,-1,-2.6);bookstack(g,-1.4,.9,-2.5);plant(g,2.7,-3.8,.85);art(g,-1.0,2.9,-5.65,'#b1c8ba');s.hero=figure(g,teal,.45,-.6);s.phone=phone(g,-1.32,1.11,-2.44,.8);title(g,'स्पष्ट सीमाएँ',.65,2.55,-2.5,1.4,.34);}
// Priorities: studio with visual tokens for work, rest and movement.
{const s=makeSet('priorities',11),g=s.g;wallset(g,'#d5c09d','#ad855e');window3(g,-2.5,2.6,'#badfdc');desk(g,-1.4,-2.8);bookstack(g,-1.6,.93,-2.7);cup(g,-.8,.97,-2.5);plant(g,2.5,-3.7,1);g.add(solid(1.0,.8,.4,'#789d8d',1.3,.4,-3.4));g.add(solid(1.0,.5,.09,'#90b6a3',1.3,.88,-3.55));art(g,.4,2.9,-5.65,'#9cb9b0');s.hero=figure(g,teal,0,-.6);}
// Rooftop, truly exterior with distant skyline and planting.
{const s=makeSet('rooftop',12),g=s.g;outdoor(g,'#bbd9e5','#aa9b83');city(g);g.add(solid(10,.12,.12,'#8e7162',0,1.0,-4.8));for(let x=-4;x<=4;x++)g.add(solid(.08,1,.08,'#8e7162',x,.5,-4.8));plant(g,-2.7,-3.2,1.2);plant(g,2.7,-3.3,1.0);g.add(cyl(.35,.25,.30,'#bd7653',0,.15,-2.4));[s.hero,s.friend]=paired(g);}
{const s=parkSet('garden',13,'#c6e5e2','#a8c5a4');s.hero=figure(s.g,teal,.2,-.6);}
// Set dressing increases depth and variety without showing editor controls.
function detailInterior(id){const g=sets[id].g;
 for(let i=-4;i<=4;i++){g.add(solid(.025,1.9,.025,'#baa58f',i*.78,2.65,-5.86));}
 g.add(solid(12,.12,.12,'#826653',0,3.76,-5.83));
 for(let i=-4;i<=4;i++){g.add(solid(.36,.025,.025,'#d9c5aa',i*.8,.71,-5.78));}
}
for(const id of ['home','loop','cafe','conversation','office','gallery','library','contrast','workshop','boundaries','priorities'])detailInterior(id);
function windowAccent(id){const g=sets[id].g;for(const x of [-2.55,2.55]){g.add(solid(.06,2.0,.09,'#dbc6aa',x,2.6,-5.7));} }
for(const id of ['cafe','conversation','office','workshop','priorities'])windowAccent(id);
function clouds(g){for(let i=0;i<5;i++){let x=-3.6+i*1.8,y=3.75+(i%2)*.45;for(let k=-1;k<=1;k++){let c=shell(.30,.11,.06,'#edf4e9',x+k*.24,y+Math.abs(k)*-.04,-7.6);g.add(c);}}}
for(const id of ['bus','park','rooftop','garden']){let g=sets[id].g;clouds(g);for(let i=0;i<12;i++){let x=-3.8+i*.68;g.add(solid(.20,.028,.15,i%2?'#d1c9b2':'#b9b3a5',x,.025,-1.8+(i%3)*.38));}}
for(const id of ['cafe','conversation']){let g=sets[id].g;for(let i=0;i<5;i++){g.add(cyl(.06,.06,.17,['#e3d0aa','#cb956d','#e8c879'][i%3],2.0+i*.21,1.1,-4.9,12));}g.add(solid(2.1,.75,.45,'#875d47',2.45,.37,-5));g.add(solid(2.2,.08,.52,'#c19570',2.45,.78,-5));}
// Changing, authored gestures carry the scene rather than a static presenter pose.
function perform(fig,u,d,which,id){if(!fig)return;const talking=['cafe','conversation','park','workshop','rooftop'].includes(id);
 const phase=which===0?0:1.7;let a=.5+.5*Math.sin(u*1.1+phase);
 if(talking){fig.head.rotation.y=(which===0?.16:-.16)+.12*Math.sin(u*.8+phase);fig.head.rotation.z=.035*Math.sin(u*1.3+phase);
 fig.AL.sh.rotation.z=-.22-.56*a;fig.AL.el.rotation.z=.20+.35*a;fig.AR.sh.rotation.z=.18+.35*(1-a);fig.AR.el.rotation.z=-.22;
 }else{let gesture=ease5(seg(u,d*.20,d*.35))*(1-ease5(seg(u,d*.70,d*.90)));fig.AL.sh.rotation.z=-.25-.85*gesture;fig.AL.el.rotation.z=.3+.35*gesture;fig.head.rotation.z=.055*Math.sin(u*1.1+phase);}
}
// Deterministic timeline and restrained original performance. No navigation UI.
const shots={
 home:[[-1.0,2.0,5.5],[.35,1.7,4.8],[-.1,1.5,-1.5]],
 cafe:[[-1.3,2.0,6.2],[1.0,1.8,5.4],[0,1.4,-1.7]],
 office:[[1.2,2.0,5.9],[-.8,1.9,5.1],[0,1.5,-1.7]],
 gallery:[[-1.2,2.0,6.1],[1.05,2.0,5.5],[0,1.65,-2]],
 bus:[[-1.1,2.1,6.1],[1,1.8,5.2],[0,1.5,-1.6]],
 library:[[1.1,2.0,5.9],[-.7,1.8,5.1],[0,1.5,-1.7]],
 contrast:[[-1.0,2.0,6],[1,2,5.6],[0,1.6,-1.8]],
 workshop:[[-1,2,6.1],[.8,1.8,5.2],[0,1.5,-1.8]],
 conversation:[[1.1,2,6],[-1.0,1.85,5.2],[0,1.5,-1.7]],
 park:[[-.9,2.0,6.1],[1,1.85,5.3],[0,1.5,-1.8]],
 boundaries:[[1.1,2.0,5.9],[-.8,1.8,5.2],[0,1.5,-1.7]],
 priorities:[[-1.1,2,6],[.9,1.9,5.3],[0,1.5,-1.7]],
 rooftop:[[1.2,2.1,6.1],[-.8,1.9,5.4],[0,1.5,-1.8]],
 garden:[[-1,2.05,6.2],[.8,1.85,5.3],[0,1.5,-1.8]],
 loop:[[-1.0,2.0,5.5],[.35,1.7,4.8],[-.1,1.5,-1.5]]
};
function caption(text,alpha){cctx.save();cctx.globalAlpha=alpha;cctx.font='700 67px NotoDeva, sans-serif';cctx.textAlign='center';cctx.textBaseline='middle';cctx.lineWidth=12;cctx.lineJoin='round';cctx.strokeStyle='#20191a';cctx.fillStyle='#fff6e6';cctx.strokeText(text,W/2,H*.90,W*.88);cctx.fillText(text,W/2,H*.90,W*.88);cctx.restore();}
function update(t){t=Math.max(0,Math.min(DUR,t));let ch=chapters[chapters.length-1];for(const x of chapters)if(t>=x.start&&t<x.end){ch=x;break;}
 for(const x of Object.values(sets))x.g.visible=false;const s=sets[ch.id];s.g.visible=true;const u=t-ch.start,d=ch.end-ch.start;
 for(const [fig,seed] of [[s.hero,.4],[s.friend,1.8]])if(fig){idle(fig,t,seed);blink(fig,t,seed);fig.head.rotation.y=.10*Math.sin(t*.7+seed);fig.torso.rotation.z=.02*Math.sin(t*1.4+seed);fig.AL.sh.rotation.z=-.30+.15*Math.sin(t*1.1+seed);fig.AR.sh.rotation.z=.30+.12*Math.cos(t*1.0+seed);fig.AL.el.rotation.z=.30;fig.AR.el.rotation.z=-.30;fig.mouth.material.map=['home','office','contrast','loop'].includes(ch.id)?fig.worriedTex:fig.smileTex;}
 perform(s.hero,u,d,0,ch.id);perform(s.friend,u,d,1,ch.id);
 
 const [p0,p1,aim]=shots[ch.id];const p2=[p0[0]*.45,p0[1]+.12,p0[2]-.45];const q=ease5(seg(u,d*.34-.35,d*.34+.35));const q2=ease5(seg(u,d*.72-.35,d*.72+.35));const pos=lerp3(lerp3(p0,p1,q),p2,q2);pos[1]+=.015*Math.sin(u*.8);const aim2=[aim[0]+.12*Math.sin(u*.3),aim[1],aim[2]];camera.position.set(s.origin+pos[0],pos[1],pos[2]);camera.lookAt(s.origin+aim2[0],aim2[1],aim2[2]);
 renderer.render(scene,camera);cctx.clearRect(0,0,W,H);cctx.drawImage(glCanvas,0,0);caption(ch.title,Math.max(0,Math.min(1,u/.35,(ch.end-t)/.35)));
 let dip=Math.max(0,1-u/.16,1-(ch.end-t)/.16);if(t<.2)dip=Math.max(dip,1-t/.2);if(t>133.8)dip=Math.max(dip,(t-133.8)/.2);if(dip>0){cctx.fillStyle=`rgba(12,10,10,${clamp01(dip)})`;cctx.fillRect(0,0,W,H);}
}
window.setT=update;window.renderSafe=async t=>{update(t);return true;};update(0);window.ready=true;
