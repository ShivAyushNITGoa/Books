/**
 * The machines the narration names, built as working rigs rather than props.
 *
 * Every rig exposes `update(t)` so the director can cue it and the viewer can see
 * the mechanism do its job: rods slide, wheels carry, numera wheels rotate, cards
 * lift hooks, tubes switch, relays clack. Nothing here animates decoratively.
 */
import * as THREE from "three";
import { drawTex, texPlain, texGlow } from "./tex";
import { mat, rng, clamp, lerp, easeInOut, sstep } from "./util";
import { M, gearGeometry } from "./assets";
import { MAT } from "./kit";

/* ------------------------------------------------------------------ */
/* Napier's bones                                                      */
/* ------------------------------------------------------------------ */
export function makeNapiersBones() {
  const g = new THREE.Group();
  const r = rng(12);
  // a set of square-section rods in a wooden case
  const caseM = MAT.timber(0x5a3c26, 4);
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.26), caseM);
  box.position.y = 0.025;
  box.receiveShadow = true;
  g.add(box);
  for (const sz of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.02), caseM);
    w.position.set(0, 0.052, sz * 0.12);
    g.add(w);
  }
  const tex = drawTex(64, 512, (c, w, h) => {
    c.fillStyle = "#e6d6ac";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#241a10";
    c.font = "bold 52px Georgia, serif";
    c.textAlign = "center";
    for (let row = 0; row < 9; row++) {
      const n = Math.floor(r() * 10);
      c.fillText(String(n), w / 2, 62 + row * 52);
    }
    c.strokeStyle = "#8a7a54";
    c.lineWidth = 2;
    for (let row = 1; row < 9; row++) {
      c.beginPath();
      c.moveTo(0, row * 52 + 10);
      c.lineTo(w, row * 52 + 10);
      c.stroke();
    }
  });
  const rodM = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 });
  const ivory = new THREE.MeshStandardMaterial({ color: 0xe8dcb8, roughness: 0.55 });
  const rods: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const rod = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.036, 0.235), i % 2 ? rodM : ivory);
    rod.position.set(-0.14 + i * 0.055, 0.075, 0);
    rod.rotation.y = (r() - 0.5) * 0.04;
    rod.castShadow = rod.receiveShadow = true;
    g.add(rod);
    rods.push(rod);
  }
  return {
    group: g,
    /** slide bones out of the case and back */
    update(t: number) {
      rods.forEach((rd, i) => {
        const p = Math.sin(t * 0.8 + i * 0.7) * 0.5 + 0.5;
        rd.position.z = -0.02 + p * 0.1;
        rd.position.y = 0.075 + p * 0.006;
      });
    },
  };
}

/* ------------------------------------------------------------------ */
/* Slide rule                                                          */
/* ------------------------------------------------------------------ */
export function makeSlideRule(len = 0.6) {
  const g = new THREE.Group();
  const bodyM = MAT.timber(0xc4a878, 4);
  const scaleTex = (n: number, log: boolean) =>
    drawTex(1024, 64, (c, w, h) => {
      c.fillStyle = "#e8dcc0";
      c.fillRect(0, 0, w, h);
      c.strokeStyle = "#3a2a1a";
      c.fillStyle = "#3a2a1a";
      c.font = "20px Georgia, serif";
      for (let i = 1; i <= n; i++) {
        const x = log ? (Math.log10(i) / Math.log10(n)) * w : ((i - 1) / (n - 1)) * w;
        c.lineWidth = i % 10 === 0 ? 2.5 : 1;
        const hh = i % 10 === 0 ? 26 : i % 5 === 0 ? 18 : 11;
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x, hh);
        c.stroke();
        if (i % 10 === 0 && i < 100) c.fillText(String(i / 10), x + 4, 44);
      }
    });
  const base = new THREE.Mesh(new THREE.BoxGeometry(len, 0.014, 0.05), bodyM);
  g.add(base);
  const stock = new THREE.Mesh(new THREE.BoxGeometry(len, 0.012, 0.036), new THREE.MeshStandardMaterial({ map: scaleTex(100, true), roughness: 0.6 }));
  stock.position.set(0, 0.014, -0.006);
  g.add(stock);
  const slide = new THREE.Mesh(new THREE.BoxGeometry(len * 0.98, 0.012, 0.032), new THREE.MeshStandardMaterial({ map: scaleTex(100, true), roughness: 0.6 }));
  slide.position.set(0, 0.026, 0.004);
  slide.castShadow = true;
  g.add(slide);
  const cursor = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.045, 0.06), MAT.glass(0.35));
  const cursorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.05, 0.064), MAT.brass());
  cursorFrame.position.y = 0.02;
  g.add(cursorFrame, cursor);
  cursor.position.y = 0.02;
  // a second rule and pencil as set dressing handled by the world
  return {
    group: g,
    update(t: number) {
      slide.position.x = Math.sin(t * 0.7) * len * 0.16;
      cursor.position.x = Math.sin(t * 0.45 + 1) * len * 0.3;
      cursorFrame.position.x = cursor.position.x;
    },
  };
}

/* ------------------------------------------------------------------ */
/* Pascaline                                                           */
/* ------------------------------------------------------------------ */
export function makePascaline() {
  const g = new THREE.Group();
  const brass = M.brassClean();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, 0.28), MAT.timber(0x4a2f1e, 3));
  body.position.y = 0.045;
  body.castShadow = body.receiveShadow = true;
  g.add(body);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.006, 0.26), brass);
  plate.position.y = 0.092;
  g.add(plate);
  const wheels: THREE.Group[] = [];
  const drumTex = drawTex(512, 128, (c, w, h) => {
    c.fillStyle = "#d8c79a";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#20160c";
    c.font = "bold 76px Georgia, serif";
    c.textAlign = "center";
    for (let i = 0; i < 10; i++) c.fillText(String(i), 26 + i * 51, 92);
    c.strokeStyle = "#6a5a3a";
    for (let i = 0; i < 10; i++) {
      c.beginPath();
      c.moveTo(51 * i, 0);
      c.lineTo(51 * i, h);
      c.stroke();
    }
  });
  const drumM = new THREE.MeshStandardMaterial({ map: drumTex, roughness: 0.55, metalness: 0.2 });
  for (let i = 0; i < 6; i++) {
    const wg = new THREE.Group();
    wg.position.set(-0.15 + i * 0.06, 0.105, 0);
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.055, 20), drumM);
    drum.rotation.z = Math.PI / 2;
    wg.add(drum);
    for (const sx of [-1, 1]) {
      const side = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.004, 20), brass);
      side.rotation.z = Math.PI / 2;
      side.position.x = sx * 0.029;
      wg.add(side);
    }
    // spoke knob
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.05, 8), brass);
    knob.position.set(0.022, 0, 0.03);
    wg.add(knob);
    const knob2 = knob.clone();
    knob2.position.set(0.022, 0, -0.03);
    wg.add(knob2);
    g.add(wg);
    wheels.push(wg);
  }
  // carry lever plate
  const lever = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.004, 0.06), brass);
  lever.position.set(0, 0.096, 0.09);
  g.add(lever);
  return {
    group: g,
    wheels,
    /** carry ripple: wheel i spins 1/10 as the wheel below passes 9→0 */
    update(t: number, value = 0) {
      const digits = Array.from({ length: 6 }, (_, i) => Math.floor(value / 10 ** i) % 10);
      wheels.forEach((w, i) => {
        const target = -digits[i] * (Math.PI * 2 / 10) + Math.PI + Math.sin(t * 0.2 + i) * 0.002;
        w.rotation.x = lerp(w.rotation.x, target, 0.1);
      });
    },
  };
}

/* ------------------------------------------------------------------ */
/* Leibniz stepped drum calculator                                     */
/* ------------------------------------------------------------------ */
export function makeLeibnizDrum() {
  const g = new THREE.Group();
  const brass = M.brassClean();
  const ir = MAT.iron();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.32), MAT.timber(0x3f2a1c, 5));
  base.position.y = 0.03;
  g.add(base);
  const drums: THREE.Group[] = [];
  for (let i = 0; i < 8; i++) {
    const dg = new THREE.Group();
    dg.position.set(-0.2 + i * 0.055, 0.13, 0);
    // stepped drum: 9 steps of increasing radius, machined
    for (let s = 0; s < 9; s++) {
      const rad = 0.012 + s * 0.0022;
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, 0.04, 14, 1, false, (s / 9) * Math.PI * 2, (Math.PI * 2) / 9), brass);
      seg.rotation.z = Math.PI / 2;
      dg.add(seg);
    }
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.07, 10), ir);
    axle.rotation.z = Math.PI / 2;
    dg.add(axle);
    g.add(dg);
    drums.push(dg);
  }
  // crank
  const crank = new THREE.Group();
  crank.position.set(0.26, 0.13, 0);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.12, 8), ir);
  shaft.rotation.z = Math.PI / 2;
  crank.add(shaft);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.09, 0.012), brass);
  arm.position.set(0.06, 0.04, 0);
  crank.add(arm);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.05, 10), MAT.timber(0x3a2418, 2));
  handle.rotation.x = Math.PI / 2;
  handle.position.set(0.06, 0.085, 0.02);
  crank.add(handle);
  g.add(crank);
  const resultWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 24), brass);
  resultWheel.rotation.z = Math.PI / 2;
  resultWheel.position.set(0, 0.13, 0.14);
  g.add(resultWheel);
  return {
    group: g,
    update(t: number) {
      const turn = t * 0.55;
      crank.rotation.x = turn;
      drums.forEach((d, i) => {
        const spinning = Math.max(0, Math.sin(turn - i * 0.35));
        d.rotation.x = turn * (i % 3 === 0 ? 1 : 0.999) + spinning * 0.4;
        d.position.y = 0.13 + (1 - Math.cos(turn * 2 + i)) * 0.0015; // the drum mesh breathes as it turns
      });
      resultWheel.rotation.x = -turn * 2;
    },
  };
}

/* ------------------------------------------------------------------ */
/* Jacquard loom                                                       */
/* ------------------------------------------------------------------ */
export interface Loom {
  group: THREE.Group;
  update(t: number, progress?: number): void;
}

/**
 * A drawloom with the punched-card chain (a loop of cards laced end to end),
 * hooks and cords lifting the warp, the reed beating, and woven cloth appearing.
 */
export function makeJacquardLoom(): Loom {
  const g = new THREE.Group();
  const timber = MAT.timber(0x5a3c24, 6);
  const timber2 = MAT.timber(0x37241a, 8);
  const ir = MAT.iron();
  const brass = M.brassClean();

  // frame: four uprights and a top box
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.13, 2.6, 0.13), timber2);
    p.position.set(sx * 0.9, 1.3, sz * 0.75);
    p.castShadow = true;
    g.add(p);
  }
  for (const y of [0.5, 1.5, 2.55]) {
    for (const sz of [-1, 1]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.1, 0.1), timber);
      b.position.set(0, y, sz * 0.75);
      b.castShadow = true;
      g.add(b);
    }
  }
  // the Jacquard head: a big box of hooks and needles at the top
  const head = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 0.42), timber);
  head.position.set(0, 2.2, -0.25);
  head.castShadow = true;
  g.add(head);
  const headPlate = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.36, 0.04), MAT.ironPainted(0x33403a));
  headPlate.position.set(0, 2.2, -0.47);
  g.add(headPlate);
  // needle board: rows of small brass eyelets
  const needleGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.06, 8);
  const needles: THREE.Mesh[] = [];
  for (let y = 0; y < 5; y++)
    for (let x = 0; x < 16; x++) {
      const n = new THREE.Mesh(needleGeo, brass);
      n.rotation.x = Math.PI / 2;
      n.position.set(-0.66 + x * 0.088, 2.06 + y * 0.055, -0.5);
      g.add(n);
      needles.push(n);
    }

  // hanging hooks: long thin rods from the head to the hedges
  const hooks: THREE.Mesh[] = [];
  for (let i = 0; i < 32; i++) {
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1.25, 5), ir);
    const x = -0.7 + (i % 16) * 0.09;
    const z = -0.14 + Math.floor(i / 16) * 0.1;
    h.position.set(x, 1.55, z);
    h.userData.baseY = 1.55;
    g.add(h);
    hooks.push(h);
  }
  // the chain of punched cards: a loop going up over a prism and back down
  const cardMat = new THREE.MeshStandardMaterial({ map: texPlain(0xd9c69a, 5, [2, 2], 0.12), roughness: 0.9 });
  const cards: THREE.Mesh[] = [];
  const CARD_N = 22;
  for (let i = 0; i < CARD_N; i++) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.44, 0.006), cardMat);
    // holes
    const holeTex = drawTex(128, 160, (cx, w, h) => {
      cx.fillStyle = "#d9c69a";
      cx.fillRect(0, 0, w, h);
      cx.fillStyle = "#241a10";
      const r = rng(i * 7 + 3);
      for (let col = 0; col < 8; col++)
        for (let row = 0; row < 9; row++) if (r() > 0.62) cx.beginPath(), cx.arc(12 + col * 15, 14 + row * 16, 4.2, 0, Math.PI * 2), cx.fill();
      cx.strokeStyle = "#a08a5a";
      cx.lineWidth = 2;
      cx.strokeRect(2, 2, w - 4, h - 4);
    });
    c.material = new THREE.MeshStandardMaterial({ map: holeTex, roughness: 0.88 });
    c.castShadow = true;
    g.add(c);
    cards.push(c);
  }
  // cloth beam and woven cloth
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.75, 20), timber);
  beam.rotation.z = Math.PI / 2;
  beam.position.set(0, 0.62, 0.5);
  g.add(beam);
  const clothTex = drawTex(512, 512, (c, w, h) => {
    c.fillStyle = "#8a2f28";
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) {
      c.fillStyle = y % 8 ? "#9c3a30" : "#7a2822";
      c.fillRect(0, y, w, 2);
    }
    c.globalAlpha = 0.9;
    for (let i = 0; i < 8; i++) {
      c.fillStyle = i % 2 ? "#e0c070" : "#2a4a6a";
      c.fillRect(20 + i * 62, 120, 26, 300);
    }
  });
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.1, 1, 8), new THREE.MeshStandardMaterial({ map: clothTex, roughness: 0.92, side: THREE.DoubleSide }));
  cloth.rotation.x = -Math.PI / 2 - 0.22;
  cloth.position.set(0, 0.72, 0.02);
  g.add(cloth);
  // warp threads fanning from the beam up to the hedges
  const warpN = 90;
  const warpPts: number[] = [];
  for (let i = 0; i < warpN; i++) {
    const x = -0.78 + (i / (warpN - 1)) * 1.56;
    warpPts.push(x, 0.64, 0.5, x, 1.05, -0.02, x, 1.6, -0.1);
  }
  const warpGeo = new THREE.BufferGeometry();
  warpGeo.setAttribute("position", new THREE.Float32BufferAttribute(warpPts, 3));
  const warp = new THREE.LineSegments(warpGeo, new THREE.LineBasicMaterial({ color: 0xe8dcc0, transparent: true, opacity: 0.55 }));
  g.add(warp);
  // reed / batten that beats
  const reed = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.1, 0.06), timber);
  reed.position.set(0, 1.12, 0.22);
  g.add(reed);
  // treadles
  for (let i = 0; i < 6; i++) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.03, 0.1), timber);
    t.position.set(0, 0.12, 0.2 + i * 0.09);
    t.rotation.x = 0.12;
    g.add(t);
  }
  // lantern + side stool
  const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.16), MAT.emissive(0xffc070, 1.4));
  lantern.position.set(1.15, 1.62, 0.4);
  g.add(lantern);

  const cardLoop = (u: number, out: THREE.Vector3) => {
    // rectangular loop: front-down, over the top, back-up, under the bottom
    const w = 0.42,
      h = 1.05,
      cy = 1.65;
    const per = 2 * (w + h);
    let d = ((u % 1) + 1) % 1 * per;
    if (d < h) {
      out.set(w / 2, cy + h / 2 - d, -0.62);
    } else if ((d -= h) < w) {
      out.set(w / 2 - d, cy + h / 2, -0.62);
    } else if ((d -= w) < h) {
      out.set(-w / 2, cy + h / 2 - d, -0.62);
    } else {
      d -= h;
      out.set(-w / 2 + d, cy - h / 2, -0.62);
    }
    // pull the chain slightly forward so it clears the head box
    out.z += Math.sin((u % 1) * Math.PI * 2) * 0.02;
    return out;
  };
  const tmp = new THREE.Vector3();
  const hooksUp = new Float32Array(32);

  return {
    group: g,
    update(t: number, progress = 1) {
      // the card chain advances: one card per beat
      const speed = 0.11;
      for (let i = 0; i < CARD_N; i++) {
        const c = cards[i];
        cardLoop((i / CARD_N + t * speed) % 1, tmp);
        c.position.copy(tmp);
        c.position.y = tmp.y;
        // tangent orientation
        const nxt = cardLoop((i / CARD_N + t * speed + 0.004) % 1, new THREE.Vector3());
        c.lookAt(nxt.x, tmp.y + (nxt.y - tmp.y), nxt.z);
        c.rotateX(Math.PI / 2);
      }
      // the pattern: which hooks lift, driven by a periodic pattern that matches the "card"
      const beat = Math.floor(t * 2.2);
      for (let i = 0; i < hooks.length; i++) {
        const on = (Math.sin(i * 1.7 + beat * 0.9) > 0.15 ? 1 : 0) * progress;
        hooksUp[i] = lerp(hooksUp[i], on, 0.18);
        hooks[i].position.y = (hooks[i].userData.baseY as number) + hooksUp[i] * 0.05;
      }
      // reed beats twice per second
      const b = Math.sin(t * 4.4);
      reed.position.z = 0.22 + Math.max(0, b) * 0.08;
      // cloth grows
      cloth.scale.z = clamp(progress, 0.05, 1);
      cloth.position.z = 0.02 + (1 - clamp(progress, 0, 1)) * 0.4;
      // needles flick as their hook lifts
      needles.forEach((n, i) => {
        n.position.z = -0.5 + ((i * 7 + beat) % 11) * 0.002;
      });
    },
  };
}

/* ------------------------------------------------------------------ */
/* Babbage's Difference Engine                                         */
/* ------------------------------------------------------------------ */
export function makeDifferenceEngine(columns = 7) {
  const g = new THREE.Group();
  const brassM = M.brassClean();
  const steel = MAT.steel();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(columns * 0.22 + 0.2, 0.08, 0.5), MAT.timber(0x2e2016, 4));
  frame.position.y = 0.04;
  g.add(frame);
  // two end standards and a top rail: the "great" machine silhouette
  for (const sx of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.5, 0.44), MAT.ironPainted(0x2c3a34));
    p.position.set(sx * (columns * 0.11 + 0.16), 0.79, 0);
    p.castShadow = true;
    g.add(p);
  }
  const rail = new THREE.Mesh(new THREE.BoxGeometry(columns * 0.22 + 0.5, 0.1, 0.3), MAT.ironPainted(0x2c3a34));
  rail.position.y = 1.5;
  g.add(rail);
  // figure wheels per column, stacked in two tiers
  const wheels: { g: THREE.Group; col: number; tier: number }[] = [];
  const digitTex = drawTex(512, 96, (c, w, h) => {
    c.fillStyle = "#d9c9a0";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#20160c";
    c.font = "bold 62px Georgia, serif";
    c.textAlign = "center";
    for (let i = 0; i < 10; i++) c.fillText(String(i), 26 + i * 51, 76);
  });
  const wheelMat = new THREE.MeshStandardMaterial({ map: digitTex, roughness: 0.45, metalness: 0.35 });
  const sectorGear = gearGeometry(20, 0.0016, 0.012, 0.008, 4, 40);
  for (let c = 0; c < columns; c++) {
    for (let tier = 0; tier < 2; tier++) {
      const wg = new THREE.Group();
      wg.position.set(-(columns - 1) * 0.11 + c * 0.22, 0.55 + tier * 0.5, 0);
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 24), wheelMat);
      drum.rotation.z = Math.PI / 2;
      wg.add(drum);
      const gear = new THREE.Mesh(sectorGear, brassM);
      gear.rotation.y = Math.PI / 2;
      gear.position.x = 0.045;
      gear.scale.setScalar(1.0);
      wg.add(gear);
      const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.14, 8), steel);
      axle.rotation.z = Math.PI / 2;
      wg.add(axle);
      g.add(wg);
      wheels.push({ g: wg, col: c, tier });
    }
  }
  // adding mechanism: vertical racks + cams behind
  for (let c = 0; c < columns; c++) {
    const rack = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.9, 0.02), steel);
    rack.position.set(-(columns - 1) * 0.11 + c * 0.22, 0.85, -0.14);
    g.add(rack);
  }
  // crank on the right
  const crank = new THREE.Group();
  crank.position.set(columns * 0.11 + 0.28, 0.6, 0);
  const cshaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 10), steel);
  cshaft.rotation.z = Math.PI / 2;
  crank.add(cshaft);
  const carm = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.16, 0.02), brassM);
  carm.position.set(0, 0.08, 0);
  crank.add(carm);
  const hand = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.1, 10), MAT.timber(0x3a2418, 2));
  hand.rotation.x = Math.PI / 2;
  hand.position.set(0, 0.16, 0.05);
  crank.add(hand);
  g.add(crank);
  // a printed table plate on the front
  const tableTex = drawTex(1024, 256, (c, w, h) => {
    c.fillStyle = "#efe6cf";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#2a2018";
    c.font = "bold 26px Georgia, serif";
    c.fillText("TABLE OF DIFFERENCES", 24, 34);
    c.font = "20px monospace";
    for (let r = 0; r < 8; r++) {
      for (let col = 0; col < 7; col++) {
        c.fillText(String(Math.floor(rng(r * 9 + col)() * 99999)).padStart(6, "0"), 24 + col * 142, 78 + r * 22);
      }
    }
  });
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(columns * 0.22, 0.16), new THREE.MeshStandardMaterial({ map: tableTex, roughness: 0.95 }));
  plate.position.set(0, 0.34, 0.26);
  g.add(plate);

  return {
    group: g,
    update(t: number, n = 1) {
      crank.rotation.x = t * 0.9;
      wheels.forEach((w) => {
        // each wheel advances one digit per step; higher columns lag by one step
        const phase = t * 0.9 * n - w.col * 0.35 - w.tier * 0.12;
        const p = (Math.sin(phase) * 0.5 + 0.5) ** 6;
        w.g.rotation.x = phase * 0.18 + p * (Math.PI * 2 / 10);
      });
      plate.position.z = 0.26 + Math.sin(t * 1.3) * 0.002;
    },
  };
}

/* ------------------------------------------------------------------ */
/* Analytical Engine (conceptual, monumental)                          */
/* ------------------------------------------------------------------ */
export function makeAnalyticalEngine() {
  const g = new THREE.Group();
  const brassM = M.brassClean();
  const steel = MAT.steel();
  const iron = MAT.ironPainted(0x2b3a33);
  // the Store: a wall of columns (memory)
  const storeCols = 10;
  for (let i = 0; i < storeCols; i++) {
    const col = new THREE.Group();
    col.position.set(-4.2 + i * 0.95, 0, -1.2);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.26, 4.2, 0.26), iron);
    post.position.y = 2.1;
    post.castShadow = true;
    col.add(post);
    for (let r = 0; r < 16; r++) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.1, 18), brassM);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(0, 0.35 + r * 0.235, 0);
      col.add(wheel);
    }
    g.add(col);
  }
  const storeLintel = new THREE.Mesh(new THREE.BoxGeometry(storeCols * 0.95, 0.3, 0.5), iron);
  storeLintel.position.set(-4.2 + ((storeCols - 1) * 0.95) / 2, 4.3, -1.2);
  g.add(storeLintel);
  // the Mill: a great rotating drum with axial gears
  const mill = new THREE.Group();
  mill.position.set(3.4, 2.0, 0.2);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 1.8, 36), iron);
  drum.rotation.z = Math.PI / 2;
  drum.castShadow = true;
  mill.add(drum);
  for (let i = 0; i < 12; i++) {
    const gear = new THREE.Mesh(gearGeometry(26, 0.014, 0.12, 0.2, 5, 30), brassM);
    gear.rotation.y = Math.PI / 2;
    gear.position.x = -0.8 + i * 0.15;
    mill.add(gear);
  }
  const millAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 3.2, 20), steel);
  millAxle.rotation.z = Math.PI / 2;
  mill.add(millAxle);
  // mill housing
  for (const sz of [-1, 1]) {
    const wallM = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.6, 0.16), iron);
    wallM.position.set(0, 0, sz * 1.05);
    mill.add(wallM);
  }
  g.add(mill);
  // drive shaft from the mill to the store
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 6.4, 14), steel);
  shaft.rotation.z = Math.PI / 2;
  shaft.position.set(-0.6, 2.0, -0.8);
  g.add(shaft);
  const shaftGears: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const gear = new THREE.Mesh(gearGeometry(24, 0.011, 0.08, 0.1, 4, 30), brassM);
    gear.rotation.y = Math.PI / 2;
    gear.position.set(-3.6 + i * 0.9, 2.0, -0.8);
    g.add(gear);
    shaftGears.push(gear);
  }
  // card reader: a barrel of cards feeding the mill
  const reader = new THREE.Group();
  reader.position.set(0.4, 1.0, 1.7);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.2, 26), MAT.timber(0x6a4a2e, 3));
  barrel.rotation.z = Math.PI / 2;
  reader.add(barrel);
  const cards: THREE.Mesh[] = [];
  const cardTex = drawTex(256, 160, (c, w, h) => {
    c.fillStyle = "#d8c79a";
    c.fillRect(0, 0, w, h);
    const r = rng(11);
    c.fillStyle = "rgba(120,98,64,0.35)";
    for (let i = 0; i < 260; i++) c.fillRect(r() * w, r() * h, 2, 2);
    c.fillStyle = "#241a10";
    for (let col = 0; col < 22; col++)
      for (let row = 0; row < 10; row++) if (r() > 0.7) c.fillRect(12 + col * 11, 14 + row * 14, 7, 9);
    c.strokeStyle = "rgba(90,70,42,0.8)";
    c.lineWidth = 2;
    c.strokeRect(3, 3, w - 6, h - 6);
  });
  const cardMat = new THREE.MeshStandardMaterial({ map: cardTex, roughness: 0.92, side: THREE.DoubleSide });
  for (let i = 0; i < 16; i++) {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.38), cardMat);
    reader.add(c);
    cards.push(c);
  }
  g.add(reader);
  // floor rails and a catwalk so the machine reads as architecture
  for (const sz of [-1.6, 2.6]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(10, 0.08, 0.1), steel);
    rail.position.set(0, 0.9, sz);
    g.add(rail);
  }
  const catwalk = new THREE.Mesh(new THREE.BoxGeometry(10, 0.06, 0.9), MAT.ironPainted(0x3a3a36));
  catwalk.position.set(0, 0.86, 2.2);
  catwalk.receiveShadow = true;
  g.add(catwalk);

  return {
    group: g,
    update(t: number) {
      mill.rotation.x = t * 0.35;
      shaft.rotation.x = t * 0.6;
      shaftGears.forEach((s, i) => (s.rotation.x = -t * 0.6 + i * 0.1));
      barrel.rotation.x = t * 0.5;
      cards.forEach((c, i) => {
        const a = t * 0.5 + (i / cards.length) * Math.PI * 2;
        c.position.set(0, Math.cos(a) * 0.34, Math.sin(a) * 0.34);
        c.rotation.x = a;
        c.rotation.y = Math.PI / 2;
      });
    },
  };
}

/* ------------------------------------------------------------------ */
/* Hollerith tabulator                                                 */
/* ------------------------------------------------------------------ */
export function makeHollerith() {
  const g = new THREE.Group();
  const brassM = M.brassClean();
  // the desk-like reading press
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.72, 0.6), MAT.timber(0x4a3222, 4));
  body.position.y = 0.36;
  body.castShadow = true;
  g.add(body);
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.05, 0.64), MAT.ironPainted(0x30342e));
  top.position.y = 0.74;
  g.add(top);
  // pin board / reading head
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.4), brassM);
  head.position.set(-0.24, 0.79, 0);
  g.add(head);
  const pins: THREE.Mesh[] = [];
  for (let i = 0; i < 24; i++) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.05, 6), MAT.steel());
    p.position.set(-0.24 - 0.12 + (i % 6) * 0.048, 0.84, -0.15 + Math.floor(i / 6) * 0.1);
    g.add(p);
    pins.push(p);
  }
  // dials
  const dials: THREE.Mesh[] = [];
  const dialTex = drawTex(256, 256, (c, w, h) => {
    c.fillStyle = "#efe9d8";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#221a10";
    c.font = "bold 34px Georgia, serif";
    c.textAlign = "center";
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      c.fillText(String(i), w / 2 + Math.cos(a) * 92, h / 2 + Math.sin(a) * 92 + 12);
    }
    c.strokeStyle = "#221a10";
    c.lineWidth = 4;
    c.beginPath();
    c.arc(w / 2, h / 2, 104, 0, Math.PI * 2);
    c.stroke();
  });
  for (let i = 0; i < 3; i++) {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 24), new THREE.MeshStandardMaterial({ map: dialTex, roughness: 0.6 }));
    d.rotation.x = Math.PI / 2;
    d.position.set(0.1 + i * 0.2, 0.9, 0.12);
    g.add(d);
    dials.push(d);
    const needle = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.06, 0.004), MAT.black(0.5));
    needle.position.set(0.1 + i * 0.2, 0.93, 0.135);
    needle.userData.dial = i;
    g.add(needle);
  }
  // card feed: a hopper of cards and an output tray
  const hopper = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.02), brassM);
  hopper.position.set(0.32, 0.86, -0.1);
  g.add(hopper);
  const cards: THREE.Mesh[] = [];
  const cardTex = drawTex(256, 128, (c, w, h) => {
    c.fillStyle = "#dccb9e";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#241a10";
    const r = rng(4);
    for (let col = 0; col < 20; col++)
      for (let row = 0; row < 10; row++) if (r() > 0.7) c.beginPath(), c.arc(12 + col * 12, 12 + row * 11, 3.4, 0, Math.PI * 2), c.fill();
  });
  const cardMat = new THREE.MeshStandardMaterial({ map: cardTex, roughness: 0.92, side: THREE.DoubleSide });
  for (let i = 0; i < 6; i++) {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.085), cardMat);
    c.position.set(0.28, 0.78 + i * 0.004, 0.16);
    c.rotation.x = -Math.PI / 2 + 0.06 * i;
    g.add(c);
    cards.push(c);
  }
  // wiring: bundles of cloth-covered wire to the battery
  const wireM = MAT.fabric(0x2a2a2a, 3);
  for (let i = 0; i < 8; i++) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.3 + i * 0.03, 0.76, -0.2),
      new THREE.Vector3(-0.36 + i * 0.04, 0.5, -0.36),
      new THREE.Vector3(-0.42 + i * 0.05, 0.14, -0.5),
    ]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.006, 6, false), wireM);
    g.add(tube);
  }
  const battery = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.2, 0.24), MAT.timber(0x3a2a1e, 2));
  battery.position.set(-0.5, 0.1, -0.6);
  g.add(battery);
  return {
    group: g,
    update(t: number) {
      // card is read: pins brush it, a relay snaps, the dial steps
      const cycle = (t * 1.6) % 1;
      const read = cycle < 0.35 ? Math.sin((cycle / 0.35) * Math.PI) : 0;
      pins.forEach((p, i) => (p.position.y = 0.84 - read * (0.01 + ((i * 7) % 5) * 0.004)));
      dials.forEach((d, i) => {
        d.rotation.z = -Math.floor(t * 1.6) * 0.13 * (i + 1) * 0.3;
      });
      g.children.forEach((c) => {
        if (c.userData.dial !== undefined) {
          c.rotation.z = -Math.floor(t * 1.6) * 0.5 - c.userData.dial * 0.3;
        }
      });
    },
  };
}

/* ------------------------------------------------------------------ */
/* Relay rack / Colossus unit                                          */
/* ------------------------------------------------------------------ */
export function makeRelayRack(cols = 6, rows = 9, h = 2.2) {
  const g = new THREE.Group();
  const frameM = MAT.ironPainted(0x2e3830);
  const w = 0.6;
  const groups: THREE.Group[] = [];
  for (let c = 0; c < cols; c++) {
    const rack = new THREE.Group();
    rack.position.x = (c - (cols - 1) / 2) * (w + 0.08);
    const back = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), frameM);
    back.position.y = h / 2;
    rack.add(back);
    for (const sx of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.04, h, 0.24), frameM);
      post.position.set(sx * (w / 2), h / 2, 0.1);
      rack.add(post);
    }
    const relays: { coil: THREE.Mesh; arm: THREE.Mesh; phase: number }[] = [];
    for (let r = 0; r < rows; r++) {
      for (let k = 0; k < 2; k++) {
        const y = 0.16 + r * ((h - 0.3) / rows);
        const x = (k - 0.5) * (w * 0.46);
        const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.1, 12), MAT.copper());
        coil.rotation.x = Math.PI / 2;
        coil.position.set(x, y, 0.1);
        rack.add(coil);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.075, 0.012), MAT.steel());
        arm.position.set(x, y + 0.03, 0.17);
        rack.add(arm);
        relays.push({ coil, arm, phase: Math.random() * 6 });
      }
    }
    g.add(rack);
    groups.push(rack);
  }
  const wireM = MAT.fabric(0x14171a, 3);
  const all: { coil: THREE.Mesh; arm: THREE.Mesh; phase: number }[] = [];
  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh && (o as THREE.Mesh).geometry.type === "CylinderGeometry" && (o as THREE.Mesh).material === MAT.copper()) all.push({ coil: o as THREE.Mesh, arm: o as THREE.Mesh, phase: Math.random() * 9 });
  });
  // cable looms at the floor and top
  for (let c = 0; c < cols; c++) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3((c - (cols - 1) / 2) * (w + 0.08), 0.06, 0.24),
      new THREE.Vector3((c - (cols - 1) / 2) * (w + 0.08) + 0.2, 0.1, 0.34),
      new THREE.Vector3((c - (cols - 1) / 2) * (w + 0.08) + 0.32, 0.06, 0.3),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.018, 6, false), wireM));
  }
  return {
    group: g,
    update(t: number, activity = 1) {
      all.forEach((r, i) => {
        const on = Math.sin(t * (5 + (i % 7)) + r.phase) > 0.1 ? 1 : 0;
        const v = on * activity;
        r.arm.position.z = 0.17 - v * 0.014;
        r.arm.rotation.x = -v * 0.28;
      });
    },
  };
}

/* ------------------------------------------------------------------ */
/* Vacuum tube / transistor / IC / CPU (macro props)                   */
/* ------------------------------------------------------------------ */
export function makeTubeRack(n = 12) {
  const g = new THREE.Group();
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.12, 0.4), MAT.ironPainted(0x3a4040));
  g.add(chassis);
  const tubes: ReturnType<typeof makeTube>[] = [];
  for (let i = 0; i < n; i++) {
    const tube = makeTube();
    tube.group.position.set(-0.5 + (i % 6) * 0.2, 0.06, (Math.floor(i / 6) - 0.5) * 0.18);
    g.add(tube.group);
    tubes.push(tube);
  }
  return {
    group: g,
    update(t: number) {
      tubes.forEach((tb, i) => tb.setGlow(clamp(0.55 + 0.45 * Math.sin(t * (3 + (i % 5)) + i))));
    },
  };
}

export function makeTube(scale = 1, crystal = false) {
  const g = new THREE.Group();
  // `crystal` is for the macro display tube: real refraction, fewer instances
  const glass = crystal
    ? new THREE.MeshPhysicalMaterial({
        color: 0xe8f4ff,
        transparent: true,
        opacity: 0.5,
        roughness: 0.02,
        metalness: 0,
        clearcoat: 1,
        ior: 1.46,
        transmission: 0.92,
        thickness: 0.22 * scale,
        envMapIntensity: 1.5,
        side: THREE.DoubleSide,
      })
    : new THREE.MeshPhysicalMaterial({ color: 0xdfe9f2, transparent: true, opacity: 0.16, roughness: 0.04, metalness: 0, clearcoat: 1, side: THREE.DoubleSide, transmission: 0.0 });
  const profile = [
    [0, 0],
    [0.022, 0.002],
    [0.025, 0.014],
    [0.025, 0.075],
    [0.02, 0.1],
    [0.012, 0.115],
    [0, 0.118],
  ].map(([x, y]) => new THREE.Vector2(x * scale, y * scale));
  const env = new THREE.Mesh(new THREE.LatheGeometry(profile, 28), glass);
  g.add(env);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.023 * scale, 0.024 * scale, 0.02 * scale, 20), MAT.black(0.55));
  base.position.y = -0.006 * scale;
  g.add(base);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.012 * scale, 0.012 * scale, 0.055 * scale, 18, 1, true), MAT.steel());
  plate.position.y = 0.05 * scale;
  g.add(plate);
  const filMat = new THREE.MeshBasicMaterial({ color: 0xff7a22, toneMapped: false });
  const fil = new THREE.Mesh(new THREE.CylinderGeometry(0.0015 * scale, 0.0015 * scale, 0.05 * scale, 6), filMat);
  fil.position.y = 0.05 * scale;
  g.add(fil);
  const grid = new THREE.Mesh(new THREE.CylinderGeometry(0.008 * scale, 0.008 * scale, 0.05 * scale, 10, 5, true), new THREE.MeshBasicMaterial({ color: 0x9a8a7a, wireframe: true }));
  grid.position.y = 0.05 * scale;
  g.add(grid);
  if (crystal) {
    // the mica "getter" flash at the crown, and a darker anode sleeve, so the
    // envelope reads as glass with something inside it
    const getter = new THREE.Mesh(new THREE.CircleGeometry(0.014 * scale, 16), new THREE.MeshStandardMaterial({ color: 0x1c2226, roughness: 0.4, metalness: 0.8 }));
    getter.position.y = 0.098 * scale;
    getter.rotation.x = Math.PI / 2;
    g.add(getter);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.017 * scale, 0.017 * scale, 0.05 * scale, 16, 1, true), MAT.steel());
    sleeve.position.y = 0.048 * scale;
    g.add(sleeve);
  }
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: texGlow(), color: 0xff9a44, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: crystal ? 0.1 : 0.5 }));
  glow.scale.setScalar((crystal ? 0.012 : 0.1) * (crystal ? 1 : Math.min(scale, 9)));
  glow.position.y = 0.05 * scale;
  g.add(glow);
  return {
    group: g,
    setGlow(v: number) {
      glow.material.opacity = (crystal ? 0.02 : 0.12) + v * (crystal ? 0.1 : 0.7);
      const k = crystal ? 0.45 : 1;
      filMat.color.setRGB((0.15 + v * 1.6) * k, (0.05 + v * 0.5) * k, (0.02 + v * 0.1) * k);
    },
  };
}

/**
 * The point-contact transistor as a display model, built at real dimensions
 * (≈ 3 cm tall) and multiplied by `scale`, so the same prop can sit on a
 * benchtop or be blown up to fill a macro frame. Black moulded body, a slab of
 * germanium, two gold-foil strips, a plastic wedge and two cat-whiskers.
 */
export function makePointContactTransistor(scale = 1) {
  const g = new THREE.Group();
  const plastic = new THREE.MeshStandardMaterial({ color: 0x191a1e, roughness: 0.72, metalness: 0.0, envMapIntensity: 0.35 });
  const foilM = new THREE.MeshStandardMaterial({ color: 0xd8a94a, roughness: 0.34, metalness: 0.9, envMapIntensity: 0.7 });
  const S = (n: number) => n * scale;

  // the moulded body: a bevelled block, wider at the base
  const bodyGeo = new THREE.CylinderGeometry(S(0.011), S(0.014), S(0.024), 4, 1, false);
  const body = new THREE.Mesh(bodyGeo, plastic);
  body.position.y = S(0.012);
  body.rotation.y = Math.PI / 4;
  body.castShadow = body.receiveShadow = true;
  g.add(body);
  // a stepped cap
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(S(0.0125), S(0.0125), S(0.0035), 24), plastic);
  cap.position.y = S(0.0257);
  g.add(cap);
  // germanium slab
  const germ = new THREE.Mesh(new THREE.BoxGeometry(S(0.016), S(0.0022), S(0.009)), new THREE.MeshStandardMaterial({ color: 0x6b6f78, roughness: 0.42, metalness: 0.55, envMapIntensity: 0.6 }));
  germ.position.y = S(0.0286);
  g.add(germ);
  // two gold foils, laid over the germanium and folded down the sides
  for (const sx of [-1, 1]) {
    const foil = new THREE.Mesh(new THREE.BoxGeometry(S(0.0045), S(0.0009), S(0.0095)), foilM);
    foil.position.set(sx * S(0.0056), S(0.0299), 0);
    g.add(foil);
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(S(0.0006), S(0.0055), S(0.0095)), foilM);
    skirt.position.set(sx * S(0.0082), S(0.0272), 0);
    g.add(skirt);
  }
  // plastic wedge pressing the whiskers down
  const press = new THREE.Mesh(new THREE.CylinderGeometry(S(0.0016), S(0.0052), S(0.0085), 4), MAT.plastic(0x24242a, 0.35));
  press.position.y = S(0.0345);
  press.rotation.y = Math.PI / 4;
  g.add(press);
  // the two cat-whiskers, a hair apart on the foil
  for (const sx of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(S(0.00022), S(0.00011), S(0.0092), 6), MAT.brass());
    w.position.set(sx * S(0.0017), S(0.0343), 0);
    w.rotation.z = sx * 0.16;
    g.add(w);
  }
  // leads out of the body to a base plate
  const base = new THREE.Mesh(new THREE.CylinderGeometry(S(0.019), S(0.019), S(0.0022), 28), MAT.ironPainted(0x20262a));
  base.position.y = S(0.0011);
  base.receiveShadow = true;
  g.add(base);
  for (const [sx, sz] of [[-1, 0], [1, 0], [0, -1]] as const) {
    const lead = new THREE.Mesh(new THREE.CylinderGeometry(S(0.0007), S(0.0007), S(0.016), 6), MAT.copper());
    lead.position.set(sx * S(0.016), S(0.0055), sz * S(0.016));
    lead.rotation.z = -sx * Math.PI / 2.6;
    lead.rotation.x = sz * Math.PI / 2.6;
    g.add(lead);
  }
  return g;
}

/** integrated circuit die + package + bond wires */
export function makeICDie(size = 1) {
  const g = new THREE.Group();
  const die = new THREE.Mesh(new THREE.BoxGeometry(0.008 * size, 0.0012 * size, 0.008 * size), MAT.silicon());
  die.position.y = 0.0022 * size;
  g.add(die);
  // traces on the die: thin gold lines
  for (let i = 0; i < 30; i++) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.0002 * size, 0.0002 * size, (0.002 + Math.random() * 0.006) * size), MAT.brass());
    t.position.set((Math.random() - 0.5) * 0.007 * size, 0.0029 * size, (Math.random() - 0.5) * 0.007 * size);
    t.rotation.y = Math.random() * Math.PI;
    g.add(t);
  }
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.014 * size, 0.0018 * size, 0.014 * size), MAT.ironPainted(0x1a1a1c));
  pad.position.y = 0.001 * size;
  g.add(pad);
  return g;
}

/**
 * Kilby's 1958 integrated circuit as a museum replica: a bar of germanium on a
 * glass slide, with the components cut into it and gold bond wires flying over
 * the top to the contact tabs. `len` is the length of the bar in scene units.
 */
export function makeFirstIC(len = 0.5) {
  const g = new THREE.Group();
  // the glass slide, very thin and only faintly tinted so it reads as glass
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xdfeef2,
    transparent: true,
    opacity: 0.14,
    roughness: 0.04,
    metalness: 0,
    transmission: 0.96,
    thickness: len * 0.12,
    ior: 1.5,
    envMapIntensity: 1.1,
    side: THREE.DoubleSide,
  });
  const slide = new THREE.Mesh(new THREE.BoxGeometry(len * 1.5, len * 0.024, len * 0.62), glass);
  slide.position.y = len * 0.012;
  g.add(slide);
  // polished steel base under the slide
  const plate = new THREE.Mesh(new THREE.BoxGeometry(len * 1.56, len * 0.026, len * 0.68), new THREE.MeshStandardMaterial({ color: 0x2a3138, roughness: 0.42, metalness: 0.85 }));
  plate.position.y = len * 0.013 - len * 0.026;
  plate.receiveShadow = true;
  g.add(plate);
  // the germanium bar, lying on top of the slide
  const germM = new THREE.MeshStandardMaterial({ color: 0x8c9298, roughness: 0.3, metalness: 0.72, envMapIntensity: 0.9 });
  const bar = new THREE.Mesh(new THREE.BoxGeometry(len * 0.86, len * 0.075, len * 0.24), germM);
  bar.position.y = len * 0.062;
  bar.castShadow = bar.receiveShadow = true;
  g.add(bar);
  // components cut into the bar's top face
  const compM = new THREE.MeshStandardMaterial({ color: 0x24282c, roughness: 0.65, metalness: 0.25 });
  for (let i = 0; i < 7; i++) {
    const u = (i / 6 - 0.5) * len * 0.68;
    const c = new THREE.Mesh(new THREE.BoxGeometry(len * 0.055, len * 0.006, len * 0.11), compM);
    c.position.set(u, len * 0.102, (i % 2 ? 1 : -1) * len * 0.028);
    g.add(c);
  }
  // gold contact tabs along both edges
  const goldM = new THREE.MeshStandardMaterial({ color: 0xd9ab52, roughness: 0.24, metalness: 1, envMapIntensity: 1 });
  for (let i = 0; i < 9; i++) {
    const u = (i / 8 - 0.5) * len * 0.8;
    for (const sz of [-1, 1]) {
      const tab = new THREE.Mesh(new THREE.BoxGeometry(len * 0.03, len * 0.005, len * 0.055), goldM);
      tab.position.set(u, len * 0.062, sz * len * 0.145);
      g.add(tab);
    }
  }
  // bond wires hopping over the bar
  for (let i = 0; i < 6; i++) {
    const x0 = ((i / 5) - 0.5) * len * 0.7;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x0 - len * 0.014, len * 0.064, -len * 0.142),
      new THREE.Vector3(x0, len * 0.2 + (i % 2) * len * 0.022, 0),
      new THREE.Vector3(x0 + len * 0.032, len * 0.064, len * 0.142),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, len * 0.0032, 5, false), goldM));
  }
  return g;
}

/**
 * The Intel 4004 as a display replica: a white ceramic package, a purple-black
 * gold-lidded top, a gold lead frame on two sides and a printed label. Built at
 * real size (≈ 1.5 cm) then multiplied by `scale`.
 */
export function make4004(scale = 1) {
  const g = new THREE.Group();
  const S = (n: number) => n * scale;
  const ceramic = new THREE.MeshStandardMaterial({ color: 0xcfc9bb, roughness: 0.86, metalness: 0.02, envMapIntensity: 0.25 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(S(0.016), S(0.0035), S(0.016)), ceramic);
  body.position.y = S(0.00175);
  body.castShadow = body.receiveShadow = true;
  g.add(body);
  // the gold lid
  const lidM = new THREE.MeshStandardMaterial({ color: 0xc9a24e, roughness: 0.3, metalness: 0.95, envMapIntensity: 0.85 });
  const lid = new THREE.Mesh(new THREE.BoxGeometry(S(0.0122), S(0.0007), S(0.0122)), lidM);
  lid.position.y = S(0.0038);
  g.add(lid);
  // printed label on the lid
  const label = drawTex(256, 256, (c, w, h) => {
    c.fillStyle = "#c9a24e";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#2a2418";
    c.font = "700 96px Inter, Helvetica, Arial";
    c.textAlign = "center";
    c.fillText("i4004", w / 2, h * 0.44);
    c.font = "500 40px Inter, Helvetica, Arial";
    c.fillText("INTEL  © 1971", w / 2, h * 0.66);
    c.beginPath();
    c.arc(w * 0.2, h * 0.82, 12, 0, 7);
    c.fill();
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(S(0.0118), S(0.0118)), new THREE.MeshStandardMaterial({ map: label, roughness: 0.5, metalness: 0.2 }));
  face.rotation.set(-Math.PI / 2, 0, 0);
  face.position.y = S(0.00416);
  g.add(face);
  // the lead frame: gold fingers down both long sides
  for (let i = 0; i < 16; i++) {
    const u = (i / 15 - 0.5) * S(0.0142);
    for (const sz of [-1, 1]) {
      const pin = new THREE.Mesh(new THREE.BoxGeometry(S(0.0007), S(0.0006), S(0.0012)), lidM);
      pin.position.set(u, S(0.0005), sz * S(0.0086));
      g.add(pin);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(S(0.0006), S(0.0036), S(0.0005)), lidM);
      leg.position.set(u, S(-0.0012), sz * S(0.0088));
      leg.rotation.x = sz * 0.22;
      g.add(leg);
    }
  }
  return g;
}

/** silicon wafer: a mirror-polished disc of dies, with the crystal's flat cut */
export function makeWafer(R = 0.15) {
  const g = new THREE.Group();
  // the die grid as a texture: far crisper than geometry at this scale
  const N = 12;
  const waferTex = drawTex(1024, 1024, (c, w, h) => {
    const r = w / 2;
    c.clearRect(0, 0, w, h);
    // the polished silicon, with the faint mauve sheen of a real wafer
    const g0 = c.createRadialGradient(r, r * 0.8, r * 0.1, r, r, r);
    g0.addColorStop(0, "#8f95b4");
    g0.addColorStop(0.55, "#6f7796");
    g0.addColorStop(1, "#4a5170");
    c.fillStyle = g0;
    c.beginPath();
    c.arc(r, r, r * 0.995, 0, 7);
    c.fill();
    // the dies
    const step = (r * 1.86) / N;
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++) {
        const x = (w - step * N) / 2 + i * step + step * 0.06;
        const y = (h - step * N) / 2 + j * step + step * 0.06;
        const s = step * 0.88;
        if (Math.hypot(x + s / 2 - r, y + s / 2 - r) > r * 0.955) continue;
        // each die: a slightly different sheen, so the grid reads as hundreds of parts
        const k = ((i * 7 + j * 13) % 11) / 11;
        c.fillStyle = k > 0.62 ? "#b9c2d8" : k > 0.3 ? "#a2abc4" : "#8e97b4";
        c.fillRect(x, y, s, s);
        c.strokeStyle = "rgba(28,32,44,0.55)";
        c.lineWidth = 2;
        c.strokeRect(x, y, s, s);
        // the little bond pads down two edges of each die
        c.fillStyle = "rgba(24,28,38,0.7)";
        for (let q = 0; q < 3; q++) {
          c.fillRect(x + s * (0.2 + q * 0.25), y + s * 0.05, s * 0.1, s * 0.06);
          c.fillRect(x + s * (0.2 + q * 0.25), y + s * 0.89, s * 0.1, s * 0.06);
        }
        // the circuitry inside the die: a floorplan of blocks and bus lines
        const bx = x + s * 0.12, by = y + s * 0.16, bw = s * 0.76, bh = s * 0.68;
        c.strokeStyle = "rgba(40,46,64,0.45)";
        c.lineWidth = Math.max(1, s * 0.012);
        for (let q = 1; q < 7; q++) {
          c.beginPath();
          c.moveTo(bx, by + (bh * q) / 7);
          c.lineTo(bx + bw, by + (bh * q) / 7);
          c.stroke();
        }
        for (let q = 1; q < 5; q++) {
          c.beginPath();
          c.moveTo(bx + (bw * q) / 5, by);
          c.lineTo(bx + (bw * q) / 5, by + bh);
          c.stroke();
        }
        // a few darker macro-cells, so no two dies look the same
        c.fillStyle = "rgba(52,60,84,0.5)";
        for (let q = 0; q < 4; q++) {
          const kx = ((i * 3 + j * 7 + q * 5) % 5) / 5;
          const ky = ((i * 5 + j * 3 + q * 7) % 5) / 5;
          c.fillRect(bx + bw * kx * 0.82, by + bh * ky * 0.82, bw * 0.16, bh * 0.14);
        }
      }
    // the flat cut at the bottom edge, like a real wafer's orientation flat
    c.globalCompositeOperation = "destination-out";
    c.beginPath();
    c.rect(0, h * 0.955, w, h);
    c.fill();
    c.globalCompositeOperation = "source-over";
  });
  const mat = new THREE.MeshStandardMaterial({
    map: waferTex,
    transparent: true,
    metalness: 0.55,
    roughness: 0.28,
    envMapIntensity: 1.2,
    emissive: 0x2a3858,
    emissiveIntensity: 0.9,
    side: THREE.DoubleSide,
  });
  // the disc faces +z: it sits in a tilted display stand, like a wafer in a frame
  const disc = new THREE.Mesh(new THREE.CircleGeometry(R, 96), mat);
  disc.castShadow = true;
  g.add(disc);
  // a thin edge, so the disc has thickness when seen from the side
  const edge = new THREE.Mesh(
    new THREE.CylinderGeometry(R, R, R * 0.018, 96, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x7c85a2, metalness: 0.95, roughness: 0.22, envMapIntensity: 1.4, side: THREE.DoubleSide }),
  );
  edge.rotation.x = Math.PI / 2;
  edge.position.z = -R * 0.009;
  g.add(edge);
  return {
    group: g,
    update(t: number) {
      mat.emissiveIntensity = 0.8 + 0.22 * Math.sin(t * 1.2);
    },
  };
}

/* ------------------------------------------------------------------ */
/* ENIAC panel                                                         */
/* ------------------------------------------------------------------ */
export function makeEniacPanel(tubesPerPanel = 40, w = 0.62, h = 2.4) {
  const g = new THREE.Group();
  const frame = MAT.ironPainted(0x35393b);
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.34), frame);
  body.position.y = h / 2;
  body.castShadow = body.receiveShadow = true;
  g.add(body);
  // a dark inset face
  const face = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, h * 0.92, 0.02), MAT.black(0.5));
  face.position.set(0, h / 2, 0.175);
  g.add(face);
  // dials and switches
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 2; c++) {
      const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 18), MAT.plastic(0xe8e0cc, 0.5));
      dial.rotation.x = Math.PI / 2;
      dial.position.set((c - 0.5) * 0.22, h - 0.3 - r * 0.2, 0.2);
      g.add(dial);
      const knob = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.05, 0.008), MAT.black(0.4));
      knob.position.set((c - 0.5) * 0.22, h - 0.3 - r * 0.2, 0.215);
      g.add(knob);
    }
  // toggle switches along the bottom
  for (let i = 0; i < 10; i++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.03, 0.006), MAT.brass());
    s.position.set(-0.2 + i * 0.045, 0.5, 0.2);
    g.add(s);
  }
  // a lit recess behind the tube windows, so a wall of panels reads as
  // instrument faces rather than dark slabs
  const recess = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 0.72, h * 0.42),
    new THREE.MeshBasicMaterial({ map: texGlow(), color: 0xffa552, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
  );
  recess.position.set(0, h * 0.52, 0.166);
  g.add(recess);
  // enamel label plate and a row of indicator lamps
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.5, 0.09), MAT.plastic(0xd8d2be, 0.6));
  plate.position.set(0, h - 0.12, 0.187);
  g.add(plate);
  const lamps: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd08a, toneMapped: false }));
    l.position.set(-0.16 + i * 0.064, 0.62, 0.2);
    g.add(l);
    lamps.push(l);
  }
  // tube window rows
  const tubes: ReturnType<typeof makeTube>[] = [];
  const rows = Math.ceil(tubesPerPanel / 8);
  for (let i = 0; i < tubesPerPanel; i++) {
    const tb = makeTube(0.55);
    const c = i % 8;
    const r = Math.floor(i / 8);
    tb.group.position.set(-0.22 + c * 0.062, 0.66 + r * (1.3 / Math.max(1, rows - 1)), 0.19);
    g.add(tb.group);
    tubes.push(tb);
  }
  // patch board with sockets and cables
  const patch = new THREE.Mesh(new THREE.BoxGeometry(w * 0.8, 0.3, 0.02), MAT.ironPainted(0x2a2e30));
  patch.position.set(0, 0.24, 0.2);
  g.add(patch);
  const sockets: THREE.Mesh[] = [];
  for (let i = 0; i < 24; i++) {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.01, 8), MAT.black(0.5));
    s.rotation.x = Math.PI / 2;
    s.position.set(-0.2 + (i % 8) * 0.057, 0.32 - Math.floor(i / 8) * 0.07, 0.215);
    g.add(s);
    sockets.push(s);
  }
  return {
    group: g,
    tubes,
    sockets,
    lamps,
    update(t: number, phase = 0) {
      tubes.forEach((tb, i) => {
        const v = 0.35 + 0.65 * Math.max(0, Math.sin(t * (2.2 + (i % 4) * 0.7) + i * 1.3 + phase));
        tb.setGlow(v * 0.85);
      });
    },
  };
}

/* ------------------------------------------------------------------ */
/* PC-era props                                                        */
/* ------------------------------------------------------------------ */
export function makeCRT(w = 0.36, h = 0.3, d = 0.34, beige = true) {
  const g = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), beige ? MAT.beige() : MAT.plastic(0x2a2a2e, 0.5));
  shell.castShadow = shell.receiveShadow = true;
  g.add(shell);
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(w * 0.94, h * 0.86, 0.02), MAT.plastic(0xbfb59c, 0.55));
  bezel.position.z = d / 2 + 0.005;
  g.add(bezel);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.8, h * 0.72), new THREE.MeshBasicMaterial({ color: 0x0c1a12, toneMapped: false }));
  screen.position.z = d / 2 + 0.017;
  g.add(screen);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: texGlow(), color: 0x6affa0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.25 }));
  glow.scale.setScalar(w * 2);
  glow.position.z = d / 2 + 0.03;
  g.add(glow);
  return {
    group: g,
    screen,
    setScreen(color: number, intensity = 1, tex?: THREE.Texture) {
      const m = screen.material as THREE.MeshBasicMaterial;
      if (tex) {
        m.map = tex;
        m.color.set(0xffffff);
      } else m.color.set(color).multiplyScalar(intensity);
      m.needsUpdate = true;
      glow.material.opacity = 0.12 * intensity;
      glow.material.color.set(color);
    },
  };
}

export function makeKeyboard(w = 0.44, beige = true) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, 0.028, w * 0.36), beige ? MAT.beige() : MAT.plastic(0x22232a, 0.5));
  body.position.y = 0.014;
  body.castShadow = true;
  g.add(body);
  const keyM = beige ? MAT.plastic(0xe6dfcc, 0.6) : MAT.plastic(0x33343c, 0.5);
  for (let r = 0; r < 5; r++)
    for (let c = 0; c < 14; c++) {
      const k = new THREE.Mesh(new THREE.BoxGeometry(w / 16, 0.008, w / 26), keyM);
      k.position.set(-w / 2 + 0.03 + c * (w / 15), 0.032, -w * 0.12 + r * (w / 24));
      g.add(k);
    }
  return g;
}

export function makeTower(w = 0.2, h = 0.36, d = 0.4, beige = true) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), beige ? MAT.beige() : MAT.plastic(0x1e1f24, 0.45));
  body.position.y = h / 2;
  body.castShadow = body.receiveShadow = true;
  g.add(body);
  const slot = new THREE.Mesh(new THREE.BoxGeometry(w * 0.7, 0.012, 0.01), MAT.black(0.6));
  slot.position.set(0, h * 0.78, d / 2 + 0.002);
  g.add(slot);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.004, 8, 6), MAT.emissive(0x66ff88, 1.5));
  led.position.set(w * 0.3, h * 0.9, d / 2 + 0.004);
  g.add(led);
  return g;
}

/** Altair-style front panel: rows of toggle switches and a row of lamps */
export function makeAltairPanel() {
  const g = new THREE.Group();
  const panel = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.11, 0.02), MAT.ironPainted(0x2a2e30));
  panel.position.y = 0.06;
  g.add(panel);
  const lamps: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.005, 8, 6), MAT.emissive(0xff3322, 1.2));
    l.position.set(-0.19 + i * 0.054, 0.095, 0.012);
    g.add(l);
    lamps.push(l);
  }
  for (let r = 0; r < 2; r++)
    for (let i = 0; i < 16; i++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.012, 0.008), MAT.steel());
      s.position.set(-0.2 + i * 0.026, 0.045 - r * 0.025, 0.012);
      s.rotation.x = r ? -0.3 : 0.3;
      g.add(s);
    }
  return {
    group: g,
    update(t: number) {
      lamps.forEach((l, i) => {
        const on = Math.sin(t * 6 + i * 2.1) > 0.3 ? 1 : 0;
        (l.material as THREE.MeshBasicMaterial).color.setRGB(on ? 1.8 : 0.12, on ? 0.22 : 0.02, on ? 0.12 : 0.02);
      });
    },
  };
}

/* ------------------------------------------------------------------ */
/* Network / AI props                                                  */
/* ------------------------------------------------------------------ */
export function makeRack(h = 2.0) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.6, h, 1.1), MAT.ironPainted(0x1b1e22));
  body.position.y = h / 2;
  body.castShadow = body.receiveShadow = true;
  g.add(body);
  const units: THREE.Mesh[] = [];
  for (let i = 0; i < 14; i++) {
    const u = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.11, 0.03), MAT.plastic(0x24282e, 0.5));
    u.position.set(0, 0.2 + i * 0.125, 0.56);
    g.add(u);
    units.push(u);
    for (let k = 0; k < 6; k++) {
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.004, 6, 5), MAT.emissive(0x33ff88, 1.2));
      led.position.set(-0.2 + k * 0.075, 0.2 + i * 0.125, 0.578);
      g.add(led);
      units.push(led as unknown as THREE.Mesh);
    }
  }
  return {
    group: g,
    update(t: number) {
      g.children.forEach((c, i) => {
        const m = (c as THREE.Mesh).material as THREE.MeshBasicMaterial;
        if (m && m.isMeshBasicMaterial) {
          const on = Math.sin(t * (3 + (i % 5)) + i) > 0.1 ? 1 : 0.05;
          m.color.setRGB(0.1 * on, 1.6 * on, 0.7 * on);
        }
      });
    },
  };
}

export function makeGpuBoard(w = 0.5, d = 0.22) {
  const g = new THREE.Group();
  const board = new THREE.Mesh(new THREE.BoxGeometry(w, 0.006, d), MAT.pcb(0x12321f));
  board.position.y = 0.003;
  g.add(board);
  const heatsink = new THREE.Mesh(new THREE.BoxGeometry(w * 0.6, 0.03, d * 0.8), MAT.steel());
  heatsink.position.y = 0.02;
  g.add(heatsink);
  for (let i = 0; i < 18; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(w * 0.6, 0.03, 0.002), MAT.steel());
    fin.position.set(0, 0.036, -d * 0.36 + i * (d * 0.72) / 17);
    g.add(fin);
  }
  const fan = new THREE.Mesh(new THREE.CylinderGeometry(d * 0.34, d * 0.34, 0.006, 24), MAT.black(0.6));
  fan.position.set(-w * 0.32, 0.012, 0);
  g.add(fan);
  const blades = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(d * 0.3, 0.002, 0.02), MAT.black(0.5));
    b.position.set(d * 0.15, 0, 0);
    b.rotation.y = (i / 7) * Math.PI * 2;
    blades.add(b);
  }
  blades.position.set(-w * 0.32, 0.016, 0);
  g.add(blades);
  return {
    group: g,
    update(t: number) {
      blades.rotation.y = t * 7;
    },
  };
}

/** a neural-network layer stack in glass and light (AI world) */
export function makeNetLayerStack(layers = [6, 10, 10, 6, 3], spacing = 0.34) {
  const g = new THREE.Group();
  const nodes: THREE.Mesh[] = [];
  const pos: THREE.Vector3[][] = [];
  layers.forEach((n, li) => {
    pos[li] = [];
    for (let i = 0; i < n; i++) {
      const p = new THREE.Vector3(li * spacing - ((layers.length - 1) * spacing) / 2, (i - (n - 1) / 2) * 0.2, 0);
      pos[li].push(p);
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 18, 14),
        new THREE.MeshPhysicalMaterial({ color: 0x0d2030, emissive: 0x48c8ff, emissiveIntensity: 0.5, roughness: 0.15, metalness: 0.1, clearcoat: 1 }),
      );
      m.position.copy(p);
      g.add(m);
      nodes.push(m);
    }
  });
  const edges: number[] = [];
  for (let l = 0; l < layers.length - 1; l++) for (const a of pos[l]) for (const b of pos[l + 1]) edges.push(a.x, a.y, a.z, b.x, b.y, b.z);
  const eg = new THREE.BufferGeometry();
  eg.setAttribute("position", new THREE.Float32BufferAttribute(edges, 3));
  const lines = new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color: 0x3aa8e0, transparent: true, opacity: 0.18 }));
  g.add(lines);
  return {
    group: g,
    nodes,
    update(t: number) {
      nodes.forEach((n, i) => {
        const v = Math.max(0, Math.sin(t * 2.2 - i * 0.55)) ** 3;
        (n.material as THREE.MeshPhysicalMaterial).emissiveIntensity = 0.25 + v * 2.4;
      });
      (lines.material as THREE.LineBasicMaterial).opacity = 0.12 + 0.12 * (Math.sin(t * 1.3) * 0.5 + 0.5);
    },
  };
}

export { mat, sstep, easeInOut };
