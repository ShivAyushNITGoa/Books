/**
 * WORLD B — "The mechanical age" (17th century workshops, brass instruments)
 * and WORLD C — "The age of programmable machines" (Jacquard's mill, Babbage's
 * engine room, Ada Lovelace's study).
 *
 * Interior logic borrowed from the v1 film (a room you can enter, a bench that
 * holds the hero object) — but every room now has depth behind it: windows with
 * a lit street, mezzanines, back rooms, and background life outside the frame.
 */
import * as THREE from "three";
import { World, ShotCtx } from "./types";
import { drawTex, texWood, texStone } from "./tex";
import { rng } from "./util";
import { ENV } from "./world";
import { MAT, makeRoom, makeWindow, makeBench, makeShelves, makeDesk, makeCrate, makeLamp, makeTruss, makeBarrel } from "./kit";
import {
  makeNapiersBones,
  makeSlideRule,
  makePascaline,
  makeLeibnizDrum,
  makeJacquardLoom,
  makeDifferenceEngine,
  makeAnalyticalEngine,
} from "./machines";
import { makePerson, makeScroll, makeCoin } from "./chars";
import { makeDust, makeShaft, glowSprite } from "./world";

/* ================================================================== */
/* WORLD B — the seventeenth-century workshop                          */
/* ================================================================== */

export const MECH = {
  /** hero object positions */
  table: new THREE.Vector3(0, 1.02, -1.4),
};

export function buildMech(): World & { rigs: Record<string, { update(t: number, n?: number): void }> } {
  const scene = new THREE.Scene();
  scene.environment = ENV.warm ?? null;
  scene.background = new THREE.Color(0x0d0a08);
  scene.fog = new THREE.FogExp2(0x2a2016, 0.028);

  const room = makeRoom({
    w: 7.2,
    d: 7.6,
    h: 3.2,
    wall: MAT.plaster(0xcfc0a4, 7),
    floor: MAT.deck(0x6a4a30, 3),
    ceil: new THREE.MeshStandardMaterial({ map: texWood(0x3a2818, 4, [3, 3], 8), roughness: 0.9 }),
    ribs: { mat: MAT.timber(0x3a2818, 5), every: 2.2, depth: 0.2 },
    dado: { h: 1.1, mat: MAT.timber(0x4a3424, 6) },
  });
  scene.add(room.group);

  // the big workbench in the middle; every rig sits ON this height
  const BENCH_H = 0.95;
  const TOP = BENCH_H + 0.05;
  const bench = makeBench(3.2, 1.05, BENCH_H, MAT.deck(0x8a6240, 5), MAT.timber(0x4a3424, 4));
  bench.position.set(0, 0, -1.5);
  scene.add(bench);

  // window wall behind the bench, with the workshop's own light
  const winL = makeWindow("sash", 1.5, 2.2);
  winL.position.set(-2.6, 2.0, -4.4);
  scene.add(winL);
  const winR = makeWindow("sash", 1.5, 2.2);
  winR.position.set(2.6, 2.0, -4.4);
  scene.add(winR);

  // back room: shelves, crates, barrels, a stool
  const shelves = makeShelves(1.8, 2.2, 0.34, 5, 4, [0x6a3a2a, 0x3a4a3a, 0x4a3a5a, 0xa08050]);
  shelves.position.set(-3.6, 0, -3.0);
  shelves.rotation.y = 0.5;
  scene.add(shelves);
  for (let i = 0; i < 4; i++) {
    const c = makeCrate(0.5 + i * 0.06, 3 + i);
    c.position.set(3.2 + (i % 2) * 0.7, 0, -2.6 + Math.floor(i / 2) * 0.9);
    c.rotation.y = i * 0.5;
    scene.add(c);
  }
  const barrel = makeBarrel(0.3, 0.9, 4);
  barrel.position.set(3.4, 0, 0.4);
  scene.add(barrel);

  // the hero rigs, parked in the room, moved into frame per shot
  const rigs: Record<string, { group: THREE.Group; update(t: number, n?: number): void }> = {};
  const bones = makeNapiersBones();
  bones.group.position.set(-1.05, TOP, -1.35);
  bones.group.rotation.y = 0.2;
  scene.add(bones.group);
  rigs.bones = bones;

  const slide = makeSlideRule(0.62);
  slide.group.position.set(-0.05, TOP + 0.002, -1.25);
  slide.group.rotation.y = -0.25;
  scene.add(slide.group);
  rigs.slide = slide;

  const pasc = makePascaline();
  pasc.group.position.set(0.95, TOP, -1.6);
  pasc.group.rotation.y = -0.15;
  scene.add(pasc.group);
  rigs.pascaline = pasc;

  const leib = makeLeibnizDrum();
  leib.group.position.set(0.15, TOP, -2.15);
  leib.group.rotation.y = 0.12;
  leib.group.scale.setScalar(1.1);
  scene.add(leib.group);
  rigs.leibniz = leib;

  // a wax tablet, ink, coins and scrolls as bench clutter
  const clutter = new THREE.Group();
  const r = rng(5);
  for (let i = 0; i < 9; i++) {
    const c = makeCoin(1);
    c.position.set(-1.35 + r() * 2.7, TOP + 0.004, -1.75 - r() * 0.3);
    c.rotation.set(Math.PI / 2, 0, r() * 6);
    clutter.add(c);
  }
  for (let i = 0; i < 3; i++) {
    const s = makeScroll(0.26 + r() * 0.12);
    s.position.set(-1.3 + i * 0.85, TOP + 0.03, -1.95 + r() * 0.12);
    s.rotation.set(Math.PI / 2, r() * 3, 0);
    clutter.add(s);
  }
  scene.add(clutter);

  // lamp on the bench: the room's key light
  const lamp = makeLamp("oil", 0xffca80);
  lamp.position.set(-1.9, 1.45, -1.9);
  scene.add(lamp);
  const lampLight = room.addLight([-1.9, 1.42, -1.9], 0xffbe76, 16, 9, 1.5);
  // window fill: cool dawn, the only other source
  const dayFill = room.addSpot([-2.6, 2.4, -3.9], [-2.4, 0.9, -1.6], 0xbcd4e8, 22, 0.8, 0.7);
  void dayFill;

  // furniture behind the camera so the room is not a set flat
  const desk = makeDesk(1.4, 0.7, 0.76);
  desk.position.set(-3.4, 0, 2.2);
  desk.rotation.y = -0.6;
  scene.add(desk);

  // a person working at the desk (background life)
  const worker = makePerson({ tunic: 0x4a3a2a, skin: 0xcaa07a, hair: 0x2a1a12, beard: true, apron: 0x6a5a40 });
  worker.group.position.set(-3.5, 0, 2.6);
  worker.group.rotation.y = 2.1;
  scene.add(worker.group);

  const dust = makeDust(260, new THREE.Vector3(7, 3.0, 7.4), new THREE.Vector3(0, 1.6, -1), 0.014, 0xffe6bd, 0.4, 0.05, 3);
  scene.add(dust.points);
  const shafts = [makeShaft(4.2, 0.55, 1.5, 0xffe0a8, 0.12), makeShaft(4.2, 0.55, 1.5, 0xffe0a8, 0.1)];
  shafts[0].position.set(-2.6, 3.3, -4.0);
  shafts[0].rotation.z = 0.22;
  shafts[1].position.set(2.6, 3.3, -4.0);
  shafts[1].rotation.z = -0.22;
  scene.add(...shafts);

  let activeRig = "";
  return {
    scene,
    rigs,
    update(t: number, _cam: THREE.PerspectiveCamera, ctx: ShotCtx) {
      dust.update(t);
      worker.idle(t);
      worker.walk(t * 0.4, 0.0);
      // lamp flicker keeps the room alive
      const fl = 0.86 + 0.14 * (Math.sin(t * 9.3) * 0.5 + Math.sin(t * 13.7) * 0.3 + Math.sin(t * 3.1) * 0.2);
      lampLight.intensity = 9 * fl;
      const glow = lamp.userData.glow as THREE.Sprite | undefined;
      if (glow) glow.material.opacity = 0.5 * fl;
      // which rig is being demonstrated in this shot
      const id = ctx.id;
      if (id !== activeRig) activeRig = id;
      for (const k in rigs) {
        // only animate the rigs near the camera; the rest idle slowly
        const g = rigs[k];
        if (/SLIDE/.test(id) && k === "slide") g.update(t);
        else if (/PASC/.test(id) && k === "pascaline") (g.update as unknown as (t: number, v: number) => void)(t, 1603 + 356);
        else if (/LEIB/.test(id) && k === "leibniz") g.update(t);
        else if (/BONES/.test(id) && k === "bones") g.update(t);
        else if (!/SLIDE|PASC|LEIB|BONES/.test(id)) g.update(t * 0.4);
      }
    },
  };
}

/* ================================================================== */
/* WORLD C — the industrial age: Jacquard mill + Babbage engine room   */
/* ================================================================== */

export const IND = {
  loom: new THREE.Vector3(-3.2, 0, -2.6),
  diff: new THREE.Vector3(1.6, 0, -2.8),
  analytic: new THREE.Vector3(0, 0, 0),
};

export function buildIndustrial(): World {
  const scene = new THREE.Scene();
  scene.environment = ENV.warm ?? null;
  scene.background = new THREE.Color(0x0a0908);
  scene.fog = new THREE.FogExp2(0x241a12, 0.024);

  // the hall: a sawtooth-roof mill building
  const room = makeRoom({
    w: 22,
    d: 18,
    h: 7.5,
    wall: MAT.brick(0x8a5240, 5),
    floor: new THREE.MeshStandardMaterial({ map: texStone(0x6a6058, 9, [8, 8], 14), roughness: 0.9 }),
    ceil: new THREE.MeshStandardMaterial({ map: texWood(0x4a3626, 3, [6, 6], 10), roughness: 0.95 }),
    ribs: { mat: MAT.iron(), every: 2.4, depth: 0.3 },
  });
  scene.add(room.group);

  // roof trusses spanning the hall
  const trusses: THREE.Group[] = [];
  for (let z = -6; z <= 6; z += 3) {
    const tr = makeTruss(20, 0.9, MAT.ironPainted(0x2e3630));
    tr.position.set(0, 7.1, z);
    scene.add(tr);
    trusses.push(tr);
  }

  // tall industrial windows down both sides, with the sky behind them
  for (let z = -6; z <= 6; z += 3) {
    for (const sx of [-1, 1]) {
      const win = makeWindow("industrial", 1.8, 3.4);
      win.position.set(sx * 10.9, 3.4, z);
      win.rotation.y = sx * -Math.PI / 2;
      scene.add(win);
    }
  }

  // ---------- Jacquard loom ----------
  const loom = makeJacquardLoom();
  loom.group.position.copy(IND.loom);
  loom.group.rotation.y = 0.35;
  loom.group.scale.setScalar(1.5);
  scene.add(loom.group);

  // ---------- Difference Engine on a plinth ----------
  const diff = makeDifferenceEngine(7);
  diff.group.position.set(IND.diff.x, 0.9, IND.diff.z);
  diff.group.rotation.y = -0.3;
  diff.group.scale.setScalar(2.0);
  scene.add(diff.group);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 1.6), MAT.ironPainted(0x2b3330));
  plinth.position.set(IND.diff.x, 0.45, IND.diff.z);
  plinth.receiveShadow = plinth.castShadow = true;
  scene.add(plinth);

  // ---------- Analytical Engine: down the far end, monumental ----------
  const analytic = makeAnalyticalEngine();
  analytic.group.position.set(0, 0, -13);
  analytic.group.scale.setScalar(2.2);
  scene.add(analytic.group);

  // ---------- Ada's study: a lit corner in the hall ----------
  const study = new THREE.Group();
  study.position.set(7.0, 0, 2.0);
  const sDesk = makeDesk(1.6, 0.8, 0.78, MAT.timber(0x5a3a24, 8));
  study.add(sDesk);
  // notes, pen, candle
  const noteTex = (seed: number) =>
    drawTex(512, 640, (c, w, h) => {
      c.fillStyle = "#efe4c6";
      c.fillRect(0, 0, w, h);
      c.strokeStyle = "#9a8a68";
      c.lineWidth = 1;
      for (let y = 30; y < h; y += 26) {
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(w, y);
        c.stroke();
      }
      const r = rng(seed);
      c.fillStyle = "#2a2016";
      for (let row = 0; row < 20; row++) {
        let x = 20;
        const y = 48 + row * 26;
        while (x < w - 40) {
          const ww = 8 + r() * 40;
          if (r() > 0.25) c.fillRect(x, y - 10, ww, 3);
          x += ww + 6;
          if (r() > 0.9) x += 20;
        }
      }
      // a diagram: two columns and an arrow
      c.strokeStyle = "#334";
      c.lineWidth = 2;
      c.strokeRect(60, 470, 90, 90);
      c.strokeRect(300, 470, 90, 90);
      c.beginPath();
      c.moveTo(155, 515);
      c.lineTo(295, 515);
      c.stroke();
    });
  for (let i = 0; i < 5; i++) {
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.29), new THREE.MeshStandardMaterial({ map: noteTex(i + 2), roughness: 0.95 }));
    sheet.rotation.x = -Math.PI / 2;
    sheet.rotation.z = (rng(i)() - 0.5) * 0.5;
    sheet.position.set(-0.35 + i * 0.16, 0.785 + i * 0.0015, 0.02 - i * 0.02);
    sDesk.add(sheet);
  }
  const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.2, 12), MAT.plaster(0xe8dcc0, 3));
  candle.position.set(0.55, 0.87, 0.2);
  sDesk.add(candle);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), MAT.emissive(0xffc070, 3));
  flame.scale.y = 2.2;
  flame.position.set(0.55, 0.99, 0.2);
  sDesk.add(flame);
  const candleGlow = glowSprite(0xffb060, 0.5, 0.6);
  candleGlow.position.set(0.55, 0.99, 0.2);
  sDesk.add(candleGlow);
  scene.add(study);
  const studyLight = room.addLight([7.0, 1.35, 2.2], 0xffb878, 5.5, 6, 1.8);

  // shafts of daylight through the mill windows
  const shafts: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const s = makeShaft(7, 0.9, 2.8, 0xdfe8ff, 0.1);
    s.position.set(-9.5 + i * 0.4, 6.4, -6 + i * 4);
    s.rotation.z = -0.5;
    s.rotation.y = 0.3;
    scene.add(s);
    shafts.push(s);
  }

  // background life: workers moving through the hall (they never approach the lens)
  const workers: ReturnType<typeof makePerson>[] = [];
  for (let i = 0; i < 5; i++) {
    const w = makePerson({
      tunic: [0x3a4250, 0x4a3a2e, 0x2e3a3a, 0x50463a, 0x3a3040][i],
      skin: 0xd0a67c,
      hair: 0x241a12,
      apron: 0x5a5040,
      hat: "cap",
      lod: 0.8,
    });
    w.group.position.set(-6 + i * 2.6, 0, 5.4);
    w.group.rotation.y = Math.PI;
    scene.add(w.group);
    workers.push(w);
  }

  const dust = makeDust(500, new THREE.Vector3(22, 7, 18), new THREE.Vector3(0, 3.5, -1), 0.02, 0xffeacc, 0.45, 0.07, 6);
  scene.add(dust.points);

  return {
    scene,
    update(t: number, _cam: THREE.PerspectiveCamera, ctx: ShotCtx) {
      dust.update(t);
      loom.update(t, 1);
      diff.update(t, 1);
      analytic.update(t);
      workers.forEach((w, i) => {
        const ph = (t * 0.06 + i * 0.21) % 1;
        w.group.position.x = -7 + ph * 14;
        w.group.rotation.y = Math.PI / 2;
        w.walk(t * 2.2 + i, 0.6);
      });
      studyLight.intensity = 5.5 * (0.9 + 0.1 * Math.sin(t * 11.3) * Math.sin(t * 5.1));
      candleGlow.material.opacity = 0.5 + 0.12 * Math.sin(t * 13.1);
      // the mill's windows breathe with passing cloud
      const k = 0.85 + 0.15 * Math.sin(t * 0.2);
      shafts.forEach((s) => ((s as unknown as THREE.Group).children?.forEach?.((c) => ((c as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.07 * k)));
      void ctx;
    },
  };
}
