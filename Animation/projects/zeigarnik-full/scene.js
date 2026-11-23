/* Zeigarnik — full 2.5D short (portrait 1440×2560 @ 30 fps, 112 s)
 * Code-generated visuals on the pulled Animation engine's vendored three.js.
 * Cutout stickfigures at layered depths + perspective camera = 2.5D parallax.
 * Timeline is driven by window.setT(t); animation uses no Math.random.
 */
import * as THREE from '/engine/vendor/three.module.js';

const W = 1440, H = 2560, DUR = 112;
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
  const ink = '#242127', mDark = mat(ink);
  const root = new THREE.Group(); root.scale.setScalar(scale);
  // Thin black limbs, small shoes. They remain independent for walking/gestures.
  const mkLeg = side => {
    const hip = seg2(0.40, 0.025, mDark); hip.position.set(0.09 * side, 0.76, -0.01);
    const knee = seg2(0.36, 0.023, mDark); knee.position.y = -0.40; hip.add(knee);
    const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.13, 4, 8), mDark);
    foot.rotation.z = Math.PI / 2; foot.position.set(0.035 * side, -0.36, 0.025); knee.add(foot);
    root.add(hip); return {hip, knee};
  };
  const L = mkLeg(-1), R = mkLeg(1);
  const torso = new THREE.Group(); torso.position.y = 0.74; root.add(torso);
  const mkArm = side => {
    const sh = seg2(0.29, 0.024, mDark); sh.position.set(0.20 * side, 0.46, 0.08);
    const el = seg2(0.27, 0.022, mDark); el.position.y = -0.29; sh.add(el);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.040, 12, 10), mDark);
    hand.position.y = -0.27; el.add(hand); torso.add(sh); return {sh, el, hand};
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
  torso.add(shell(.235,.285,.15,shirt,0,.32,-.02));
  torso.add(projectedFront(.235,.285,.15,.54,.65,bodyTex,0,.32,-.02));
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
  head.add(shell(.303,.303,.165,role==='scientist'?'#55464b':'#48362c',0,0,-.035));
  head.add(projectedFront(.303,.303,.165,.76,.76,headTex,0,0,-.035));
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
  const eyeGeo = new THREE.CircleGeometry(.028, 18);
  const eyeL = new THREE.Mesh(eyeGeo,mDark), eyeR = new THREE.Mesh(eyeGeo,mDark);
  eyeL.scale.y=1.25;eyeR.scale.y=1.25;
  eyeL.position.set(-.095,.01,.143);eyeR.position.set(.095,.01,.143);head.add(eyeL,eyeR);
  const shineMat=mat('#fffdf3');
  for (const eye of [eyeL,eyeR]) {const shine=new THREE.Mesh(new THREE.CircleGeometry(.007,12),shineMat);shine.position.set(-.007,.009,.012);eye.add(shine);}
  if(role==='scientist') {
    const glasses = illustratedTexture(c=>{c.strokeStyle='#594c48';c.lineWidth=20;
      c.beginPath();c.arc(158,252,88,0,Math.PI*2);c.arc(354,252,88,0,Math.PI*2);c.moveTo(246,251);c.quadraticCurveTo(256,239,266,251);c.stroke();});
    const specs=imagePlane(.46,.23,glasses,.155);specs.position.y=.01;head.add(specs);
  }
  const browGeo=new THREE.CapsuleGeometry(.010,.065,4,8);
  const browL=new THREE.Mesh(browGeo,mDark),browR=new THREE.Mesh(browGeo,mDark);
  browL.position.set(-.095,.085,.143);browR.position.set(.095,.085,.143);browL.rotation.z=Math.PI/2+.08;browR.rotation.z=Math.PI/2-.08;head.add(browL,browR);
  const mouthTex=illustratedTexture((c)=>{c.fillStyle=ink;c.beginPath();c.moveTo(78,180);c.quadraticCurveTo(256,315,434,180);c.quadraticCurveTo(370,355,256,355);c.quadraticCurveTo(142,355,78,180);c.fill();c.fillStyle='#fff9ee';c.beginPath();c.moveTo(135,218);c.quadraticCurveTo(256,269,377,218);c.quadraticCurveTo(355,265,256,282);c.quadraticCurveTo(157,265,135,218);c.fill();});
  const mouth=imagePlane(.15,.085,mouthTex,.15);mouth.position.y=-.11;head.add(mouth);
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

// The full film uses genuinely separate sets, each 70 scene units apart. Only
// the active set is drawn; camera positions are translated to its world origin.
const chapters = [
  {id:'home', start:0, end:9.7, title:'अधूरा काम, खुला सवाल'},
  {id:'street', start:9.7, end:16.1, title:'बर्लिन • 1920 का दशक'},
  {id:'cafe', start:16.1, end:27.5, title:'कैफ़े में एक दिलचस्प नज़र'},
  {id:'lab', start:27.5, end:41.0, title:'लैब में एक प्रयोग'},
  {id:'phone', start:41.0, end:52.0, title:'अधूरे नोटिफ़िकेशन'},
  {id:'study', start:52.0, end:64.0, title:'सोचना बंद करने का प्रयोग'},
  {id:'mind', start:64.0, end:71.2, title:'दिमाग़ की खुली कड़ी'},
  {id:'bedroom', start:71.2, end:74.0, title:'रात में भी अधूरे लक्ष्य'},
  {id:'cinema', start:74.0, end:87.6, title:'क्लिफ़हैंगर और अधूरी कहानी'},
  {id:'plan', start:87.6, end:104.3, title:'तीन आसान तरीके'},
  {id:'finish', start:104.3, end:112.0, title:'अगला छोटा कदम क्या है?'},
];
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
// 0. Modern night desk — a very different place from the historic café.
{
  const s=makeSet('home',0),g=s.g;wallset(g,'#283349','#3a3030');window3(g,-1.9,2.6,'#263c62');
  const moon=new THREE.Mesh(new THREE.CircleGeometry(.17,24),mat('#f9e7b6'));moon.position.set(-1.55,2.9,-5.72);g.add(moon);
  desk(g,-.55,-1.8);g.add(solid(.82,.49,.06,'#262833',-.65,1.19,-2.0));g.add(plane(.73,.39,'#9fd6dc',-.65,1.19,-1.96));
  g.add(solid(.35,.03,.18,'#262833',-.65,.91,-2));cup(g,-1.15,.97,-1.55);s.hero=actor(g,{shirt:'#258a82'},.75,-.5,-.22);
  s.cards=[attachTask(g,-.05,2.32,-.8,GOLD),attachTask(g,1.00,2.6,-.85),attachTask(g,.90,2.18,-.9)];s.cards.forEach((c,i)=>c.rotation.z=(i-1)*.12);
  shelf(g,2.2,2.5,-5.65);
}
// 1. Berlin exterior / café front — street, sky, lamps, sidewalk.
{
  const s=makeSet('street',1),g=s.g;g.add(plane(36,16,'#a7d4e3',0,5,-8));g.add(woodFloor(30,'#a58c7d',0,-1));
  for(let j=0;j<4;j++) {
    const x=-4.8+j*3.0, w=2.7,h=4.2+(j%2)*.7;
    g.add(solid(w,h,1.4,['#c5886a','#e2b58b','#b66e56','#cba37d'][j],x,h/2,-5.1));
    for(let y=1.5;y<h-.2;y+=1.25)for(let k=-1;k<=1;k++)g.add(plane(.44,.7,'#b5dce2',x+k*.72,y,-4.38));
  }
  g.add(solid(3.0,1.3,.36,'#547363',.1,1.0,-4.25));const sign=label('CAFÉ',1.7,.38,'#e8d5ab','#433323',105);sign.position.set(.1,2.15,-4.02);g.add(sign);
  for(const x of [-3.2,3.2]){g.add(cyl(.045,.07,2.6,'#383b3d',x,1.3,-3));g.add(cyl(.13,.10,.25,'#d3b26b',x,2.65,-3));}
  s.hero=actor(g,{shirt:'#c27842',role:'customer'},.65,-.8,.1);s.scientist=actor(g,{shirt:'#e8e2d4',role:'scientist'},-1.0,-1.8,.12);
}
// 2. Restaurant: tables, chairs, service counter and tickets.
{
  const s=makeSet('cafe',2),g=s.g;wallset(g,'#d7a47d','#9d7355');window3(g,-2.45);window3(g,2.25);pendant(g,-1.3);pendant(g,1.6);
  g.add(solid(3.3,.95,.55,'#70452e',2.5,.48,-4.65));g.add(solid(3.35,.1,.65,'#bb8b58',2.5,1.0,-4.65));shelf(g,2.4,2.5,-5.7);
  table(g,-1.15,-2.45);chair(g,-1.75,-3.15);chair(g,-.45,-3.12);table(g,1.95,-3.25);chair(g,2.6,-3.85);cup(g,-1.15,.92,-2.45);
  s.customer=actor(g,{shirt:'#be7948',role:'customer'},-1.45,-3.15,.15);
  s.waiter=actor(g,{shirt:'#267f78',role:'waiter'},-1.15,-1.1,-.10);
  const tray=new THREE.Group();
  const platter=new THREE.Mesh(new THREE.CircleGeometry(.32,32),mat('#4b3428'));platter.scale.set(1.2,.24,1);tray.add(platter);
  tray.position.set(.15,1.04,.45);
  s.ticket=rectCard(.18,.14,GOLD,.01);s.ticket.position.set(0,.12,.025);tray.add(s.ticket);
  for(const x of [-.18,.18]){const ticket=rectCard(.16,.13,CREAM,.01);ticket.position.set(x,.10,.025);tray.add(ticket);}
  s.waiter.root.add(tray);s.tray=tray;
}
// 3. Laboratory: separate architecture, researchers, experiments and data.
{
  const s=makeSet('lab',3),g=s.g;wallset(g,'#b8d2ce','#8e9990');window3(g,2.5,2.65,'#d2e6e2');
  g.add(solid(3.2,1.6,.08,'#3c554c',0,2.15,-5.75));g.add(plane(3.02,1.43,'#477363',0,2.15,-5.68));
  const labSign=label('प्रयोग  •  याददाश्त',2.5,.38,'#477363','#f4efdc',91);labSign.position.set(0,2.55,-5.65);g.add(labSign);
  for(let i=0;i<3;i++){g.add(plane(.5,.022,'#e6e8cc',-.65+i*.65,2.15,-5.63));g.add(plane(.18,.022,'#e6e8cc',-.65+i*.65,2.04,-5.63));}
  desk(g,0,-3.5);for(let i=0;i<4;i++){g.add(cyl(.07,.045,.24,['#e4c880','#7fc2b4','#d99693','#8dbbd8'][i],-1.0+i*.32,1.00,-3.45,16));}
  s.sci=actor(g,{shirt:'#efede5',role:'scientist'},1.0,-1.85,-.05);s.subject=actor(g,{shirt:'#cf8050',role:'customer'},-1.1,-2.8,.05);
  s.cards=[attachTask(g,-.5,2.0,-1.4),attachTask(g,.1,2.15,-1.7,GOLD),attachTask(g,-1.0,2.35,-1.7)];
}
// 4. Modern apartment / smartphone.
{
  const s=makeSet('phone',4),g=s.g;wallset(g,'#d7d2c5','#a88067');window3(g,2.2,2.6,'#add9ee');
  g.add(solid(1.6,.75,.65,'#668c91',-2.1,.38,-3.8));g.add(solid(1.65,.65,.15,'#77a0a4',-2.1,.98,-4.07));
  shelf(g,-2.1,2.4,-5.7);s.hero=actor(g,{shirt:'#258a82'},0,-.45,.05);
  const phone=new THREE.Group();phone.add(solid(.25,.43,.045,'#262b38',0,0,0));phone.add(plane(.205,.36,'#91d7eb',0,0,.026));phone.position.set(0,1.02,.34);s.hero.root.add(phone);
  for(const x of [-.14,.14]){const hand=new THREE.Mesh(new THREE.SphereGeometry(.045,12,10),mat('#242127'));hand.position.set(x,-.03,.04);phone.add(hand);}
  s.hero.AL.sh.visible=false;s.hero.AR.sh.visible=false;
  for(const side of [-1,1])for(const [x1,y1,x2,y2] of [[side*.20,1.22,side*.27,1.03],[side*.27,1.03,side*.14,1.00]]){
    const d=new THREE.Vector2(x2-x1,y2-y1);const m=new THREE.Mesh(new THREE.CapsuleGeometry(.023,Math.max(.01,d.length()-.046),4,8),mat('#242127'));
    m.position.set((x1+x2)/2,(y1+y2)/2,.38);m.rotation.z=Math.atan2(-d.x,d.y);s.hero.root.add(m);
  }
  s.bubbles=[attachTask(g,-.95,2.2,-.7),attachTask(g,.95,2.5,-.9),attachTask(g,-1.15,2.7,-1.0,GOLD),attachTask(g,1.2,2.0,-.8)];
}
// 5. Quiet research study / thought suppression.
{
  const s=makeSet('study',5),g=s.g;wallset(g,'#c7beb5','#8c705e');window3(g,-2.5,2.5,'#d0d7d7');shelf(g,2.1,2.6,-5.7);shelf(g,2.1,1.9,-5.7);
  desk(g,-1.0,-2.6);chair(g,-1.4,-3.1);const sign=label('मत सोचो?',1.8,.55,'#f1e5d1','#6a3f38',105);sign.position.set(.4,2.4,-5.65);g.add(sign);
  s.prof=actor(g,{shirt:'#798195',role:'customer'},.95,-.65,-.06);s.tasks=[attachTask(g,-.5,2.25,-1,GOLD),attachTask(g,.45,2.55,-1),attachTask(g,1.4,2.3,-1)];
}
// 6. Abstract mental-space set: persistent open loops in space.
{
  const s=makeSet('mind',6),g=s.g;g.add(plane(30,15,'#2b344b',0,4,-6));g.add(woodFloor(30,'#4d4c66',0,-1));
  s.hero=actor(g,{shirt:'#458c8b'},0,-.5,.03);s.loops=[];
  for(let i=0;i<5;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(.37+i*.04,.025,8,36,Math.PI*1.7),lightMat(i%2?'#edbc63':'#85c7c5'));ring.position.set((i-2)*.50,2.45+Math.sin(i)*.35,-1.3-i*.25);g.add(ring);s.loops.push(ring);}
}
// 7. Bedroom at night, deliberately not the opening desk set.
{
  const s=makeSet('bedroom',7),g=s.g;wallset(g,'#343b5d','#524254');window3(g,-2.1,2.7,'#1a2a4d');
  g.add(solid(2.35,.35,1.15,'#8b6c63',-.3,.34,-2.2));g.add(solid(2.2,.22,1.05,'#d0c6c7',-.3,.64,-2.2));
  g.add(solid(.55,.12,.42,'#f1e9dc',-.95,.81,-2.15));g.add(solid(1.35,.1,1.02,'#7289aa',.12,.80,-2.2));
  g.add(solid(.40,.7,.4,'#6b5049',1.5,.35,-2.4));g.add(cyl(.12,.16,.22,'#f4c778',1.5,.84,-2.4));
  s.hero=actor(g,{shirt:'#5a7397'},.75,-.95,.06);s.cards=[attachTask(g,-.3,2.35,-1.1,GOLD),attachTask(g,.7,2.55,-1.2)];
}
// 8. Cinema: seating rows and screen, clearly separate from all interiors.
{
  const s=makeSet('cinema',8),g=s.g;wallset(g,'#493745','#54383e');
  g.add(solid(3.5,2.0,.10,'#1f232a',0,2.42,-5.65));g.add(plane(3.2,1.7,'#dbc5a6',0,2.42,-5.57));
  const onScreen=label('अगला एपिसोड…',2.7,.52,'#d9c5a7','#4f4142',90);onScreen.position.set(0,2.52,-5.53);g.add(onScreen);
  for(const z of [-3.6,-1.9]) for(const x of [-2.0,-1.0,1.1,2.1]) {g.add(solid(.72,.75,.55,'#883e4b',x,.38,z));g.add(solid(.72,.85,.13,'#a14955',x,.98,z-.21));}
  s.hero=actor(g,{shirt:'#4b8991'},0,-.75,.04);s.cards=[attachTask(g,-.95,2.3,-.9),attachTask(g,1.0,2.55,-1,GOLD)];
}
// 9. Planning desk with visible steps and note cards.
{
  const s=makeSet('plan',9),g=s.g;wallset(g,'#d8cfb4','#a77b58');window3(g,-2.3);shelf(g,2.5,2.6,-5.7);desk(g,-.1,-2.55);chair(g,-.9,-3.1);cup(g,-.85,.99,-2.4);
  const board=label('छोटे कदम',2.1,.55,'#f3e9d5','#3d5d4e',105);board.position.set(.55,2.55,-5.68);g.add(board);
  s.hero=actor(g,{shirt:'#258a82'},.8,-.6,.0);s.tasks=[];
  for(let i=0;i<3;i++){const c=attachTask(g,-.95+i*.8,2.25-i*.25,-1.1,i===2?GOLD:CREAM);s.tasks.push(c);}
}
// 10. Bright closing room / window, not the same set as the night hook.
{
  const s=makeSet('finish',10),g=s.g;wallset(g,'#e2d1ad','#a88967');window3(g,-2.3,2.6,'#b1dbeb');window3(g,2.3,2.6,'#b1dbeb');
  const p=label('अगला कदम',2.0,.58,'#f4e9d0','#3f6254',110);p.position.set(0,2.55,-5.65);g.add(p);
  s.hero=actor(g,{shirt:'#258a82'},0,-.6,.0);s.cards=[attachTask(g,-1.1,2.15,-.9),attachTask(g,1.1,2.15,-.9,GOLD)];
}

const END=112;
function animateActor(a,t,seed) {
  if(!a)return;
  idle(a,t,seed);blink(a,t,seed);
  a.head.rotation.x=.025*Math.sin(t*1.1+seed);
  a.torso.rotation.z=.018*Math.sin(t*1.5+seed);
}
function updateSet(s,id,local,t) {
  for(const [k,seed] of [['hero',.4],['customer',1.0],['waiter',1.8],['scientist',2.5],['sci',2.6],['subject',3.1],['prof',4]])animateActor(s[k],t,seed);
  for(const prop of ['cards','tasks','bubbles'])if(s[prop])s[prop].forEach((v,i)=>{
    const original=v.userData.baseY ?? (v.userData.baseY=v.position.y);
    v.position.y=original+.04*Math.sin(t*1.7+i*1.6);v.rotation.z=.06*Math.sin(t*1.1+i);
  });
  if(id==='home') {
    s.hero.mouth.material.map=s.hero.worriedTex;
    s.hero.AL.sh.rotation.z=-.38-.16*Math.sin(t*1.4);s.hero.AL.el.rotation.z=.45;
  }
  if(id==='street') {
    const walk=Math.sin(local*1.7)*.12;
    s.hero.root.position.x=.65+walk;s.hero.floorShadow.position.x=.65+walk;
    s.scientist.AR.sh.rotation.z=1.15+.15*Math.sin(local*1.6);
    s.scientist.AR.el.rotation.z=-.28;
  }
  if(id==='cafe') {
    const walk=1-ease5(seg(local,0,2.8));s.waiter.root.position.x=-.40-walk*2.0;
    s.waiter.floorShadow.position.x=s.waiter.root.position.x;
    if(local<2.8) {walkPose(s.waiter,local*8);}
    else {standPose(s.waiter);}
    s.waiter.AR.sh.rotation.x=-.9;s.waiter.AR.el.rotation.x=-.5;
    const pay=seg(local,8.1,9.2);s.ticket.scale.setScalar(Math.max(.001,1-pay));s.ticket.visible=pay<1;
    const shrug=ease5(seg(local,9.3,10.1));s.waiter.AL.sh.rotation.z=-1.05*shrug;
    s.waiter.mouth.material.map=local>9.1?s.waiter.worriedTex:s.waiter.smileTex;
    s.customer.AR.sh.rotation.z=.75*ease5(seg(local,7.6,8.2));
  }
  if(id==='lab') {const p=ease5(seg(local,5.0,5.7));s.sci.AL.sh.rotation.z=-1.8*p;s.sci.AL.el.rotation.z=.3*p;}
  if(id==='phone') {s.hero.mouth.material.map=s.hero.worriedTex;s.hero.AL.sh.rotation.z=.35;s.hero.AR.sh.rotation.z=-.35;}
  if(id==='study') {s.prof.mouth.material.map=s.prof.worriedTex;s.prof.AL.sh.rotation.z=-.7-.15*Math.sin(local*1.1);s.prof.AL.el.rotation.z=.65;}
  if(id==='mind') {s.hero.mouth.material.map=s.hero.worriedTex;s.hero.AL.sh.rotation.z=-.7;s.hero.AR.sh.rotation.z=.7;s.loops.forEach((o,i)=>{o.rotation.z=t*(i%2?.55:-.45)+i;o.position.y=2.45+Math.sin(i+t)*.35;});}
  if(id==='bedroom'){s.hero.mouth.material.map=s.hero.worriedTex;s.hero.head.rotation.z=.10;s.hero.AR.sh.rotation.z=.65;}
  if(id==='plan') {const n=local<5.3?0:local<10.7?1:2;s.hero.AR.sh.rotation.z=1.15+.18*Math.sin(local*1.5);s.hero.AR.el.rotation.z=-.2;s.tasks.forEach((c,i)=>{const pulse=i===n?1+.12*Math.sin(t*4):1;c.scale.setScalar(pulse);});}
  if(id==='finish'){s.hero.AR.sh.rotation.z=1.7*ease5(seg(local,1,2));s.hero.AR.el.rotation.z=-.2;}
}
// Each shot settles for ~3 seconds, then moves in ~0.55s to the next location.
const views=[
 {p:[-1.35,1.95,5.5],l:[0,1.48,-1.4]},
 {p:[1.45,1.75,4.65],l:[0,1.48,-1.2]},
 {p:[-.15,2.35,5.85],l:[0,1.48,-1.7]},
];
function placeCamera(s,local) {
  const n=Math.floor(local/4),phase=local-n*4;
  const a=views[n%views.length],b=views[(n+1)%views.length];const x=ease5(seg(phase,3.0,3.55));
  const p=lerp3(a.p,b.p,x),l=lerp3(a.l,b.l,x);
  camera.position.set(s.origin+p[0],p[1],p[2]);camera.lookAt(s.origin+l[0],l[1],l[2]);
}
function caption(ctx,text,alpha) {
  ctx.save();ctx.globalAlpha=alpha;ctx.font='700 66px NotoDeva, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.lineWidth=11;ctx.lineJoin='round';ctx.strokeStyle='#19140f';ctx.fillStyle='#fff4dc';
  ctx.strokeText(text,W/2,H*.91,W*.90);ctx.fillText(text,W/2,H*.91,W*.90);ctx.restore();
}
function update(t) {
  t=Math.max(0,Math.min(END,t));window.__t=t;
  let c=chapters[chapters.length-1];for(const item of chapters)if(t>=item.start && t<item.end){c=item;break;}
  for(const x of Object.values(sets))x.g.visible=false;
  const s=sets[c.id];s.g.visible=true;const local=t-c.start;updateSet(s,c.id,local,t);placeCamera(s,local);
  renderer.render(scene,camera);cctx.clearRect(0,0,W,H);cctx.drawImage(glCanvas,0,0);
  let text=c.title;
  if(c.id==='plan') text=local<3?'तीन आसान तरीके':local<8?'बड़े काम को छोटे कदमों में बाँटें':local<13?'अधूरे काम लिख डालें':'दो मिनट का पहला कदम उठाएँ';
  caption(cctx,text,Math.min(1,local/.3,(c.end-t)/.3));
  // Short fade to black at scene boundaries; narration continues uninterrupted.
  let dip=Math.max(0,1-local/.18,1-(c.end-t)/.18);if(t<.3)dip=Math.max(dip,1-t/.3);if(t>111.1)dip=Math.max(dip,(t-111.1)/.9);
  if(dip>0){cctx.fillStyle=`rgba(13,10,7,${clamp01(dip)})`;cctx.fillRect(0,0,W,H);}
}
window.setT=update;window.renderSafe=async t=>{update(t);return true;};
update(0);window.ready=true;
