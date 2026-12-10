/**
 * WORLD D — the electronic revolution: the ENIAC room, the relay laboratory,
 * the Manchester Baby, and the stored-program bench.
 * WORLD E — the semiconductor revolution: macro rigs for tube, transistor,
 * integrated circuit, microprocessor and wafer.
 */
import * as THREE from "three";
import { World, ShotCtx } from "./types";
import { texStone, texPlain } from "./tex";
import { rng } from "./util";
import { ENV, makeDust, makeShaft, glowSprite } from "./world";
import { MAT, makeRoom, makeBench, makePipeRun, makeCrate } from "./kit";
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
  const N = 14;
  for (let i = 0; i < N; i++) {
    const p = makeEniacPanel(36, 0.66, 2.6);
    const a = -Math.PI * 0.5 + (i / (N - 1)) * Math.PI * 0.9;
    const R = 4.4;
    p.group.position.set(Math.cos(a) * R, 0, LAB.eniac.z + 2.4 + Math.sin(a) * R * 0.55);
    p.group.rotation.y = -a + Math.PI;
    scene.add(p.group);
    panels.push(p);
  }
  // cable trays overhead and bundles dropping to the panels
  const tray = new THREE.Mesh(new THREE.BoxGeometry(12, 0.12, 0.5), MAT.ironPainted(0x2a2e30));
  tray.position.set(0, 4.2, -1.2);
  scene.add(tray);
  const bundleM = MAT.fabric(0x1a1c1e, 4);
  for (let i = 0; i < 16; i++) {
    const x = -5.6 + i * 0.75;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, 4.16, -1.2),
      new THREE.Vector3(x + 0.1, 3.4, -1.6),
      new THREE.Vector3(x + 0.3, 2.2, -1.9),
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
  babyTubes.group.position.set(-6.2, 0.95, 1.5);
  babyTubes.group.scale.setScalar(0.9);
  scene.add(babyTubes.group);
  // a CRT with a raster, its beam visible as a line across the room
  const crtScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.26), new THREE.MeshBasicMaterial({ color: 0x0d2a1a, toneMapped: false }));
  crtScreen.position.set(-6.0, 1.35, 1.85);
  scene.add(crtScreen);
  const crtGlow = glowSprite(0x66ffaa, 1.6, 0.22);
  crtGlow.position.set(-6.0, 1.35, 1.9);
  scene.add(crtGlow);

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
    p.group.position.set(-2.6 + i * 1.5, 0, -0.2 + (i % 2) * 0.9);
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
  const wash = room.addLight([0, 1.6, -2.6], 0xff8a3a, 12, 12, 1.6);
  const cold = room.addLight([-7, 4.5, 2], 0x9fc4ff, 8, 16, 1.5);

  const dust = makeDust(420, new THREE.Vector3(18, 6, 14), new THREE.Vector3(0, 2.6, -2), 0.02, 0xdce8ff, 0.4, 0.05, 8);
  scene.add(dust.points);

  return {
    scene,
    update(t: number, _cam: THREE.PerspectiveCamera, ctx: ShotCtx) {
      dust.update(t);
      panels.forEach((p, i) => p.update(t, i * 0.7));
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
