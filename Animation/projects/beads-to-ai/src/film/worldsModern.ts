/**
 * WORLD F — the personal computer era: a 1975 hobbyist workshop, a 1980s home,
 * a computer store, and an office with CRTs.
 * WORLD G — the connected world: computer room, server hall, the globe.
 * WORLD H — artificial intelligence: GPU cluster, neural layers, transformer.
 */
import * as THREE from "three";
import { World, ShotCtx } from "./types";
import { drawTex, texStone, texPlain } from "./tex";
import { rng } from "./util";
import { ENV, makeDust } from "./world";
import { MAT, makeRoom, makeBench, makeShelves, makeDesk, makeLamp } from "./kit";
import { makeCRT, makeKeyboard, makeTower, makeAltairPanel, makeRack, makeGpuBoard, makeNetLayerStack } from "./machines";
import { makePerson } from "./chars";

import EARTH from "../assets/earth.jpg";

/* ================================================================== */
/* WORLD F — home / hobbyist                                           */
/* ================================================================== */

export function buildHome(): World {
  const scene = new THREE.Scene();
  scene.environment = ENV.room ?? null;
  scene.background = new THREE.Color(0x0a0a0c);
  scene.fog = new THREE.FogExp2(0x14100c, 0.02);

  // a 1970s workshop with a bench, a pegboard, shelves of parts and a lamp
  const room = makeRoom({
    w: 8,
    d: 8,
    h: 2.9,
    wall: MAT.plaster(0xc8bda6, 8),
    floor: MAT.deck(0x7a5a3c, 6),
    ceil: MAT.plaster(0xbab0a0, 3),
    ribs: { mat: MAT.timber(0x4a3424, 4), every: 2.4, depth: 0.16 },
  });
  scene.add(room.group);

  // pegboard with hand tools
  const pegTex = drawTex(512, 512, (c, w, h) => {
    c.fillStyle = "#b9ab8e";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#8a7c60";
    for (let y = 8; y < h; y += 16) for (let x = 8; x < w; x += 16) {
      c.beginPath();
      c.arc(x, y, 2.6, 0, Math.PI * 2);
      c.fill();
    }
  });
  const peg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.4), new THREE.MeshStandardMaterial({ map: pegTex, roughness: 0.95 }));
  peg.position.set(-1.4, 1.85, -3.9);
  scene.add(peg);
  // tools hanging: a few simple silhouettes
  const toolM = MAT.steel();
  for (let i = 0; i < 7; i++) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.03 + (i % 3) * 0.01, 0.26 + (i % 4) * 0.07, 0.02), toolM);
    t.position.set(-2.5 + i * 0.34, 1.75, -3.86);
    t.rotation.z = (rng(i)() - 0.5) * 0.2;
    scene.add(t);
  }

  // the workbench: the Altair sits here, with parts, a soldering iron and a fan
  const bench = makeBench(3.0, 1.0, 0.82, MAT.deck(0x8a6a48, 4), MAT.timber(0x4a3424, 3));
  bench.position.set(0, 0, -2.2);
  scene.add(bench);
  const TOP = 0.87;

  const altair = new THREE.Group();
  const altairCase = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.13, 0.4), MAT.ironPainted(0x2a3034));
  altairCase.position.y = TOP + 0.065;
  altair.add(altairCase);
  const panel = makeAltairPanel();
  panel.group.position.set(0, TOP + 0.13, 0.2);
  altair.add(panel.group);
  altair.position.set(-0.2, 0, 0);
  scene.add(altair);

  const iron = new THREE.Group();
  const ironBody = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.014, 0.22, 14), MAT.plastic(0x1e2a34, 0.5));
  ironBody.rotation.z = Math.PI / 2.4;
  iron.add(ironBody);
  const ironTip = new THREE.Mesh(new THREE.ConeGeometry(0.004, 0.07, 8), MAT.steel());
  ironTip.position.set(0.15, -0.07, 0);
  ironTip.rotation.z = -Math.PI / 2.4;
  iron.add(ironTip);
  iron.position.set(0.9, TOP + 0.04, -1.95);
  scene.add(iron);

  // oscilloscope with a live trace
  const scopeTex = drawTex(256, 256, (c, w, h) => {
    c.fillStyle = "#06140c";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#2a7a4a";
    c.lineWidth = 1;
    for (let i = 0; i <= 8; i++) {
      c.beginPath();
      c.moveTo((i * w) / 8, 0);
      c.lineTo((i * w) / 8, h);
      c.stroke();
      c.beginPath();
      c.moveTo(0, (i * h) / 8);
      c.lineTo(w, (i * h) / 8);
      c.stroke();
    }
    c.strokeStyle = "#7affc0";
    c.lineWidth = 2.4;
    c.beginPath();
    for (let x = 0; x < w; x++) {
      const y = h / 2 + Math.sin((x / w) * Math.PI * 8) * 34 * Math.sin(x * 0.05);
      x === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
    }
    c.stroke();
  });
  const scope = new THREE.Group();
  const scopeBody = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3, 0.34), MAT.beige());
  scopeBody.position.y = 0.15;
  scope.add(scopeBody);
  const scopeScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.22), new THREE.MeshBasicMaterial({ map: scopeTex, toneMapped: false }));
  scopeScreen.position.set(0, 0.17, 0.172);
  scope.add(scopeScreen);
  scope.position.set(-1.35, TOP, -2.0);
  scope.rotation.y = 0.4;
  scene.add(scope);

  // shelves of parts bins
  const bins = makeShelves(1.5, 1.6, 0.3, 4, 2, [0x8a7a5a, 0x6a7a6a, 0x7a6a5a, 0x9a8a6a]);
  bins.position.set(-3.4, 0, -2.6);
  bins.rotation.y = 0.55;
  scene.add(bins);

  // a second, later machine: an Apple-II-like box with a CRT, and an IBM-PC-like desk
  const desk = makeDesk(1.5, 0.75, 0.74, MAT.timber(0x6a4a30, 5));
  desk.position.set(3.2, 0, 0.4);
  desk.rotation.y = -0.5;
  scene.add(desk);
  const crt = makeCRT(0.36, 0.3, 0.34, true);
  crt.group.position.set(3.2, 0.76, 0.3);
  crt.group.rotation.y = -0.55;
  scene.add(crt.group);
  const kb = makeKeyboard(0.42, true);
  kb.position.set(3.0, 0.76, 0.72);
  kb.rotation.y = -0.5;
  scene.add(kb);
  const tower = makeTower(0.2, 0.36, 0.4, true);
  tower.position.set(3.9, 0, 0.35);
  tower.rotation.y = -0.5;
  scene.add(tower);

  // a hobbyist at the bench
  const maker = makePerson({ tunic: 0x5a6a72, skin: 0xcaa07a, hair: 0x3a2a1c, hat: "cap", apron: null });
  maker.group.position.set(-0.15, 0, -0.75);
  maker.group.rotation.y = Math.PI + 0.12;
  scene.add(maker.group);

  const dust = makeDust(160, new THREE.Vector3(8, 2.8, 8), new THREE.Vector3(0, 1.6, -1), 0.012, 0xffe8c8, 0.35, 0.03, 4);
  scene.add(dust.points);

  const lamp = makeLamp("work", 0xffd9a0);
  lamp.position.set(0.6, 2.2, -2.4);
  scene.add(lamp);
  const key = room.addLight([0.6, 2.1, -2.4], 0xffc98a, 11, 7, 1.6);
  const fill = room.addSpot([-2.8, 2.6, -3.6], [-1.2, 1.1, -2.2], 0xbcd0e0, 10, 0.9, 0.8);
  void fill;

  return {
    scene,
    update(t: number, _cam: THREE.PerspectiveCamera, ctx: ShotCtx) {
      dust.update(t);
      panel.update(t);
      maker.idle(t);
      // his hand reaches over the panel now and then
      maker.walk(t * 0.5, 0);
      key.intensity = 11 * (0.97 + 0.03 * Math.sin(t * 5.3));
      // the oscilloscope trace animates by scrolling its texture
      scopeTex.offset.x = (t * 0.12) % 1;
      // the CRT shows whatever the era wants
      const mode = /IBM|MAC|STORE/.test(ctx.id) ? 1 : 0;
      if (mode === 1) {
        crt.setScreen(0x9fe8ff, 0.55);
      } else crt.setScreen(0x7affaa, 0.5);
      void ctx;
    },
  };
}

/* ================================================================== */
/* WORLD G — the connected world                                       */
/* ================================================================== */

export function buildNet(): World {
  const scene = new THREE.Scene();
  scene.environment = ENV.dark ?? null;
  scene.background = new THREE.Color(0x03060c);
  scene.fog = new THREE.FogExp2(0x0a1420, 0.014);

  // --- a computer room: a few cabinets, a 1969 tape drive, cable runs ---
  const room = makeRoom({
    w: 16,
    d: 14,
    h: 4.2,
    wall: MAT.plaster(0x8a939a, 5),
    floor: new THREE.MeshStandardMaterial({ map: texStone(0x5a626a, 8, [8, 8], 14), roughness: 0.4, metalness: 0.12 }),
    ceil: MAT.concrete(0x2a3038),
  });
  scene.add(room.group);

  const racks: ReturnType<typeof makeRack>[] = [];
  for (let i = 0; i < 12; i++) {
    const r = makeRack(2.0);
    const row = Math.floor(i / 6);
    r.group.position.set(-4.5 + (i % 6) * 1.8, 0, -2.4 - row * 3.2);
    r.group.rotation.y = row ? Math.PI : 0;
    scene.add(r.group);
    racks.push(r);
  }
  // cable trays overhead with a dense loom of cables
  for (const z of [-2.4, -5.6]) {
    const tray = new THREE.Mesh(new THREE.BoxGeometry(11, 0.1, 0.42), MAT.ironPainted(0x2a3038));
    tray.position.set(0, 3.3, z);
    scene.add(tray);
    for (let i = 0; i < 14; i++) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-4.6 + i * 0.72, 3.28, z),
        new THREE.Vector3(-4.6 + i * 0.72 + 0.5, 2.7, z + 0.5),
        new THREE.Vector3(-4.6 + i * 0.72 + 1.0, 2.1, z + 0.9),
      ]);
      scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.022, 6, false), MAT.fabric([0x223344, 0x332233, 0x223322][i % 3], i)));
    }
  }

  // --- the globe: a lit Earth the camera can fly around ---
  const globe = new THREE.Group();
  const earthTex = new THREE.TextureLoader().load(EARTH);
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(1, 64, 48),
    new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.75, metalness: 0.15, emissive: 0x0a1a2a, emissiveIntensity: 0.6 }),
  );
  globe.add(earth);
  const atmos = new THREE.Mesh(
    new THREE.SphereGeometry(1.03, 48, 32),
    new THREE.ShaderMaterial({
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      uniforms: { uColor: { value: new THREE.Color(0x4aa8ff) } },
      vertexShader: `varying vec3 vN; void main(){ vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `uniform vec3 uColor; varying vec3 vN; void main(){ float f = pow(1.0 - abs(dot(vN, vec3(0.0,0.0,1.0))), 2.6); gl_FragColor = vec4(uColor*f*1.5, f*0.65); }`,
    }),
  );
  globe.add(atmos);
  // arcs between cities
  const arcs: THREE.Mesh[] = [];
  const cities: [number, number][] = [
    [51.5, -0.1],
    [40.7, -74],
    [37.7, -122.4],
    [35.7, 139.7],
    [-33.9, 151.2],
    [19.1, 72.9],
    [1.35, 103.8],
    [-23.5, -46.6],
    [55.75, 37.6],
    [-1.3, 36.8],
  ];
  const ll2v = (lat: number, lon: number, r = 1) => {
    const p = (lat * Math.PI) / 180,
      t = (lon * Math.PI) / 180;
    return new THREE.Vector3(Math.cos(p) * Math.cos(t) * r, Math.sin(p) * r, Math.cos(p) * Math.sin(t) * r);
  };
  for (let i = 0; i < cities.length; i++) {
    for (let k = 1; k <= 2; k++) {
      const a = ll2v(...cities[i]);
      const b = ll2v(...cities[(i + k * 3) % cities.length]);
      const mid = a.clone().add(b).multiplyScalar(0.5).normalize().multiplyScalar(1.25 + a.distanceTo(b) * 0.12);
      const curve = new THREE.CatmullRomCurve3([a, mid, b]);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 26, 0.0035, 4, false), new THREE.MeshBasicMaterial({ color: 0x66ddff, transparent: true, opacity: 0.55, toneMapped: false }));
      globe.add(tube);
      arcs.push(tube);
    }
  }
  globe.position.set(0, 3.2, -12);
  globe.scale.setScalar(1.6);
  scene.add(globe);

  // --- a fibre-optic bundle (undersea cable cross-section, huge) ---
  const fibre = new THREE.Group();
  for (let i = 0; i < 60; i++) {
    const a = rng(i)() * Math.PI * 2;
    const r = 0.12 + rng(i + 3)() * 0.3;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * r, 0, 0),
      new THREE.Vector3(Math.cos(a) * r * 0.8 + 0.2, 1.6, Math.sin(a) * r * 0.8),
      new THREE.Vector3(Math.cos(a) * r * 0.6, 3.2, Math.sin(a) * r * 0.6),
    ]);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 18, 0.006, 5, false),
      new THREE.MeshBasicMaterial({ color: new THREE.Color().setHSL(0.55 + rng(i)() * 0.1, 0.8, 0.6), transparent: true, opacity: 0.5, toneMapped: false }),
    );
    fibre.add(tube);
  }
  fibre.position.set(5.5, 0.4, 3.2);
  scene.add(fibre);

  const dust = makeDust(300, new THREE.Vector3(16, 4, 14), new THREE.Vector3(0, 2, -2), 0.014, 0xaaddff, 0.4, 0.03, 7);
  scene.add(dust.points);

  const cool = room.addLight([0, 2.4, -1], 0x6ab4ff, 16, 16, 1.5);
  const globeLight = new THREE.PointLight(0x88ccff, 12, 14, 1.5);
  globeLight.position.set(-1.2, 3.6, -10.6);
  scene.add(globeLight);

  return {
    scene,
    update(t: number, _cam: THREE.PerspectiveCamera, ctx: ShotCtx) {
      dust.update(t);
      racks.forEach((r) => r.update(t));
      earth.rotation.y = t * 0.06;
      globe.rotation.z = Math.sin(t * 0.1) * 0.05;
      arcs.forEach((a, i) => {
        const m = a.material as THREE.MeshBasicMaterial;
        m.opacity = 0.25 + 0.5 * Math.max(0, Math.sin(t * 1.4 - i * 0.9));
      });
      cool.intensity = 16 * (0.9 + 0.1 * Math.sin(t * 1.7));
      void ctx;
    },
  };
}

/* ================================================================== */
/* WORLD H — artificial intelligence                                   */
/* ================================================================== */

export function buildAI(): World {
  const scene = new THREE.Scene();
  scene.environment = ENV.dark ?? null;
  scene.background = new THREE.Color(0x02060a);
  scene.fog = new THREE.FogExp2(0x04121a, 0.016);

  // a data hall: cold aisle, GPU racks, floor tiles, overhead busway
  const hall = makeRoom({
    w: 14,
    d: 20,
    h: 4.4,
    wall: MAT.plastic(0x1a1f26, 0.9) as unknown as THREE.Material,
    floor: new THREE.MeshStandardMaterial({ map: texPlain(0x222a33, 4, [10, 14], 0.12), roughness: 0.25, metalness: 0.3 }),
    ceil: MAT.concrete(0x14181e),
  });
  scene.add(hall.group);

  const racks: ReturnType<typeof makeRack>[] = [];
  for (let i = 0; i < 10; i++) {
    for (const sx of [-1, 1]) {
      const r = makeRack(2.2);
      r.group.position.set(sx * 2.4, 0, -6 + i * 1.5);
      r.group.rotation.y = sx > 0 ? Math.PI : 0;
      scene.add(r.group);
      racks.push(r);
    }
  }
  // a cold-aisle glow strip down the middle
  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 14), MAT.emissive(0x66ddff, 2.2));
  strip.position.set(0, 2.5, -2);
  scene.add(strip);
  for (let i = 0; i < 8; i++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.9), MAT.emissive(0x66ddff, 1.6));
    s.position.set(-1.2 + (i % 2) * 2.4, 2.46, -6 + i * 1.6);
    scene.add(s);
  }

  // GPU boards on a raised plinth, huge, so the camera can fly the slots
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.5, 4.0), MAT.ironPainted(0x1a2028));
  plinth.position.set(6.0, 0.25, 4.0);
  scene.add(plinth);
  const gpus: ReturnType<typeof makeGpuBoard>[] = [];
  for (let i = 0; i < 6; i++) {
    const g = makeGpuBoard(0.5, 0.22);
    g.group.position.set(5.0 + (i % 2) * 1.2, 0.52 + Math.floor(i / 2) * 0.36, 3.0 + Math.floor(i / 2) * 1.1);
    g.group.rotation.y = -0.2;
    g.group.scale.setScalar(1.6);
    scene.add(g.group);
    gpus.push(g);
  }

  // the neural stack: layers of glass nodes floating down the hall
  const net = makeNetLayerStack([6, 10, 12, 10, 6], 0.42);
  net.group.position.set(0, 2.4, -3.0);
  net.group.scale.setScalar(1.5);
  scene.add(net.group);

  // transformer attention: a lattice of light between the layers
  const attn = new THREE.Group();
  const attnMat = new THREE.LineBasicMaterial({ color: 0x7ae0ff, transparent: true, opacity: 0.3, toneMapped: false });
  const apos: number[] = [];
  for (let i = 0; i < 24; i++) {
    for (let k = 0; k < 24; k++) {
      if (rng(i * 31 + k)() > 0.82) continue;
      const x1 = -1.6 + i * 0.14,
        y1 = 1.0 + Math.sin(i) * 0.5;
      const x2 = -1.6 + k * 0.14,
        y2 = 2.2 + Math.cos(k) * 0.5;
      apos.push(x1, y1, 0.02 * i, x2, y2, 0.02 * k);
    }
  }
  const ageo = new THREE.BufferGeometry();
  ageo.setAttribute("position", new THREE.Float32BufferAttribute(apos, 3));
  attn.add(new THREE.LineSegments(ageo, attnMat));
  attn.position.set(0, 2.2, 1.2);
  attn.scale.setScalar(1.4);
  scene.add(attn);

  // a person at a terminal, for scale against the racks
  const researcher = makePerson({ tunic: 0x2a3440, skin: 0xc09a74, hair: 0x1a1410, apron: null });
  researcher.group.position.set(-3.6, 0, 2.0);
  researcher.group.rotation.y = 1.4;
  scene.add(researcher.group);

  const dust = makeDust(260, new THREE.Vector3(14, 4, 20), new THREE.Vector3(0, 2, 0), 0.012, 0x9af0ff, 0.35, 0.03, 6);
  scene.add(dust.points);

  const cold = hall.addLight([0, 2.6, 0], 0x5ac8ff, 16, 20, 1.4);
  const warm = hall.addLight([5.4, 1.4, 3.4], 0xffa860, 10, 12, 1.6);

  return {
    scene,
    update(t: number, _cam: THREE.PerspectiveCamera, ctx: ShotCtx) {
      dust.update(t);
      racks.forEach((r) => r.update(t));
      gpus.forEach((g) => g.update(t * (0.6 + Math.random() * 0.001)));
      net.update(t);
      attn.rotation.y = Math.sin(t * 0.2) * 0.2;
      attnMat.opacity = 0.18 + 0.16 * (Math.sin(t * 2.1) * 0.5 + 0.5);
      cold.intensity = 16 * (0.92 + 0.08 * Math.sin(t * 2.3));
      warm.intensity = 9 + 2 * Math.sin(t * 1.1);
      researcher.idle(t);
      void ctx;
    },
  };
}
