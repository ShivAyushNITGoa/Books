// robot-arm — the 3D world: progressive arm build (reveals never show the
// whole arm — camera stays close until the pull-back), props, lights, gags.

import * as THREE from '../../../engine/vendor/three.module.js';
import {
  PAL, textTexture, gridTexture, backdropTexture, metalTexture,
  shadowTexture, gearTexture, logoTexture, tableTexture, glowTexture,
  blueprintTexture,
} from './art.js';

const D2R = Math.PI / 180;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
const easeOutBack = (x) => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const easeInOut = (x) => x * x * (3 - 2 * x);
const win = (t, a, b) => clamp01((t - a) / (b - a));

// reveal times (seconds)
const R = {
  base: 3.15, papers: 4.9, shoulder: 9.6, frame: 15.1,
  motorA: 17.3, motorB: 18.1, elbow: 19.95,
  forearm: 28.15, gears: 31.95, bearing: 33.6,
  wrist: 37.8, ball: 47.1, fingerL: 50.35, fingerR: 51.05, gripMotor: 51.75,
  cube: 54.5, controller: 58.85, wires: 61.3, sensors: 62.3,
  brain: 67.7, battery: 71.6,
  covers: [74.3, 75.6, 77.0],
  reachBolt: 79.64, tagS: 13.4, tagE: 21.0, tagW: 39.5, tagG: 52.5,
  logo: 109.85,
};

export async function createWorld() {
  const root = new THREE.Group();
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0a1120');
  scene.fog = new THREE.Fog('#0a1120', 16, 34);
  scene.add(root);

  // ---------- textures / materials ----------
  const texGrid = gridTexture();
  const texBack = backdropTexture();
  const texMetal = metalTexture();
  const texMetalGold = metalTexture('#d9a13c', '#9a6f22');
  const texMetalRed = metalTexture('#c25034', '#8a3520');
  const texShadow = shadowTexture();
  const texGear = gearTexture();
  const texTable = tableTexture();
  const texGlow = glowTexture();
  const texBlueprint = blueprintTexture();
  const logoTex = await logoTexture('assets/logo-circle.png');

  const matSteel = new THREE.MeshPhongMaterial({ color: '#aab6cb', map: texMetal, shininess: 55, specular: '#e8eef8' });
  const matDark = new THREE.MeshPhongMaterial({ color: PAL.gunmetal, shininess: 35, specular: '#93a3c0' });
  const matGold = new THREE.MeshPhongMaterial({ color: '#e8b44a', map: texMetalGold, shininess: 65, specular: '#fff3d0' });
  const matRed = new THREE.MeshPhongMaterial({ color: '#d1583a', map: texMetalRed, shininess: 55, specular: '#ffd9cc' });
  const matRubber = new THREE.MeshPhongMaterial({ color: '#22262f', shininess: 8 });
  const matCream = new THREE.MeshPhongMaterial({ color: PAL.cream, shininess: 25 });

  // ---------- static set ----------
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshPhongMaterial({ map: texGrid, shininess: 4 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.9;
  root.add(floor);

  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 18),
    new THREE.MeshBasicMaterial({ map: texBack, fog: false }),
  );
  backdrop.position.set(1.5, 4.5, -7.5);
  root.add(backdrop);

  // table (top at y=0)
  const table = new THREE.Group();
  const top = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.14, 2.8),
    new THREE.MeshPhongMaterial({ map: texTable, shininess: 30, specular: '#8fa3c8' }),
  );
  top.position.set(1.5, -0.07, 0);
  table.add(top);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.05, 0.06), matGold);
  trim.position.set(1.5, -0.015, 1.38);
  table.add(trim);
  for (const lx of [-1.1, 4.1]) {
    for (const lz of [-1.15, 1.15]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.76, 10), matDark);
      leg.position.set(lx, -0.52, lz);
      table.add(leg);
    }
  }
  root.add(table);

  function contactShadow(x, z, s) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(s, s),
      new THREE.MeshBasicMaterial({ map: texShadow, transparent: true, depthWrite: false }),
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.005, z);
    m.renderOrder = 1;
    root.add(m);
    return m;
  }
  contactShadow(0, 0, 2.6);
  contactShadow(2.6, 0, 1.4); // controller zone
  contactShadow(3.27, 0, 1.2); // battery zone
  contactShadow(2.95, 0, 0.8); // reach bolt

  // warm light pool on the floor
  const pool = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 4.4),
    new THREE.MeshBasicMaterial({ map: texGlow, transparent: true, depthWrite: false, opacity: 0.85 }),
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(1.6, -0.893, 0);
  pool.renderOrder = 1;
  root.add(pool);

  // gold safety line on the floor around the work zone
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xf2b138 });
  function floorLine(w, d, x, z) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.015, d), lineMat);
    m.position.set(x, -0.892, z);
    root.add(m);
  }
  floorLine(7.8, 0.1, 1.6, 2.4);
  floorLine(7.8, 0.1, 1.6, -2.4);
  floorLine(0.1, 4.9, -2.3, 0);
  floorLine(0.1, 4.9, 5.5, 0);

  // bench props: wrench, screwdriver, bolt pile, spare gear
  const wrench = new THREE.Group();
  wrench.add(mesh(new THREE.BoxGeometry(0.52, 0.05, 0.11), matSteel, 0, 0.03, 0));
  const wHead = mesh(new THREE.TorusGeometry(0.1, 0.038, 8, 20), matSteel, 0.3, 0.03, 0);
  wHead.rotation.x = Math.PI / 2;
  wrench.add(wHead);
  wrench.position.set(0.55, 0, 1.0);
  wrench.rotation.y = 0.55;
  root.add(wrench);

  const screw = new THREE.Group();
  const sHandle = mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.24, 12), matRed, 0, 0, 0);
  sHandle.rotation.z = Math.PI / 2;
  const sShaft = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.28, 8), matSteel, 0.25, 0, 0);
  sShaft.rotation.z = Math.PI / 2;
  screw.add(sHandle, sShaft);
  screw.position.set(-0.65, 0.055, 0.85);
  screw.rotation.y = -0.5;
  root.add(screw);

  const bolts = new THREE.Group();
  bolts.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.1, 6), matSteel, 0, 0.05, 0));
  bolts.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.1, 6), matGold, 0.19, 0.05, 0.1));
  bolts.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.1, 6), matSteel, 0.1, 0.05, -0.14));
  bolts.position.set(2.1, 0, 0.85);
  root.add(bolts);

  const spareGear = mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 24),
    new THREE.MeshPhongMaterial({ map: texGear, shininess: 40 }), -0.3, 0.03, -0.9);
  root.add(spareGear);

  // blueprint sheet on the bench (gear rests on its corner)
  const bp = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.56),
    new THREE.MeshBasicMaterial({ map: texBlueprint }));
  bp.rotation.x = -Math.PI / 2;
  bp.rotation.z = 0.28;
  bp.position.set(-0.9, 0.014, -0.7);
  bp.renderOrder = 1;
  root.add(bp);

  // coffee mug at the bench corner
  const mug = new THREE.Group();
  mug.add(mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.24, 16), matCream, 0, 0.12, 0));
  const mugRim = mesh(new THREE.TorusGeometry(0.105, 0.018, 8, 20), matRed, 0, 0.24, 0);
  mugRim.rotation.x = Math.PI / 2;
  const coffee = mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.02, 16),
    new THREE.MeshPhongMaterial({ color: '#3a2313', shininess: 70 }), 0, 0.225, 0);
  const mugHandle = mesh(new THREE.TorusGeometry(0.06, 0.02, 8, 16, Math.PI * 1.5), matRed, 0.13, 0.13, 0);
  mugHandle.rotation.y = Math.PI / 2;
  mug.add(mugRim, coffee, mugHandle);
  mug.position.set(-1.05, 0, -1.15);
  root.add(mug);

  // floor: walkway chevrons pointing at the work zone + drain grate
  const chevMat = new THREE.MeshBasicMaterial({ color: 0xf2b138, transparent: true, opacity: 0.85 });
  for (const [cx, cz] of [[0.9, 2.05], [2.4, 2.05]]) {
    const ch = new THREE.Mesh(new THREE.CircleGeometry(0.17, 3), chevMat);
    ch.rotation.x = -Math.PI / 2;
    ch.rotation.z = Math.PI / 2; // triangle points toward the table
    ch.position.set(cx, -0.892, cz);
    root.add(ch);
  }
  const grate = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.02, 0.5),
    new THREE.MeshPhongMaterial({ map: texGrid, shininess: 8 }));
  grate.position.set(4.6, -0.895, 1.7);
  root.add(grate);

  // power cable draped down the back wall to the bench
  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.4, 3.55, -2.88),
    new THREE.Vector3(1.0, 2.6, -2.92),
    new THREE.Vector3(1.9, 1.4, -2.9),
    new THREE.Vector3(2.7, 0.6, -2.4),
    new THREE.Vector3(3.1, 0.2, -1.5),
  ]);
  const wallCable = new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 40, 0.04, 8), matDark);
  root.add(wallCable);

  // ---------- lights ----------
  const hemi = new THREE.HemisphereLight('#46597f', '#141a26', 0.55);
  scene.add(hemi);
  const key = new THREE.DirectionalLight('#ffe8c4', 1.18);
  key.position.set(5, 8, 6);
  scene.add(key);
  const fill = new THREE.DirectionalLight('#7fa8ff', 0.38);
  fill.position.set(-5, 3, -2);
  scene.add(fill);
  const rim = new THREE.DirectionalLight('#f2b138', 0.55);
  rim.position.set(-2, 6, -7);
  scene.add(rim);
  const spot = new THREE.SpotLight('#fff6e0', 0, 30, 0.42, 0.45, 1.2);
  spot.position.set(1.2, 9, 2.5);
  spot.target.position.set(0.8, 1, 0);
  scene.add(spot, spot.target);

  // floating dust motes (life in the close-ups)
  const DUST_N = 140;
  const dustBase = new Float32Array(DUST_N * 3);
  const dustPhase = new Float32Array(DUST_N);
  const dustPos = new Float32Array(DUST_N * 3);
  for (let i = 0; i < DUST_N; i++) {
    dustBase[i * 3] = -1.6 + Math.random() * 6.2;
    dustBase[i * 3 + 1] = -0.4 + Math.random() * 5.2;
    dustBase[i * 3 + 2] = -2.2 + Math.random() * 3.8;
    dustPhase[i] = Math.random() * Math.PI * 2;
    dustPos[i * 3] = dustBase[i * 3];
    dustPos[i * 3 + 1] = dustBase[i * 3 + 1];
    dustPos[i * 3 + 2] = dustBase[i * 3 + 2];
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color: '#cfe0ff', size: 0.04, transparent: true, opacity: 0.4,
    depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  dust.renderOrder = 2;
  root.add(dust);

  // ---------- helpers ----------
  const pops = []; // {obj, rt, base:Vector3, drop}
  function reveal(obj, rt, { drop = 0, baseScale = 1 } = {}) {
    obj.visible = false;
    pops.push({ obj, rt, baseScale, drop });
    root.add(obj);
    return obj;
  }
  function mesh(geo, mat, x = 0, y = 0, z = 0) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    return m;
  }

  // ---------- ARM hierarchy ----------
  // base (static pedestal)
  const baseG = new THREE.Group();
  const baseCyl = mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.5, 28), matSteel, 0, 0.25, 0);
  const baseRing = mesh(new THREE.TorusGeometry(0.98, 0.07, 10, 40), matGold, 0, 0.52, 0);
  baseRing.rotation.x = Math.PI / 2;
  const basePlate = mesh(new THREE.CylinderGeometry(1.12, 1.18, 0.1, 28), matDark, 0, 0.05, 0);
  baseG.add(baseCyl, baseRing, basePlate);
  // rivets around the base top
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const riv = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.045, 8), matDark,
      Math.cos(a) * 0.84, 0.505, Math.sin(a) * 0.84);
    baseG.add(riv);
  }
  reveal(baseG, R.base, { drop: 2.6 });

  // yaw (shoulder turntable)
  const yawG = new THREE.Group();
  yawG.position.set(0, 0.57, 0);
  root.add(yawG);
  const shoulderDisc = mesh(new THREE.CylinderGeometry(0.66, 0.72, 0.3, 24), matGold, 0, 0, 0);
  reveal(shoulderDisc, R.shoulder, { drop: 1.4 });
  yawG.add(shoulderDisc);
  // index tick ring — makes the turntable rotation readable
  const tickG = new THREE.Group();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const tick = mesh(new THREE.BoxGeometry(0.03, 0.014, 0.11),
      i % 3 === 0 ? matCream : matDark,
      Math.sin(a) * 0.55, 0.157, Math.cos(a) * 0.55);
    tick.rotation.y = a;
    tickG.add(tick);
  }
  reveal(tickG, R.shoulder, { drop: 1.4 });
  yawG.add(tickG);

  // shoulder pitch joint: gold axle pin (rides with the yaw disc) + a
  // housing knuckle on the pitch pivot — the visible hinge between the
  // disc below and the frame above (narration: the joint the frame mounts to)
  const pitchAxle = mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.74, 14), matGold, 0, 0.16, 0);
  pitchAxle.rotation.x = Math.PI / 2; // axis z = pitch axis
  reveal(pitchAxle, R.shoulder, { drop: 0.5 });
  yawG.add(pitchAxle);

  // shoulder pitch -> upper arm -> elbow -> forearm -> wrist -> gripper
  const pitchG = new THREE.Group();
  pitchG.position.set(0, 0.16, 0);
  yawG.add(pitchG);

  const pitchHouseG = new THREE.Group();
  const phBarrel = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.62, 18), matSteel, 0, 0, 0);
  phBarrel.rotation.x = Math.PI / 2; // wraps the axle
  const phCheekL = mesh(new THREE.BoxGeometry(0.3, 0.2, 0.07), matRed, 0, 0.12, 0.24);
  const phCheekR = mesh(new THREE.BoxGeometry(0.3, 0.2, 0.07), matRed, 0, 0.12, -0.24);
  pitchHouseG.add(phBarrel, phCheekL, phCheekR);
  reveal(pitchHouseG, R.shoulder, { drop: 0.6 });
  pitchG.add(pitchHouseG);

  const upperG = new THREE.Group();
  pitchG.add(upperG);
  const upperBeam = mesh(new THREE.BoxGeometry(0.42, 1.9, 0.56), matSteel, 0, 1.0, 0);
  const upperRail = mesh(new THREE.BoxGeometry(0.1, 1.7, 0.62), matRed, 0.26, 1.0, 0);
  const frameG = new THREE.Group();
  frameG.add(upperBeam, upperRail);
  // bolts down the beam front + a glowing accent strip
  for (const by of [0.35, 0.85, 1.35, 1.7]) {
    const bolt = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 6), matDark, 0, by, 0.3);
    bolt.rotation.x = Math.PI / 2;
    frameG.add(bolt);
  }
  const glowStrip = mesh(new THREE.BoxGeometry(0.05, 1.5, 0.05),
    new THREE.MeshBasicMaterial({ color: '#ffcf6b' }), 0.3, 1.0, 0.2);
  frameG.add(glowStrip);
  reveal(frameG, R.frame, { drop: 1.8 });
  upperG.add(frameG);

  const motorA = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 16), matDark, 0, 0.35, 0);
  motorA.rotation.z = Math.PI / 2;
  reveal(motorA, R.motorA, { drop: 0.8 });
  upperG.add(motorA);
  const motorB = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.46, 16), matDark, 0, 1.75, 0);
  motorB.rotation.z = Math.PI / 2;
  reveal(motorB, R.motorB, { drop: 0.8 });
  upperG.add(motorB);
  // motor dress-up: gold end caps + cooling fins (dark-on-dark otherwise)
  for (const [m, hr, rr] of [[motorA, 0.25, 0.2], [motorB, 0.23, 0.17]]) {
    for (const s of [-1, 1]) {
      m.add(mesh(new THREE.CylinderGeometry(rr * 0.9, rr * 0.9, 0.05, 16),
        matGold, 0, s * (hr + 0.02), 0));
    }
    for (const fy of [-hr * 0.45, 0, hr * 0.45]) {
      const fin = mesh(new THREE.TorusGeometry(rr + 0.015, 0.02, 6, 20), matSteel, 0, fy, 0);
      fin.rotation.x = Math.PI / 2;
      m.add(fin);
    }
  }

  const elbowG = new THREE.Group();
  elbowG.position.set(0, 1.97, 0);
  upperG.add(elbowG);
  const elbowDisc = mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.44, 20), matGold, 0, 0, 0);
  elbowDisc.rotation.x = Math.PI / 2;
  reveal(elbowDisc, R.elbow, { drop: 0.9 });
  elbowG.add(elbowDisc);
  // bolt circle on both drum faces
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    for (const s of [-1, 1]) {
      elbowDisc.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.05, 6), matDark,
        Math.cos(a) * 0.29, s * 0.21, Math.sin(a) * 0.29));
    }
  }
  const elbowCapL = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 14), matRed, 0, 0, 0.27);
  elbowCapL.rotation.x = Math.PI / 2;
  reveal(elbowCapL, R.elbow, { drop: 0.9 });
  elbowG.add(elbowCapL);

  const foreG = new THREE.Group();
  elbowG.add(foreG);
  const foreBeam = mesh(new THREE.BoxGeometry(1.5, 0.36, 0.44), matSteel, 0.78, 0, 0);
  const foreRail = mesh(new THREE.BoxGeometry(1.3, 0.1, 0.5), matGold, 0.72, -0.2, 0);
  const foreG2 = new THREE.Group();
  foreG2.add(foreBeam, foreRail);
  const foreGlow = mesh(new THREE.BoxGeometry(1.1, 0.04, 0.05),
    new THREE.MeshBasicMaterial({ color: '#ffcf6b' }), 0.7, 0.2, 0.24);
  foreG2.add(foreGlow);
  reveal(foreG2, R.forearm, { drop: 1.2 });
  foreG.add(foreG2);

  // gears + bearing on the forearm (close-up scene)
  const gearGrp = new THREE.Group();
  const gear1 = mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.08, 24), new THREE.MeshPhongMaterial({ map: texGear, shininess: 40 }), 0.5, 0.24, 0);
  gear1.rotation.x = Math.PI / 2;
  const gear2 = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.08, 24), new THREE.MeshPhongMaterial({ map: texGear, shininess: 40 }), 0.86, 0.24, 0);
  gear2.rotation.x = Math.PI / 2;
  gearGrp.add(gear1, gear2);
  reveal(gearGrp, R.gears, { drop: 0.5 });
  foreG.add(gearGrp);

  const bearing = mesh(new THREE.TorusGeometry(0.3, 0.06, 10, 32), matCream, 1.42, 0, 0);
  bearing.rotation.y = Math.PI / 2;
  reveal(bearing, R.bearing, { drop: 0.4 });
  foreG.add(bearing);

  // wrist
  const wristG = new THREE.Group();
  wristG.position.set(1.6, 0, 0);
  foreG.add(wristG);
  const wristDisc = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.34, 18), matRed, 0, 0, 0);
  wristDisc.rotation.z = Math.PI / 2;
  reveal(wristDisc, R.wrist, { drop: 0.6 });
  wristG.add(wristDisc);
  const wristPlate = mesh(new THREE.BoxGeometry(0.14, 0.4, 0.4), matSteel, 0.2, 0, 0);
  reveal(wristPlate, R.wrist, { drop: 0.6 });
  wristG.add(wristPlate);
  const collar = mesh(new THREE.TorusGeometry(0.33, 0.05, 10, 28), matDark, 0.06, 0, 0);
  collar.rotation.y = Math.PI / 2;
  reveal(collar, R.wrist, { drop: 0.6 });
  wristG.add(collar);

  // gripper (palm + 2 fingers + micro motor)
  const gripG = new THREE.Group();
  gripG.position.set(0.3, 0, 0);
  wristG.add(gripG);
  const palm = mesh(new THREE.BoxGeometry(0.24, 0.5, 0.44), matDark, 0.1, 0, 0);
  reveal(palm, R.fingerL, { drop: 0.4 });
  gripG.add(palm);
  const gMotor = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.3, 12), matGold, 0.1, 0, 0);
  gMotor.rotation.x = Math.PI / 2;
  reveal(gMotor, R.gripMotor, { drop: 0.3 });
  gripG.add(gMotor);

  function finger(sign) {
    const fg = new THREE.Group();
    fg.position.set(0.24, sign * 0.2, 0);
    const f1 = mesh(new THREE.BoxGeometry(0.5, 0.1, 0.16), matSteel, 0.25, 0, 0);
    const pad = mesh(new THREE.BoxGeometry(0.2, 0.12, 0.18), matRubber, 0.45, -sign * 0.04, 0);
    const riv = mesh(new THREE.SphereGeometry(0.025, 8, 6), matGold, 0.45, -sign * 0.1, 0);
    fg.add(f1, pad, riv);
    gripG.add(fg);
    return fg;
  }
  const fingerL = finger(1);   // opens by rotating +z
  const fingerR = finger(-1);  // opens by rotating -z
  // reveal() re-parents to root — put the fingers back on the gripper after
  reveal(fingerL, R.fingerL, { drop: 0.35 });
  reveal(fingerR, R.fingerR, { drop: 0.35 });
  gripG.add(fingerL);
  gripG.add(fingerR);

  // joint status LEDs (blink once their part exists; children ride reveal)
  const leds = [];
  function addLed(parent, pos, phase) {
    const m = mesh(new THREE.SphereGeometry(0.05, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0x4dff88 }), ...pos);
    parent.add(m);
    leds.push({ m, phase });
  }
  addLed(shoulderDisc, [0.55, 0.18, 0.45], 0);
  addLed(elbowDisc, [0.34, 0.34, 0.1], 1.1);
  addLed(wristDisc, [0.2, 0.24, 0.24], 2.2);
  addLed(palm, [0.13, 0.28, 0.14], 3.3);
  addLed(pitchHouseG, [0, 0.16, 0.29], 4.4);
  addLed(upperG, [0, 0.35, 0.245], 5.5);
  addLed(upperG, [0, 1.75, 0.215], 6.6);

  // ---------- props ----------
  // papers UNDER the base — the base sits on them (classic paperweight),
  // edge sticking out past the base plate
  const papers = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const p = mesh(new THREE.BoxGeometry(0.7, 0.022, 0.52), matCream,
      (i % 2) * 0.05 - 0.02, 0.015 + i * 0.024, (i % 2) * -0.04);
    p.rotation.y = (i - 1.5) * 0.14;
    papers.add(p);
  }
  papers.position.set(1.45, 0, 0.1);
  papers.rotation.y = -0.18;
  reveal(papers, R.papers, { drop: 0 });

  // floating ball (grab-fail gag)
  const ball = mesh(new THREE.SphereGeometry(0.17, 20, 16), matRed, 2.45, 1.9, 0.15);
  reveal(ball, R.ball, { drop: 0.5 });

  // demo cube (gripper picks things up)
  const cube = mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), matGold, 2.62, 1.78, 0);
  cube.rotation.y = 0.5;
  reveal(cube, R.cube, { drop: 0.8 });

  // reach bolt (final test object)
  const reachBolt = new THREE.Group();
  const boltBody = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.5, 6), matSteel, 0, 0.25, 0);
  const boltHead = mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.1, 6), matGold, 0, 0.55, 0);
  reachBolt.add(boltBody, boltHead);
  reachBolt.position.set(2.95, 0, 0);
  reveal(reachBolt, R.reachBolt, { drop: 0.6 });

  // controller box
  const ctrl = new THREE.Group();
  const ctrlBody = mesh(new THREE.BoxGeometry(0.9, 0.62, 0.7), matDark, 0, 0.31, 0);
  const ctrlFace = mesh(new THREE.BoxGeometry(0.86, 0.5, 0.05), matSteel, 0, 0.33, 0.36);
  const led1 = mesh(new THREE.BoxGeometry(0.1, 0.08, 0.04), new THREE.MeshBasicMaterial({ color: '#4dff88' }), -0.25, 0.45, 0.39);
  const led2 = mesh(new THREE.BoxGeometry(0.1, 0.08, 0.04), new THREE.MeshBasicMaterial({ color: PAL.gold }), -0.1, 0.45, 0.39);
  const ctrlLid = new THREE.Group();
  ctrlLid.position.set(0, 0.62, -0.35);
  const lid = mesh(new THREE.BoxGeometry(0.9, 0.06, 0.7), matGold, 0, 0, 0.35);
  ctrlLid.add(lid);
  ctrl.add(ctrlBody, ctrlFace, led1, led2, ctrlLid);
  ctrl.position.set(2.6, 0, 0.15);
  reveal(ctrl, R.controller, { drop: 1.1 });

  // brain (gag inside controller)
  const brain = new THREE.Group();
  const brainMat = new THREE.MeshPhongMaterial({ color: '#e88ba8', shininess: 20 });
  brain.add(mesh(new THREE.SphereGeometry(0.24, 18, 14), brainMat, 0, 0, 0));
  brain.add(mesh(new THREE.SphereGeometry(0.15, 14, 10), brainMat, 0.16, 0.1, 0.05));
  brain.add(mesh(new THREE.SphereGeometry(0.14, 14, 10), brainMat, -0.15, 0.12, -0.03));
  brain.add(mesh(new THREE.SphereGeometry(0.13, 14, 10), brainMat, 0.02, -0.14, 0.1));
  brain.position.set(2.6, 0.95, 0.15);
  reveal(brain, R.brain, { drop: 0.4 });

  // battery
  const batt = new THREE.Group();
  const battBody = mesh(new THREE.BoxGeometry(0.72, 0.5, 0.46), matRed, 0, 0.25, 0);
  const battTop = mesh(new THREE.BoxGeometry(0.6, 0.07, 0.36), matDark, 0, 0.52, 0);
  const battLed = mesh(new THREE.BoxGeometry(0.34, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: '#4dff88' }), 0, 0.38, 0.24);
  batt.add(battBody, battTop, battLed);
  batt.position.set(3.35, 0, -0.1);
  reveal(batt, R.battery, { drop: 1.0 });

  // wires: joints -> controller
  const wireGrp = new THREE.Group();
  const wireCurves = [];
  const wireMats = [
    new THREE.MeshPhongMaterial({ color: '#e4572e', shininess: 30 }),
    new THREE.MeshPhongMaterial({ color: '#f2b138', shininess: 30 }),
    new THREE.MeshPhongMaterial({ color: '#7fa8ff', shininess: 30 }),
    new THREE.MeshPhongMaterial({ color: '#4dff88', shininess: 30 }),
  ];
  const wireStarts = [
    [0.3, 1.4, 0.34], [0.5, 2.75, 0.3], [1.7, 2.2, 0.25], [0.4, 0.7, 0.5],
  ];
  const wireEnd = [2.6, 0.55, 0.45];
  wireStarts.forEach((s, i) => {
    const mid = [(s[0] + wireEnd[0]) / 2 + 0.2, s[1] * 0.55 + 0.4, s[2] + 0.5 + i * 0.12];
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(...s), new THREE.Vector3(...mid), new THREE.Vector3(...wireEnd),
    ]);
    wireCurves.push(curve);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.035, 8), wireMats[i]);
    tube.visible = false;
    wireGrp.add(tube);
    pops.push({ obj: tube, rt: R.wires + i * 0.35, baseScale: 1, drop: 0 });
  });
  root.add(wireGrp);
  // signal pulses
  const pulses = [];
  for (let i = 0; i < 8; i++) {
    const p = mesh(new THREE.SphereGeometry(0.055, 10, 8), new THREE.MeshBasicMaterial({ color: i % 2 ? PAL.gold : '#4dff88' }));
    p.visible = false;
    wireGrp.add(p);
    pulses.push(p);
  }

  // sensor dots on joints
  const sensors = [];
  for (const [x, y, z] of [[0.5, 1.0, 0.32], [0.4, 2.75, 0.24], [1.62, 2.1, 0.22]]) {
    const s = mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: '#4dff88' }), x, y, z);
    reveal(s, R.sensors, { drop: 0.2 });
    sensors.push(s);
  }

  // protective covers (armor panels)
  const coverSpecs = [
    { geo: new THREE.BoxGeometry(0.12, 1.5, 0.6), mat: matGold, pos: [-0.3, 1.0, 0], parent: upperG, rt: R.covers[0] },
    { geo: new THREE.BoxGeometry(1.1, 0.1, 0.52), mat: matRed, pos: [0.7, 0.24, 0], parent: foreG, rt: R.covers[1] },
    { geo: new THREE.CylinderGeometry(1.08, 1.14, 0.24, 28, 1, true), mat: matGold, pos: [0, 0.16, 0], parent: root, rt: R.covers[2] },
  ];
  for (const cs of coverSpecs) {
    const m = mesh(cs.geo, cs.mat, ...cs.pos);
    if (cs.parent === root) reveal(m, cs.rt, { drop: 0.5 });
    else {
      reveal(m, cs.rt, { drop: 0.5 });
      cs.parent.add(m);
      // remove from root double-add
      root.remove(m);
    }
  }

  // 3D labels (persistent build-up tags)
  function tag(text, pos, rt, worldW = 0.82) {
    const { tex, worldW: w, worldH: h } = textTexture(text, { worldW });
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
    );
    m.position.set(...pos);
    m.renderOrder = 5;
    reveal(m, rt, { drop: 0.4 });
    return m;
  }
  // left-column legend: clear of the arm silhouette (arm lives at x >= -0.5
  // above the base), stacked with >= 0.65 vertical gaps so cards never overlap
  const tags = [
    tag('SHOULDER', [-1.5, 0.95, 0.35], R.tagS),
    tag('GRIPPER', [-1.5, 1.6, 0.35], R.tagG),
    tag('WRIST', [-1.5, 2.25, 0.35], R.tagW),
    tag('ELBOW', [-1.5, 3.05, 0.35], R.tagE),
  ];

  // outro logo plane
  const logoPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 2.6),
    new THREE.MeshBasicMaterial({ map: logoTex, transparent: true, depthWrite: false }),
  );
  logoPlane.position.set(0, 2.5, 0.2);
  logoPlane.renderOrder = 6;
  reveal(logoPlane, R.logo, { drop: 0.5 });

  // blueprint ghosts: each major part previews as a spinning gold wireframe
  // for 0.55s before it snaps into place ("deeper design" per build step)
  const ghosts = [];
  const GHOST_PARTS = [
    [baseG, R.base], [shoulderDisc, R.shoulder], [pitchAxle, R.shoulder],
    [pitchHouseG, R.shoulder], [frameG, R.frame],
    [elbowDisc, R.elbow], [foreG2, R.forearm], [wristDisc, R.wrist],
    [fingerL, R.fingerL], [fingerR, R.fingerR],
    [ctrl, R.controller], [batt, R.battery],
    [motorA, R.motorA], [motorB, R.motorB], [gearGrp, R.gears],
    [bearing, R.bearing], [wristPlate, R.wrist], [brain, R.brain],
    [cube, R.cube], [ball, R.ball], [tickG, R.shoulder],
  ];
  for (const [obj, rt] of GHOST_PARTS) {
    const g = obj.clone(true);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xf2b138, wireframe: true, transparent: true,
      opacity: 0.3, depthWrite: false,
    });
    g.traverse((o) => { if (o.isMesh) o.material = mat; });
    g.visible = false;
    g.renderOrder = 4;
    (obj.parent || root).add(g);
    ghosts.push({ g, mat, rt, baseRotY: g.rotation.y });
  }

  // weld sparks at key attach moments
  const SPARKS = [
    { t0: 15.1, o: [0.15, 1.95, 0.32] },
    { t0: 19.95, o: [0.2, 2.7, 0.32] },
    { t0: 50.35, o: [1.95, 2.0, 0.3] },
    { t0: 74.3, o: [0.0, 1.6, 0.4] },
  ];
  const SP_N = 30;
  const spDir = [], spSpd = [];
  for (let i = 0; i < SP_N; i++) {
    const d = [(Math.random() - 0.5) * 2, Math.random() * 1.2 + 0.15, (Math.random() - 0.5) * 2];
    const l = Math.hypot(...d) || 1;
    spDir.push(d.map((v) => v / l));
    spSpd.push(1.4 + Math.random() * 1.8);
  }
  const spPos = new Float32Array(SP_N * 3);
  const spGeo = new THREE.BufferGeometry();
  spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
  const spMat = new THREE.PointsMaterial({
    color: 0xffd27a, size: 0.06, transparent: true, opacity: 1,
    depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const sparks = new THREE.Points(spGeo, spMat);
  sparks.visible = false;
  sparks.renderOrder = 3;
  root.add(sparks);

  // celebration confetti: BUILT FROM SCRATCH. pop + the outro line
  const CONF = [
    { t0: 97.9, n: 80, o: [0, 2.7, 0.7], life: 2.0 },
    { t0: 110.45, n: 60, o: [0, 3.0, 0.4], life: 1.6 },
  ];
  const CF_COLORS = [new THREE.Color(0xf2b138), new THREE.Color(0xd84a3a), new THREE.Color(0xf5f1de)];
  const cfDir = [], cfSpd = [];
  for (let i = 0; i < 80; i++) {
    const d = [(Math.random() - 0.5) * 2.4, Math.random() * 1.6 + 0.4, (Math.random() - 0.5) * 1.6];
    const l = Math.hypot(...d) || 1;
    cfDir.push(d.map((v) => v / l));
    cfSpd.push(2.0 + Math.random() * 2.4);
  }
  const cfPos = new Float32Array(80 * 3);
  const cfCol = new Float32Array(80 * 3);
  for (let i = 0; i < 80; i++) {
    const c = CF_COLORS[i % 3];
    cfPos[i * 3 + 1] = -99; // parked until a burst
    cfCol[i * 3] = c.r; cfCol[i * 3 + 1] = c.g; cfCol[i * 3 + 2] = c.b;
  }
  const cfGeo = new THREE.BufferGeometry();
  cfGeo.setAttribute('position', new THREE.BufferAttribute(cfPos, 3));
  cfGeo.setAttribute('color', new THREE.BufferAttribute(cfCol, 3));
  const cfMat = new THREE.PointsMaterial({
    size: 0.09, vertexColors: true, transparent: true, opacity: 1, depthWrite: false,
  });
  const confetti = new THREE.Points(cfGeo, cfMat);
  confetti.visible = false;
  confetti.frustumCulled = false;
  confetti.renderOrder = 3;
  root.add(confetti);

  // ---------- animation state ----------
  const st = {
    yaw: 0, pitch: 0, elbow: -22 * D2R, wristRoll: 0, wristPitch: 0,
    fingerOpen: 0.28, // 0 closed .. 1 open
    noodle: 0, lid: 0, brainPulse: 0, ledBlink: 0,
    boltHeld: false, ballDrift: 0, cubeState: 'air', cubeY: 1.78,
  };

  function update(t) {
    // ---- reveal pops ----
    for (const p of pops) {
      const on = t >= p.rt;
      p.obj.visible = on;
      if (!on) continue;
      const u = clamp01((t - p.rt) / 0.5);
      const s = p.baseScale * easeOutBack(u);
      p.obj.scale.setScalar(Math.max(0.001, s));
      if (p.drop) {
        const du = easeOutCubic(clamp01((t - p.rt) / 0.45));
        p.obj.position.y = (p.baseY ?? p.obj.userData.baseY ?? (p.obj.userData.baseY = p.obj.position.y)) + p.drop * (1 - du);
      }
    }

    // blueprint ghost previews (brighten as the real part approaches)
    for (const gh of ghosts) {
      const inWin = t >= gh.rt - 0.55 && t < gh.rt;
      gh.g.visible = inWin;
      if (inWin) {
        const u = (t - (gh.rt - 0.55)) / 0.55;
        gh.mat.opacity = 0.16 + 0.4 * u;
        gh.g.rotation.y = gh.baseRotY + (t - (gh.rt - 0.55)) * 1.1;
      }
    }

    // joint LED blink
    for (const { m, phase } of leds) {
      m.material.color.setHex(Math.sin(t * 4 + phase) > -0.2 ? 0x4dff88 : 0x0f5132);
    }

    // weld sparks
    {
      let active = null, age = 0;
      for (const s of SPARKS) {
        if (t >= s.t0 && t < s.t0 + 0.55) { active = s; age = t - s.t0; break; }
      }
      sparks.visible = !!active;
      if (active) {
        const arr = spGeo.attributes.position.array;
        for (let i = 0; i < SP_N; i++) {
          arr[i * 3] = active.o[0] + spDir[i][0] * spSpd[i] * age;
          arr[i * 3 + 1] = active.o[1] + spDir[i][1] * spSpd[i] * age - 3.2 * age * age;
          arr[i * 3 + 2] = active.o[2] + spDir[i][2] * spSpd[i] * age;
        }
        spGeo.attributes.position.needsUpdate = true;
        spMat.opacity = 1 - age / 0.55;
      }
    }

    // confetti bursts
    {
      let active = null, age = 0;
      for (const c of CONF) if (t >= c.t0 && t < c.t0 + c.life) { active = c; age = t - c.t0; break; }
      confetti.visible = !!active;
      if (active) {
        const arr = cfGeo.attributes.position.array;
        for (let i = 0; i < active.n; i++) {
          const a = age;
          arr[i * 3] = active.o[0] + cfDir[i][0] * cfSpd[i] * a;
          arr[i * 3 + 1] = active.o[1] + cfDir[i][1] * cfSpd[i] * a - 2.6 * a * a;
          arr[i * 3 + 2] = active.o[2] + cfDir[i][2] * cfSpd[i] * a;
        }
        for (let i = active.n; i < 80; i++) arr[i * 3 + 1] = -99;
        cfGeo.attributes.position.needsUpdate = true;
        cfMat.opacity = age > active.life * 0.6
          ? Math.max(0, 1 - (age - active.life * 0.6) / (active.life * 0.4)) : 1;
      }
    }

    // prop lifecycle fixes:
    // papers slide in under the base, then get yanked out when the joint starts
    if (papers.visible) {
      if (t < R.papers + 0.5) {
        const u = easeOutCubic(win(t, R.papers, R.papers + 0.5));
        papers.position.x = 2.9 - 1.45 * u;   // 2.9 -> 1.45
        papers.rotation.y = -0.18 - 0.5 * (1 - u);
      } else if (t >= 9.24) {
        const u = win(t, 9.24, 9.9);
        papers.position.x = 1.45 + 3.0 * u;   // yanked out sideways
        papers.position.y = 0.5 * u * u;
        papers.rotation.z = -u * 2.6;
        papers.rotation.x = u * 1.4;
        if (u >= 1) papers.visible = false;
      }
    }
    // the ball floats out of frame after the grab-fail and stays gone
    if (t >= 50.6) ball.visible = false;

    // dust drift
    {
      const arr = dustGeo.attributes.position.array;
      for (let i = 0; i < DUST_N; i++) {
        const ph = dustPhase[i];
        arr[i * 3] = dustBase[i * 3] + Math.sin(t * 0.21 + ph * 1.7) * 0.16;
        arr[i * 3 + 1] = dustBase[i * 3 + 1] + Math.sin(t * 0.33 + ph) * 0.24;
        arr[i * 3 + 2] = dustBase[i * 3 + 2] + Math.cos(t * 0.17 + ph) * 0.12;
      }
      dustGeo.attributes.position.needsUpdate = true;
    }

    // ---- joint choreography by scene windows ----
    // scene3 (9.24-13.17): turntable left/right
    if (t >= 9.6 && t < 14.86) {
      const u = win(t, 9.6, 14.6);
      st.yaw = (45 * Math.sin(u * Math.PI * 2.2)) * D2R;
    } else if (t >= 14.86 && t < 84.12) {
      st.yaw = 0;
    } else if (t < 9.6) {
      st.yaw = 0; // before the shoulder exists (backwards scrub)
    }
    // scene7-8 (19.69-27.91): elbow bend + noodle
    if (t >= 19.95 && t < 24.28) {
      const u = win(t, 19.95, 24.2);
      st.elbow = (-22 - 58 * Math.sin(u * Math.PI)) * D2R;
      st.noodle = 0; st.pitch = 0; // pre-noodle (scrub-safe)
    } else if (t >= 24.28 && t < 27.91) {
      const u = win(t, 24.28, 27.91);
      st.noodle = Math.sin(u * Math.PI);
      st.elbow = (-22 - 26 * Math.sin(u * Math.PI * 3) * Math.sin(u * Math.PI)) * D2R;
      st.pitch = 9 * Math.sin(u * Math.PI * 2.4) * D2R;
    } else if (t >= 27.91) {
      st.noodle = 0;
      // closed form of the old per-frame *0.9 settle — scrub-order independent
      const ph = 9 * Math.sin(2.4 * Math.PI) * D2R * Math.pow(0.9, (t - 27.91) * 30);
      st.pitch = ph > 1e-6 ? ph : 0; // no denormal dust
      st.elbow = -22 * D2R;
    } else {
      st.noodle = 0; st.pitch = 0; st.elbow = -22 * D2R; // pre-elbow (scrub)
    }
    // scene12-13 (38.95-47.02): wrist rotate + tilt
    if (t >= 38.95 && t < 47.02) {
      const u = win(t, 38.95, 47.0);
      st.wristRoll = (90 * Math.sin(u * Math.PI * 2.5)) * D2R;
      st.wristPitch = (24 * Math.sin(u * Math.PI * 4)) * D2R;
    } else if (t >= 47.02 && t < 50.05) {
      // closed form of the old per-frame *0.92 decay from the scene13 end pose
      const wr = 90 * D2R * Math.pow(0.92, (t - 47.02) * 30);
      st.wristRoll = wr > 1e-6 ? wr : 0; // no denormal dust
      st.wristPitch = 0;
    } else {
      st.wristRoll = 0; st.wristPitch = 0; // pre-wrist / settled (scrub)
    }
    // scene14 (47.02-50.05): ball drifts up out of reach
    st.ballDrift = t >= 47.3 ? (t < 50.05 ? win(t, 47.3, 50.0) : 1) : 0;
    // scene16 (54.97-58.53): pinch + pick up cube
    if (t >= 54.97 && t < 58.53) {
      const u = win(t, 54.97, 58.5);
      st.fingerOpen = u < 0.35 ? 0.9 * Math.abs(Math.sin(u * Math.PI * 2.6))
        : u < 0.6 ? 0.9
        : Math.max(0.06, 0.9 - (u - 0.6) * 2.6);
      st.cubeState = u >= 0.62 && u < 0.93 ? 'held' : u >= 0.93 ? 'fall' : 'air';
    } else if (t >= 58.53 && t < 61.05) {
      st.fingerOpen = 0.5;
      st.cubeState = t < 59.4 ? 'fall' : 'rest';
    } else if (t >= 61.05) {
      st.cubeState = 'rest';
      if (t < 84.12) st.fingerOpen = 0.5;
    } else {
      st.fingerOpen = 0.28; st.cubeState = 'air'; // pre-pinch (scrub)
    }
    // scene19 (67.5-71.37): lid opens, brain pops
    st.lid = t >= 67.7 && t < 71.37 ? easeInOut(win(t, 67.7, 68.4)) * (t > 71.0 ? 0.3 : 1)
      : t >= 71.37 && t < 72.2 ? 1 - easeInOut(win(t, 71.37, 72.2)) : 0;
    st.brainPulse = t >= 67.7 && t < 71.37 ? 1 + 0.08 * Math.sin(t * 9) : 1;
    // scene20+: battery LED blink
    st.ledBlink = t >= 72.0 ? (Math.sin(t * 7) > 0 ? 1 : 0.25) : 1;
    led2.material.color.setHex(st.ledBlink > 0.6 ? 0xf2b138 : 0x664411);
    batt.children[2].material.color.setHex(t >= 72 && Math.sin(t * 6) > -0.2 ? 0x4dff88 : 0x14532d);

    // scene24 dark lead-in: neutral pose; scene25 (86.37+): quick-cut demos
    if (t >= 84.12 && t < 86.37) {
      st.fingerOpen = 0.5; st.wristRoll = 0; st.wristPitch = 0;
      st.elbow = -22 * D2R; st.yaw = 0; st.pitch = 0;
    }
    if (t >= 86.37 && t < 91.16) {
      const u = win(t, 86.37, 91.16);
      st.fingerOpen = 0.5; st.wristRoll = 0; st.wristPitch = 0;
      st.elbow = -22 * D2R; st.yaw = 0; st.pitch = 0;
      if (u < 0.25) { // fingers open
        const q = win(t, 86.37, 87.57);
        st.fingerOpen = 0.15 + 0.85 * Math.sin(q * Math.PI);
      } else if (u < 0.5) { // wrist turns
        const q = win(t, 87.57, 88.77);
        st.wristRoll = (140 * Math.sin(q * Math.PI)) * D2R;
      } else if (u < 0.75) { // elbow bends
        const q = win(t, 88.77, 89.97);
        st.elbow = (-22 - 60 * Math.sin(q * Math.PI)) * D2R;
      } else { // shoulder rotates
        const q = win(t, 89.97, 91.16);
        st.yaw = (70 * Math.sin(q * Math.PI)) * D2R;
      }
    }
    // scene26 (91.16-94.86): reach, grab, lift
    if (t >= 91.16 && t < 94.86) {
      const u = win(t, 91.16, 94.86);
      const down = easeInOut(clamp01(u / 0.5));
      const lift = easeInOut(clamp01((u - 0.6) / 0.4));
      st.yaw = (-6 * down + 6 * lift) * D2R;
      st.pitch = (-42 * down + 26 * lift) * D2R;
      st.elbow = (-22 + 15 * down - 6 * lift) * D2R;
      st.wristPitch = (16 * down - 12 * lift) * D2R;
      st.wristRoll = 0;
      st.fingerOpen = u < 0.5 ? 0.75 : u < 0.58 ? 0.75 - (u - 0.5) * 12 : 0.05;
      st.boltHeld = u >= 0.56;
    } else if (t >= 94.86) {
      // hold lifted pose through reveal/recap
      const u = clamp01((t - 94.86) / 1.2);
      st.yaw = 0; st.wristRoll = 0; st.wristPitch = 0;
      st.pitch = (-16) * D2R * u;
      st.elbow = (-22 - 8) * D2R * u;
      st.fingerOpen = 0.05;
      st.boltHeld = true;
    } else {
      st.boltHeld = false; // before the grab (also on backwards setT jumps)
    }

    // ---- apply joints ----
    yawG.rotation.y = st.yaw;
    pitchG.rotation.z = st.pitch;
    elbowG.rotation.z = st.elbow;
    // noodle wobble (extra squish on upper arm)
    if (st.noodle > 0) {
      const w = st.noodle;
      upperG.rotation.z = 7 * w * Math.sin(t * 14) * D2R;
      foreG.rotation.z = 9 * w * Math.sin(t * 11 + 1) * D2R;
      upperG.scale.y = 1 - 0.06 * w * Math.sin(t * 16);
    } else {
      upperG.rotation.z = 0;
      foreG.rotation.z = 0;
      upperG.scale.y = 1;
    }
    // elbow rotation: elbowG rotates relative to upper arm; rest pose = st.elbow
    // (set above — but rest for wrist world tilt comes from elbow only)
    wristG.rotation.z = st.wristPitch;
    wristG.rotation.x = st.wristRoll;
    fingerL.rotation.z = -st.fingerOpen * 0.5;
    fingerR.rotation.z = st.fingerOpen * 0.5;

    // gears spin (alive after reveal)
    if (t >= R.gears) {
      const spin = t < 37.6 ? 6 : 1.6;
      gear1.rotation.y = t * spin;
      gear2.rotation.y = -t * spin * 1.5;
    }

    // ball drift
    ball.position.y = 1.9 + st.ballDrift * 1.3;
    ball.position.x = 2.45 + st.ballDrift * 0.5;
    ball.rotation.z = st.ballDrift * 2;

    // cube: air (above) / held (at gripper) / rest (on table)
    if (st.cubeState === 'air') {
      cube.position.set(2.62, 1.78 + 0.04 * Math.sin(t * 2.2), 0);
    } else if (st.cubeState === 'held') {
      const wp = new THREE.Vector3(0.62, 0, 0);
      gripG.localToWorld(wp);
      cube.position.copy(wp);
      cube.rotation.y = t * 1.5;
    } else if (st.cubeState === 'fall') {
      const u = win(t, 58.3, 59.1);
      const anchor = new THREE.Vector3(0.62, 0, 0);
      gripG.localToWorld(anchor); // where it was released
      cube.position.y = Math.max(0.16, anchor.y - 6 * u * u);
      if (u >= 1) cube.position.y = 0.16;
    } else {
      cube.position.y = 0.16;
    }

    // reach bolt: held -> rides the gripper. attach() the BOLT onto the
    // hand (the old code did reachBolt.attach(gripG), which re-parented the
    // whole gripper onto the bolt and detached the hand from the arm).
    if (st.boltHeld && reachBolt.parent === root) {
      gripG.attach ? gripG.attach(reachBolt) : gripG.add(reachBolt);
      reachBolt.position.set(0.62, -0.1, 0);
    } else if (!st.boltHeld && reachBolt.parent !== root) {
      root.add(reachBolt); // backwards setT jump: re-home to the table
      reachBolt.position.set(2.95, 0, 0);
      reachBolt.rotation.set(0, 0, 0);
    }

    // lid + brain
    ctrlLid.rotation.x = -st.lid * 1.9;
    brain.visible = t >= R.brain && t < 72.4;
    brain.scale.setScalar(Math.max(0.001, easeOutBack(clamp01((t - R.brain) / 0.5))) * st.brainPulse);
    if (brain.visible) {
      const u = clamp01((t - R.brain) / 0.5);
      brain.position.y = 0.95 + (1 - easeOutBack(u)) * 0.4;
    }

    // sensors blink
    sensors.forEach((s, i) => {
      if (s.visible) s.material.color.setHex(Math.sin(t * 8 + i * 2) > 0 ? 0x4dff88 : 0x0f5132);
    });

    // wire pulses travel after wires exist
    pulses.forEach((p, i) => {
      const on = t >= R.wires + 1.2;
      p.visible = on;
      if (!on) return;
      const ci = i % wireCurves.length;
      const speed = t < 71.37 ? 0.35 : 0.2;
      const u = (t * speed + i * 0.13) % 1;
      p.position.copy(wireCurves[ci].getPoint(u));
      const dim = t >= 79.64 && t < 94.86 ? 0.6 : 1;
      p.scale.setScalar(dim * (0.8 + 0.4 * Math.sin(t * 10 + i)));
    });

    // lights: darkness + spotlight for the final test, restore at reveal
    if (t >= 79.64 && t < 96.45) {
      const dim = t < 84.12 ? win(t, 79.64, 84.12) : t < 94.86 ? 1 : 1 - win(t, 94.86, 96.45);
      hemi.intensity = 0.55 - 0.40 * dim;
      key.intensity = 1.18 - 0.95 * dim;
      fill.intensity = 0.38 - 0.26 * dim;
      rim.intensity = 0.55 - 0.4 * dim;
      spot.intensity = 2.4 * dim;
    } else {
      hemi.intensity = 0.55; key.intensity = 1.18;
      fill.intensity = 0.38; rim.intensity = 0.55; spot.intensity = 0;
    }

    // tags face the camera (yaw only)
    for (const tg of tags) {
      if (!tg.visible) continue;
      tg.rotation.y = Math.atan2(cameraRef.x - tg.position.x, cameraRef.z - tg.position.z);
    }
    // logo faces front (camera front at outro)
    logoPlane.rotation.y = 0;
  }

  // camera position ref for billboards (set by film each frame)
  const cameraRef = new THREE.Vector3(2, 3, 4);

  function setCameraRef(v) { cameraRef.copy(v); }

  function stats() {
    let meshes = 0, tris = 0;
    root.traverse((o) => {
      if (o.isMesh) {
        meshes++;
        const g = o.geometry;
        if (g && g.index) tris += g.index.count / 3;
        else if (g && g.attributes.position) tris += g.attributes.position.count / 3;
      }
    });
    return { meshes, triangles: Math.round(tris), revealParts: pops.length };
  }

  function vis() {
    const out = {};
    root.traverse((o) => {
      if (o.isMesh && o.name) out[o.name] = o.visible;
    });
    // named summary
    out._base = baseG.visible;
    out._shoulder = shoulderDisc.visible;
    out._frame = frameG.visible;
    out._elbow = elbowDisc.visible;
    out._forearm = foreG2.visible;
    out._wrist = wristDisc.visible;
    out._gripper = fingerL.visible && fingerR.visible;
    out._controller = ctrl.visible;
    out._battery = batt.visible;
    out._logo = logoPlane.visible;
    out._brain = brain.visible;
    out._boltHeld = st.boltHeld;
    return out;
  }

  return {
    root,
    scene,
    update,
    setCameraRef,
    stats,
    vis,
    state: st,
    _internals: {
      yawG, pitchG, elbowG, wristG, gripG, tags, logoPlane, ctrl, ctrlLid,
      batt, reachBolt, fingerL, fingerR, cube, ball, st,
    },
  };
}
