// All 6 Grounded Sets — Set 1 (Opening) preserved, Sets 2-6 recreated for physical logic & realism
import { T, box, rod, makeHollowCell, makeContinuousHoneycombSheet } from './kit.js?rev=4';
import { ZONES } from './layout.js';
import { createBeekeeper } from './characters.js';
import { createBee } from './bee.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const easeInOut = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export function buildAllSets(scene) {
  const waxMat = new T.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.42, metalness: 0.06, side: T.DoubleSide });
  const honeyMat = new T.MeshStandardMaterial({ color: 0x92400e, roughness: 0.14, metalness: 0.18, side: T.DoubleSide });
  const blueMat = new T.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4, side: T.DoubleSide });
  const glassMat = new T.MeshStandardMaterial({ color: 0xd97706, roughness: 0.12, metalness: 0.15, transparent: true, opacity: 0.85 });

  // =========================================================================
  // SET 1 (x = 0): APIARY MEADOW — OPENING PRESERVED
  // =========================================================================
  const s1 = new T.Group(); s1.position.set(ZONES.meadow.x, 0, ZONES.meadow.z);
  box(s1, 0xb07d4f, [0, 0.75, 0], [3.8, 1.5, 2.2]);
  box(s1, 0x8c5a3c, [0, 1.55, 0], [4.0, 0.14, 2.4]);
  box(s1, 0x5c4033, [-3.0, 0.25, -0.3], [1.8, 0.5, 1.8]);
  box(s1, 0x8c5a3c, [0, 3.65, 0], [3.3, 0.16, 0.5]);
  box(s1, 0x8c5a3c, [-1.58, 2.55, 0], [0.16, 2.2, 0.5]);
  box(s1, 0x8c5a3c, [1.58, 2.55, 0], [0.16, 2.2, 0.5]);
  const comb1 = makeContinuousHoneycombSheet(10, 15, 0.11, 0.22, waxMat, honeyMat);
  comb1.position.set(0, 2.55, 0);
  s1.add(comb1);

  const beekeeper = createBeekeeper();
  beekeeper.position.set(-2.9, 0, 1.6); beekeeper.rotation.y = 0.45;
  s1.add(beekeeper);
  const bee1 = createBee(true);
  bee1.position.set(2.0, 3.35, 0.7); bee1.rotation.y = -0.35;
  s1.add(bee1);
  scene.add(s1);

  // =========================================================================
  // SET 2 (x = 48): REALISTIC CARPENTRY & GEOMETRY WORKBENCH
  // =========================================================================
  const s2 = new T.Group(); s2.position.set(ZONES.geometry.x, 0, ZONES.geometry.z);
  // Solid oak workbench + 4 sturdy legs
  box(s2, 0x6b4226, [0, 1.05, 0], [7.2, 0.24, 2.8]);
  [[-3.2, -1.1], [3.2, -1.1], [-3.2, 1.1], [3.2, 1.1]].forEach(([lx, lz]) => box(s2, 0x4a2c16, [lx, 0.52, lz], [0.24, 1.04, 0.24]));
  // Tilted wooden drafting board resting solidly on the workbench
  box(s2, 0xd4a373, [0, 2.15, -0.55], [6.4, 2.1, 0.14]);
  box(s2, 0x5c4033, [0, 1.22, -0.45], [6.6, 0.14, 0.35]); // bottom ledge holding tiles

  // Left tray: Round blue cylinders (showing clear wasted red-marked gaps) + wooden Square & Triangle tiles
  [[-2.2, 2.55], [-1.35, 2.55], [-1.78, 1.82]].forEach(([cx, cy]) => {
    const c = makeHollowCell(0.40, 0.32, blueMat, honeyMat, 0, 0);
    c.position.set(cx, cy, -0.32); s2.add(c);
  });
  rod(s2, 0xef4444, [-1.78, 2.30, -0.25], 0.10, 0.10, 0.26, [Math.PI / 2, 0, 0]); // red gap marker
  box(s2, 0xd97706, [-2.55, 1.48, 0.45], [0.55, 0.55, 0.18]); // wooden square tile on bench
  rod(s2, 0x8b5cf6, [-1.65, 1.48, 0.45], 0.34, 0.34, 0.18, [Math.PI / 2, 0, 0]); // wooden triangle tile

  // Right tray: 6 golden hexagonal tiles that slide into zero-gap perfection
  const z2Hexes = [];
  const hexTargets = [[0.9, 2.45], [1.62, 2.45], [2.34, 2.45], [1.26, 1.82], [1.98, 1.82], [1.62, 1.28]];
  hexTargets.forEach(([tx, ty], i) => {
    const h = makeHollowCell(0.39, 0.30, waxMat, honeyMat, 1, 0.65);
    const sx = tx + (i % 2 ? 0.55 : -0.45), sy = ty + 0.45;
    h.position.set(sx, sy, -0.32);
    h.userData = { sx, sy, tx, ty };
    s2.add(h); z2Hexes.push(h);
  });

  // Realistic desk calculator resting on the workbench with a red wooden X
  const calc = new T.Group(); calc.position.set(2.8, 1.32, 0.65); calc.rotation.x = -0.35;
  box(calc, 0x1e293b, [0, 0, 0], [0.75, 0.16, 1.0]);
  box(calc, 0x94a3b8, [0, 0.10, -0.26], [0.58, 0.04, 0.26]);
  const x1 = box(calc, 0xef4444, [0, 0.18, 0], [1.1, 0.08, 0.12]); x1.rotation.y = 0.78;
  const x2 = box(calc, 0xef4444, [0, 0.18, 0], [1.1, 0.08, 0.12]); x2.rotation.y = -0.78;
  s2.add(calc);
  scene.add(s2);

  // =========================================================================
  // SET 3 (x = 98): REALISTIC HONEY-HOUSE EXTRACTION & 1:8 WEIGHING STATION
  // =========================================================================
  const s3 = new T.Group(); s3.position.set(ZONES.pantry.x, 0, ZONES.pantry.z);
  // Grounded timber comb rack holding the fine-cell 12x18 continuous comb
  box(s3, 0x5c4033, [-3.4, 2.6, -0.6], [0.28, 5.2, 0.5]);
  box(s3, 0x5c4033, [3.4, 2.6, -0.6], [0.28, 5.2, 0.5]);
  box(s3, 0x5c4033, [0, 5.1, -0.6], [7.2, 0.28, 0.6]);
  const comb3 = makeContinuousHoneycombSheet(12, 18, 0.15, 0.30, waxMat, honeyMat);
  comb3.position.set(0, 2.8, -0.6);
  s3.add(comb3);

  // Grounded oak weighing bench in front with a realistic 1 lb Wax vs 8 lb Honey Jars balance scale!
  box(s3, 0x784421, [-0.5, 0.85, 1.8], [4.6, 0.2, 1.4]);
  box(s3, 0x4a2c16, [-2.4, 0.42, 1.8], [0.22, 0.84, 1.1]);
  box(s3, 0x4a2c16, [1.4, 0.42, 1.8], [0.22, 0.84, 1.1]);
  // Balance scale fulcrum + beam
  rod(s3, 0x334155, [-0.5, 1.45, 1.8], 0.08, 0.14, 1.0);
  box(s3, 0x475569, [-0.5, 1.92, 1.8], [3.2, 0.08, 0.12]);
  // Left pan: 1 single golden beeswax block
  box(s3, 0xfbbf24, [-1.95, 1.35, 1.8], [0.55, 0.45, 0.55]);
  // Right pan: 8 glass honey jars (2x4 stack) proving 8 lb honey = 1 lb wax!
  for (let j = 0; j < 8; j++) {
    const jx = 0.55 + (j % 4) * 0.32;
    const jy = 1.25 + Math.floor(j / 4) * 0.42;
    const jar = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.36, 12), glassMat);
    jar.position.set(jx, jy, 1.8); s3.add(jar);
    rod(s3, 0x1e293b, [jx, jy + 0.20, 1.8], 0.125, 0.125, 0.06); // jar lid
  }

  // 3D Wax-Saving Gauge mounted on a grounded wooden post
  box(s3, 0x5c4033, [4.6, 1.2, 0.2], [0.24, 2.4, 0.24]);
  box(s3, 0x1e293b, [4.6, 2.8, 0.2], [1.3, 3.0, 0.24]);
  const meterBar = box(s3, 0x4ade80, [4.6, 1.5, 0.36], [0.60, 2.3, 0.14]);
  scene.add(s3);

  // =========================================================================
  // SET 4 (x = 148): REALISTIC WARM-HIVE OBSERVATION BOX & HEAT LAMP
  // =========================================================================
  const s4 = new T.Group(); s4.position.set(ZONES.waxLab.x, 0, ZONES.waxLab.z);
  // Grounded oak lab bench
  box(s4, 0x6b4226, [0, 1.0, 0], [5.8, 0.24, 2.4]);
  [[-2.5, -0.9], [2.5, -0.9], [-2.5, 0.9], [2.5, 0.9]].forEach(([lx, lz]) => box(s4, 0x4a2c16, [lx, 0.5, lz], [0.22, 1.0, 0.22]));
  // Wooden observation hive frame sitting solidly on the bench
  box(s4, 0x8c5a3c, [0, 3.65, 0], [4.2, 0.18, 0.65]);
  box(s4, 0x8c5a3c, [-2.05, 2.38, 0], [0.18, 2.55, 0.65]);
  box(s4, 0x8c5a3c, [2.05, 2.38, 0], [0.18, 2.55, 0.65]);
  // Overhead brass heat lamp arm warming the beeswax cells
  box(s4, 0x475569, [2.4, 2.6, -0.4], [0.14, 3.2, 0.14]);
  box(s4, 0x475569, [1.2, 4.15, -0.4], [2.4, 0.12, 0.12]);
  const lampShade = new T.Mesh(new T.ConeGeometry(0.55, 0.45, 16), new T.MeshStandardMaterial({ color: 0xb45309, metalness: 0.5, roughness: 0.3 }));
  lampShade.position.set(0, 3.95, 0); s4.add(lampShade);

  // 7 soft wax cells inside the wooden frame that morph from round tubes -> 120° hexagons
  const labGroup = new T.Group(); labGroup.position.set(0, 2.38, 0); s4.add(labGroup);
  const labCenters = [[0, 0], [0.84, 0], [-0.84, 0], [0.42, 0.72], [-0.42, 0.72], [0.42, -0.72], [-0.42, -0.72]];
  let lastMorph = -1;
  function rebuildLab(morph) {
    while (labGroup.children.length) labGroup.remove(labGroup.children[0]);
    labCenters.forEach(([cx, cy]) => {
      const cell = makeHollowCell(0.44, 0.44, waxMat, honeyMat, morph, 0.60);
      cell.position.set(cx, cy, 0);
      labGroup.add(cell);
    });
  }
  rebuildLab(0);
  const bee4 = createBee(false); bee4.scale.setScalar(0.58); s4.add(bee4);
  scene.add(s4);

  // =========================================================================
  // SET 5 (x = 198): REALISTIC GRAND APIARY DISPLAY WALL & LIVING HIVE
  // =========================================================================
  const s5 = new T.Group(); s5.position.set(ZONES.cathedral.x, 0, ZONES.cathedral.z);
  box(s5, 0x5c4033, [0, 0.35, -1.2], [9.6, 0.7, 2.2]);
  box(s5, 0x784421, [0, 6.2, -1.2], [9.8, 0.32, 1.0]);
  box(s5, 0x784421, [-4.7, 3.3, -1.2], [0.32, 5.8, 0.9]);
  box(s5, 0x784421, [4.7, 3.3, -1.2], [0.32, 5.8, 0.9]);
  const comb5 = makeContinuousHoneycombSheet(14, 22, 0.17, 0.32, waxMat, honeyMat);
  comb5.position.set(0, 3.4, -1.2);
  s5.add(comb5);
  // Grounded timber podium for the proud Bee Architect
  box(s5, 0x8c5a3c, [0, 0.75, 1.0], [1.6, 1.5, 1.4]);
  const bee5 = createBee(true); bee5.position.set(0, 2.3, 1.0); s5.add(bee5);
  scene.add(s5);

  // =========================================================================
  // SET 6 (x = 246): REALISTIC STONE & OAK GARDEN PLAZA (MR. SYN OUTRO)
  // =========================================================================
  const s6 = new T.Group(); s6.position.set(ZONES.plaza.x, 0, ZONES.plaza.z);
  rod(s6, 0x94a3b8, [0, 0.18, 0], 4.2, 4.5, 0.36); // stone step 1
  rod(s6, 0xcbd5e1, [0, 0.45, 0], 3.1, 3.3, 0.24); // stone step 2
  box(s6, 0x5c4033, [0, 1.15, 0], [1.9, 1.2, 1.2]); // oak plinth
  const logoTex = new T.TextureLoader().load('./assets/mr-syn-logo.png');
  logoTex.colorSpace = T.SRGBColorSpace;
  const coin = new T.Mesh(new T.CylinderGeometry(1.85, 1.85, 0.18, 48), new T.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.7, roughness: 0.25 }));
  coin.rotation.x = Math.PI / 2; coin.position.set(0, 3.3, 0); s6.add(coin);
  const face = new T.Mesh(new T.CircleGeometry(1.78, 48), new T.MeshBasicMaterial({ map: logoTex }));
  face.position.set(0, 3.3, 0.11); s6.add(face);
  scene.add(s6);

  return {
    update(t) {
      bee1.userData.flap(t);
      bee1.position.y = 3.35 + Math.sin(t * 2.5) * 0.12;
      if (bee1.userData.cap) bee1.userData.cap.position.y = 1.02 - easeInOut(clamp((t - 5.2) / 1.5)) * 0.45;

      const snap = easeInOut(clamp((t - 12.8) / 3.4));
      z2Hexes.forEach(h => {
        h.position.x = h.userData.sx + (h.userData.tx - h.userData.sx) * snap;
        h.position.y = h.userData.sy + (h.userData.ty - h.userData.sy) * snap;
      });

      const mP = clamp((t - 23.0) / 8.0);
      meterBar.scale.y = Math.max(0.05, mP);
      meterBar.position.y = 1.65 + 1.15 * mP;

      const morph = easeInOut(clamp((t - 47.0) / 6.5));
      if (Math.abs(morph - lastMorph) > 0.04) { lastMorph = morph; rebuildLab(morph); }
      bee4.userData.flap(t * 1.1);
      bee4.position.set(Math.cos(t * 1.4) * 1.85, 2.6 + Math.sin(t * 2.0) * 0.22, 0.95);
      bee4.rotation.y = -t * 1.4;

      bee5.userData.flap(t);
      bee5.position.y = 2.3 + Math.sin(t * 2.2) * 0.14;
      bee5.rotation.y = Math.sin(t * 0.8) * 0.22;
    },
  };
}
