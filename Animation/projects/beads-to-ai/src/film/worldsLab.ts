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
import { makeEniacPanel, makeRelayRack, makeTube, makeTubeRack, makePointContactTransistor, makeFirstIC, make4004, makeWafer } from "./machines";
import { makePerson } from "./chars";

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
  scene.background = new THREE.Color(0x05080c);
  scene.fog = null;

  // a dark gallery floor, wet enough to catch a reflection of each plinth
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: 0x090e13, roughness: 0.52, metalness: 0.28 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // back wall, so the room has a horizon instead of empty void
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 16), new THREE.MeshStandardMaterial({ color: 0x0b1218, roughness: 0.9 }));
  wall.position.set(0, 8, -11);
  scene.add(wall);

  /* ---- a plinth per era-defining object; tops at y = 1.0 ---- */
  // a low, cool base so the wide shots read without flattening the plinth pools
  scene.add(new THREE.AmbientLight(0x6a8bb0, 0.75));
  scene.add(new THREE.HemisphereLight(0x9fc4ff, 0x0a1016, 1.5));
  const wash = new THREE.DirectionalLight(0x9ec4e8, 0.7);
  wash.position.set(-6, 7, 7);
  scene.add(wash);
  const PLINTH = 1.0;
  const objects: THREE.Group[] = [];
  const plinth = (x: number, z: number, w = 1.5, d = 1.5) => {
    w *= 0.62;
    d *= 0.62;
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, PLINTH, d), new THREE.MeshStandardMaterial({ color: 0x151b20, roughness: 0.72, metalness: 0.25 }));
    body.position.y = PLINTH / 2;
    body.castShadow = body.receiveShadow = true;
    g.add(body);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.05, 0.03, d + 0.05), new THREE.MeshStandardMaterial({ color: 0x30393f, roughness: 0.82, metalness: 0.15 }));
    lip.position.y = PLINTH + 0.02;
    g.add(lip);
    g.position.set(x, 0, z);
    scene.add(g);
    objects.push(g);
    return g;
  };

  const keyLight = (x: number, y: number, z: number, target: [number, number, number], color = 0xfff0d8, intensity = 55, angle = 0.55) => {
    const s = new THREE.SpotLight(color, intensity, 22, angle, 0.75, 1.5);
    s.position.set(x, y, z);
    s.target.position.set(...target);
    scene.add(s, s.target);
    return s;
  };
  const rimLight = (x: number, y: number, z: number, target: [number, number, number], color = 0x66c8ff, intensity = 26) => {
    const s = new THREE.SpotLight(color, intensity, 24, 0.9, 0.9, 1.4);
    s.position.set(x, y, z);
    s.target.position.set(...target);
    scene.add(s, s.target);
    return s;
  };

  /* ---- 1. the vacuum tube (x = -4.6) ---- */
  const tubeX = -4.6, tubeZ = -2.0;
  plinth(tubeX, tubeZ, 1.4, 1.4);
  const bigTube = makeTube(7.6, true);
  bigTube.group.position.set(tubeX, PLINTH + 0.05, tubeZ);
  scene.add(bigTube.group);
  keyLight(tubeX + 2.4, 5.2, tubeZ + 4.6, [tubeX, PLINTH + 0.55, tubeZ], 0xfff2e0, 26, 0.62);
  rimLight(tubeX - 1.8, 2.4, tubeZ - 1.6, [tubeX, PLINTH + 0.6, tubeZ], 0x66c8ff, 16);
  // a soft backlight in the tube wall so the "thousands" have a glow of their own
  const wallGlow = new THREE.PointLight(0xff9a44, 14, 13, 1.6);
  wallGlow.position.set(-3.6, 1.5, -3.4);
  scene.add(wallGlow);
  const wallGlow2 = new THREE.PointLight(0xffb266, 9, 11, 1.6);
  wallGlow2.position.set(-6.4, 1.1, -3.2);
  scene.add(wallGlow2);
  // a wall of ordinary tubes behind it, out of focus: the thousands
  const tubeWall = new THREE.Group();
  const WALL_Z = -4.4;
  for (let r = 0; r < 6; r++)
    for (let cix = 0; cix < 22; cix++) {
      const tb = makeTube(2.4);
      tb.group.position.set(-8.4 + cix * 0.42, 0.2 + r * 0.44, WALL_Z - (r % 2) * 0.16);
      tb.setGlow(0.12 + 0.38 * Math.max(0, Math.sin(r * 1.7 + cix * 0.8)));
      tubeWall.add(tb.group);
    }
  // the rack they stand in: a chassis shelf per row, so they read as a machine
  for (let r = 0; r < 6; r++) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.05, 0.5), MAT.ironPainted(0x1c2429));
    shelf.position.set(-3.9, 0.14 + r * 0.44, WALL_Z - 0.02);
    tubeWall.add(shelf);
  }
  scene.add(tubeWall);

  /* ---- 2. the point-contact transistor (x = -1.5) ---- */
  const trX = -1.5, trZ = -2.0;
  plinth(trX, trZ, 1.3, 1.1);
  // dark velvet backdrop behind each object so it silhouettes against the light
  const trBack = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshStandardMaterial({ color: 0x080b0e, roughness: 1 }));
  trBack.position.set(trX, PLINTH + 0.85, trZ - 0.75);
  scene.add(trBack);
  const tr = makePointContactTransistor(13);
  tr.position.set(trX, PLINTH + 0.03, trZ);
  tr.rotation.y = 0.5;
  scene.add(tr);
  keyLight(trX + 1.0, 2.6, trZ + 2.2, [trX, PLINTH + 0.45, trZ], 0xfff2da, 9, 0.34);
  rimLight(trX - 1.5, 2.1, trZ - 1.3, [trX, PLINTH + 0.5, trZ], 0xa8d8ff, 8);

  /* ---- 3. the integrated circuit (x = 1.5) ---- */
  const icX = 1.5, icZ = -2.0;
  plinth(icX, icZ, 1.3, 1.1);
  const icBack = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshStandardMaterial({ color: 0x080b0e, roughness: 1 }));
  icBack.position.set(icX, PLINTH + 0.85, icZ - 0.75);
  scene.add(icBack);
  const ic = makeFirstIC(0.52);
  ic.position.set(icX, PLINTH + 0.03, icZ);
  ic.rotation.y = -0.28;
  scene.add(ic);
  keyLight(icX - 0.9, 2.3, icZ + 1.9, [icX, PLINTH + 0.16, icZ], 0xfff2e2, 22, 0.3);
  rimLight(icX + 1.4, 1.8, icZ - 1.2, [icX, PLINTH + 0.14, icZ], 0x9fe4ff, 4);

  /* ---- 4. the microprocessor package (x = 4.6) ---- */
  const cpuX = 4.6, cpuZ = -2.0;
  plinth(cpuX, cpuZ, 1.3, 1.1);
  const cpuBack = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshStandardMaterial({ color: 0x080b0e, roughness: 1 }));
  cpuBack.position.set(cpuX, PLINTH + 0.85, cpuZ - 0.75);
  scene.add(cpuBack);
  const cpu = make4004(34);
  cpu.position.set(cpuX, PLINTH + 0.04, cpuZ);
  cpu.rotation.y = 0.6;
  scene.add(cpu);
  keyLight(cpuX - 0.5, 3.0, cpuZ + 1.7, [cpuX, PLINTH + 0.1, cpuZ], 0xfff2e2, 14, 0.62);
  rimLight(cpuX - 1.2, 1.7, cpuZ - 1.2, [cpuX, PLINTH + 0.06, cpuZ], 0x9fe4ff, 3);
  // a velvet riser so the package sits proud of the plinth top
  const riser = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.5), new THREE.MeshStandardMaterial({ color: 0x0c1116, roughness: 0.9 }));
  riser.position.set(cpuX, PLINTH + 0.03, cpuZ);
  scene.add(riser);

  /* ---- 5. the wafer, on a tilt stand in front of the row ---- */
  const wafer = makeWafer(0.46);
  wafer.group.position.set(-0.2, 1.3, 1.52);
  wafer.group.rotation.set(-0.12, 0.24, 0);
  scene.add(wafer.group);
  // a slim cradle behind the disc, so the wafer appears held, not floating
  const waferStand = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.62, 0.05), new THREE.MeshStandardMaterial({ color: 0x323b44, roughness: 0.45, metalness: 0.6 }));
  waferStand.position.set(-0.28, 0.31, 1.16);
  scene.add(waferStand);
  const waferFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.03, 24), new THREE.MeshStandardMaterial({ color: 0x2a323a, roughness: 0.5, metalness: 0.55 }));
  waferFoot.position.set(-0.24, 0.015, 1.24);
  scene.add(waferFoot);
  const cradle = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.012, 8, 40, Math.PI), new THREE.MeshStandardMaterial({ color: 0x2c353d, roughness: 0.5, metalness: 0.5 }));
  cradle.position.set(-0.26, 0.86, 1.4);
  cradle.rotation.set(-0.12, 0.24, Math.PI);
  scene.add(cradle);
  keyLight(-0.9, 3.0, 3.0, [-0.2, 1.32, 1.52], 0xe8f2ff, 8, 0.44);
  rimLight(1.8, 2.0, 0.6, [-0.2, 1.3, 1.52], 0x7fd8ff, 5);

  // a foreground silhouette: a low rail with two posts, out of focus, for depth
  const rail = new THREE.Group();
  const bar = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.05, 0.06), new THREE.MeshStandardMaterial({ color: 0x28353f, roughness: 0.55, metalness: 0.35 }));
  bar.position.y = 0.94;
  rail.add(bar);
  for (const x of [-4.2, -1.4, 1.4, 4.2]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.94, 8), new THREE.MeshStandardMaterial({ color: 0x28353f, roughness: 0.55, metalness: 0.35 }));
    post.position.set(x, 0.47, 0);
    rail.add(post);
  }
  rail.position.set(0, 0, 5.6);
  scene.add(rail);
  const railLight = new THREE.PointLight(0x9ec4e8, 6, 9, 2);
  railLight.position.set(0, 1.6, 7.4);
  scene.add(railLight);

  const dust = makeDust(220, new THREE.Vector3(16, 3.4, 12), new THREE.Vector3(0, 1.4, -1.4), 0.012, 0xbfe0ff, 0.3, 0.02, 5);
  scene.add(dust.points);

  return {
    scene,
    update(t: number, _cam: THREE.PerspectiveCamera, ctx: ShotCtx) {
      dust.update(t);
      bigTube.setGlow(0.45 + 0.5 * Math.sin(t * 1.7));
      wafer.update(t);
      tubeWall.children.forEach((c, i) => {
        const tl = c.children.find((k) => (k as unknown as { material?: THREE.SpriteMaterial }).material instanceof THREE.SpriteMaterial);
        if (tl) (tl as THREE.Sprite).material.opacity = 0.2 + 0.35 * Math.max(0, Math.sin(t * 2.1 + i));
      });
      void ctx;
    },
  };
}
