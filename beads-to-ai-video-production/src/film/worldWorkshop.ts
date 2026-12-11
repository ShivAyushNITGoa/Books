import * as THREE from "three";
import { ENV, World, glowSprite, makeDust, makeShaft, makeSky } from "./world";
import { M, buildGearTrain, makeAbacus, makeAntikythera, shadowAll } from "./assets";
import { makeAmphora, makeBasket, makeOilLamp, makePerson, makeScroll, makeSack, makeWaxTablet, makePithos, reachArm } from "./chars";
import { texGround, texPlaster, texStone, texWood } from "./tex";
import { clamp, easeInOut, lerp, mat, range, smoother, sstep } from "./util";

export const WS = { benchY: 0.95, mech: new THREE.Vector3(0.2, 1.1, -0.85) };

export function buildWorkshop(): World {
  const scene = new THREE.Scene();
  scene.environment = ENV.warm!;
  scene.environmentIntensity = 0.5;
  scene.fog = new THREE.Fog(0xe6d2ae, 30, 220);
  const sky = makeSky({ top: 0x4f86c8, horizon: 0xe9e0c8, ground: 0xb7a583, sunDir: new THREE.Vector3(-0.15, 0.4, -0.9), sunColor: 0xfff0cf, clouds: 0.55, stars: 0 });
  scene.add(sky.mesh);

  /* ---- room shell ---- */
  const stone = mat(0xffffff, { map: texStone(0xc9b48c, 6, [2.2, 1], 9), roughness: 0.92 });
  const stoneIn = mat(0xffffff, { map: texStone(0xb6a07a, 6, [3, 1.3], 9), roughness: 0.95, side: THREE.DoubleSide });
  const wallBox = (w: number, h: number, d: number, x: number, y: number, z: number) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stone);
    b.position.set(x, y, z);
    b.castShadow = b.receiveShadow = true;
    scene.add(b);
    return b;
  };
  const Z0 = -2.6;
  wallBox(2.75, 3.7, 0.5, -2.125, 1.85, Z0); // left of window
  wallBox(2.75, 3.7, 0.5, 2.125, 1.85, Z0);
  wallBox(1.5, 1.0, 0.5, 0, 0.5, Z0); // sill
  wallBox(1.5, 1.0, 0.5, 0, 3.2, Z0); // lintel
  // window reveal (arched frame) & shutters
  const frameM = M.oak();
  for (const [x, y, w, h] of [
    [-0.78, 1.85, 0.06, 1.75],
    [0.78, 1.85, 0.06, 1.75],
  ] as const) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.4), frameM);
    f.position.set(x, y, Z0 + 0.02);
    f.castShadow = true;
    scene.add(f);
  }
  const sh1 = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.7, 0.05), frameM);
  sh1.position.set(-1.1, 1.85, Z0 + 0.42);
  sh1.rotation.y = 0.9;
  sh1.castShadow = true;
  scene.add(sh1);
  const leftW = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 3.7), stoneIn);
  leftW.rotation.y = Math.PI / 2;
  leftW.position.set(-3.5, 1.85, 0.5);
  leftW.receiveShadow = true;
  scene.add(leftW);
  const rightW = leftW.clone();
  rightW.rotation.y = -Math.PI / 2;
  rightW.position.x = 3.5;
  scene.add(rightW);
  const frontW = new THREE.Mesh(new THREE.PlaneGeometry(7, 3.7), stoneIn);
  frontW.position.set(0, 1.85, 4.2);
  frontW.rotation.y = Math.PI;
  scene.add(frontW);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.4), mat(0xffffff, { map: texGround(0xb59f78, 3, [4, 4], true), roughness: 0.9 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 0.5);
  floor.receiveShadow = true;
  scene.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.4), mat(0x5a4326, { roughness: 1 }));
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(0, 3.7, 0.5);
  scene.add(ceil);
  for (let i = 0; i < 6; i++) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.24, 0.22), M.walnut());
    beam.position.set(0, 3.56, -2.2 + i * 1.25);
    beam.castShadow = true;
    scene.add(beam);
  }
  // outside ground + sea + hills (visible through window)
  const outside = new THREE.Mesh(new THREE.PlaneGeometry(600, 400), mat(0x9a8a62, { map: texGround(0xc7b27e, 14, [60, 40], false), roughness: 1 }));
  outside.rotation.x = -Math.PI / 2;
  outside.position.set(0, -0.03, -210);
  scene.add(outside);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1400, 600), new THREE.MeshStandardMaterial({ color: 0x2c88a5, roughness: 0.15, metalness: 0.2 }));
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(0, -6, -520);
  scene.add(sea);
  // sunlit exterior wall opposite (a neighbouring building) for window depth
  const nb = new THREE.Mesh(new THREE.BoxGeometry(14, 9, 6), mat(0xbdb298, { map: texPlaster(0xf0e6d0, 4, [3, 2]), roughness: 0.9 }));
  nb.position.set(-12, 4.5, -22);
  scene.add(nb);
  const olive = new THREE.Mesh(new THREE.IcosahedronGeometry(2.4, 1), mat(0x6f8450, { roughness: 1 }));
  olive.scale.y = 0.7;
  olive.position.set(6, 3.2, -14);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 2.6, 8), mat(0x5e4f3e));
  trunk.position.set(6, 1.3, -14);
  scene.add(olive, trunk);

  /* ---- lighting ---- */
  const sun = new THREE.DirectionalLight(0xffe2b0, 1.9);
  sun.position.set(-1.6, 4.2, -9);
  sun.target.position.set(0.2, 0.7, -0.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = -4;
  sc.right = 4;
  sc.top = 4;
  sc.bottom = -4;
  sc.near = 1;
  sc.far = 20;
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight(0xdfe8ff, 0x8a6a40, 0.55);
  scene.add(hemi);
  const dir = new THREE.Vector3(0.2 - -1.6, 0.7 - 4.2, -0.4 - -9).normalize();
  const shaft = makeShaft(7.5, 0.3, 0.8, 0xffe6b8, 0.03);
  shaft.position.set(0, 2.0, Z0 + 0.1);
  shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
  scene.add(shaft);
  const shaft2 = makeShaft(7.5, 0.15, 0.4, 0xffe6b8, 0.025);
  shaft2.position.set(0.35, 1.9, Z0 + 0.1);
  shaft2.quaternion.copy(shaft.quaternion);
  scene.add(shaft2);

  /* ---- bench & props ---- */
  const bench = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.09, 0.78), mat(0xffffff, { map: texWood(0x8a6238, 6, [1.5, 1], 4), roughness: 0.65 }));
  top.position.set(0, WS.benchY - 0.045, -0.9);
  bench.add(top);
  for (const x of [-1.1, 1.1])
    for (const z of [-1.2, -0.6]) {
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.1, WS.benchY - 0.09, 0.1), M.walnut());
      l.position.set(x, (WS.benchY - 0.09) / 2, z);
      bench.add(l);
    }
  const brace = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.07, 0.07), M.walnut());
  brace.position.set(0, 0.3, -0.6);
  bench.add(brace);
  shadowAll(bench);
  scene.add(bench);

  const mech = makeAntikythera();
  const mechG = new THREE.Group();
  mechG.add(mech.group);
  const bb = new THREE.Box3().setFromObject(mech.group);
  const mh = bb.max.y - bb.min.y;
  mechG.position.set(0.2, WS.benchY + 0.025 + mh / 2, -0.85);
  mechG.rotation.y = -0.32;
  scene.add(mechG);
  for (const x of [-0.07, 0.07]) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.07), M.walnut());
    c.position.set(0.2 + x, WS.benchY + 0.015, -0.85);
    c.rotation.y = -0.32;
    c.castShadow = true;
    scene.add(c);
  }
  WS.mech.set(0.2, WS.benchY + 0.025 + mh / 2, -0.85);

  const lamp = makeOilLamp();
  lamp.group.position.set(-0.55, WS.benchY, -0.78);
  lamp.group.scale.setScalar(1.4);
  scene.add(lamp.group);
  const wax = makeWaxTablet();
  wax.position.set(0.85, WS.benchY + 0.007, -0.7);
  wax.rotation.y = 0.3;
  scene.add(wax);
  const sc1 = makeScroll(0.32);
  sc1.position.set(0.9, WS.benchY + 0.03, -1.05);
  sc1.rotation.y = 0.5;
  scene.add(sc1);
  const sc2 = makeScroll(0.28);
  sc2.position.set(0.82, WS.benchY + 0.03, -1.12);
  sc2.rotation.y = 0.2;
  scene.add(sc2);
  // tools
  const hammer = new THREE.Group();
  const hh = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 8), M.walnut());
  hh.rotation.z = Math.PI / 2;
  const hd = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 0.03), M.iron());
  hd.position.x = 0.09;
  hammer.add(hh, hd);
  hammer.position.set(-1.0, WS.benchY + 0.02, -1.0);
  hammer.rotation.y = 0.5;
  shadowAll(hammer);
  scene.add(hammer);
  for (let i = 0; i < 3; i++) {
    const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.004, 0.18, 6), M.steel());
    ch.rotation.z = Math.PI / 2;
    ch.position.set(-0.95, WS.benchY + 0.008, -0.65 + i * 0.05);
    ch.rotation.y = 0.2 * i;
    ch.castShadow = true;
    scene.add(ch);
  }
  // loose gear blanks
  const blanks = buildGearTrain([{ N: 22, x: 0, y: 0, z: 0, thick: 0.004, seed: 5 }, { N: 30, x: 0.2, y: 0, z: 0, thick: 0.004, seed: 6, spokes: 4, coax: 0 }], 0.0024);
  blanks.group.rotation.x = -Math.PI / 2;
  blanks.group.position.set(-0.05, WS.benchY + 0.004, -1.1);
  scene.add(blanks.group);

  // abacus lying on the bench
  const ab = makeAbacus();
  ab.set([3, 4, 8, 1, 0, 6, 2]);
  const abG = new THREE.Group();
  ab.group.rotation.x = -Math.PI / 2;
  ab.group.position.y = 0.019;
  abG.add(ab.group);
  scene.add(abG);
  shadowAll(abG);

  // demo gear train (for the "machines that calculate" beat)
  const mod = 0.007;
  const R = (N: number) => (mod * N) / 2;
  const demo = buildGearTrain(
    [
      { N: 22, x: 0, y: 0, z: 0, thick: 0.014, spokes: 4, seed: 4 },
      { N: 14, x: Math.cos(0.4) * (R(22) + R(14)), y: Math.sin(0.4) * (R(22) + R(14)), z: 0, mesh: 0, alpha: 0.4, thick: 0.014, seed: 6 },
      { N: 18, x: Math.cos(0.4) * (R(22) + R(14)) + Math.cos(-0.7) * (R(14) + R(18)), y: Math.sin(0.4) * (R(22) + R(14)) + Math.sin(-0.7) * (R(14) + R(18)), z: 0, mesh: 1, alpha: -0.7, thick: 0.014, seed: 9 },
    ],
    mod,
  );
  const demoG = new THREE.Group();
  demo.group.rotation.x = -Math.PI / 2;
  demoG.add(demo.group);
  demoG.position.set(-0.05, WS.benchY + 0.012, -0.72);
  scene.add(demoG);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.012, 0.34), M.oak());
  base.position.set(0.02, -0.006, 0.0);
  demoG.add(base);
  base.position.set(0.04, -0.012, 0.0);
  const crankKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.045, 12), M.walnut());
  const crankArm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.008, 0.012), M.brassClean());
  const crank = new THREE.Group();
  crankArm.position.x = 0.055;
  crankKnob.position.set(0.11, 0.022, 0);
  crank.add(crankArm, crankKnob);
  crank.position.y = 0.012;
  demoG.add(crank);
  shadowAll(demoG);

  // shelves, amphorae, crates
  const shelfZ = -2.2,
    shelfX = -3.2;
  void shelfZ;
  for (const y of [0.95, 1.65, 2.35]) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 4.8), M.walnut());
    s.position.set(shelfX, y, 0.4);
    s.castShadow = s.receiveShadow = true;
    scene.add(s);
  }
  for (let i = 0; i < 6; i++) {
    const a = makeAmphora(0.6 + (i % 3) * 0.08, [0xb3562f, 0xa05a30, 0xc27a45][i % 3], i);
    a.position.set(shelfX, 0.98, -1.6 + i * 0.5);
    scene.add(a);
  }
  for (let i = 0; i < 5; i++) {
    const s = makeScroll(0.3);
    s.rotation.y = Math.PI / 2;
    s.position.set(shelfX, 1.7, -1.5 + i * 0.4);
    scene.add(s);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.012, 24), M.bronze(i + 2, 0.4));
    disc.rotation.z = Math.PI / 2;
    disc.position.set(shelfX + 0.06, 2.45 + 0.11, -1.5 + i * 0.5);
    disc.castShadow = true;
    scene.add(disc);
  }
  for (let i = 0; i < 3; i++) {
    const p = makePithos(0.8 + i * 0.12);
    p.position.set(3.0, 0, -1.8 + i * 0.9);
    scene.add(p);
  }
  // woven rug in the middle of the floor, and cut bronze discs waiting by the bench leg
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.05, 28), mat(0x7a3b2a, { roughness: 1 }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0.9, 0.012, 1.7); rug.receiveShadow = true; scene.add(rug);
  const rugIn = new THREE.Mesh(new THREE.CircleGeometry(0.72, 28), mat(0xa87a44, { roughness: 1 }));
  rugIn.rotation.x = -Math.PI / 2; rugIn.position.set(0.9, 0.016, 1.7); scene.add(rugIn);
  for (let i = 0; i < 5; i++) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.012, 22), M.bronze(i + 3, 0.35)); d.position.set(1.28, 0.1, -0.42 + i * 0.035); d.rotation.set(0.25, 0, 1.25); d.castShadow = true; scene.add(d); }
  const bs = makeBasket(true, 0.3, 0.3, 3);
  bs.position.set(2.5, 0, 1.2);
  scene.add(bs);
  const sk = makeSack();
  sk.position.set(2.8, 0, 1.9);
  scene.add(sk);
  const crateM = mat(0xffffff, { map: texWood(0x9b7248, 5, [1, 1], 3) });
  for (let i = 0; i < 3; i++) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.45, 0.5), crateM);
    c.position.set(-2.6 + i * 0.05, 0.225 + i * 0.45, 2.2);
    c.rotation.y = i * 0.2;
    c.castShadow = c.receiveShadow = true;
    scene.add(c);
  }
  // craftsman
  const smith = makePerson({ outfit: "ancient", top: 0xcaa064, bottom: 0x8a6a42, accent: 0x7c3a22, hair: 0x2c2018, facialHair: "beard", hat: "headband", apron: 0x5a3b22, skin: 0xb9805a, build: "broad", sleeves: "rolled", accessories: ["belt", "pouch"] });
  smith.group.position.set(-0.3, 0, -1.55);
  scene.add(smith.group);
  const dust = makeDust(200, new THREE.Vector3(3.2, 2.6, 3.2), new THREE.Vector3(0.2, 1.6, -1.0), 0.016, 0xfff0cc, 0.6, 0.03, 8);
  scene.add(dust.points);
  const fl1 = glowSprite(0xffe2a8, 3.4, 0.25);
  fl1.position.set(0, 1.85, Z0 + 0.3);
  scene.add(fl1);

  const tmpT = new THREE.Vector3();
  const mechAngle = (t: number) => 0.85 * (t - 11.4) * (1 + 1.1 * sstep(19.5, 21.5, t));

  return {
    scene,
    update(t, _cam, ctx) {
      // ---- sky time-lapse for "movements of the sky"
      const lapse = range(t, 14.7, 16.8);
      const inLapse = t > 14.7 && t < 17.0;
      if (inLapse) {
        const ang = lapse * 3.2; // day -> night
        const sd = new THREE.Vector3(Math.cos(ang) * -0.3 + 0.2, Math.sin(ang * 0.95 + 0.4) * 0.9 - 0.05, -0.85).normalize();
        sky.u.uSunDir.value.copy(sd);
        const night = sstep(0.35, 0.8, lapse);
        sky.u.uTop.value.setHex(0x4f86c8).lerp(new THREE.Color(0x070c22), night);
        sky.u.uHor.value.setHex(0xe9e0c8).lerp(new THREE.Color(0x1c2a58), night);
        sky.u.uStars.value = night * 1.1;
        sky.u.uMoon.value = night;
        sky.u.uMoonDir.value.set(-0.45 + lapse * 0.8, 0.25 + lapse * 0.6, -0.8).normalize();
        sky.u.uClouds.value = 0.55 * (1 - night);
      } else {
        sky.u.uSunDir.value.set(-0.15, 0.4, -0.9).normalize();
        sky.u.uTop.value.setHex(0x4f86c8);
        sky.u.uHor.value.setHex(0xe9e0c8);
        sky.u.uStars.value = 0;
        sky.u.uMoon.value = 0;
        sky.u.uClouds.value = 0.55;
      }
      sky.u.uTime.value = t;
      sky.mesh.position.copy(_cam.position);

      // ---- mechanism
      const early = t < 40 || t >= 89;
      mechG.visible = early;
      mech.setAngle(mechAngle(t));
      blanks.setAngle(0);
      // ---- craftsman
      smith.idle(t);
      smith.torso.rotation.x = early ? 0.35 : lerp(0.35, 0.6, smoother(range(t, 80, 82)));
      smith.head.rotation.x = 0.3;
      if (early) {
        tmpT.set(0.2 + Math.sin(t * 1.7) * 0.03, WS.benchY + 0.2 + Math.cos(t * 2.1) * 0.02, -0.72);
        reachArm(smith, "R", tmpT);
        tmpT.set(-0.2, WS.benchY + 0.1, -0.7);
        reachArm(smith, "L", tmpT);
        smith.head.rotation.y = Math.sin(t * 0.8) * 0.1 + 0.15;
      }
      // ---- abacus + demo train timeline (80–86s)
      const slide = easeInOut(range(t, 81.0, 82.3));
      const abX = early ? -0.55 : lerp(-0.25, -0.98, slide);
      abG.position.set(abX, WS.benchY, early ? -1.02 : -0.78);
      abG.rotation.y = early ? 0.15 : 0.1;
      demoG.visible = !early;
      if (!early) {
        const turn = range(t, 82.7, 85.3);
        const crankAng = turn * Math.PI * 2 * 1.6;
        crank.rotation.y = crankAng;
        demo.setAngle(crankAng);
        // hands
        smith.head.rotation.y = lerp(0.35, -0.2, smoother(range(t, 80.4, 82.6)));
        if (t < 82.6) {
          const push = range(t, 80.9, 82.3);
          tmpT.set(abX + 0.28, WS.benchY + 0.09, -0.76);
          reachArm(smith, "R", tmpT, 1);
          tmpT.set(-0.0 - 0.45 + 0.05 * Math.sin(t), WS.benchY + 0.25, -0.5);
          reachArm(smith, "L", tmpT);
          void push;
        } else {
          const kx = -0.05 + Math.cos(crankAng) * 0.11,
            kz = -0.72 - Math.sin(crankAng) * 0.11;
          tmpT.set(kx, WS.benchY + 0.07, kz);
          reachArm(smith, "R", tmpT);
          tmpT.set(-0.15, WS.benchY + 0.18, -0.62);
          reachArm(smith, "L", tmpT);
        }
      }
      lamp.update(t);
      dust.update(t);
      void ctx;
      void clamp;
    },
  };
}
