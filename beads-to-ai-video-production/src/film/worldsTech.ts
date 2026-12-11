import * as THREE from "three";
import { ENV, World, glowSprite, makeDust, makeShaft } from "./world";
import { M, makeAbacus, makeChip, makeDie, makeNeural, makePhone, makePunchCard, makeTransistorCan, makeVacuumTube, buildGearTrain, shadowAll } from "./assets";
import { drawTex, texPlaster, texWood } from "./tex";
import { clamp, easeInOut, fbm, lerp, mat, rng, sstep, range } from "./util";
import { labelPlane } from "./kit";

/* ------------------------------------------------------------------ */
/* Phone screen content                                                */
/* ------------------------------------------------------------------ */
const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
function drawPhone(c: CanvasRenderingContext2D, t: number, W: number, H: number) {
  c.save();
  const bgGrad = (a: string, b: string) => {
    const g = c.createLinearGradient(0, 0, W * 0.4, H);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
  };
  if (t < 2.05) {
    bgGrad("#10215e", "#5a1f6e");
    for (let i = 0; i < 5; i++) {
      const g = c.createRadialGradient(W * (0.2 + i * 0.2), H * (0.3 + 0.1 * Math.sin(t + i)), 0, W * (0.2 + i * 0.2), H * 0.35, 260);
      g.addColorStop(0, ["rgba(80,160,255,.5)", "rgba(255,90,170,.4)", "rgba(110,90,255,.5)", "rgba(60,220,200,.35)", "rgba(255,160,80,.3)"][i]);
      g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
    }
    c.fillStyle = "#fff";
    c.textAlign = "center";
    c.font = "300 40px Inter, Helvetica, Arial";
    c.fillText("Tuesday, 14 October", W / 2, 150);
    c.font = "700 190px Inter, Helvetica, Arial";
    c.fillText("9:41", W / 2, 320);
    c.fillStyle = "rgba(255,255,255,0.14)";
    for (const x of [90, W - 90]) {
      c.beginPath();
      c.arc(x, H - 110, 38, 0, 7);
      c.fill();
    }
    c.fillStyle = "rgba(255,255,255,0.85)";
    c.fillRect(W / 2 - 90, H - 40, 180, 7);
  } else if (t < 5.3) {
    c.fillStyle = "#030a10";
    c.fillRect(0, 0, W, H);
    // digit rain
    c.font = "bold 26px monospace";
    for (let col = 0; col < 22; col++) {
      const sp = 140 + rand(col) * 260;
      for (let k = 0; k < 18; k++) {
        const y = (((t * sp + rand(col + 9) * 1200 - k * 34) % (H + 600)) + (H + 600)) % (H + 600) - 100;
        const a = clamp(1 - k / 18);
        c.fillStyle = `rgba(80,255,200,${a * 0.5})`;
        c.fillText(String(Math.floor(rand(col * 31 + k + Math.floor(t * 8 * (k < 3 ? 1 : 0.2))) * 10)), col * 25 + 6, y);
      }
    }
    const v = Math.floor(Math.pow(10, 3 + (t - 2.05) * 2.2));
    c.fillStyle = "rgba(4,16,22,0.78)";
    c.fillRect(30, 250, W - 60, 300);
    c.strokeStyle = "rgba(80,255,200,0.7)";
    c.lineWidth = 3;
    c.strokeRect(30, 250, W - 60, 300);
    c.fillStyle = "#7dffd8";
    c.textAlign = "right";
    c.font = "600 70px monospace";
    c.fillText(v.toLocaleString("en-US"), W - 60, 400);
    c.font = "500 28px monospace";
    c.fillStyle = "#4bb89a";
    c.fillText("operations / second", W - 60, 460);
    c.textAlign = "left";
    c.fillText("CALCULATE", 60, 300);
    // keypad
    const keys = ["7", "8", "9", "÷", "4", "5", "6", "×", "1", "2", "3", "−", "0", ".", "=", "+"];
    keys.forEach((k, i) => {
      const x = 40 + (i % 4) * 124,
        y = 620 + Math.floor(i / 4) * 110;
      const hot = Math.floor(t * 6) % 16 === i;
      c.fillStyle = hot ? "#7dffd8" : "rgba(125,255,216,0.12)";
      c.beginPath();
      c.roundRect(x, y, 110, 96, 24);
      c.fill();
      c.fillStyle = hot ? "#021" : "#aaffe8";
      c.textAlign = "center";
      c.font = "600 44px Inter, Arial";
      c.fillText(k, x + 55, y + 63);
    });
  } else if (t < 7.1) {
    bgGrad("#241608", "#3a2411");
    c.fillStyle = "#f4dcb0";
    c.textAlign = "left";
    c.font = "700 54px Georgia, serif";
    c.fillText("The Library", 40, 100);
    c.font = "500 26px Inter, Arial";
    c.fillStyle = "#c79a5a";
    const n = Math.floor(sstep(5.3, 7.0, t) * 12408331);
    c.fillText(n.toLocaleString("en-US") + " volumes stored", 40, 145);
    const prog = sstep(5.3, 6.9, t);
    const rows = 9;
    for (let r = 0; r < rows; r++) {
      const y = 190 + r * 100;
      c.fillStyle = "#3d2810";
      c.fillRect(20, y + 88, W - 40, 8);
      let x = 28;
      for (let i = 0; i < 40 && x < W - 30; i++) {
        const w = 14 + rand(r * 50 + i) * 22;
        const hh = 64 + rand(r * 77 + i * 3) * 24;
        if ((r * 40 + i) / (rows * 22) > prog * 1.2) {
          x += w + 3;
          continue;
        }
        c.fillStyle = `hsl(${Math.floor(rand(r * 13 + i * 7) * 60 + (rand(i) > 0.5 ? 0 : 190))},${40 + rand(i + r) * 30}%,${26 + rand(r + i * 5) * 28}%)`;
        c.fillRect(x, y + 88 - hh, w, hh);
        c.fillStyle = "rgba(255,230,160,.55)";
        c.fillRect(x + 2, y + 88 - hh + 8, w - 4, 3);
        x += w + 3;
      }
    }
  } else if (t < 8.9) {
    c.fillStyle = "#020814";
    c.fillRect(0, 0, W, H);
    const cx = W / 2,
      cy = 480,
      R = 230;
    const g = c.createRadialGradient(cx - 60, cy - 60, 20, cx, cy, R);
    g.addColorStop(0, "#2c7bd9");
    g.addColorStop(1, "#06204a");
    c.fillStyle = g;
    c.beginPath();
    c.arc(cx, cy, R, 0, 7);
    c.fill();
    c.strokeStyle = "rgba(160,220,255,0.35)";
    c.lineWidth = 2;
    for (let i = -3; i <= 3; i++) {
      c.beginPath();
      c.ellipse(cx, cy, R, R * Math.abs(Math.cos((i / 3.5) * 1.4)) * 0.0 + 6 + Math.abs(i) * 0, 0, 0, 7);
      c.stroke();
    }
    for (let i = 0; i < 7; i++) {
      c.beginPath();
      c.ellipse(cx, cy, R * Math.abs(Math.cos(i * 0.45 + t * 0.6)), R, 0, 0, 7);
      c.stroke();
    }
    const pts = Array.from({ length: 9 }, (_, i) => [cx + Math.cos(i * 2.1 + 0.5) * R * 0.7 * Math.sin(i * 1.3 + 1), cy + Math.sin(i * 1.7) * R * 0.8 * Math.cos(i)] as [number, number]);
    const k = sstep(7.1, 8.5, t);
    pts.forEach((p, i) => {
      if (i / pts.length > k) return;
      const q = pts[(i * 3 + 1) % pts.length];
      c.strokeStyle = "rgba(255,200,90,0.8)";
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(p[0], p[1]);
      c.quadraticCurveTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 90, q[0], q[1]);
      c.stroke();
      c.fillStyle = "#ffd36b";
      c.beginPath();
      c.arc(p[0], p[1], 9 + Math.sin(t * 6 + i) * 2, 0, 7);
      c.fill();
    });
    c.fillStyle = "#cfe6ff";
    c.textAlign = "center";
    c.font = "600 44px Inter, Arial";
    c.fillText("Connected", W / 2, 860);
    c.font = "400 28px Inter, Arial";
    c.fillStyle = "#7fb4ee";
    c.fillText("anyone, anywhere on Earth", W / 2, 910);
    for (let i = 0; i < 4; i++) {
      c.fillStyle = `hsl(${i * 70 + 200},60%,60%)`;
      c.beginPath();
      c.arc(W / 2 - 150 + i * 100, 1010, 36, 0, 7);
      c.fill();
    }
  } else {
    bgGrad("#150a2a", "#0b1a2e");
    // image gen pane
    const ip = clamp((t - 8.9) / 0.5);
    c.save();
    c.beginPath();
    c.roundRect(30, 40, W - 60, 380, 28);
    c.clip();
    const sg = c.createLinearGradient(0, 40, 0, 420);
    sg.addColorStop(0, "#ff9a5a");
    sg.addColorStop(0.55, "#ffd9a0");
    sg.addColorStop(1, "#2a2a60");
    c.fillStyle = sg;
    c.fillRect(30, 40, W - 60, 380);
    c.fillStyle = "#fff7d8";
    c.beginPath();
    c.arc(W * 0.65, 190, 52, 0, 7);
    c.fill();
    for (let l = 0; l < 3; l++) {
      c.fillStyle = ["#46467c", "#2e2e60", "#1a1a44"][l];
      c.beginPath();
      c.moveTo(30, 420);
      for (let x = 30; x <= W - 30; x += 10) c.lineTo(x, 300 + l * 38 - fbm(x / 80 + l * 3, l, 3, 3) * 120);
      c.lineTo(W - 30, 420);
      c.fill();
    }
    c.fillStyle = `rgba(10,10,30,${1 - ip})`;
    c.fillRect(30, 40, W - 60, 380);
    c.restore();
    c.fillStyle = "#d8c8ff";
    c.font = "600 30px Inter, Arial";
    c.textAlign = "left";
    c.fillText("✦ Image", 44, 462);
    // audio pane
    c.fillStyle = "rgba(255,255,255,0.08)";
    c.beginPath();
    c.roundRect(30, 490, W - 60, 220, 28);
    c.fill();
    for (let i = 0; i < 38; i++) {
      const hh = 14 + Math.abs(Math.sin(t * 7 + i * 0.5) * Math.cos(i * 0.31 + t)) * 130;
      c.fillStyle = `hsl(${280 + i * 3},80%,65%)`;
      c.fillRect(50 + i * 12.2, 600 - hh / 2, 7, hh);
    }
    c.fillStyle = "#d8c8ff";
    c.fillText("♪ Music", 44, 748);
    // chat
    const msgs = [
      ["me", "Write me a story about gears"],
      ["ai", "Once, in a bronze workshop…"],
    ];
    msgs.forEach(([who, tx], i) => {
      if (t < 9.1 + i * 0.35) return;
      const me = who === "me";
      const w = me ? 360 : 400;
      const x = me ? W - w - 34 : 34;
      const y = 790 + i * 130;
      c.fillStyle = me ? "#3c7cff" : "rgba(255,255,255,0.14)";
      c.beginPath();
      c.roundRect(x, y, w, 104, 30);
      c.fill();
      c.fillStyle = "#fff";
      c.font = "500 26px Inter, Arial";
      c.fillText(tx.slice(0, Math.floor((t - 9.1 - i * 0.35) * 30)), x + 22, y + 60, w - 40);
    });
  }
  c.restore();
}

/* ------------------------------------------------------------------ */
/* World 0 — a modern desk at night                                    */
/* ------------------------------------------------------------------ */
export function buildModern() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05070d);
  scene.environment = ENV.room!;
  scene.environmentIntensity = 0.35;
  scene.fog = new THREE.Fog(0x05070d, 5, 16);
  // room
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), mat(0xffffff, { map: texWood(0x5a4630, 12, [5, 5], 8), roughness: 0.5 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const wallM = mat(0xffffff, { map: texPlaster(0x59606b, 8, [3, 1.3]), roughness: 0.95 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(14, 4), wallM);
  back.position.set(0, 2, -2.2);
  back.receiveShadow = true;
  scene.add(back);
  const side = new THREE.Mesh(new THREE.PlaneGeometry(10, 4), wallM);
  side.rotation.y = Math.PI / 2;
  side.position.set(-3.2, 2, 2);
  scene.add(side);
  // city window
  const city = drawTex(1024, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#050b24");
    g.addColorStop(0.7, "#1c2a58");
    g.addColorStop(1, "#c8703a");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    const r = rng(5);
    for (let i = 0; i < 70; i++) {
      const bw = 25 + r() * 60,
        bh = 90 + r() * 260,
        x = r() * w;
      c.fillStyle = `rgb(${8 + r() * 12},${10 + r() * 14},${24 + r() * 22})`;
      c.fillRect(x, h - bh, bw, bh);
      for (let k = 0; k < bh / 10; k++) for (let j = 0; j < bw / 9; j++) if (r() > 0.62) { c.fillStyle = r() > 0.5 ? "#ffd78a" : "#9ad0ff"; c.fillRect(x + 4 + j * 9, h - bh + 6 + k * 10, 4, 5); }
    }
    for (let i = 0; i < 40; i++) {
      c.fillStyle = `rgba(255,${180 + r() * 60},${100 + r() * 90},${0.15 + r() * 0.3})`;
      c.beginPath();
      c.arc(r() * w, h - r() * 120, 8 + r() * 24, 0, 7);
      c.fill();
    }
  });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(8, 3.6), new THREE.MeshBasicMaterial({ map: city, toneMapped: false, color: 0xaaaaaa, fog: false }));
  win.position.set(1, 2.1, -2.18);
  scene.add(win);
  for (const x of [-2.9, -0.95, 0.95, 2.9, 4.8]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.7, 0.1), mat(0x15171c, { roughness: 0.6 }));
    bar.position.set(x - 0.0, 2.1, -2.12);
    scene.add(bar);
  }
  for (const y of [0.28, 3.9]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.1, 0.1), mat(0x15171c));
    bar.position.set(1, y, -2.12);
    scene.add(bar);
  }
  // desk
  const desk = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.045, 0.95), mat(0xffffff, { map: texWood(0x8b6540, 3, [1.4, 1], 5), roughness: 0.4 }));
  top.position.set(0, 0.7275, -0.35);
  desk.add(top);
  for (const [x, z] of [
    [-1.0, -0.72],
    [1.0, -0.72],
    [-1.0, 0.02],
    [1.0, 0.02],
  ]) {
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.705, 0.05), mat(0x1a1b1f, { metalness: 0.8, roughness: 0.4 }));
    l.position.set(x, 0.352, z);
    desk.add(l);
  }
  shadowAll(desk);
  scene.add(desk);
  // books behind phone
  const bookCols = [0x7a2e2e, 0x2e4f7a, 0x356b44, 0xb08a3a, 0x4a3a6a];
  bookCols.forEach((cc, i) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.028, 0.24), mat(cc, { roughness: 0.8 }));
    b.position.set(0.02 + (i % 2) * 0.01, 0.7498 + 0.014 + i * 0.028, -0.4);
    b.rotation.y = (i - 2) * 0.05;
    b.castShadow = b.receiveShadow = true;
    scene.add(b);
  });
  // phone
  const phone = makePhone();
  const a = 0.3;
  phone.group.position.set(0, 0.75 + (phone.H / 2) * Math.cos(a) + (phone.D / 2) * Math.sin(a) + 0.0006, -0.16);
  phone.group.rotation.set(-a, 0, 0);
  scene.add(phone.group);
  // mug, plant, notebook
  const mug = new THREE.Group();
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.095, 24), mat(0xe8e2d6, { roughness: 0.3 }));
  cup.position.y = 0.0475;
  const hnd = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.007, 8, 16, Math.PI), mat(0xe8e2d6, { roughness: 0.3 }));
  hnd.position.set(0.045, 0.05, 0);
  hnd.rotation.z = -Math.PI / 2;
  mug.add(cup, hnd);
  mug.position.set(0.55, 0.75, -0.3);
  shadowAll(mug);
  scene.add(mug);
  const nb = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.016, 0.29), mat(0x20314f, { roughness: 0.6 }));
  nb.position.set(-0.42, 0.758, -0.35);
  nb.rotation.y = 0.2;
  nb.castShadow = nb.receiveShadow = true;
  scene.add(nb);
  // sticky notes pinned by the window, and a pen cup on the desk
  [[-1.55, 2.5, 0xf2d06b], [-1.38, 2.42, 0x8ad0ff], [-1.47, 2.3, 0xf2a0b8]].forEach(([x, y, cc]) => {
    const n = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.11), mat(cc as number, { roughness: 0.9 }));
    n.position.set(x as number, y as number, -2.14); n.rotation.z = (x as number) * 0.2; scene.add(n);
  });
  const penCup = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.07, 14), mat(0x2a4a6a, { roughness: 0.5 }));
  penCup.position.set(-0.62, 0.785, -0.28); penCup.castShadow = true; scene.add(penCup);
  for (let i = 0; i < 4; i++) { const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.11, 6), mat([0xd84a4a, 0x2a2a2a, 0x3a6ad8, 0x2a2a2a][i], { roughness: 0.4 })); pen.position.set(-0.635 + i * 0.011, 0.85, -0.28 + (i % 2) * 0.012); pen.rotation.z = (i - 1.5) * 0.13; scene.add(pen); }
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.1, 16), mat(0xd6c9b2, { roughness: 0.8 }));
  pot.position.set(0.9, 0.8, -0.6);
  scene.add(pot);
  const lf = mat(0x2f7a4a, { roughness: 0.6 });
  for (let i = 0; i < 9; i++) {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), lf);
    l.scale.set(0.35, 1.4, 0.1);
    const aa = (i / 9) * Math.PI * 2;
    l.position.set(0.9 + Math.cos(aa) * 0.05, 0.93, -0.6 + Math.sin(aa) * 0.05);
    l.rotation.set(Math.sin(aa) * 0.6, aa, Math.cos(aa) * 0.6);
    scene.add(l);
  }
  // lamp
  const lamp = new THREE.Group();
  const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.02, 24), M.brassClean());
  lb.position.y = 0.01;
  const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.55, 8), M.brassClean());
  arm1.position.set(0, 0.29, 0);
  arm1.rotation.z = -0.2;
  const arm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.45, 8), M.brassClean());
  arm2.position.set(0.12, 0.6, 0);
  arm2.rotation.z = 1.2;
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.14, 24, 1, true), mat(0x1c4a3a, { roughness: 0.4, metalness: 0.3, side: THREE.DoubleSide }));
  shade.position.set(0.3, 0.63, 0);
  shade.rotation.z = -0.3;
  lamp.add(lb, arm1, arm2, shade);
  lamp.position.set(-0.75, 0.75, -0.6);
  shadowAll(lamp);
  scene.add(lamp);
  const spot = new THREE.SpotLight(0xffd7a0, 5.5, 4, 0.55, 0.9, 2);
  spot.position.set(-0.4, 1.38, -0.55);
  spot.target.position.set(0.05, 0.8, -0.16);
  spot.castShadow = true;
  spot.shadow.mapSize.set(1024, 1024);
  spot.shadow.bias = -0.0004;
  scene.add(spot, spot.target);
  const key = new THREE.DirectionalLight(0x6a8cff, 0.55);
  key.position.set(2, 3, -3);
  scene.add(key);
  const fillL = new THREE.PointLight(0x4fa0ff, 1.4, 5, 2);
  fillL.position.set(1.2, 1.1, 1.2);
  scene.add(fillL);
  const screenLight = new THREE.PointLight(0xaec8ff, 0.6, 1.2, 2);
  screenLight.position.set(0, 0.95, 0.1);
  scene.add(screenLight);
  const dust = makeDust(120, new THREE.Vector3(3, 1.5, 3), new THREE.Vector3(0, 1.2, 0), 0.012, 0xcfe0ff, 0.35, 0.02, 12);
  scene.add(dust.points);
  const world: World & { phone: typeof phone } = {
    scene,
    phone,
    update(t) {
      if (t < 10.2) {
        drawPhone(phone.screenTex.ctx, t, 540, 1110);
        phone.screenTex.needsUpdate = true;
      }
      dust.update(t);
      const sc = t < 2.05 ? 0.08 : 0.12;
      screenLight.intensity = sc;
    },
  };
  return world;
}

/* ------------------------------------------------------------------ */
/* Silicon landscape                                                   */
/* ------------------------------------------------------------------ */
export function buildSilicon(): World {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x02060c);
  scene.environment = ENV.room!;
  scene.environmentIntensity = 0.25;
  scene.fog = new THREE.FogExp2(0x02060c, 1.8);
  const die = makeDie(0.2);
  scene.add(die.group);
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.01, 1.2), mat(0x0a2a1e, { roughness: 0.5, metalness: 0.3 }));
  pcb.position.y = -0.011;
  scene.add(pcb);
  // gold pads around
  const padM = M.brassClean();
  for (let i = 0; i < 60; i++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.0015, 0.006), padM);
    const side = i % 4,
      k = (i >> 2) / 15 - 0.5;
    p.position.set(side % 2 ? (side === 1 ? 0.12 : -0.12) : k * 0.3, 0.0, side % 2 ? k * 0.3 : side === 0 ? 0.12 : -0.12);
    p.rotation.y = side % 2 ? Math.PI / 2 : 0;
    scene.add(p);
  }
  { // fine gold bond wires fanning from the die to the package pads
    const pts: number[] = [];
    for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2, r0 = 0.1, r1 = 0.155; pts.push(Math.cos(a) * r0, 0.006, Math.sin(a) * r0, Math.cos(a) * r1, 0.001, Math.sin(a) * r1); }
    const wg = new THREE.BufferGeometry(); wg.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    scene.add(new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: 0xd8b040, transparent: true, opacity: 0.85 })));
  }
  const k = new THREE.DirectionalLight(0x9fd8ff, 0.6);
  k.position.set(0.5, 1, 0.4);
  scene.add(k);
  const w = new THREE.PointLight(0xffb060, 0.25, 1.2, 2);
  w.position.set(0, 0.12, 0);
  scene.add(w);
  const dust = makeDust(160, new THREE.Vector3(0.5, 0.2, 0.5), new THREE.Vector3(0, 0.1, 0), 0.004, 0x9fd8ff, 0.5, 0.01, 3);
  scene.add(dust.points);
  return {
    scene,
    update(t) {
      die.update(t);
      dust.update(t);
    },
  };
}

/* ------------------------------------------------------------------ */
/* The timeline corridor                                               */
/* ------------------------------------------------------------------ */
export const CORRIDOR = { T0: 23.95, T1: 28.9, LEN: 52 };
export function corridorZ(t: number) {
  const u = range(t, CORRIDOR.T0, CORRIDOR.T1);
  const e = lerp(u, easeInOut(u), 0.55);
  return -e * CORRIDOR.LEN + 4;
}
export function buildCorridor(): World {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x04060a);
  scene.environment = ENV.room!;
  scene.environmentIntensity = 0.35;
  scene.fog = new THREE.Fog(0x04060a, 6, 38);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 140),
    new THREE.MeshStandardMaterial({ color: 0x0a0c10, roughness: 0.12, metalness: 0.85 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = -32;
  scene.add(floor);
  // arch rings (era colour transition)
  const eras = [0xffb35c, 0xffa347, 0xd9a35a, 0xff7e3a, 0x6ad0ff, 0x4aa0ff, 0x7af0ff, 0xb59cff];
  const rings: THREE.Mesh[] = [];
  for (let i = 0; i < 26; i++) {
    const z = 2 - i * 3;
    const c = eras[Math.min(eras.length - 1, Math.floor(i / 3.3))];
    const r = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.04, 8, 64, Math.PI), new THREE.MeshBasicMaterial({ color: c, toneMapped: false }));
    r.position.set(0, 0, z);
    scene.add(r);
    rings.push(r);
    const halo = glowSprite(c, 1.4, 0.0);
    void halo;
  }
  // objects
  const objs: { g: THREE.Object3D; spin: number; z: number; y: number; upd?: (t: number) => void }[] = [];
  const STATIONS = ["ABACUS", "GEARS", "PUNCHED CARDS", "VACUUM TUBE", "TRANSISTOR", "INTEGRATED CIRCUIT", "CPU DIE", "NEURAL NETWORK"];
  const place = (g: THREE.Object3D, z: number, x: number, y: number, sc: number, spin: number, upd?: (t: number) => void) => {
    g.position.set(x, y, z);
    g.scale.setScalar(sc);
    scene.add(g);
    objs.push({ g, spin, z, y, upd });
    shadowAll(g);
    // museum plinth: a slim post, a glowing era-coloured ring and a name plate ground each exhibit
    const i = objs.length - 1, col = eras[Math.min(eras.length - 1, Math.floor(i / 1.2))];
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.07, Math.max(0.1, y - 0.3), 10), mat(0x14181f, { metalness: 0.8, roughness: 0.35 }));
    post.position.set(x, (y - 0.3) / 2, z); scene.add(post);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.95, 36), new THREE.MeshStandardMaterial({ color: 0x0d1016, roughness: 0.25, metalness: 0.8 }));
    disc.rotation.x = -Math.PI / 2; disc.position.set(x, 0.015, z); scene.add(disc);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.016, 8, 48), new THREE.MeshBasicMaterial({ color: col, toneMapped: false }));
    ring.rotation.x = Math.PI / 2; ring.position.set(x, 0.02, z); scene.add(ring);
    const plate = labelPlane(STATIONS[i] ?? "", 1.35, 0.24, { bg: "#0a0f16", fg: "#ffe2b0", px: 44, emissive: true, border: "#8a6a34" });
    plate.position.set(x, 0.74, z + 1.3); scene.add(plate);
  };
  const ab = makeAbacus();
  ab.set([3, 7, 1, 8, 0, 4, 6]);
  const abG = new THREE.Group();
  abG.add(ab.group);
  place(abG, -6.5, -0.9, 1.6, 6, 0.5);
  const specs = [
    { N: 28, x: 0, y: 0, z: 0, thick: 0.006, seed: 4, spokes: 4 },
    { N: 18, x: 0.0, y: 0.0, z: 0, mesh: 0, alpha: 0.5, thick: 0.006, seed: 6 },
  ] as any[];
  specs[1].x = Math.cos(0.5) * ((0.0024 * 28) / 2 + (0.0024 * 18) / 2);
  specs[1].y = Math.sin(0.5) * ((0.0024 * 28) / 2 + (0.0024 * 18) / 2);
  specs.push({ N: 24, x: specs[1].x + Math.cos(-0.5) * ((0.0024 * 18) / 2 + (0.0024 * 24) / 2), y: specs[1].y + Math.sin(-0.5) * ((0.0024 * 18) / 2 + (0.0024 * 24) / 2), z: 0, mesh: 1, alpha: -0.5, thick: 0.006, seed: 9 });
  const gt = buildGearTrain(specs, 0.0024);
  const gtG = new THREE.Group();
  gt.group.position.set(-0.04, -0.02, 0);
  gtG.add(gt.group);
  place(gtG, -12, 0.9, 1.5, 22, 0.15, (t) => gt.setAngle(t * 1.2));
  const cards = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const c = makePunchCard(i + 1);
    c.position.set(i * 0.02, i * 0.006, -i * 0.03);
    c.rotation.y = -0.2 - i * 0.05;
    cards.add(c);
  }
  cards.rotation.x = -0.2;
  place(cards, -17.5, -0.5, 1.5, 9, 0.35);
  const vt = makeVacuumTube();
  const vtG = new THREE.Group();
  vtG.add(vt.group);
  vt.group.position.y = -0.06;
  place(vtG, -23, 0.8, 1.5, 13, 0.45, (t) => vt.setGlow(0.5 + 0.5 * Math.sin(t * 4)));
  const tr = makeTransistorCan();
  tr.position.y = -0.01;
  const trG = new THREE.Group();
  trG.add(tr);
  place(trG, -28, -0.8, 1.4, 90, 0.6);
  const chip = makeChip(0.04, 0.012, 7);
  place(chip, -33, 0.7, 1.5, 28, 0.4);
  const die = makeDie(0.2);
  const dieG = new THREE.Group();
  dieG.add(die.group);
  dieG.rotation.x = Math.PI / 2.4;
  place(dieG, -38, -0.4, 1.5, 9, 0.25, (t) => die.update(t));
  const nn = makeNeural([4, 7, 7, 3], 0.06);
  place(nn.group, -44, 0.4, 1.5, 9, 0.2, (t) => nn.update(t));
  // portal
  const portal = new THREE.Mesh(new THREE.CircleGeometry(4.2, 48), new THREE.MeshBasicMaterial({ color: 0xfff3dd, toneMapped: false, fog: false }));
  portal.position.set(0, 1.7, -56);
  scene.add(portal);
  const pg = glowSprite(0xffd9a0, 40, 0.9);
  pg.position.set(0, 1.7, -55);
  scene.add(pg);
  // lights following the camera
  const camLight = new THREE.PointLight(0xffe0b0, 9, 16, 2);
  scene.add(camLight);
  const camLight2 = new THREE.PointLight(0x6ab8ff, 6, 16, 2);
  scene.add(camLight2);
  const dust = makeDust(260, new THREE.Vector3(8, 5, 64), new THREE.Vector3(0, 1.8, -25), 0.05, 0xffe9c4, 0.55, 0.15, 9);
  scene.add(dust.points);
  const shaft = makeShaft(0, 0, 0);
  void shaft;
  return {
    scene,
    update(t, cam) {
      camLight.position.set(cam.position.x + 0.8, 2.6, cam.position.z - 2);
      camLight2.position.set(cam.position.x - 1.2, 0.6, cam.position.z - 6);
      objs.forEach((o, i) => {
        o.g.rotation.y = t * o.spin * 0.35 + i;
        o.g.position.y = o.y + Math.sin(t * 0.65 + i) * 0.05;
        o.upd?.(t);
      });
      dust.update(t);
    },
  };
}
