// All 6 Grounded Sets on the Level y = 0 Plain (west x = 0 -> east x = 246)
// Every honeycomb is logically placed inside a wooden Langstroth hive box, on a
// workshop table, or inside a grounded timber pavilion.
import { T, box, rod, makeHollowCell } from './kit.js';
import { ZONES } from './layout.js';
import { createBeekeeper } from './characters.js';
import { createBee } from './bee.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const easeOutBack = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const easeInOut = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

export function buildAllSets(scene) {
  const waxMat = new T.MeshPhysicalMaterial({ color: 0xf4cf6b, emissive: 0x6b440a, emissiveIntensity: 0.14, roughness: 0.38, clearcoat: 0.38 });
  const honeyMat = new T.MeshPhysicalMaterial({ color: 0xd97706, emissive: 0x92400e, emissiveIntensity: 0.28, roughness: 0.05, clearcoat: 1.0 });
  const warmWaxMat = new T.MeshPhysicalMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.34, roughness: 0.28, clearcoat: 0.55 });
  const circleMat = new T.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 });
  const gapMat = new T.MeshBasicMaterial({ color: 0xef4444 });

  // =========================================================================
  // SET 1 (x = 0, z = 0): Apiary Meadow — Grounded Langstroth Hive + Comb Frame + Bee Architect + Beekeeper
  // =========================================================================
  const s1 = new T.Group(); s1.position.set(ZONES.meadow.x, 0, ZONES.meadow.z);
  // Grounded Langstroth wooden beehive box resting at y = 0
  box(s1, 0xb07d4f, [0, 0.75, 0], [3.6, 1.5, 1.8]);
  // Pulled-out wooden comb frame seated upright in the open hive box
  box(s1, 0x8c5a3c, [0, 3.65, 0], [3.3, 0.16, 0.5]);
  box(s1, 0x8c5a3c, [-1.58, 2.55, 0], [0.16, 2.2, 0.5]);
  box(s1, 0x8c5a3c, [1.58, 2.55, 0], [0.16, 2.2, 0.5]);
  const r1 = 0.36, dx1 = r1 * Math.sqrt(3) + 0.015, dy1 = r1 * 1.5 + 0.015;
  for (let row = -1; row <= 1; row++) {
    for (let col = -2; col <= 1; col++) {
      const c = makeHollowCell(r1, 0.36, waxMat, honeyMat, 1, ((row + col + 6) % 3 === 0) ? 0.35 : 0.72);
      c.position.set(0.18 + col * dx1 + (Math.abs(row) % 2 ? dx1 / 2 : 0), 2.55 + row * dy1, 0);
      s1.add(c);
    }
  }
  const bee1 = createBee(s1, { glasses: true, hasCap: true, scale: 0.95 });
  bee1.group.position.set(-1.1, 2.45, 1.35);
  bee1.group.rotation.y = 0.55;
  createBeekeeper(s1, 3.6, 1.4, -0.65);
  scene.add(s1);

  // =========================================================================
  // SET 2 (x = 48, z = -6): Geometry Workshop — Grounded Wooden Table + Shapes + Calculator
  // =========================================================================
  const s2 = new T.Group(); s2.position.set(ZONES.geometry.x, 0, ZONES.geometry.z);
  box(s2, 0x9c6644, [0, 1.0, 0], [6.4, 0.18, 2.6]);
  [[-2.8, -1.0], [2.8, -1.0], [-2.8, 1.0], [2.8, 1.0]].forEach(([lx, lz]) => box(s2, 0x5c4033, [lx, 0.5, lz], [0.18, 1.0, 0.18]));
  // Left side of table: Hollow blue cylinders leaving red gaps
  const cr = 0.38;
  for (let row = 0; row < 2; row++) {
    for (let col = -1; col <= 1; col++) {
      const cyl = makeHollowCell(cr, 0.35, circleMat, circleMat, 0.0, 0.0);
      cyl.position.set(-1.5 + col * cr * 2 + (row ? cr * 0.6 : 0), 2.55 - row * cr * 1.85, 0);
      s2.add(cyl);
      if (col < 1 && row === 0) {
        const g = new T.Mesh(new T.SphereGeometry(0.11, 10, 10), gapMat);
        g.position.set(-1.5 + col * cr * 2 + cr, 2.55 - cr * 0.72, 0.14);
        s2.add(g);
      }
    }
  }
  // Right side of table: 6 golden hexagons snapping into zero-gap tessellation
  const z2Hexes = [];
  const hr2 = 0.40, dx2 = hr2 * Math.sqrt(3) + 0.015, dy2 = hr2 * 1.5 + 0.015;
  [[1.4 - dx2, 2.5], [1.4, 2.5], [1.4 + dx2, 2.5], [1.4 - dx2 / 2, 2.5 - dy2], [1.4 + dx2 / 2, 2.5 - dy2], [1.4, 2.5 - dy2 * 2]].forEach(([tx, ty], i) => {
    const h = makeHollowCell(hr2, 0.38, waxMat, honeyMat, 1, 0.7);
    h.userData = { tx, ty, i };
    h.position.set(tx, ty, 0);
    s2.add(h);
    z2Hexes.push(h);
  });
  // Crossed-out 3D calculator + 3D Square & Triangle props resting on the table
  box(s2, 0xfb923c, [-2.7, 1.45, 0.55], [0.65, 0.65, 0.35]);
  rod(s2, 0xa78bfa, [-0.3, 1.45, 0.55], 0.42, 0.42, 0.35, [Math.PI / 2, 0, 0]);
  const calc = new T.Group();
  calc.position.set(2.5, 1.5, 0.75);
  box(calc, 0x334155, [0, 0, 0], [0.65, 0.85, 0.14]);
  box(calc, 0xef4444, [0, 0, 0.12], [0.85, 0.1, 0.06], [0, 0, Math.PI / 4]);
  box(calc, 0xef4444, [0, 0, 0.12], [0.85, 0.1, 0.06], [0, 0, -Math.PI / 4]);
  s2.add(calc);
  scene.add(s2);

  // =========================================================================
  // SET 3 (x = 98, z = 4): Pantry Barn — Grounded Timber Comb Rack filled with Hollow Honeycombs
  // =========================================================================
  const s3 = new T.Group(); s3.position.set(ZONES.pantry.x, 0, ZONES.pantry.z);
  box(s3, 0x8c5a3c, [0, 0.45, 0], [6.8, 0.9, 1.6]);
  box(s3, 0x5c4033, [-3.2, 2.6, 0], [0.24, 4.4, 0.8]);
  box(s3, 0x5c4033, [3.2, 2.6, 0], [0.24, 4.4, 0.8]);
  box(s3, 0x5c4033, [0, 4.8, 0], [6.8, 0.24, 0.9]);
  const r3 = 0.52, dx3 = r3 * Math.sqrt(3) + 0.02, dy3 = r3 * 1.5 + 0.02;
  for (let row = -1; row <= 1; row++) {
    for (let col = -2; col <= 2; col++) {
      const c = makeHollowCell(r3, 0.65, waxMat, honeyMat, 1, 0.75);
      c.position.set(col * dx3 + (Math.abs(row) % 2 ? dx3 / 2 : 0), 2.8 + row * dy3, 0);
      s3.add(c);
    }
  }
  // 3D Animated Wax-Saving Meter mounted beside the Pantry Rack (matches narration!)
  box(s3, 0x1e293b, [4.6, 2.6, 0.2], [1.4, 3.2, 0.24]);
  const meterBar = box(s3, 0x4ade80, [4.6, 1.3, 0.36], [0.65, 2.4, 0.14]);
  scene.add(s3);

  // =========================================================================
  // SET 4 (x = 148, z = -4): Warm Wax Physics Lab — Grounded Lab Table + 7 Morphing Hollow Wax Cells
  // =========================================================================
  const s4 = new T.Group(); s4.position.set(ZONES.waxLab.x, 0, ZONES.waxLab.z);
  box(s4, 0x9c6644, [0, 0.9, 0], [5.8, 0.18, 2.2]);
  [[-2.5, -0.8], [2.5, -0.8], [-2.5, 0.8], [2.5, 0.8]].forEach(([lx, lz]) => box(s4, 0x5c4033, [lx, 0.45, lz], [0.16, 0.9, 0.16]));
  const r4 = 0.52, dx4 = r4 * Math.sqrt(3) + 0.02, dy4 = r4 * 1.5 + 0.02;
  const coords4 = [[0, 0], [-dx4, 0], [dx4, 0], [-dx4 / 2, dy4], [dx4 / 2, dy4], [-dx4 / 2, -dy4], [dx4 / 2, -dy4]];
  const z4Round = new T.Group(); z4Round.position.y = 2.65;
  const z4Hex = new T.Group(); z4Hex.position.y = 2.65;
  coords4.forEach(([x, y]) => {
    const rc = makeHollowCell(r4, 0.55, warmWaxMat, honeyMat, 0.0, 0.45); rc.position.set(x, y, 0); z4Round.add(rc);
    const hc = makeHollowCell(r4, 0.55, warmWaxMat, honeyMat, 1.0, 0.72); hc.position.set(x, y, 0); z4Hex.add(hc);
  });
  s4.add(z4Round, z4Hex);
  const workerBee = createBee(s4, { glasses: false, hasCap: false, scale: 0.6 });
  scene.add(s4);

  // =========================================================================
  // SET 5 (x = 198, z = 2): Grand Hive Pavilion — Monumental Grounded Comb Wall + Proud Bee Architect
  // =========================================================================
  const s5 = new T.Group(); s5.position.set(ZONES.cathedral.x, 0, ZONES.cathedral.z);
  box(s5, 0x8c5a3c, [0, 0.5, -1.2], [9.6, 1.0, 1.8]);
  const r5 = 0.54, dx5 = r5 * Math.sqrt(3) + 0.02, dy5 = r5 * 1.5 + 0.02;
  for (let row = -2; row <= 2; row++) {
    for (let col = -3; col <= 3; col++) {
      const c = makeHollowCell(r5, 0.6, waxMat, honeyMat, 1, ((row + col + 10) % 4 === 0) ? 0.35 : 0.78);
      c.position.set(col * dx5 + (Math.abs(row) % 2 ? dx5 / 2 : 0), 3.4 + row * dy5, -1.2);
      s5.add(c);
    }
  }
  const bee5 = createBee(s5, { glasses: true, hasCap: true, scale: 1.1 });
  bee5.group.position.set(0, 1.85, 1.8);
  bee5.cap.visible = true;
  scene.add(s5);

  // =========================================================================
  // SET 6 (x = 246, z = 0): Mr. Syn Plaza — Grounded Stone Pedestal + Attached Circular Mascot Logo
  // =========================================================================
  const s6 = new T.Group(); s6.position.set(ZONES.plaza.x, 0, ZONES.plaza.z);
  rod(s6, 0xe2e8f0, [0, 0.3, 0], 3.2, 3.6, 0.6);
  rod(s6, 0xfbbf24, [0, 0.75, 0], 2.4, 2.6, 0.3);
  const logoTex = new T.TextureLoader().load('./assets/mr-syn-logo.png');
  logoTex.colorSpace = T.SRGBColorSpace;
  const synOuter = makeHollowCell(2.2, 0.45, waxMat, honeyMat, 1, 0.0);
  synOuter.position.y = 3.2;
  const synLogo = new T.Mesh(new T.CircleGeometry(1.75, 64), new T.MeshBasicMaterial({ map: logoTex }));
  synLogo.position.set(0, 3.2, 0.32);
  s6.add(synOuter, synLogo);
  scene.add(s6);

  return {
    update(t) {
      bee1.update(t);
      bee1.group.position.y = 2.45 + Math.sin(t * 4.5) * 0.08;
      if (t > 6.8) {
        const p = easeOutBack(clamp((t - 6.8) / 1.1));
        bee1.cap.visible = true;
        bee1.cap.position.y = 0.44 + (1 - p) * 1.4;
      } else {
        bee1.cap.visible = false;
      }

      z2Hexes.forEach(h => {
        const startT = 13.0 + h.userData.i * 0.45;
        const p = easeOutBack(clamp((t - startT) / 0.85));
        h.position.set(h.userData.tx + (h.userData.i % 2 === 0 ? -1 : 1) * 1.6 * (1 - p), h.userData.ty, 0);
      });
      calc.visible = t > 16.5;

      // Animate 3D Wax-Saving Meter during Part 3 (19.6s - 38.7s)
      const mP = clamp((t - 23.0) / 8.0);
      meterBar.scale.y = Math.max(0.05, mP);
      meterBar.position.y = 1.4 + 1.2 * mP;

      const morph = easeInOut(clamp((t - 47.0) / 6.5));
      z4Round.scale.setScalar(1 - morph * 0.99);
      z4Round.visible = morph < 0.95;
      z4Hex.scale.setScalar(0.01 + morph * 0.99);
      z4Hex.visible = morph > 0.05;
      workerBee.update(t);
      workerBee.group.position.set(Math.cos(t * 1.6) * 1.8, 2.2 + Math.sin(t * 1.6) * 0.6, 1.3);
      workerBee.group.rotation.y = -t * 1.6;

      bee5.update(t);
      bee5.group.position.y = 1.85 + Math.sin(t * 4.2) * 0.08;
      synOuter.rotation.z = t * 0.25;
    }
  };
}
