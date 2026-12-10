import * as THREE from "three";
import { ENV, World, glowSprite, makeDust, makeShaft, makeSky } from "./world";
import { M, makeAbacus, shadowAll } from "./assets";
import { makeAmphora, makeOilLamp, makePerson, makeScroll } from "./chars";
import { drawTex, texPlaster, texRock, texSand, texWood } from "./tex";
import { clamp, easeOut, fbm, lerp, mat, range, rng, smoother, sstep } from "./util";
import earthUrl from "../assets/earth.jpg";

/* ------------------------------------------------------------------ */
/* Scholar's study with an antique globe                               */
/* ------------------------------------------------------------------ */
const PINS: { name: string; lat: number; lon: number }[] = [
  { name: "Greece", lat: 38, lon: 23.7 },
  { name: "Mesopotamia", lat: 33, lon: 44.4 },
  { name: "Egypt", lat: 30, lon: 31.2 },
  { name: "Rome", lat: 41.9, lon: 12.5 },
  { name: "China", lat: 34.3, lon: 108.9 },
];
export const GLOBE = { center: new THREE.Vector3(0.3, 1.38, -0.9), R: 0.42 };
const ll = (lat: number, lon: number, R: number) => {
  const p = (lat * Math.PI) / 180,
    l = (lon * Math.PI) / 180;
  return new THREE.Vector3(Math.cos(p) * Math.cos(l), Math.sin(p), -Math.cos(p) * Math.sin(l)).multiplyScalar(R);
};

export function buildStudy(): World {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1a120b);
  scene.environment = ENV.warm!;
  scene.environmentIntensity = 0.28;
  scene.fog = new THREE.Fog(0x1a120b, 7, 16);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), mat(0xffffff, { map: texWood(0x4a3220, 5, [4, 4], 9), roughness: 0.55 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const wallM = mat(0xffffff, { map: texPlaster(0x7a6444, 9, [3, 1.3]), roughness: 0.95, side: THREE.DoubleSide });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(10, 4), wallM);
  back.position.set(0, 2, -3.2);
  back.receiveShadow = true;
  scene.add(back);
  const left = back.clone();
  left.rotation.y = Math.PI / 2;
  left.position.set(-4, 2, 0);
  scene.add(left);
  const right = back.clone();
  right.rotation.y = -Math.PI / 2;
  right.position.set(4, 2, 0);
  scene.add(right);
  const front = back.clone();
  front.position.set(0, 2, 5);
  scene.add(front);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), mat(0x2a1c10));
  ceil.rotation.x = Math.PI / 2;
  ceil.position.y = 3.8;
  scene.add(ceil);
  // arched window with morning sky
  const sky = makeSky({ top: 0x5b8fcb, horizon: 0xf3e2c0, sunDir: new THREE.Vector3(0.2, 0.3, -0.9), clouds: 0.5 });
  const wtex = drawTex(256, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#6fa2dc");
    g.addColorStop(1, "#f6e6c4");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(255,255,255,0.7)";
    for (let i = 0; i < 6; i++) {
      c.beginPath();
      c.ellipse(40 + i * 35, 120 + (i % 3) * 50, 50, 14, 0, 0, 7);
      c.fill();
    }
  });
  void sky;
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.3), new THREE.MeshBasicMaterial({ map: wtex, toneMapped: false, color: 0xcfcfcf }));
  win.position.set(-2.3, 2.1, -3.17);
  scene.add(win);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.07, 8, 24, Math.PI), M.walnut());
  arch.position.set(-2.3, 3.25, -3.15);
  scene.add(arch);
  for (const [x, y, w, h] of [
    [-2.97, 2.1, 0.12, 2.3],
    [-1.63, 2.1, 0.12, 2.3],
    [-2.3, 0.95, 1.4, 0.12],
    [-2.3, 2.1, 0.05, 2.3],
    [-2.3, 2.3, 1.3, 0.05],
  ] as const) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), M.walnut());
    b.position.set(x, y, -3.14);
    scene.add(b);
  }
  // table
  const table = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 1.2), mat(0xffffff, { map: texWood(0x6b4426, 9, [1.5, 1], 4), roughness: 0.45 }));
  table.position.set(0.3, 0.9, -0.9);
  table.castShadow = table.receiveShadow = true;
  scene.add(table);
  for (const x of [-0.9, 1.5])
    for (const z of [-1.4, -0.4]) {
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.9, 0.12), M.walnut());
      l.position.set(x, 0.45, z);
      l.castShadow = true;
      scene.add(l);
    }
  const clothM = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.01, 1.0), mat(0x5a1f1a, { roughness: 1 }));
  clothM.position.set(0.3, 0.945, -0.9);
  scene.add(clothM);
  // globe
  const globe = new THREE.Group();
  globe.position.copy(GLOBE.center);
  scene.add(globe);
  const earthTex = drawTex(1024, 512, (c, w, h) => {
    c.fillStyle = "#b9b08c";
    c.fillRect(0, 0, w, h);
  });
  {
    const img = new Image();
    img.onload = () => {
      const c = earthTex.ctx;
      c.drawImage(img, 0, 0, 1024, 512);
      const d = c.getImageData(0, 0, 1024, 512);
      for (let i = 0; i < d.data.length; i += 4) {
        const r = d.data[i],
          g = d.data[i + 1],
          b = d.data[i + 2];
        const lum = (r * 0.3 + g * 0.55 + b * 0.15) / 255;
        const ocean = b > r * 1.12 && b > g * 0.95;
        const snow = r > 190 && g > 190 && b > 190;
        let R: number, G: number, B: number;
        if (snow) [R, G, B] = [236, 228, 205];
        else if (ocean) [R, G, B] = [118 + b * 0.18, 150 + b * 0.2, 150 + b * 0.18];
        else [R, G, B] = [150 + lum * 230, 112 + lum * 200, 62 + lum * 120];
        d.data[i] = R;
        d.data[i + 1] = G;
        d.data[i + 2] = B;
      }
      c.putImageData(d, 0, 0);
      earthTex.needsUpdate = true;
    };
    img.src = earthUrl;
  }
  earthTex.colorSpace = THREE.SRGBColorSpace;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(GLOBE.R, 96, 64), new THREE.MeshStandardMaterial({ map: earthTex, color: 0xffffff, roughness: 0.55, metalness: 0.05 }));
  ball.castShadow = true;
  const spin = new THREE.Group();
  spin.rotation.z = 0.41;
  spin.add(ball);
  globe.add(spin);
  const spinInner = new THREE.Group();
  spinInner.add(ball);
  spin.add(spinInner);
  // brass meridian + stand (not spinning)
  const mer = new THREE.Mesh(new THREE.TorusGeometry(GLOBE.R + 0.04, 0.012, 10, 96), M.brassClean());
  mer.rotation.y = Math.PI / 2;
  mer.rotation.z = 0.41;
  globe.add(mer);
  const eq = new THREE.Mesh(new THREE.TorusGeometry(GLOBE.R + 0.03, 0.008, 8, 96), M.brassClean());
  eq.rotation.x = Math.PI / 2;
  eq.rotation.z = 0.0;
  globe.add(eq);
  const stand = new THREE.Group();
  const baseR = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.05, 32), M.walnut());
  baseR.position.y = -0.4 - 0.31;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.3, 12), M.brassClean());
  stem.position.y = -0.4 - 0.15 - 0.03;
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.03, 0.06, 20), M.brassClean());
  cup.position.y = -0.4 - 0.01;
  stand.add(baseR, stem, cup);
  globe.add(stand);
  shadowAll(globe);
  // pins + miniature counting boards
  const pins = PINS.map((p, i) => {
    const g = new THREE.Group();
    const n = ll(p.lat, p.lon, 1).normalize();
    const pos = n.clone().multiplyScalar(GLOBE.R);
    g.position.copy(pos);
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
    const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.09, 6), M.steel());
    needle.position.y = 0.045;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffb347, toneMapped: false }));
    head.position.y = 0.092;
    const glow = glowSprite(0xffa640, 0.22, 0.9);
    glow.position.y = 0.092;
    g.add(needle, head, glow);
    const mini = makeAbacus();
    mini.set([i + 2, (i * 3) % 10, 5, 1, 0, 7, (i * 7) % 10]);
    const mg = new THREE.Group();
    mg.add(mini.group);
    mini.group.rotation.x = Math.PI / 2;
    mg.position.y = 0.16;
    mg.scale.setScalar(0.24);
    g.add(mg);
    spinInner.add(g);
    return { g, mg, glow, head, i };
  });
  // question mark
  const qTex = drawTex(256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.font = "bold 230px Georgia, serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.shadowColor = "#ffb347";
    c.shadowBlur = 30;
    c.fillStyle = "#ffe3a0";
    c.fillText("?", w / 2, h / 2 + 10);
  });
  const qs = new THREE.Sprite(new THREE.SpriteMaterial({ map: qTex, transparent: true, depthWrite: false, toneMapped: false }));
  qs.scale.set(0.34, 0.34, 1);
  scene.add(qs);
  // clutter on table
  const lamp = makeOilLamp();
  lamp.group.position.set(-0.55, 0.95, -0.7);
  lamp.group.scale.setScalar(1.5);
  scene.add(lamp.group);
  const sc = makeScroll(0.4);
  sc.position.set(1.0, 0.98, -0.6);
  sc.rotation.y = 0.5;
  scene.add(sc);
  const sc2 = makeScroll(0.35);
  sc2.position.set(1.15, 0.98, -0.85);
  sc2.rotation.y = 0.2;
  scene.add(sc2);
  // shelves
  const r = rng(3);
  for (const y of [0.9, 1.6, 2.3, 3.0]) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.05, 4.2), M.walnut());
    s.position.set(3.7, y, -0.3);
    s.castShadow = s.receiveShadow = true;
    scene.add(s);
    let z = -2.2;
    while (z < 1.7) {
      if (r() > 0.25) {
        const w = 0.05 + r() * 0.07;
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.25 + r() * 0.15, w), mat([0x7a2e2e, 0x2e4f7a, 0x356b44, 0xb08a3a, 0x4a3a6a, 0x6a4a2a][Math.floor(r() * 6)], { roughness: 0.8 }));
        b.position.set(3.7, y + 0.15 + (b.geometry.parameters.height - 0.25) / 2, z);
        scene.add(b);
        z += w + 0.01;
      } else {
        const a = makeAmphora(0.35, 0xb3562f, Math.floor(r() * 9));
        a.position.set(3.7, y + 0.03, z + 0.1);
        scene.add(a);
        z += 0.3;
      }
    }
  }
  // wall map (parchment)
  const map = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 1.1),
    new THREE.MeshStandardMaterial({
      map: drawTex(512, 360, (c, w, h) => {
        c.fillStyle = "#d8c08a";
        c.fillRect(0, 0, w, h);
        c.strokeStyle = "rgba(90,60,30,.5)";
        c.lineWidth = 2;
        for (let i = 0; i < 12; i++) {
          c.beginPath();
          c.moveTo(r() * w, r() * h);
          c.bezierCurveTo(r() * w, r() * h, r() * w, r() * h, r() * w, r() * h);
          c.stroke();
        }
        c.beginPath();
        c.arc(w - 70, h - 70, 40, 0, 7);
        c.stroke();
        for (let k = 0; k < 8; k++) {
          c.beginPath();
          c.moveTo(w - 70, h - 70);
          c.lineTo(w - 70 + Math.cos((k * Math.PI) / 4) * 52, h - 70 + Math.sin((k * Math.PI) / 4) * 52);
          c.stroke();
        }
        c.strokeStyle = "#6a4a2a";
        c.lineWidth = 8;
        c.strokeRect(4, 4, w - 8, h - 8);
      }),
      roughness: 0.95,
    }),
  );
  map.position.set(0.8, 2.2, -3.15);
  scene.add(map);
  // lights
  const sun = new THREE.SpotLight(0xffe2b8, 22, 12, 0.7, 0.9, 1.6);
  sun.position.set(-2.3, 2.6, -3.0);
  sun.target.position.set(0.3, 1.2, -0.8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004;
  scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight(0xcfd8ff, 0x7a5a38, 0.35);
  scene.add(hemi);
  const key2 = new THREE.PointLight(0xffb870, 2.5, 5, 2);
  key2.position.set(-0.45, 1.3, -0.4);
  scene.add(key2);
  const beam = makeShaft(5.5, 0.1, 0.9, 0xffe6b8, 0.1);
  beam.position.set(-2.3, 2.5, -3.0);
  beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0.5, -0.5, 0.8).normalize());
  scene.add(beam);
  const dust = makeDust(160, new THREE.Vector3(3, 2.5, 3), new THREE.Vector3(0, 1.6, -1), 0.014, 0xfff0cc, 0.5, 0.03, 5);
  scene.add(dust.points);
  const scholar = makePerson({ tunic: 0x6a4a7a, trim: 0xd8b878, hair: 0x8a8a8a, beard: true, skin: 0xb98660, scale: 1 });
  scholar.group.position.set(-1.7, 0, -0.1);
  scholar.group.rotation.y = 0.9;
  scene.add(scholar.group);

  const baseRot = -Math.PI / 2 - (PINS[0].lon * Math.PI) / 180;
  return {
    scene,
    update(t) {
      spinInner.rotation.y = baseRot + (t - 71.5) * 0.09;
      scholar.idle(t);
      // pins
      pins.forEach((p, i) => {
        const tp = i === 0 ? 72.6 : 76.0 + (i - 1) * 0.62;
        const k = clamp((t - tp) / 0.45);
        const pop = k <= 0 ? 0 : k < 1 ? 1 + Math.sin(k * Math.PI) * 0.35 : 1;
        p.g.visible = k > 0;
        p.g.scale.setScalar(Math.max(0.001, easeOut(k) * pop));
        const km = clamp((t - tp - 0.2) / 0.5);
        p.mg.visible = km > 0 && (i > 0 || t > 76.0);
        if (i === 0) p.mg.visible = t > 76.0;
        p.mg.scale.setScalar(0.24 * easeOut(clamp((t - (i === 0 ? 76.0 : tp + 0.2)) / 0.5)) + 0.0001);
        (p.head.material as THREE.MeshBasicMaterial).color.setHex(0xffb347);
        p.glow.material.opacity = 0.6 + 0.35 * Math.sin(t * 5 + i);
        p.mg.rotation.y = t * 0.5;
      });
      // question mark follows Greece pin
      const wp = new THREE.Vector3();
      pins[0].g.getWorldPosition(wp);
      const qa = sstep(71.6, 72.4, t) * (1 - sstep(75.3, 75.9, t));
      qs.position.copy(wp).add(new THREE.Vector3(0, 0.22 + Math.sin(t * 2) * 0.01, 0.05));
      qs.material.opacity = qa;
      qs.scale.setScalar(0.34 * (1 + sstep(75.2, 75.9, t) * 1.2));
      lamp.update(t);
      dust.update(t);
      void lerp;
      void smoother;
      void range;
      void texRock;
      void texSand;
      void fbm;
    },
  };
}

/* ------------------------------------------------------------------ */
/* Aegean sea → seabed                                                 */
/* ------------------------------------------------------------------ */
export const SEA = { diver: new THREE.Vector3(1.4, -29.7, -31.5), lump: new THREE.Vector3(2.35, -29.55, -30.9), bed: -30 };

const FOAM = new THREE.Color(0xf4f8f6);
export function buildSea(): World {
  const scene = new THREE.Scene();
  scene.environment = ENV.day!;
  scene.environmentIntensity = 0.5;
  const fogAbove = new THREE.Fog(0xdfe6e4, 120, 900);
  scene.fog = fogAbove;
  scene.background = new THREE.Color(0x9ab8c8);
  const sky = makeSky({ top: 0x3f82c8, horizon: 0xf0e6d0, ground: 0x2a7e96, sunDir: new THREE.Vector3(0.35, 0.34, -0.55), sunColor: 0xffe2b0, clouds: 0.6 });
  scene.add(sky.mesh);

  // water surface
  const nTex = drawTex(256, 256, (c, w, h) => {
    const im = c.createImageData(w, h);
    const H = (x: number, y: number) => fbm(((x + w) % w) / 24, ((y + h) % h) / 24, 4, 4) * 5 + fbm(x / 9, y / 9, 7, 2);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const dx = H(x + 1, y) - H(x - 1, y),
          dy = H(x, y + 1) - H(x, y - 1);
        const i = (y * w + x) * 4;
        im.data[i] = clamp(128 + dx * 40, 0, 255);
        im.data[i + 1] = clamp(128 + dy * 40, 0, 255);
        im.data[i + 2] = 255;
        im.data[i + 3] = 255;
      }
    c.putImageData(im, 0, 0);
  }, false);
  nTex.wrapS = nTex.wrapT = THREE.RepeatWrapping;
  nTex.repeat.set(38, 38);
  const waterM = new THREE.MeshPhysicalMaterial({ color: 0x0f6f86, roughness: 0.08, metalness: 0.0, normalMap: nTex, normalScale: new THREE.Vector2(0.9, 0.9), transparent: true, opacity: 1.0, side: THREE.DoubleSide, clearcoat: 0.3 });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), waterM);
  water.rotation.x = -Math.PI / 2;
  scene.add(water);

  // island + sea floor
  const tg = new THREE.PlaneGeometry(520, 420, 180, 150);
  tg.rotateX(-Math.PI / 2);
  tg.translate(0, 0, -90);
  {
    const p = tg.attributes.position;
    const col = new Float32Array(p.count * 3);
    const c = new THREE.Color();
    const sand = new THREE.Color(0xc9b788),
      rock = new THREE.Color(0xa59c88),
      green = new THREE.Color(0x7d8a4e),
      dark = new THREE.Color(0x5c5a4c);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i);
      const d = Math.hypot((x + 10) / 150, (z + 125) / 80);
      const mask = Math.pow(sstep(1.18, 0.0, d), 1.05);
      const n = fbm(x / 30, z / 30, 2, 4);
      // ridged peaks + a second headland instead of a plain cone
      const ridge = Math.pow(1 - Math.abs(fbm(x / 46 + 5, z / 46, 12, 4) * 2 - 1), 2.2);
      const peak2 = Math.pow(sstep(0.5, 0.0, Math.hypot((x - 78) / 58, (z + 150) / 48)), 1.5) * 24;
      let h = lerp(SEA.bed, 42, mask) + ridge * 27 * mask + peak2 + (n - 0.5) * 12 * (0.25 + mask) + fbm(x / 5, z / 5, 3, 2) * 0.8;
      if (z > -60) h = lerp(h, SEA.bed + (fbm(x / 3, z / 3, 8, 3) - 0.5) * 0.5 + Math.sin(x * 1.4 + z * 0.5) * 0.06, sstep(-90, -50, z));
      p.setY(i, h);
      c.copy(sand).lerp(rock, sstep(3, 24, h) * 0.8).lerp(green, sstep(8, 34, h) * (0.35 + n * 0.6)).lerp(dark, sstep(36, 52, h) * 0.45);
      // surf line where the sea meets the shore
      const foam = clamp(1 - Math.abs(h) / 1.8);
      c.lerp(FOAM, foam * foam * 0.92);
      if (h < 0) c.multiplyScalar(0.55 + 0.45 * sstep(-30, 0, h));
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    tg.setAttribute("color", new THREE.BufferAttribute(col, 3));
    tg.computeVertexNormals();
  }
  const terrain = new THREE.Mesh(tg, mat(0xffffff, { map: texRock(0x9e9478, 41, [5, 4]), vertexColors: true, roughness: 1 }));
  terrain.receiveShadow = true;
  scene.add(terrain);

  // sponge boat on the surface
  const boat = new THREE.Group();
  // hull from a boat-plan shape (pointed bow, rounded stern), tapered toward the keel
  const plan = new THREE.Shape();
  plan.moveTo(-4.0, 0);
  plan.quadraticCurveTo(-3.2, 1.35, -1.2, 1.5);
  plan.quadraticCurveTo(1.6, 1.55, 3.4, 0.9);
  plan.quadraticCurveTo(4.6, 0.42, 5.0, 0);
  plan.quadraticCurveTo(4.6, -0.42, 3.4, -0.9);
  plan.quadraticCurveTo(1.6, -1.55, -1.2, -1.5);
  plan.quadraticCurveTo(-3.2, -1.35, -4.0, 0);
  const HULL_D = 1.2;
  const hullGeo = new THREE.ExtrudeGeometry(plan, { depth: HULL_D, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 3, curveSegments: 18 });
  hullGeo.rotateX(-Math.PI / 2);
  hullGeo.translate(0, -HULL_D, 0); // hang the extrusion below the sheer line
  {
    // taper the bottom to a keel and lift the bow
    const p = hullGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      const x = p.getX(i);
      const k = Math.max(0, Math.min(1, -y / HULL_D));
      p.setX(i, x * (1 - k * 0.4));
      p.setZ(i, p.getZ(i) * (1 - k * 0.34));
      if (y > -0.06) p.setY(i, y + Math.max(0, x) * 0.05); // sheer rises toward the bow
    }
    hullGeo.computeVertexNormals();
  }
  const hull = new THREE.Mesh(hullGeo, mat(0xffffff, { map: texWood(0x6a4a2c, 2, [1, 1], 6), roughness: 0.82, side: THREE.DoubleSide }));
  hull.position.y = 0.6;
  hull.castShadow = hull.receiveShadow = true;
  boat.add(hull);
  // gunwale strip, following the sheer line
  {
    const pts = plan.getPoints(72).map((p) => new THREE.Vector3(p.x * 0.99, Math.max(0, p.x) * 0.05, p.y * 0.99));
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.055, 6, true);
    const gw = new THREE.Mesh(g, M.walnut());
    gw.position.y = 0.6;
    boat.add(gw);
  }
  const deck = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 2.35), mat(0x9b7a4c, { roughness: 0.9 }));
  deck.rotation.x = -Math.PI / 2;
  deck.position.set(0.15, 0.57, 0);
  boat.add(deck);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 4.6, 10), M.walnut());
  mast.position.set(-0.8, 2.9, 0);
  mast.castShadow = true;
  boat.add(mast);
  // a lateen yard, hauled up at an angle: the classic Aegean sponge boat rig
  const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 5.4, 8), M.walnut());
  yard.position.set(0.38, 3.95, 0.1);
  yard.rotation.z = -0.62;
  yard.castShadow = true;
  boat.add(yard);
  // the sail: a curved sheet of canvas between yard and deck (not a flat card)
  const sailShape = new THREE.Shape();
  sailShape.moveTo(-3.4, 0);
  sailShape.quadraticCurveTo(0.4, -0.9, 3.1, -0.1);
  sailShape.lineTo(2.4, -4.1);
  sailShape.quadraticCurveTo(-0.2, -4.7, -2.5, -4.0);
  sailShape.lineTo(-3.4, 0);
  const sailGeo = new THREE.ShapeGeometry(sailShape, 14);
  {
    // belly the canvas out of plane so it reads as cloth under wind
    const p = sailGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i);
      const bx = Math.max(0, 1 - Math.abs(x + 0.2) / 3.4);
      const by = Math.max(0, 1 - Math.abs(y + 2) / 2.4);
      p.setZ(i, bx * by * 1.35);
    }
    sailGeo.computeVertexNormals();
  }
  const sailTex = drawTex(256, 256, (c, w, h) => {
    c.fillStyle = "#e6dcc4";
    c.fillRect(0, 0, w, h);
    const r = rng(7);
    c.globalAlpha = 0.12;
    for (let i = 0; i < 1200; i++) {
      c.fillStyle = r() > 0.5 ? "#b8a888" : "#fff8e8";
      c.fillRect(r() * w, r() * h, 3, 2);
    }
    c.globalAlpha = 0.35;
    c.strokeStyle = "#a89878";
    c.lineWidth = 1.5;
    for (let i = 0; i < 10; i++) {
      c.beginPath();
      c.moveTo(0, (i * h) / 9);
      c.lineTo(w, (i * h) / 9 + 6);
      c.stroke();
    }
    // seams and a patch
    c.globalAlpha = 0.5;
    c.lineWidth = 2.5;
    for (let i = 1; i < 5; i++) {
      c.beginPath();
      c.moveTo((i * w) / 5, 0);
      c.lineTo((i * w) / 5 + 8, h);
      c.stroke();
    }
    c.fillStyle = "#c9b798";
    c.globalAlpha = 0.8;
    c.fillRect(w * 0.55, h * 0.6, 46, 40);
  });
  const sail = new THREE.Mesh(sailGeo, mat(0xffffff, { map: sailTex, side: THREE.DoubleSide, roughness: 0.96 }));
  sail.position.set(0.5, 3.9, 0.1);
  sail.rotation.z = -0.62;
  sail.scale.setScalar(0.82);
  sail.rotation.x = 0.06;
  sail.rotation.y = 0.1;
  sail.castShadow = true;
  boat.add(sail);
  // sheets and stays
  const lineM = mat(0x6a5a44, { roughness: 0.9 });
  const stay = (a: THREE.Vector3, b: THREE.Vector3, r = 0.014) => {
    const d = a.distanceTo(b);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d, 4), lineM);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.lookAt(b);
    m.rotateX(Math.PI / 2);
    boat.add(m);
  };
  stay(new THREE.Vector3(-0.8, 4.9, 0), new THREE.Vector3(3.6, 0.6, 0));
  stay(new THREE.Vector3(-0.8, 4.9, 0), new THREE.Vector3(-3.2, 0.62, 0));
  stay(new THREE.Vector3(3.0, 2.6, 0.1), new THREE.Vector3(3.6, 0.6, 0.1), 0.01);
  stay(new THREE.Vector3(-2.4, 2.9, 0.1), new THREE.Vector3(-3.2, 0.62, 0.1), 0.01);
  const pump = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.6, 14), M.bronze(3, 0.2));
  pump.position.set(1.5, 0.9, 0.2);
  boat.add(pump);
  // crates of sponges on the deck
  for (let i = 0; i < 3; i++) {
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.45, 0.6), mat(0x8a6a44, { roughness: 0.95 }));
    crate.position.set(-2.2 + i * 1.0, 0.76, -0.5 + (i % 2) * 0.3);
    crate.rotation.y = i * 0.4;
    boat.add(crate);
  }
  const crew: ReturnType<typeof makePerson>[] = [];
  for (let i = 0; i < 3; i++) {
    const p = makePerson({ tunic: [0xe8dcc0, 0x7a8ca8, 0xb5754a][i], hair: 0x2a1c14, lod: 0, skin: 0xb9805a, hat: i === 1 ? "cap" : "none", beard: i === 0 });
    p.group.position.set(-0.4 + i * 1.0, 0.58, 0.3 - (i % 2) * 0.6);
    p.group.rotation.y = i * 1.1;
    boat.add(p.group);
    crew.push(p);
  }
  for (const [bx, bz, br] of [[-46, -170, 0.4], [58, -140, 0.3], [-96, -210, 0.6], [-150, -120, 0.9], [120, -190, 0.2]] as const) {
    const far = boat.clone(true);
    far.position.set(bx, -0.45, bz);
    far.rotation.y = br;
    far.scale.setScalar(0.8);
    scene.add(far);
  }
  // foam collar + wake so the hull reads as *in* the water
  const foamTex = drawTex(128, 128, (c, w, h) => {
    const im = c.createImageData(w, h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const d = Math.hypot(x / w - 0.5, y / h - 0.5) * 2;
        const n = fbm(x / 9, y / 9, 3, 3);
        const a = clamp((1 - d) * (0.35 + n * 0.9), 0, 1) ** 2;
        im.data[i] = im.data[i + 1] = im.data[i + 2] = 255;
        im.data[i + 3] = a * 255;
      }
    c.putImageData(im, 0, 0);
  }, false);
  const foamM = new THREE.MeshBasicMaterial({ map: foamTex, transparent: true, opacity: 0.55, depthWrite: false });
  const collar = new THREE.Mesh(new THREE.PlaneGeometry(11, 5.4), foamM);
  collar.rotation.x = -Math.PI / 2;
  collar.position.y = 0.03;
  boat.add(collar);
  const wake = new THREE.Mesh(new THREE.PlaneGeometry(16, 4.6), foamM.clone());
  wake.rotation.x = -Math.PI / 2;
  wake.position.set(-9, 0.02, 0);
  wake.material.opacity = 0.3;
  boat.add(wake);

  boat.position.set(0.5, 0, -38);
  boat.rotation.y = 0.5;
  shadowAll(boat);
  scene.add(boat);

  // seabed set dressing
  const bedY = SEA.bed;
  const wreck = new THREE.Group();
  const plank = mat(0xffffff, { map: texWood(0x4a3a2a, 3, [1, 1], 3), roughness: 1 });
  const keel = new THREE.Mesh(new THREE.BoxGeometry(11, 0.3, 0.4), plank);
  keel.position.set(0, 0.2, 0);
  wreck.add(keel);
  for (let i = 0; i < 14; i++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(1.8 - Math.abs(i - 6) * 0.07, 0.07, 6, 18, Math.PI * 0.9), plank);
    rib.position.set(-5 + i * 0.78, 0.25, 0);
    rib.rotation.set(0, Math.PI / 2, Math.PI * 0.05 + (i % 3) * 0.04);
    wreck.add(rib);
  }
  for (let i = 0; i < 9; i++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(1.8 + (i % 3) * 0.6, 0.06, 0.24), plank);
    p.position.set(-4 + i * 1.1, 0.1 + (i % 2) * 0.1, 0.6 * Math.sin(i * 2.3));
    p.rotation.set(0.2 * Math.sin(i), i * 0.7, 0.1);
    wreck.add(p);
  }
  wreck.position.set(-2.5, bedY + 0.2, -35);
  wreck.rotation.y = 0.3;
  shadowAll(wreck);
  scene.add(wreck);
  const rr = rng(5);
  for (let i = 0; i < 28; i++) {
    const a = makeAmphora(0.75 + rr() * 0.25, [0xa05a30, 0x8a5a38, 0xb06a3c][i % 3], i);
    a.position.set(-5 + rr() * 9, bedY + 0.1 + rr() * 0.08, -37 + rr() * 8);
    a.rotation.set((rr() - 0.5) * 1.8 + (rr() > 0.5 ? Math.PI / 2 : 0), rr() * 6, (rr() - 0.5) * 1.2);
    // algae-darken
    a.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && m.material instanceof THREE.MeshStandardMaterial) {
        const cm = m.material.clone();
        cm.color.multiplyScalar(0.55).lerp(new THREE.Color(0x3c5a40), 0.25);
        m.material = cm;
      }
    });
    scene.add(a);
  }
  for (let i = 0; i < 26; i++) {
    const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3 + rr() * 0.9, 0), mat(0xffffff, { map: texRock(0x77806e, i, [1, 1]), roughness: 1 }));
    rk.position.set(-14 + rr() * 28, bedY + 0.1, -44 + rr() * 22);
    rk.scale.y = 0.55;
    rk.rotation.set(rr() * 3, rr() * 3, rr() * 3);
    rk.castShadow = rk.receiveShadow = true;
    scene.add(rk);
  }
  // marble statue fragments
  for (let i = 0; i < 4; i++) {
    const m = mat(0xd8d4c4, { roughness: 0.75 });
    const g = new THREE.Group();
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.9, 12), m);
    torso.rotation.z = Math.PI / 2;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), m);
    head.position.x = 0.62;
    g.add(torso, head);
    g.position.set(2 + i * 1.6, bedY + 0.25, -39 + (i % 2) * 2);
    g.rotation.y = i;
    g.traverse((o) => {
      const mm = o as THREE.Mesh;
      if (mm.isMesh) mm.castShadow = true;
    });
    scene.add(g);
  }
  // the corroded lump of bronze
  const lumpG = new THREE.IcosahedronGeometry(0.2, 3);
  {
    const p = lumpG.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      const n = 1 + (fbm(x * 9 + 3, y * 9 + z * 5, 4, 4) - 0.5) * 0.7;
      p.setXYZ(i, x * n * 1.35, y * n * 0.7, z * n);
    }
    lumpG.computeVertexNormals();
  }
  const lump = new THREE.Mesh(lumpG, new THREE.MeshStandardMaterial({ color: 0x6f7b62, roughness: 0.92, metalness: 0.25, map: texRock(0x6b7a5a, 9, [2, 2]) }));
  lump.position.copy(SEA.lump);
  lump.castShadow = true;
  scene.add(lump);
  const glint = glowSprite(0xffd890, 0.6, 0);
  glint.position.copy(SEA.lump).add(new THREE.Vector3(0.05, 0.12, 0.12));
  scene.add(glint);
  // sponge diver (1900 hard-hat suit)
  const diver = new THREE.Group();
  const suit = mat(0x6d6a50, { roughness: 0.95 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.85, 16), suit);
  body.position.y = 0.95;
  const legsG = [-1, 1].map((s) => {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.6, 10), suit);
    l.position.set(s * 0.11, 0.35, 0);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.34), mat(0x3b2a1a, { roughness: 0.8, metalness: 0.4 }));
    boot.position.set(s * 0.11, 0.05, 0.07);
    diver.add(l, boot);
    return l;
  });
  void legsG;
  const breast = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.27, 0.12, 20), M.brassClean());
  breast.position.y = 1.4;
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.21, 24, 18), M.brassClean());
  helmet.position.y = 1.62;
  const ports = [0, -0.7, 0.7].map((a) => {
    const pt = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.04, 16), new THREE.MeshStandardMaterial({ color: 0x182a30, roughness: 0.1, metalness: 0.6 }));
    pt.position.set(Math.sin(a) * 0.2, 1.64, Math.cos(a) * 0.2);
    pt.rotation.x = Math.PI / 2;
    pt.rotation.z = -a;
    pt.lookAt(pt.position.clone().multiplyScalar(2).setY(1.64));
    pt.rotateX(Math.PI / 2);
    return pt;
  });
  const armsM = [-1, 1].map((s) => {
    const a = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.55, 10), suit);
    a.position.set(s * 0.3, 1.1, 0.05);
    a.rotation.z = s * 0.25;
    return a;
  });
  diver.add(body, breast, helmet, ...ports, ...armsM);
  // air hose to the boat
  const hoseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.9, -0.2),
    new THREE.Vector3(-0.6, 3.5, -1.5),
    new THREE.Vector3(-3.5, 14, -6),
    new THREE.Vector3(-2.5, 24, -7),
    new THREE.Vector3(-1.0, 29.7, -6.5),
  ]);
  const hose = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 60, 0.035, 8), mat(0x1c1a14, { roughness: 0.7 }));
  diver.add(hose);
  diver.position.copy(SEA.diver).setY(bedY - 0.0 + 0.0);
  diver.position.x = 1.0;
  diver.position.z = -33.2;
  diver.position.y = bedY;
  shadowAll(diver);
  scene.add(diver);
  // bubbles
  const nB = 70;
  const bpos = new Float32Array(nB * 3);
  const bgeo = new THREE.BufferGeometry();
  bgeo.setAttribute("position", new THREE.BufferAttribute(bpos, 3));
  const bubbles = new THREE.Points(bgeo, new THREE.PointsMaterial({ color: 0xcfeaf2, size: 0.09, transparent: true, opacity: 0.7, depthWrite: false, sizeAttenuation: true, map: (glowSprite(0xffffff, 1).material as THREE.SpriteMaterial).map }));
  bubbles.frustumCulled = false;
  scene.add(bubbles);
  // underwater plankton + shafts
  const dust = makeDust(260, new THREE.Vector3(24, 14, 24), new THREE.Vector3(0, -22, -33), 0.05, 0xcdebf0, 0.4, 0.2, 3);
  scene.add(dust.points);
  const shafts: THREE.Mesh[] = [];
  for (let i = 0; i < 9; i++) {
    const s = makeShaft(34, 0.4 + (i % 3) * 0.2, 2.2 + (i % 4) * 0.5, 0xc0f4ff, 0.2);
    s.position.set(-9 + i * 2.6, -0.2, -40 + (i % 3) * 5);
    s.rotation.z = 0.28;
    scene.add(s);
    shafts.push(s);
  }
  const sun = new THREE.DirectionalLight(0xffe8c0, 3.6);
  sun.position.set(25, 30, -20);
  sun.target.position.set(0, -10, -35);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = -22;
  sc.right = 22;
  sc.top = 22;
  sc.bottom = -22;
  sc.far = 120;
  sun.shadow.bias = -0.0005;
  scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight(0xcfe0ff, 0x8a7a58, 0.6);
  scene.add(hemi);
  const lampL = new THREE.PointLight(0xfff0c8, 0, 12, 2);
  scene.add(lampL);

  const uw = { bg: new THREE.Color(0x0b5f74), fog: new THREE.Fog(0x0b5f74, 0.5, 44) };
  return {
    scene,
    update(t, cam) {
      sky.u.uTime.value = t;
      sky.mesh.position.copy(cam.position);
      nTex.offset.set(t * 0.002, t * 0.0015);
      const under = cam.position.y < 0.0;
      const depthK = clamp(-cam.position.y / 30);
      if (under) {
        scene.background = uw.bg;
        uw.fog.color.setHex(0x0b6a80).lerp(new THREE.Color(0x03222c), depthK * 0.75);
        uw.bg.copy(uw.fog.color);
        uw.fog.far = lerp(52, 30, depthK);
        scene.fog = uw.fog;
        sky.mesh.visible = false;
        hemi.color.setHex(0x8fd8ee);
        hemi.intensity = lerp(0.9, 0.55, depthK);
        sun.color.setHex(0xbfeaff);
        sun.intensity = lerp(3.0, 1.3, depthK);
      } else {
        scene.background = null as unknown as THREE.Color;
        scene.fog = fogAbove;
        sky.mesh.visible = true;
        hemi.color.setHex(0xcfe0ff);
        hemi.intensity = 0.6;
        sun.color.setHex(0xffe8c0);
        sun.intensity = 3.6;
      }
      shafts.forEach((s, i) => {
        s.visible = under;
        s.rotation.z = 0.28 + Math.sin(t * 0.4 + i) * 0.03;
        s.children.forEach((c) => (((c as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.16 * (1 - depthK * 0.6)));
      });
      water.position.y = Math.sin(t * 0.8) * 0.04;
      boat.position.y = Math.sin(t * 0.9) * 0.07;
      boat.rotation.z = Math.sin(t * 0.7) * 0.03;
      crew.forEach((c, i) => {
        c.idle(t + i);
        c.armR.s.rotation.x = -0.4 + Math.sin(t * 2 + i) * 0.4;
      });
      for (let i = 0; i < nB; i++) {
        const k = (t * (0.5 + (i % 5) * 0.1) + i * 0.137) % 1;
        bpos[i * 3] = diver.position.x + Math.sin(i * 12.3 + t) * 0.15 * (1 + k * 2);
        bpos[i * 3 + 1] = bedY + 1.8 + k * 30;
        bpos[i * 3 + 2] = diver.position.z + Math.cos(i * 7.7 + t * 0.8) * 0.15 * (1 + k * 2);
      }
      bgeo.attributes.position.needsUpdate = true;
      diver.rotation.y = 0.6 + Math.sin(t * 0.3) * 0.1;
      diver.position.y = bedY + Math.max(0, Math.sin(t * 1.4)) * 0.03;
      // glint on the lump as the camera arrives
      const g = sstep(88.4, 89.6, t);
      glint.material.opacity = g * (0.65 + 0.3 * Math.sin(t * 9));
      lampL.position.copy(SEA.lump).add(new THREE.Vector3(0.1, 0.7, 0.9));
      lampL.intensity = g * 7;
      dust.update(t);
    },
  };
}
