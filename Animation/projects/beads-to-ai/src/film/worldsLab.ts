/**
 * WORLD D — the electronic revolution: the ENIAC room, the relay laboratory,
 * the Manchester Baby, and the stored-program bench.
 * WORLD E — the semiconductor revolution: macro rigs for tube, transistor,
 * integrated circuit, microprocessor and wafer.
 */
import * as THREE from "three";
import { World, ShotCtx } from "./types";
import { drawTex, texStone, texPlain } from "./tex";
import { rng } from "./util";
import { ENV, makeDust, makeShaft, glowSprite } from "./world";
import { MAT, makeRoom, makeBench, makePipeRun, makeCrate, makeLamp } from "./kit";
import { makeEniacPanel, makeRelayRack, makeTube, makeTubeRack, makePointContactTransistor, makeICDie, makeWafer } from "./machines";
import { makePerson } from "./chars";

import { makeChip } from "./assets";

/* ================================================================== */
/* WORLD D — ENIAC / relay lab                                         */
/* ================================================================== */

export const LAB = {
  eniac: new THREE.Vector3(0, 0, -4),
  relay: new THREE.Vector3(6, 0, -1),
  baby: new THREE.Vector3(-6, 0, 1.5),
};

export function buildLab(): World {
  const scene = new THREE.Scene();
  scene.environment = ENV.dark ?? null;
  scene.background = new THREE.Color(0x05070a);
  scene.fog = new THREE.FogExp2(0x0a1016, 0.02);

  // a big institutional room: tiled walls, a polished floor, high ceiling
  const room = makeRoom({
    w: 20,
    d: 16,
    h: 6.4,
    wall: new THREE.MeshStandardMaterial({ map: texPlain(0x9aa2a0, 4, [6, 3], 0.1), roughness: 0.75 }),
    floor: new THREE.MeshStandardMaterial({ map: texStone(0x5a5e5e, 12, [10, 10], 16), roughness: 0.35, metalness: 0.1 }),
    ceil: MAT.concrete(0x3a3e40),
    ribs: { mat: MAT.ironPainted(0x2e3a3a), every: 3.2, depth: 0.3 },
  });
  scene.add(room.group);

  // ---------- ENIAC: a wall of panels, U-shaped, with cable trays ----------
  const panels: ReturnType<typeof makeEniacPanel>[] = [];
  // a concave arc of panels, every instrument face turned toward the lens
  const N = 14;
  const ARC_R = 5.6;
  for (let i = 0; i < N; i++) {
    const p = makeEniacPanel(36, 0.66, 2.6);
    const a = -0.48 * Math.PI + (i / (N - 1)) * 0.96 * Math.PI;
    p.group.position.set(Math.sin(a) * ARC_R, 0, LAB.eniac.z - (1 - Math.cos(a)) * 3.4);
    p.group.rotation.y = -a;
    scene.add(p.group);
    panels.push(p);
  }
  // cable trays overhead and bundles dropping to the panels
  const tray = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.12, 0.5), MAT.ironPainted(0x2a2e30));
  tray.position.set(0, 4.2, -3.0);
  scene.add(tray);
  const bundleM = MAT.fabric(0x1a1c1e, 4);
  for (let i = 0; i < 16; i++) {
    const x = -5.6 + i * 0.75;
    const zb = -3.0 - Math.pow(Math.abs(x) / 5.6, 2) * 3.4;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, 4.16, -3.0),
      new THREE.Vector3(x + 0.1, 3.4, (zb + -3.0) / 2),
      new THREE.Vector3(x, 2.35, zb + 0.2),
    ]);
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.05, 7, false), bundleM));
  }

  // ---------- relay laboratory racks ----------
  const racks: ReturnType<typeof makeRelayRack>[] = [];
  for (let i = 0; i < 3; i++) {
    const r = makeRelayRack(4, 8, 2.2);
    r.group.position.set(3.5 + i * 2.7, 0, -0.5);
    r.group.rotation.y = -0.25;
    scene.add(r.group);
    racks.push(r);
  }
  // ---------- the small stored-program machine ----------
  const babyBench = makeBench(2.0, 0.8, 0.9, MAT.deck(0x7a6a52, 5), MAT.ironPainted(0x3a4240));
  babyBench.position.set(-6.2, 0, 1.6);
  scene.add(babyBench);
  const babyTubes = makeTubeRack(10);
  babyTubes.group.position.set(-6.35, 0.95, 1.62);
  babyTubes.group.rotation.y = 0.12;
  babyTubes.group.scale.setScalar(0.75);
  scene.add(babyTubes.group);
  // the console: a sloping panel with a small round CRT, meters and switches
  const console = new THREE.Group();
  const conBody = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.42), MAT.ironPainted(0x39423e));
  conBody.position.set(0, 0.1, 0);
  console.add(conBody);
  const conFace = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.3, 0.05), MAT.ironPainted(0x2c3532));
  conFace.position.set(0, 0.32, 0.16);
  conFace.rotation.x = 0.32;
  console.add(conFace);
  const crtBezel = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 8, 24), MAT.plastic(0x1a1e1c, 0.4));
  crtBezel.position.set(-0.13, 0.34, 0.19);
  crtBezel.rotation.x = 0.32;
  console.add(crtBezel);
  const progTex = drawTex(256, 256, (c, w, h) => {
    c.fillStyle = "#04170c";
    c.fillRect(0, 0, w, h);
    c.font = "600 19px 'Courier New', monospace";
    c.fillStyle = "#7dffb4";
    const lines = ["000  TA  D", "001  LD  3", "002  AD  7", "003  ST  9", "004  JMP 001"];
    lines.forEach((t, i) => c.fillText(t, 18, 46 + i * 34));
    c.strokeStyle = "rgba(125,255,180,0.25)";
    c.lineWidth = 1;
    for (let y = 0; y < h; y += 4) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    const g = c.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * 0.6);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,0.75)");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
  const crtScreen = new THREE.Mesh(new THREE.CircleGeometry(0.068, 28), new THREE.MeshBasicMaterial({ map: progTex, toneMapped: false }));
  crtScreen.position.set(-0.13, 0.345, 0.196);
  crtScreen.rotation.x = 0.32;
  console.add(crtScreen);
  for (let i = 0; i < 5; i++) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.03, 0.01), MAT.plastic(0xe8e0cc, 0.5));
    sw.position.set(0.04 + i * 0.045, 0.31, 0.2);
    sw.rotation.x = 0.32;
    console.add(sw);
  }
  for (let i = 0; i < 2; i++) {
    const meter = new THREE.Mesh(new THREE.CircleGeometry(0.032, 20), MAT.plastic(0xe8e0cc, 0.45));
    meter.position.set(0.02 + i * 0.075, 0.37, 0.2);
    meter.rotation.x = 0.32;
    console.add(meter);
  }
  console.position.set(-6.02, 0.92, 1.44);
  console.scale.setScalar(1.18);
  console.rotation.y = 0.16;
  scene.add(console);
  const crtGlow = glowSprite(0x66ffaa, 0.1, 0.1);
  crtGlow.position.set(-6.16, 1.28, 1.66);
  scene.add(crtGlow);

  // a work lamp over the small machine, so the stored-program bench reads
  const babyLamp = makeLamp("strip", 0xffe0b0);
  babyLamp.position.set(-5.5, 2.1, 1.1);
  scene.add(babyLamp);
  room.addLight([-6.1, 1.9, 1.9], 0xffd9a8, 7, 5.5, 1.7);
  room.addLight([-6.2, 1.1, 2.6], 0xbfd8ff, 3.2, 4.5, 1.8);

  // ---------- the paperwork age: card files, ledger stacks, a clock ----------
  const fileM = MAT.timber(0x6a4a30, 5);
  for (let i = 0; i < 4; i++) {
    const cab = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.35, 0.6), fileM);
    body.position.y = 0.675;
    body.castShadow = body.receiveShadow = true;
    cab.add(body);
    for (let d = 0; d < 5; d++) {
      const dr = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.2, 0.03), MAT.timber(0x8a6440, 6 + d));
      dr.position.set(0, 0.2 + d * 0.26, 0.31);
      cab.add(dr);
      const pull = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 0.03), MAT.brass());
      pull.position.set(0, 0.2 + d * 0.26, 0.34);
      cab.add(pull);
    }
    cab.position.set(2.2 + (i % 2) * 1.5, 0, -1.2 - Math.floor(i / 2) * 1.0);
    cab.rotation.y = -0.16;
    scene.add(cab);
  }
  // stacks of census ledgers on a table
  const ledgerTable = makeBench(1.8, 0.7, 0.78, MAT.deck(0x7a6448, 7), MAT.timber(0x4a3424, 3));
  ledgerTable.position.set(-1.4, 0, -2.0);
  scene.add(ledgerTable);
  for (let s2 = 0; s2 < 3; s2++) {
    let y = 0.8;
    for (let b = 0; b < 4 + s2; b++) {
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.055, 0.32), MAT.fabric([0x6a3a2a, 0x3a4a5a, 0x4a4436][s2], 3 + b));
      led.position.set(-1.4 + (s2 - 1) * 0.52 + (b % 2) * 0.01, y, -2.0 + (b % 3) * 0.012);
      led.rotation.y = (b % 2) * 0.05 - 0.02;
      led.castShadow = true;
      scene.add(led);
      y += 0.056;
    }
  }
  // a wall clock: the century's most honest computer
  const clockFace = drawTex(512, 512, (c, w, h) => {
    c.fillStyle = "#efe6cf";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#2a2018";
    c.lineWidth = 10;
    c.beginPath();
    c.arc(w / 2, h / 2, w * 0.44, 0, 7);
    c.stroke();
    c.fillStyle = "#2a2018";
    c.font = "600 40px Georgia, serif";
    c.textAlign = "center";
    for (let i = 1; i <= 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      c.fillText(String(i), w / 2 + Math.cos(a) * w * 0.36, h / 2 + Math.sin(a) * w * 0.36 + 14);
    }
    c.strokeStyle = "#2a2018";
    c.lineWidth = 8;
    c.beginPath();
    c.moveTo(w / 2, h / 2);
    c.lineTo(w / 2 + w * 0.2, h / 2 - w * 0.16);
    c.stroke();
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(w / 2, h / 2);
    c.lineTo(w / 2 - w * 0.05, h / 2 - w * 0.32);
    c.stroke();
  });
  const clock = new THREE.Group();
  const clockRim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 10, 40), MAT.timber(0x4a3424, 4));
  clock.add(clockRim);
  const clockDial = new THREE.Mesh(new THREE.CircleGeometry(0.4, 40), new THREE.MeshStandardMaterial({ map: clockFace, roughness: 0.8 }));
  clockDial.position.z = 0.01;
  clock.add(clockDial);
  clock.position.set(-6.6, 3.0, -2.2);
  clock.rotation.y = 0.45;
  clock.scale.setScalar(0.6);
  scene.add(clock);

  // punch cards, fanned across a table beside the reading press
  const cardBench = makeBench(1.4, 0.66, 0.74, MAT.deck(0x8a7458, 9), MAT.ironPainted(0x3a4240));
  cardBench.position.set(4.4, 0, -0.5);
  scene.add(cardBench);
  for (let i = 0; i < 11; i++) {
    const crd = new THREE.Mesh(new THREE.PlaneGeometry(0.187, 0.083), new THREE.MeshStandardMaterial({ map: texPlain(0xd8c79a, 4, [1, 1], 0.06), roughness: 0.92 }));
    crd.rotation.x = -Math.PI / 2;
    crd.rotation.z = (rng(60 + i)() - 0.5) * 0.9;
    crd.position.set(4.4 + (rng(70 + i)() - 0.5) * 0.5, 0.742 + i * 0.0008, -0.5 + (rng(80 + i)() - 0.5) * 0.3);
    scene.add(crd);
  }

  // ---------- Turing's chalkboard: a tape machine drawn at human scale ----------
  const board = new THREE.Group();
  board.position.set(-5.6, 0, -0.6);
  const boardSlab = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.8, 0.07), MAT.ironPainted(0x1e2a26));
  boardSlab.position.y = 1.55;
  board.add(boardSlab);
  const chalk = drawTex(1024, 640, (c, w, h) => {
    c.fillStyle = "#1b2a24";
    c.fillRect(0, 0, w, h);
    const r = rng(21);
    c.globalAlpha = 0.1;
    for (let i = 0; i < 40; i++) {
      c.fillStyle = "#cfe8dd";
      c.fillRect(r() * w, r() * h, 30 + r() * 180, 1.6);
    }
    c.globalAlpha = 1;
    c.strokeStyle = "#e8f4ee";
    c.fillStyle = "#e8f4ee";
    c.lineWidth = 4;
    // a strip of tape with cells
    const y = h * 0.46;
    c.beginPath();
    c.moveTo(40, y);
    c.lineTo(w - 40, y);
    c.lineTo(w - 40, y + 150);
    c.lineTo(40, y + 150);
    c.closePath();
    c.stroke();
    for (let i = 1; i < 14; i++) {
      const x = 40 + (i * (w - 80)) / 14;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x, y + 150);
      c.stroke();
    }
    // a few symbols, 1s and 0s in chalk
    c.font = "600 76px Georgia, serif";
    for (let i = 0; i < 14; i++) {
      const x = 40 + ((i + 0.5) * (w - 80)) / 14;
      c.fillText(r() > 0.5 ? "1" : "0", x - 20, y + 100);
    }
    // the head, a box with a lens, and an arrow down onto the cell
    const hx = 40 + (6.5 * (w - 80)) / 14;
    c.lineWidth = 5;
    c.strokeRect(hx - 52, y - 118, 104, 74);
    c.font = "500 30px Georgia, serif";
    c.fillText("q", hx - 12, y - 66);
    c.beginPath();
    c.moveTo(hx, y - 44);
    c.lineTo(hx, y - 8);
    c.stroke();
    c.beginPath();
    c.moveTo(hx - 14, y - 22);
    c.lineTo(hx, y - 6);
    c.lineTo(hx + 14, y - 22);
    c.stroke();
    // rules, as a bulleted list at the top
    c.lineWidth = 3;
    c.font = "500 34px 'Courier New', monospace";
    const rules = ["read symbol", "write symbol", "move left / right", "change state"];
    rules.forEach((t, i) => {
      c.fillText("· " + t, 60, 78 + i * 46);
    });
    // a small state diagram, circle and arrow, bottom right
    c.beginPath();
    c.arc(w - 190, h - 150, 62, 0, 7);
    c.stroke();
    c.font = "600 44px Georgia, serif";
    c.fillText("q0", w - 220, h - 134);
  });
  const boardFace = new THREE.Mesh(new THREE.PlaneGeometry(2.86, 1.66), new THREE.MeshStandardMaterial({ map: chalk, roughness: 0.95 }));
  boardFace.position.set(0, 1.55, 0.041);
  board.add(boardFace);
  for (const x of [-1.4, 1.4]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.5, 0.07), MAT.ironPainted(0x2a3230));
    leg.position.set(x, 0.75, 0);
    board.add(leg);
  }
  const chalkTray = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.05, 0.12), MAT.ironPainted(0x2a3230));
  chalkTray.position.set(-0.6, 0.63, 0.1);
  board.add(chalkTray);
  scene.add(board);
  const turingRig = new THREE.Group();
  turingRig.add(board);
  scene.add(turingRig);

  // the paper tape itself: a strip running off a spool over the bench
  const tapeLine: THREE.Mesh[] = [];
  const tapeMat = new THREE.MeshStandardMaterial({ map: texPlain(0xdcd2b4, 3, [24, 1], 0.1), roughness: 0.95 });
  for (let i = 0; i < 26; i++) {
    const cell = new THREE.Mesh(new THREE.PlaneGeometry(0.052, 0.075), tapeMat);
    cell.rotation.x = -Math.PI / 2;
    cell.position.set(-6.55 + (i % 13) * 0.055, 0.925, 1.42 + Math.floor(i / 13) * 0.09);
    turingRig.add(cell);
    tapeLine.push(cell);
  }
  const spool = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 18), MAT.timber(0x6a4a30, 4));
  spool.position.set(-6.15, 0.95, 1.5);
  spool.rotation.x = Math.PI / 2;
  turingRig.add(spool);

  // ---------- set dressing: tool carts, stools, spools of cable ----------
  for (let i = 0; i < 3; i++) {
    const c = makeCrate(0.5, 5 + i, MAT.ironPainted(0x3a4040));
    c.position.set(-3.2 + i * 0.7, 0, 2.6);
    c.rotation.y = i;
    scene.add(c);
  }
  const pipes = makePipeRun(10, 5.4, -7.4, 0.09, MAT.copper());
  scene.add(pipes);

  // ---------- people: operators and programmers ----------
  const ops: ReturnType<typeof makePerson>[] = [];
  const coats = [0xe8e4d8, 0xd8d2c2, 0xbfc4c8, 0xe0dcd0, 0xcdc6b4];
  for (let i = 0; i < 5; i++) {
    const p = makePerson({ tunic: coats[i], skin: i % 2 ? 0xd8b48c : 0xb0805c, hair: i % 3 ? 0x2a1c14 : 0x5a4432, female: i !== 1, apron: null, lod: 0.9 });
    p.group.position.set(-1.6 + i * 1.0, 0, -2.05 - (i % 2) * 0.6);
    p.group.rotation.y = Math.PI * 0.9 + i * 0.3;
    scene.add(p.group);
    ops.push(p);
  }

  // shafts from high windows (cold daylight), and glowing tube wash
  const shafts: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const s = makeShaft(7.5, 0.6, 2.4, 0xcfe4ff, 0.09);
    s.position.set(-8 + i * 8, 6.0, -5.4);
    s.rotation.z = -0.34;
    scene.add(s);
    shafts.push(s);
  }
  const wash = room.addLight([0, 1.9, -6.2], 0xff8a3a, 9, 11, 1.8);
  // a soft, cold front key so the panel faces and the people read
  room.addSpot([1.4, 4.4, 4.6], [0, 1.2, -3.2], 0xa8c2ea, 15, 0.8, 0.7);
  room.addLight([-2.2, 2.6, 2.2], 0x9fb8e8, 7, 14, 1.5);
  const cold = room.addLight([-7, 4.5, 2], 0x9fc4ff, 8, 16, 1.5);

  const dust = makeDust(420, new THREE.Vector3(18, 6, 14), new THREE.Vector3(0, 2.6, -2), 0.02, 0xdce8ff, 0.4, 0.05, 8);
  scene.add(dust.points);

  return {
    scene,
    update(t: number, _cam: THREE.PerspectiveCamera, ctx: ShotCtx) {
      dust.update(t);
      // Turing's diagram only exists in 1936: the hall is a records hall before that
      turingRig.visible = /^B0(4[7-9]|5[01])$/.test(ctx.id);
      panels.forEach((p, i) => {
        p.update(t, i * 0.7);
        p.lamps.forEach((l, k) => {
          const on = Math.sin(t * (2.6 + (k % 3)) + i * 0.9 + k) > 0.35;
          l.visible = on;
        });
      });
      racks.forEach((r, i) => r.update(t, 0.7 + 0.3 * Math.sin(t * 0.4 + i)));
      babyTubes.update(t);
      wash.intensity = 12 * (0.9 + 0.1 * Math.sin(t * 3.1));
      ops.forEach((p, i) => {
        p.idle(t + i);
        // subtle shift of weight, and one operator turns to talk
        p.group.rotation.y = Math.PI * 0.9 + i * 0.3 + Math.sin(t * 0.22 + i * 2) * 0.12;
        p.walk(t * 0.6 + i, 0);
      });
      const flicker = 0.8 + 0.2 * Math.sin(t * 7.3) * Math.sin(t * 2.1);
      crtGlow.material.opacity = 0.18 * flicker;
      void cold;
      void ctx;
    },
  };
}

/* ================================================================== */
/* WORLD E — macro: tube, transistor, IC, CPU, wafer                   */
/* ================================================================== */

export function buildMacro(): World {
  const scene = new THREE.Scene();
  scene.environment = ENV.dark ?? null;
  scene.background = new THREE.Color(0x04070c);
  scene.fog = null;

  // a dark, wet-looking studio plane with a soft falloff: macro work is all light
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(40, 64),
    new THREE.MeshStandardMaterial({ color: 0x0a0e14, roughness: 0.18, metalness: 0.5 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // key/rim lights deliberately placed for silhouette
  const key = new THREE.SpotLight(0xdfe8ff, 60, 60, 0.5, 0.7, 1.3);
  key.position.set(4, 8, 5);
  key.target.position.set(0, 1.2, 0);
  scene.add(key, key.target);
  const rim = new THREE.SpotLight(0x66c8ff, 40, 50, 0.8, 0.85, 1.3);
  rim.position.set(-7, 4, -7);
  rim.target.position.set(0, 1.2, 0);
  scene.add(rim, rim.target);
  const warm = new THREE.PointLight(0xff9a44, 14, 14, 1.5);
  warm.position.set(0, 1.5, 1.6);
  scene.add(warm);

  // --- a giant vacuum tube on a plinth (the size of a room) ---
  const tubePlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 1.15, 32), MAT.ironPainted(0x1e242a));
  tubePlinth.position.set(0, 0.575, 0);
  tubePlinth.castShadow = tubePlinth.receiveShadow = true;
  scene.add(tubePlinth);
  const bigTube = makeTube(3.4);
  bigTube.group.position.set(0, 1.15, 0);
  scene.add(bigTube.group);

  // --- the transistor, in a lit groove ---
  const tr = makePointContactTransistor(60);
  tr.position.set(4.2, 0.02, 1.2);
  scene.add(tr);

  // --- integrated circuit die, wafer, CPU package ---
  const ic = makeICDie(60);
  ic.position.set(-4.6, 0.02, 1.6);
  scene.add(ic);
  const wafer = makeWafer(0.16);
  wafer.group.position.set(-4.4, 0.02, -2.0);
  scene.add(wafer.group);
  const cpu = new THREE.Group();
  const cpuBody = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.012, 0.09), MAT.silicon());
  cpuBody.position.y = 0.006;
  cpu.add(cpuBody);
  const socket = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.006, 0.12), MAT.black(0.5));
  socket.position.y = 0.003;
  cpu.add(socket);
  for (let i = 0; i < 24; i++) {
    for (const s of [-1, 1]) {
      const pin = new THREE.Mesh(new THREE.BoxGeometry(0.0012, 0.003, 0.006), MAT.brass());
      pin.position.set(-0.045 + (i / 23) * 0.09, 0.0015, s * 0.062);
      cpu.add(pin);
    }
  }
  cpu.position.set(6.2, 0.0, -1.2);
  scene.add(cpu);
  // a small forest of older chips behind it
  for (let i = 0; i < 9; i++) {
    const c = makeChip(0.03, 0.008, 16);
    c.position.set(5.3 + (i % 3) * 0.5, 0.004, -2.4 + Math.floor(i / 3) * 0.45);
    c.rotation.y = rng(i)() * 0.6;
    scene.add(c);
  }
  // magnifier / probe stand as a foreground silhouette
  const probe = new THREE.Group();
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 1.6), MAT.steel());
  arm.position.set(0, 0.9, 0);
  probe.add(arm);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.3, 12), MAT.steel());
  tip.position.set(0, 0.72, 0.7);
  tip.rotation.x = Math.PI;
  probe.add(tip);
  probe.position.set(2.6, 0, 3.2);
  probe.rotation.y = -0.4;
  scene.add(probe);

  const dust = makeDust(160, new THREE.Vector3(14, 3, 14), new THREE.Vector3(0, 1.2, 0), 0.01, 0xbfe0ff, 0.35, 0.02, 5);
  scene.add(dust.points);

  return {
    scene,
    update(t: number, _cam: THREE.PerspectiveCamera, ctx: ShotCtx) {
      dust.update(t);
      // the tube's filament breathes; the chips pulse; the wafer's dies race
      bigTube.setGlow(0.5 + 0.5 * Math.sin(t * 1.7));
      wafer.update(t);
      warm.intensity = 6 + 3 * Math.sin(t * 2.3);
      // the tube glows harder when the narration talks about tubes
      void ctx;
    },
  };
}
