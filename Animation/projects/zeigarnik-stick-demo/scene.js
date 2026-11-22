/* Zeigarnik — 2.5D stickfigure demo (portrait 1080×1920 @ 30 fps, 30.0 s)
 * Code-generated visuals on the pulled Animation engine's vendored three.js.
 * Cutout stickfigures at layered depths + perspective camera = 2.5D parallax.
 * Timeline is driven by window.setT(t); animation uses no Math.random.
 */
import * as THREE from '/engine/vendor/three.module.js';

const W = 1080, H = 1920, DUR = 30;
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

// ---------- scene A: night desk, floating unfinished tasks ----------
const gA = new THREE.Group(); scene.add(gA);
{
  gA.add(plane(24, 14, '#241a12', 0, 4, -6));
  gA.add(woodFloor(24, '#493122', 0, 0));
  // night window
  const win = new THREE.Group(); win.position.set(-0.72, 2.35, -5.94);
  win.add(plane(1.5, 1.8, DARK, 0, 0, 0));
  win.add(plane(1.34, 1.64, '#1b2a44', 0, 0, 0.01));
  win.add(plane(0.05, 1.64, DARK, 0, 0, 0.02)); win.add(plane(1.34, 0.05, DARK, 0, 0, 0.02));
  const moon = new THREE.Mesh(new THREE.CircleGeometry(0.13, 24), mat('#f6ecc9'));
  moon.position.set(0.32, 0.42, 0.02); win.add(moon);
  for (let i = 0; i < 6; i++) {
    const st = new THREE.Mesh(new THREE.CircleGeometry(0.016, 8), mat('#f6ecc9', 0.85));
    st.position.set(-0.5 + hash(i) * 1.0, -0.5 + hash(i + 9) * 1.1, 0.02); win.add(st);
  }
  gA.add(win);
  // desk + monitor
  const desk = box(1.35, 0.07, 0.62, '#6b4a2f', -0.18, 0.74, -0.9);
  gA.add(desk);
  gA.add(box(0.07, 0.74, 0.07, '#4a331f', -0.78, 0.37, -0.9));
  gA.add(box(0.07, 0.74, 0.07, '#4a331f', 0.42, 0.37, -0.9));
  gA.add(box(0.36, 0.05, 0.2, DARK, -0.25, 0.80, -0.95));
  const mon = box(0.78, 0.48, 0.05, DARK, -0.25, 1.12, -1.0);
  gA.add(mon);
  gA.add(plane(0.70, 0.40, '#cfe8e0', -0.25, 1.12, -0.97));
  gA.add(plane(1.1, 0.8, '#cfe8e0', -0.25, 1.12, -0.90, 0.10)); // screen glow
  // figure at desk
  const f = makeFigure(); f.root.position.set(0.62, 0, -0.35);
  f.root.rotation.y = -0.55; gA.add(f.root); gA.add(shadow(0.62, -0.35, 0.34, 0.16));
  // floating task cards
  const cards = [];
  const mk = (i, x, y, z, rz, orange) => {
    const c = rectCard(0.46, 0.30, orange ? ORANGE : CREAM);
    c.position.set(x, y, z); c.rotation.z = rz;
    if (orange) { const dot = new THREE.Mesh(new THREE.CircleGeometry(0.035, 16), mat('#c23b2e')); dot.position.set(-0.16, 0.08, 0.01); c.add(dot); }
    else for (let k = 0; k < 3; k++) { const l = plane(0.30 - k * 0.05, 0.022, DARK, 0.03, 0.06 - k * 0.07, 0.01, 0.55); c.add(l); }
    gA.add(c); cards.push({g: c, i, orange});
  };
  mk(0, 0.78, 2.58, -0.3, 0.10, true);
  mk(1, 1.14, 2.35, -0.5, -0.14, false);
  mk(2, 0.72, 2.22, -0.1, 0.18, false);
  gA.add(shadow(0.78, -0.3, 0.5, 0.2, 0.10));
  // foreground plant
  const plant = new THREE.Group(); plant.position.set(3.2, 0, -1.5);
  plant.add(box(0.3, 0.35, 0.3, '#1a130d', 0, 0.17, 0));
  for (let i = 0; i < 5; i++) {
    const leaf = new THREE.Mesh(new THREE.CircleGeometry(0.34, 16), mat('#28503a'));
    leaf.scale.set(0.4, 1, 1); leaf.rotation.z = -0.9 + i * 0.42;
    leaf.position.set(Math.sin(i) * 0.12, 0.55 + i * 0.14, 0); plant.add(leaf);
  }
  gA.add(plant);
  window.__A = {f, cards};
}

// ---------- scene B / C: café (one continuous room) ----------
const gB = new THREE.Group(); scene.add(gB);
{
  gB.add(plane(30, 16, '#c9976b', 0, 5, -6));
  gB.add(woodFloor(30, '#946b4c', 0, -1));
  // Perspective floorboards and warm wainscoting give the room real depth.
  for (let z = -5.8; z <= 4.2; z += .45) {
    gB.add(box(30, .008, .015, '#65462e', 0, .003, z));
  }
  for (let x = -8; x <= 8; x += 1.1) {
    gB.add(box(.018, .009, 11, '#6a4931', x, .004, -0.8));
  }
  gB.add(plane(30,.16,'#5e402b',0,.45,-5.89));
  for (let x=-5; x<=5; x+=1.15) gB.add(plane(.035,.43,'#aa7850',x,.22,-5.88));
  // Framed art and hanging pendant lights.
  for (const x of [-4.4, 4.4]) {
    const fr=rectCard(.86,.72,'#e6d1a5',.055); fr.position.set(x,2.4,-5.87);gB.add(fr);
    fr.add(plane(.57,.07,'#789687',0,.02,.015));fr.add(plane(.38,.07,'#be8863',0,-.13,.015));
  }
  for (const x of [-1.3,1.6]) {
    gB.add(box(.025,.7,.025,'#5b4436',x,4.05,-4.7));
    const shade=new THREE.Mesh(new THREE.ConeGeometry(.24,.22,24,1,true),mat('#704b32'));
    shade.rotation.x=Math.PI;shade.position.set(x,3.65,-4.7);gB.add(shade);
    const bulb=new THREE.Mesh(new THREE.SphereGeometry(.07,12,8),mat('#ffe6a2'));bulb.position.set(x,3.59,-4.7);gB.add(bulb);
  }
  // windows (day)
  for (const wx of [-2.6, 1.9]) {
    const win = new THREE.Group(); win.position.set(wx, 2.5, -5.93);
    win.add(plane(1.7, 2.1, DARK, 0, 0, 0));
    win.add(plane(1.54, 1.94, '#a9d5e5', 0, 0, 0.01));
    win.add(plane(1.54,.57,'#a4b390',0,-.68,.012));
    for (let i=0;i<5;i++) {
      const b=plane(.24,.38+(i%3)*.15, i%2?'#e8c395':'#c99773', -.6+i*.30,-.60,.014);
      win.add(b);
    }
    win.add(plane(0.06, 1.94, DARK, 0, 0, 0.02)); win.add(plane(1.54, 0.06, DARK, 0, 0, 0.02));
    gB.add(win);
  }
  // counter + shelves (back right)
  gB.add(box(2.4, 1.0, 0.55, '#5d3f28', 3.1, 0.5, -4.4));
  gB.add(box(2.4, 0.09, 0.6, '#8a6542', 3.1, 1.05, -4.4));
  gB.add(box(0.5, 0.55, 0.4, DARK, 2.6, 1.37, -4.4));
  gB.add(box(0.3, 0.2, 0.3, '#b8b0a0', 3.6, 1.2, -4.4));
  gB.add(box(2.2, 0.07, 0.3, '#5d3f28', 3.0, 2.3, -5.7));
  for (let i = 0; i < 5; i++) gB.add(box(0.22, 0.3, 0.22, i % 2 ? '#d9c9a3' : '#c2a97e', 2.2 + i * 0.4, 2.5, -5.7));
  // tables
  const table = (x, z) => {
    const g = new THREE.Group();
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.07, 28), mat('#8a5f38'));
    top.position.y = 0.74; g.add(top);
    g.add(box(0.09, 0.72, 0.09, '#4a331f', 0, 0.36, 0));
    g.position.set(x, 0, z);
    gB.add(g, shadow(x, z, 0.6, 0.3));
  };
  table(-1.4, -2.4); table(1.6, -3.0);
  // green board on wall (scene C focus)
  const board = new THREE.Group(); board.position.set(0.1, 1.95, -5.9);
  board.add(plane(2.9, 1.7, '#4a331f', 0, 0, 0));
  const boardCanvas = document.createElement('canvas');
  boardCanvas.width = 1160; boardCanvas.height = 680;
  const bctx = boardCanvas.getContext('2d');
  const boardTex = new THREE.CanvasTexture(boardCanvas);
  boardTex.colorSpace = THREE.SRGBColorSpace;
  const boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.74, 1.54), new THREE.MeshBasicMaterial({map: boardTex}));
  boardMesh.position.z = 0.01; board.add(boardMesh);
  gB.add(board);
  window.__board = {canvas: boardCanvas, ctx: bctx, tex: boardTex, drawn: -1};
  // lab bench under board
  gB.add(box(3.6, 0.85, 0.7, '#6b4a2f', 0.4, 0.43, -4.3));
  gB.add(box(3.7, 0.07, 0.78, '#8a6542', 0.4, 0.88, -4.3));
  const beaker = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.24, 16), mat('#bfe3ea', 0.85));
  beaker.position.set(-0.5, 1.03, -4.3); gB.add(beaker);
  const notebook = plane(0.5, 0.34, '#f6f1e2', 1.0, 0.93, -4.25); notebook.rotation.x = -Math.PI / 2 + 0.06; gB.add(notebook);
  // cast
  const customer = makeFigure({shirt: '#c26a3a', role: 'customer'});
  customer.root.position.set(-1.4, 0, -3.15); customer.root.rotation.y = 0.12;
  gB.add(customer.root, shadow(-1.4, -3.15, 0.34, 0.15));
  const waiter = makeFigure({shirt: '#276f70', role: 'waiter'});
  waiter.root.position.set(-3.6, 0, -1.2);
  gB.add(waiter.root, shadow(-3.6, -1.2, 0.34, 0.15));
  // tray + tickets carried in front of the waiter (attached to body, stays level)
  const tray = new THREE.Group();
  // Tilted serving tray, drawn as a camera-readable 2D prop in 3D space.
  const trayTop = new THREE.Mesh(new THREE.CircleGeometry(0.32, 32), mat('#342920'));
  trayTop.scale.set(1.18, 0.24, 1); tray.add(trayTop);
  const ticket = (color, x, y) => {
    const c = rectCard(0.17, 0.14, color, 0.012);
    c.position.set(x, y, 0.02); c.rotation.z = x * -0.45;
    c.add(plane(0.10, 0.012, '#68523a', 0, 0.02, 0.01));
    c.add(plane(0.07, 0.012, '#68523a', 0, -0.02, 0.01));
    return c;
  };
  const t1 = ticket(CREAM, -0.19, 0.09), t2 = ticket(CREAM, 0.17, 0.09);
  const tGold = ticket(GOLD, 0.0, 0.12);
  tray.add(t1, t2, tGold);
  tray.position.set(0.15, 1.04, 0.48);
  waiter.root.add(tray);
  const holdTray = w => { w.AR.sh.rotation.x = -1.05; w.AR.sh.rotation.z = -0.18; w.AR.el.rotation.x = -0.55; };
  holdTray(waiter);
  window.__holdTray = holdTray;
  // scientist at bench (secondary, writing)
  const sci = makeFigure({shirt: '#e8e2d4', role: 'scientist'});
  sci.root.position.set(1.35, 0, -3.6); sci.root.rotation.y = -0.2;
  gB.add(sci.root, shadow(1.35, -3.6, 0.34, 0.15));
  sci.head.rotation.x = 0.22;
  sci.AL.sh.rotation.x = -0.95; sci.AL.el.rotation.x = -1.0;
  sci.AR.sh.rotation.x = -0.85; sci.AR.el.rotation.x = -1.1;
  // poof particles at the paid-ticket spot
  const poof = new THREE.Group(); poof.position.set(-0.55, 1.12, -1.95);
  const bits = [];
  for (let i = 0; i < 9; i++) {
    const b = new THREE.Mesh(new THREE.CircleGeometry(0.045 + hash(i) * 0.04, 10), mat('#fdf3dd', 0.95));
    b.visible = false; poof.add(b);
    bits.push({m: b, a: hash(i + 3) * Math.PI * 2, v: 0.5 + hash(i + 7) * 0.8});
  }
  gB.add(poof);
  // coin
  const coin = new THREE.Mesh(new THREE.CircleGeometry(0.05, 18), mat(GOLD));
  coin.visible = false; gB.add(coin);
  // foreground plant left + table corner right
  const plantB = new THREE.Group(); plantB.position.set(-3.8, 0, -1.5);
  plantB.add(box(0.34, 0.4, 0.34, '#1a130d', 0, 0.2, 0));
  for (let i = 0; i < 5; i++) {
    const leaf = new THREE.Mesh(new THREE.CircleGeometry(0.4, 16), mat('#28503a'));
    leaf.scale.set(0.4, 1, 1); leaf.rotation.z = -0.8 + i * 0.4;
    leaf.position.set(Math.sin(i) * 0.1, 0.6 + i * 0.16, 0); plantB.add(leaf);
  }
  gB.add(plantB);
  window.__B = {customer, waiter, tray, tGold, poof, bits, coin, sci};
}

// ---------- scene D: modern notifications ----------
const gD = new THREE.Group(); scene.add(gD);
{
  gD.add(plane(30, 16, '#d9b58a', 0, 5, -6));
  gD.add(woodFloor(30, '#a8805c', 0, -1));
  gD.add(plane(1.7, 2.3, '#f2e2b8', 2.4, 2.4, -5.93));
  gD.add(plane(0.07, 2.3, DARK, 2.4, 2.4, -5.92)); gD.add(plane(1.7, 0.07, DARK, 2.4, 2.4, -5.92));
  gD.add(box(2.0, 0.9, 0.5, '#6b4a2f', -2.6, 0.45, -4.8));
  const fig = makeFigure();
  fig.root.position.set(0, 0, -0.4);
  gD.add(fig.root, shadow(0, -0.4, 0.36, 0.16));
  // phone
  const phone = new THREE.Group();
  phone.add(plane(0.24, 0.42, '#1c1c22', 0, 0, 0));
  phone.add(plane(0.20, 0.36, '#8fd8e8', 0, 0, 0.006));
  for (const x of [-.13, .13]) {
    const hand = new THREE.Mesh(new THREE.CircleGeometry(.047, 16), mat('#242127'));
    hand.position.set(x, -.02, .015); phone.add(hand);
  }
  phone.position.set(0.0, 0.99, 0.34); phone.rotation.x = -0.5;
  fig.root.add(phone);
  // In-plane bent arms terminate on the phone, rather than floating through it.
  fig.AL.sh.visible = false; fig.AR.sh.visible = false;
  const armInk = mat('#242127');
  const armLine = (x1,y1,x2,y2) => {
    const v = new THREE.Vector2(x2-x1,y2-y1), len=v.length();
    const part=new THREE.Mesh(new THREE.CapsuleGeometry(.025, Math.max(.01,len-.05),4,10),armInk);
    part.position.set((x1+x2)/2,(y1+y2)/2,.38);
    part.rotation.z=Math.atan2(-v.x,v.y); fig.root.add(part);
  };
  for(const side of [-1,1]) {
    armLine(side*.20,1.22,side*.28,1.03);
    armLine(side*.28,1.03,side*.13,.99);
  }
  // notification bubbles
  const bubbles = [];
  const bpos = [[-0.80, 2.45, -0.2], [0.88, 2.6, -0.4], [-0.92, 2.0, 0.1], [0.96, 2.1, 0.0]];
  bpos.forEach((p, i) => {
    const b = rectCard(0.62, 0.34, CREAM);
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.05, 16), mat('#c23b2e'));
    dot.position.set(-0.22, 0.08, 0.012); b.add(dot);
    for (let k = 0; k < 2; k++) b.add(plane(0.30 - k * 0.08, 0.025, DARK, 0.06, 0.04 - k * 0.09, 0.012, 0.6));
    b.position.set(p[0], p[1], p[2]); b.scale.setScalar(0); b.rotation.z = (hash(i) - 0.5) * 0.2;
    gD.add(b); bubbles.push(b);
  });
  // callback task cards behind shoulders
  const cb = [];
  for (let i = 0; i < 2; i++) {
    const c = rectCard(0.42, 0.27, ORANGE);
    c.position.set(i ? 0.95 : -0.95, 1.55 + i * 0.25, -1.0);
    c.rotation.z = i ? -0.12 : 0.1; gD.add(c); cb.push(c);
  }
  window.__D = {fig, phone, bubbles, cb};
}

// ---------- captions / dip (drawn into the composite canvas) ----------
const CAPS = [[0.5, 6.9], [9.0, 14.8], [15.3, 18.4], [19.0, 22.5], [24.5, 27.7], [29.0, 30.01]];
const CAP_TEXT = [
  ['अधूरा काम सिर से नहीं उतरता…'],
  ['बिल बाक़ी — ऑर्डर याद रहता है'],
  ['बिल चुकता — ऑर्डर याद नहीं!'],
  ['अधूरे काम दोगुनी बेहतर याद रहते हैं'],
  ['और यह आज भी आपके दिमाग़ पर चल रहा है'],
  ['ज़ेगार्निक इफ़ेक्ट'],
];
const CAP_SIZE = [50, 48, 48, 48, 50, 81];

function drawCaption(ctx, i, alpha) {
  const lines = CAP_TEXT[i], size = CAP_SIZE[i];
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `700 ${size}px NotoDeva, sans-serif`;
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.lineWidth = size * 0.17;
  ctx.strokeStyle = '#17120d';
  ctx.fillStyle = '#fdf3dd';
  const lineH = size * 1.35;
  if (i === 5) { // centred end title
    ctx.textBaseline = 'top';
    const y0 = H * 0.40;
    lines.forEach((ln, k) => {
      const y = y0 + k * lineH;
      ctx.strokeText(ln, W / 2, y); ctx.fillText(ln, W / 2, y);
    });
  } else { // bottom captions
    ctx.textBaseline = 'alphabetic';
    const y0 = H * 0.93 - (lines.length - 1) * lineH;
    lines.forEach((ln, k) => {
      const y = y0 + k * lineH;
      ctx.strokeText(ln, W / 2, y); ctx.fillText(ln, W / 2, y);
    });
  }
  ctx.restore();
}

function capOpacity(t, a, b, fadeIn = 0.25, fadeOut = 0.25) {
  if (t < a || t > b) return 0;
  return Math.min(seg(t, a, a + fadeIn), 1 - seg(t, b - fadeOut, b));
}
function dipAt(t) {
  let d = 0;
  const cut = (t0, t1, t2) => { // up t0→t1, down t1→t2
    if (t >= t0 && t <= t2) d = Math.max(d, t < t1 ? seg(t, t0, t1) : 1 - seg(t, t1, t2));
  };
  cut(7.15, 7.30, 7.45); cut(18.60, 18.75, 18.90); cut(24.15, 24.30, 24.45);
  if (t < 0.30) d = Math.max(d, 1 - t / 0.30);
  if (t > 28.90) d = Math.max(d, (t - 28.90) / 1.10);
  return clamp01(d);
}

// ---------- camera paths ----------
// Fast location-to-location moves with short settles/holds; key times are
// seconds. The 0.45–0.60 s transfer intervals deliberately move faster than
// the 1.5–2.5 s shot intervals while easing in/out for readability.
const CAM = {
 A: [
  {t:0,    p:[-0.85,2.05,4.65], l:[0.20,1.42,-0.60]},
  {t:1.8,  p:[-0.72,2.02,4.48], l:[0.24,1.43,-0.60]},
  {t:2.35, p:[1.25,1.72,3.55], l:[0.50,1.52,-0.45]},
  {t:4.10, p:[1.38,1.76,3.45], l:[0.50,1.52,-0.45]},
  {t:4.65, p:[-1.25,2.12,3.90], l:[0.06,1.36,-0.65]},
  {t:7.30, p:[-1.10,2.04,3.75], l:[0.10,1.37,-0.65]},
 ],
 B: [
  {t:7.30, p:[-2.10,1.95,4.90], l:[-1.35,1.27,-2.20]},
  {t:8.75, p:[-1.95,1.92,4.75], l:[-1.35,1.30,-2.15]},
  {t:9.30, p:[-0.95,1.78,3.70], l:[-0.65,1.35,-1.90]},
  {t:11.75,p:[-0.75,1.80,3.55], l:[-0.52,1.36,-1.90]},
  {t:12.30,p:[1.05,2.10,3.95], l:[-0.55,1.38,-2.05]},
  {t:14.50,p:[1.18,2.02,3.90], l:[-0.50,1.38,-2.05]},
  {t:15.05,p:[-1.40,1.88,3.70], l:[-0.70,1.36,-2.05]},
  {t:16.65,p:[-1.25,1.85,3.60], l:[-0.65,1.36,-2.05]},
  {t:17.20,p:[0.90,1.72,3.60], l:[-0.45,1.37,-1.95]},
  {t:18.75,p:[0.97,1.72,3.57], l:[-0.45,1.37,-1.95]},
 ],
 C: [
  {t:18.75,p:[1.60,2.05,5.35], l:[0.10,1.65,-4.50]},
  {t:20.10,p:[1.45,2.00,5.20], l:[0.08,1.66,-4.55]},
  {t:20.65,p:[-0.85,1.82,4.75], l:[-0.10,1.66,-4.60]},
  {t:22.10,p:[-0.70,1.82,4.60], l:[-0.08,1.66,-4.60]},
  {t:22.65,p:[1.10,1.95,4.80], l:[0.15,1.80,-5.25]},
  {t:24.30,p:[0.95,1.94,4.70], l:[0.12,1.80,-5.25]},
 ],
 D: [
  {t:24.30,p:[-1.35,1.68,4.35], l:[0.0,1.55,-0.40]},
  {t:25.55,p:[-1.20,1.70,4.20], l:[0.0,1.55,-0.40]},
  {t:26.05,p:[1.20,1.82,3.90], l:[0.0,1.53,-0.40]},
  {t:27.35,p:[1.10,1.84,3.82], l:[0.0,1.53,-0.40]},
  {t:27.90,p:[0.05,1.98,5.00], l:[0.0,1.52,-0.40]},
  {t:30.00,p:[0.10,1.98,5.08], l:[0.0,1.52,-0.40]},
 ],
};

function applyCam(path, t) {
  let i = 0;
  while (i < path.length - 2 && t > path[i + 1].t) i++;
  const a = path[i], b = path[i + 1];
  const x = ease5(seg(t, a.t, b.t));
  const p = lerp3(a.p, b.p, x), l = lerp3(a.l, b.l, x);
  camera.position.set(p[0], p[1], p[2]);
  camera.lookAt(l[0], l[1], l[2]);
}

// ---------- board drawing ----------
function drawBoard(progress) {
  const {ctx, canvas, tex} = window.__board;
  if (window.__board.drawn === progress) return;
  window.__board.drawn = progress;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = GREEN; ctx.fillRect(0, 0, canvas.width, canvas.height);
  // chalk dust texture
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.02 + hash(i) * 0.03})`;
    ctx.fillRect(hash(i + 1) * canvas.width, hash(i + 2) * canvas.height, 3, 3);
  }
  ctx.strokeStyle = 'rgba(245,240,224,0.9)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  // pre-drawn doodle: arrow + ×2
  ctx.font = 'bold 74px NotoDeva, sans-serif'; ctx.fillStyle = 'rgba(245,240,224,0.92)';
  ctx.textAlign = 'left'; ctx.fillText('प्रयोग', 70, 120);
  ctx.beginPath(); ctx.moveTo(330, 100); ctx.lineTo(470, 100); ctx.lineTo(440, 78);
  ctx.moveTo(470, 100); ctx.lineTo(440, 122); ctx.stroke();
  ctx.beginPath(); ctx.arc(560, 95, 58, 0, Math.PI * 2); ctx.stroke();
  ctx.textAlign = 'center'; ctx.font = 'bold 64px NotoDeva, sans-serif';
  ctx.fillText('×2', 560, 118);
  // reveal text (write-on)
  if (progress > 0) {
    ctx.save();
    ctx.font = 'bold 128px NotoDeva, sans-serif';
    const text = 'ज़ेगार्निक इफ़ेक्ट';
    const w = ctx.measureText(text).width;
    const x0 = (canvas.width - w) / 2;
    ctx.beginPath(); ctx.rect(x0 - 20, 240, (w + 40) * progress, 300); ctx.clip();
    ctx.textAlign = 'center'; ctx.fillStyle = '#f5f0e0';
    ctx.fillText(text, canvas.width / 2, 420);
    ctx.strokeStyle = '#f5f0e0'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(x0 - 10, 470); ctx.lineTo(x0 + w + 10, 470); ctx.stroke();
    ctx.restore();
    // underline always visible after start
    if (progress >= 1) { /* fully drawn */ }
  }
  window.__board.tex.needsUpdate = true;
}

// ---------- per-frame update ----------
const A = window.__A, B = window.__B, D = window.__D;

function update(t) {
  t = Math.max(0, Math.min(DUR, t));
  window.__t = t;

  // scene visibility
  gA.visible = t < 7.30;
  gB.visible = t >= 7.30 && t < 24.30;
  gD.visible = t >= 24.30;

  // camera
  if (t < 7.30) applyCam(CAM.A, t);
  else if (t < 18.75) applyCam(CAM.B, t);
  else if (t < 24.30) applyCam(CAM.C, t);
  else applyCam(CAM.D, t);

  // --- A actions ---
  if (gA.visible) {
    const f = A.f;
    idle(f, t, 0.4);
    f.mouth.material.map = f.worriedTex;
    blink(f, t, 0.4);
    f.head.rotation.x = 0.06 + 0.03 * Math.sin(t * 1.1); // glance at monitor
    f.AL.sh.rotation.x = -0.25; f.AL.el.rotation.x = -0.5;
    f.AR.sh.rotation.x = -0.3; f.AR.el.rotation.x = -0.55;
    A.cards.forEach(({g, i, orange}) => {
      g.position.y += 0; // base kept
      const base = [2.58, 2.35, 2.22][i];
      g.position.y = base + 0.05 * Math.sin(t * 1.7 + i * 2.1);
      g.rotation.z = [0.10, -0.14, 0.18][i] + 0.04 * Math.sin(t * 1.3 + i);
      if (orange) {
        const pulse = 1 + 0.07 * Math.sin(t * 4.2);
        g.scale.setScalar(pulse);
        g.children[0].material.color.setHex(Math.sin(t * 4.2) > 0 ? 0xe8a13a : 0xd98f2b);
      }
    });
  }

  // --- B actions (café, also visible during C) ---
  if (gB.visible) {
    const {customer, waiter, tray, tGold, poof, bits, coin, sci} = B;
    // waiter walk → stop → turn
    const holdTray = window.__holdTray;
    const wx = lerp(-3.6, -0.35, ease5(seg(t, 7.4, 10.6)));
    waiter.root.position.x = wx;
    const turning = seg(t, 10.6, 11.05);
    if (t < 10.6) {
      waiter.root.rotation.y = 0.25;
      walkPose(waiter, (t - 7.4) * 9.5);
      holdTray(waiter);
    } else if (t < 18.75) {
      waiter.root.rotation.y = lerp(0.25, -0.15, ease5(turning));
      standPose(waiter);
      holdTray(waiter);
      idle(waiter, t, 1.1);
    }
    blink(waiter, t, 1.1);
    // customer: idle at table, pays at 15.4
    idle(customer, t, 2.2);
    blink(customer, t, 2.2);
    const pay = ease5(seg(t, 15.35, 15.85));
    customer.AR.sh.rotation.x = -0.15 - 0.95 * pay;
    customer.AR.sh.rotation.z = -0.35 * pay;
    customer.AR.el.rotation.x = -0.3 - 0.5 * pay;
    customer.AL.sh.rotation.x = -0.15; customer.AL.el.rotation.x = -0.45;
    customer.head.rotation.x = 0.1;
    // coin
    if (t > 15.55 && t < 16.05) {
      coin.visible = true;
      const hp = new THREE.Vector3(0.05, -0.32, 0.10);
      customer.AR.el.localToWorld(hp);
      coin.position.copy(hp);
      coin.scale.setScalar(t < 15.7 ? easeOutBack(seg(t, 15.55, 15.7)) : 1 - seg(t, 15.85, 16.05));
    } else coin.visible = false;
    // gold ticket fades with poof
    const fade = seg(t, 15.85, 16.45);
    tGold.scale.setScalar(Math.max(0.001, 1 - 0.9 * fade));
    tGold.visible = fade < 1;
    // poof particles
    const pt = seg(t, 15.85, 16.5);
    bits.forEach((b, i) => {
      if (pt > 0 && pt < 1) {
        b.m.visible = true;
        const r = 0.15 + b.v * pt * 0.55;
        b.m.position.set(Math.cos(b.a) * r, Math.sin(b.a) * r, 0.05);
        b.m.material.opacity = 0.95 * (1 - pt);
        b.m.scale.setScalar(1 - 0.4 * pt);
      } else b.m.visible = false;
    });
    // waiter reaction: startle then one-armed shrug (right hand keeps the tray)
    const shrug = ease5(seg(t, 17.0, 17.6));
    waiter.mouth.material.map = t > 16.5 && t < 18.75 ? waiter.worriedTex : waiter.smileTex;
    if (t < 18.75) {
      if (t > 16.5) {
        holdTray(waiter);
        waiter.AL.sh.rotation.z = -1.15 * shrug; // swing out to screen-left (away from body)
        waiter.AL.sh.rotation.x = -0.2 * shrug;
        waiter.AL.el.rotation.x = -1.25 * shrug;
        waiter.browL.position.y = 0.085 + 0.03 * shrug;
        waiter.browR.position.y = 0.085 + 0.03 * shrug;
        waiter.head.rotation.x = -0.08 * ease5(seg(t, 16.5, 16.8));
        waiter.root.rotation.y = lerp(-0.15, 0.10, shrug);
      }
    } else {
      // scene C: waiter walks off frame left (no pop-out)
      const exit = ease5(seg(t, 18.8, 19.9));
      if (exit > 0 && exit < 1) {
        waiter.root.position.x = lerp(-0.35, -3.4, exit);
        waiter.root.rotation.y = -0.25;
        walkPose(waiter, (t - 18.8) * 9.5);
        holdTray(waiter);
      } else if (exit >= 1) {
        waiter.root.visible = false;
      } else {
        standPose(waiter); holdTray(waiter);
      }
    }
    // scientist writing
    if (t >= 18.75) {
      sci.AL.el.rotation.x = -1.0 + 0.12 * Math.sin(t * 9);
      sci.AR.el.rotation.x = -1.1 + 0.10 * Math.sin(t * 9 + 1.3);
      idle(sci, t, 3.3);
      blink(sci, t, 3.3);
      sci.root.visible = true;
    } else sci.root.visible = false;

    // --- C: narrator figure (reuse waiter as narrator after cut? separate) ---
    if (t >= 18.75) {
      // narrator = customer walks to board? use a dedicated walk of the customer figure
      const nx = lerp(-1.4, -0.75, ease5(seg(t, 18.8, 20.3)));
      customer.root.position.x = nx;
      customer.root.position.z = lerp(-3.15, -3.5, ease5(seg(t, 18.8, 20.3)));
      customer.root.rotation.y = lerp(0.12, -0.15, ease5(seg(t, 18.8, 20.3)));
      if (t < 20.3) { walkPose(customer, (t - 18.8) * 9); }
      else {
        standPose(customer);
        idle(customer, t, 2.2);
        // point at board
        const pt2 = ease5(seg(t, 20.5, 21.1));
        // point up-and-right at the board with the screen-right arm (no foreshortening)
        customer.AR.sh.rotation.x = lerp(-0.2, -0.12, pt2);
        customer.AR.sh.rotation.z = 2.15 * pt2;
        customer.AR.el.rotation.x = lerp(-0.3, -0.08, pt2);
        customer.AL.sh.rotation.x = -0.3; customer.AL.el.rotation.x = -0.6;
        customer.head.rotation.x = -0.1 * pt2;
      }
      blink(customer, t, 2.2);
    }
    // board write-on 22.9 → 24.1
    if (t >= 18.75) drawBoard(seg(t, 22.9, 24.1));
    else window.__board.drawn = -1;
  }

  // --- D actions ---
  if (gD.visible) {
    const f = D.fig;
    f.mouth.material.map = f.worriedTex;
    standPose(f); resetArms(f);
    idle(f, t, 4.4);
    blink(f, t, 4.4);
    // hold phone, look down → look up at viewer at 26.6
    f.AL.sh.rotation.z = 0.85; f.AL.el.rotation.z = -0.55;
    f.AR.sh.rotation.z = -0.85; f.AR.el.rotation.z = 0.55;
    const lookUp = ease5(seg(t, 26.5, 27.1));
    f.head.rotation.x = lerp(0.22, 0.0, lookUp);
    // bubbles pop
    const times = [24.95, 25.35, 25.75, 26.15];
    D.bubbles.forEach((b, i) => {
      const x = seg(t, times[i], times[i] + 0.28);
      b.scale.setScalar(x <= 0 ? 0 : easeOutBack(x));
      b.position.y += 0; // stable base
      const base = [2.45, 2.6, 2.0, 2.1][i];
      if (x >= 1) b.position.y = base + 0.05 * Math.sin(t * 2 + i * 1.7);
    });
    // callback cards pulse
    D.cb.forEach((c, i) => {
      c.scale.setScalar(1 + 0.07 * Math.sin(t * 4.2 + i * 2));
      c.position.y = [1.55, 1.80][i] + 0.05 * Math.sin(t * 1.6 + i * 2);
    });
  }

  // render WebGL → composite captions + dip into the visible canvas
  renderer.render(scene, camera);
  cctx.clearRect(0, 0, W, H);
  cctx.drawImage(glCanvas, 0, 0);
  CAPS.forEach(([a, b], i) => {
    const o = capOpacity(t, a, b, i === 5 ? 0.4 : 0.25, i === 5 ? 0.001 : 0.25);
    if (o > 0) drawCaption(cctx, i, o);
  });
  const d = dipAt(t);
  if (d > 0) {
    cctx.save();
    cctx.globalAlpha = d;
    cctx.fillStyle = '#0d0a07';
    cctx.fillRect(0, 0, W, H);
    cctx.restore();
  }
}

// ---------- public API ----------
window.setT = update;
window.renderSafe = async t => { update(t); return true; };
window.frameInfo = {get t() { return window.__t; }};

(async () => {
  try {
    await Promise.all([
      document.fonts.load('bold 128px NotoDeva'),
      document.fonts.load('bold 74px NotoDeva'),
      document.fonts.load('700 48px NotoDeva'),
    ]);
  } catch (e) { console.warn('font load', e); }
  drawBoard(0); // prime texture
  update(0);
  window.ready = true;
  document.title = 'ready';
})();
