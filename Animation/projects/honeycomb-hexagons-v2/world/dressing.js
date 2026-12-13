// Rich Grounded Set Dressing Across All 6 Zones on the Level y = 0 Plain
import { T, box, ball, rod } from './kit.js';
import { ZONES } from './layout.js';

export function buildDressing(scene) {
  // 1. Continuous split-rail wooden fence lining the north side of the gravel road (x = -20..265)
  for (let x = -18; x <= 260; x += 6) {
    box(scene, 0x5c4033, [x, 0.55, 11.2], [0.16, 1.1, 0.16]);
    box(scene, 0x8c5a3c, [x + 3, 0.85, 11.2], [6.0, 0.10, 0.09]);
    box(scene, 0x8c5a3c, [x + 3, 0.45, 11.2], [6.0, 0.10, 0.09]);
  }

  // 2. Apiary Meadow (x = 0): Rustic Red Barn + 4 Extra Wooden Langstroth Hives + Sunflowers
  const barn = new T.Group(); barn.position.set(-9.5, 0, -9.0); barn.rotation.y = 0.25;
  box(barn, 0x9a3412, [0, 2.4, 0], [7.5, 4.8, 5.5]);
  box(barn, 0xfef3c7, [0, 1.4, 2.78], [2.2, 2.8, 0.12]);
  const bRoof = new T.Mesh(new T.ConeGeometry(5.6, 2.8, 4), new T.MeshStandardMaterial({ color: 0x451a03, roughness: 0.8 }));
  bRoof.position.y = 6.2; bRoof.rotation.y = Math.PI / 4; barn.add(bRoof);
  scene.add(barn);

  [[-5.2, -2.5], [5.8, -2.8], [-6.5, 3.5], [6.8, 3.2]].forEach(([hx, hz]) => {
    for (let t = 0; t < 3; t++) box(scene, 0xb07d4f, [hx, 0.35 + t * 0.65, hz], [1.4, 0.6, 1.4]);
    box(scene, 0x5c4033, [hx, 2.35, hz], [1.65, 0.18, 1.65]);
  });

  // 3. Open-Air Timber Pavilions framing Zones 2 (Geometry), 3 (Pantry), 4 (Wax Lab), and 5 (Cathedral)
  [ZONES.geometry, ZONES.pantry, ZONES.waxLab, ZONES.cathedral].forEach((z, idx) => {
    const w = idx === 3 ? 11.5 : 8.5;
    const d = idx === 3 ? 6.5 : 5.2;
    const h = idx === 3 ? 6.4 : 5.0;
    [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]].forEach(([px, pz]) => {
      box(scene, 0x5c4033, [z.x + px, h / 2, z.z + pz], [0.28, h, 0.28]);
    });
    box(scene, 0x7c4a1a, [z.x, h + 0.15, z.z], [w + 0.8, 0.28, d + 0.8]);
  });

  // 4. Oak Honey Barrels & Glass Honey Jars beside the Pantry Barn (x = 98)
  [[93.2, 5.2], [94.2, 5.8], [102.8, 5.2]].forEach(([bx, bz]) => {
    rod(scene, 0x8c5a3c, [bx, 0.65, bz], 0.48, 0.48, 1.3);
  });

  // 5. Ceremonial Columns & Potted Flowers flanking Mr. Syn Plaza (x = 246)
  [[-5.2, -3.5], [5.2, -3.5], [-5.2, 3.5], [5.2, 3.5]].forEach(([cx, cz]) => {
    rod(scene, 0xe2e8f0, [ZONES.plaza.x + cx, 2.6, ZONES.plaza.z + cz], 0.35, 0.42, 5.2);
    rod(scene, 0xfbbf24, [ZONES.plaza.x + cx, 5.35, ZONES.plaza.z + cz], 0.55, 0.45, 0.35);
    rod(scene, 0xc2410c, [ZONES.plaza.x + cx * 0.72, 0.35, ZONES.plaza.z + cz * 0.72], 0.38, 0.28, 0.7);
    ball(scene, 0xa855f7, [ZONES.plaza.x + cx * 0.72, 0.88, ZONES.plaza.z + cz * 0.72], 0.38);
  });
}
